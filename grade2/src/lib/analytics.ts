import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import {
  AnalyticsEventName,
  AnalyticsEventRecord,
  AnalyticsPresenceRecord,
  AnalyticsRole,
  AnalyticsSubject,
  DeviceType,
} from '../types';

const ADMIN_EMAIL = 'TrangDinh060195@gmail.com';
const STORAGE_VISITOR_ID = 'mva_anon_visitor_id_v1';
const STORAGE_SESSION_ID = 'mva_anon_session_id_v1';
const STORAGE_EVENTS = 'mva_analytics_events_v1';
const STORAGE_PRESENCE = 'mva_analytics_presence_v1';

const dedupCache = new Map<string, number>();
let presenceInitialized = false;
let lastPresenceWriteMs = 0;

function randomToken(len = 10): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let out = '';
  for (let i = 0; i < len; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function getAnonymousVisitorId(): string {
  try {
    const existing = localStorage.getItem(STORAGE_VISITOR_ID);
    if (existing && /^[a-zA-Z0-9_-]{4,64}$/.test(existing)) return existing;
    const created = `v_${randomToken(12)}`;
    localStorage.setItem(STORAGE_VISITOR_ID, created);
    return created;
  } catch {
    return `v_${randomToken(12)}`;
  }
}

export function getSessionId(): string {
  try {
    const existing = sessionStorage.getItem(STORAGE_SESSION_ID);
    if (existing && /^[a-zA-Z0-9_-]{4,64}$/.test(existing)) return existing;
    const created = `s_${Date.now().toString(36)}_${randomToken(6)}`;
    sessionStorage.setItem(STORAGE_SESSION_ID, created);
    return created;
  } catch {
    return `s_${Date.now().toString(36)}_${randomToken(6)}`;
  }
}

export function detectDeviceType(): DeviceType {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 768) return 'mobile';
  if (w < 1100) return 'tablet';
  return 'desktop';
}

export function detectBrowserFamily(): string {
  if (typeof navigator === 'undefined') return 'Other';
  const ua = navigator.userAgent;
  if (ua.includes('Edg/')) return 'Edge';
  if (ua.includes('Chrome/') && !ua.includes('Edg/')) return 'Chrome';
  if (ua.includes('Firefox/')) return 'Firefox';
  if (ua.includes('Safari/') && !ua.includes('Chrome/')) return 'Safari';
  return 'Other';
}

export function detectScreenBucket(): string {
  if (typeof window === 'undefined') return 'Desktop (>=1280px)';
  const w = window.innerWidth;
  if (w < 768) return 'Mobile (<768px)';
  if (w < 1280) return 'Tablet (768-1279px)';
  return 'Desktop (>=1280px)';
}

export function getAnonymousActivityLabel(section: string): string {
  switch (section) {
    case 'math':
    case 'practice':
      return 'Một người dùng đang học Toán';
    case 'vietnamese':
      return 'Một người dùng đang học Tiếng Việt';
    case 'english':
      return 'Một người dùng đang luyện Tiếng Anh';
    case 'exams':
      return 'Một người dùng đang làm đề thi thử';
    case 'games':
      return 'Một người dùng đang tham gia trò chơi';
    case 'daily':
      return 'Một người dùng đang làm Thử thách mỗi ngày';
    case 'parent':
      return 'Một phụ huynh đang xem tiến độ học tập';
    case 'teacher':
      return 'Một giáo viên đang sử dụng Góc Giáo Viên';
    case 'achievements':
      return 'Một người dùng đang xem Thành tích';
    default:
      return 'Một người dùng đang khám phá Trang chủ';
  }
}

export function inferCurrentRole(section: string, user: User | null): AnalyticsRole {
  if (user?.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
    return 'teacher';
  }
  if (section === 'teacher') return 'teacher';
  if (section === 'parent') return 'parent';
  if (user) return 'student';
  return 'guest';
}

export function loadLocalAnalyticsEvents(): AnalyticsEventRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_EVENTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalAnalyticsEvent(evt: AnalyticsEventRecord): void {
  try {
    const current = loadLocalAnalyticsEvents();
    const next = [evt, ...current].slice(0, 500);
    localStorage.setItem(STORAGE_EVENTS, JSON.stringify(next));
  } catch {
    // ignore storage quota
  }
}

export function loadLocalPresence(): AnalyticsPresenceRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_PRESENCE);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalPresence(rec: AnalyticsPresenceRecord): void {
  try {
    const current = loadLocalPresence().filter((p) => p.sessionId !== rec.sessionId);
    const next = [rec, ...current].slice(0, 20);
    localStorage.setItem(STORAGE_PRESENCE, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export interface TrackEventInput {
  eventName: AnalyticsEventName;
  section?: string;
  subject?: AnalyticsSubject;
  targetId?: string;
  targetLabel?: string;
  durationSec?: number;
  isCorrect?: boolean;
  isRetry?: boolean;
  score10?: number;
  roleOverride?: AnalyticsRole;
}

/**
 * Non-blocking, deduplicated event tracker.
 * Stores anonymized telemetry locally immediately and syncs to Firestore when user is verified.
 */
export function trackAnalyticsEvent(input: TrackEventInput): void {
  const section = (input.section || 'home').slice(0, 40);
  const targetId = (input.targetId || '').replace(/[^a-zA-Z0-9_:\-./ ]/g, '').slice(0, 80);
  const targetLabel = (input.targetLabel || '').trim().slice(0, 140);

  // Deduplicate rapid repeated triggers within 1200ms
  const dedupKey = `${input.eventName}:${section}:${targetId}:${targetLabel}`;
  const now = Date.now();
  const prevMs = dedupCache.get(dedupKey) || 0;
  if (now - prevMs < 1200) {
    return;
  }
  dedupCache.set(dedupKey, now);

  const visitorId = getAnonymousVisitorId();
  const sessionId = getSessionId();
  const currentUser = auth.currentUser;
  const role: AnalyticsRole = input.roleOverride || inferCurrentRole(section, currentUser);
  const subject: AnalyticsSubject = input.subject || 'general';
  const deviceType = detectDeviceType();
  const browser = detectBrowserFamily().slice(0, 32);
  const screenBucket = detectScreenBucket().slice(0, 32);
  const durationSec = Math.min(14400, Math.max(0, Math.round(input.durationSec ?? 0)));
  const isCorrect = Boolean(input.isCorrect);
  const isRetry = Boolean(input.isRetry);
  const score10 = Math.min(10, Math.max(0, Math.round((input.score10 ?? 0) * 10) / 10));
  const eventId = `evt_${now}_${randomToken(5)}`;

  const localRecord: AnalyticsEventRecord = {
    id: eventId,
    eventName: input.eventName,
    visitorId,
    sessionId,
    role,
    section,
    subject,
    targetId,
    targetLabel,
    deviceType,
    browser,
    screenBucket,
    durationSec,
    isCorrect,
    isRetry,
    score10,
    createdAt: new Date(now).toISOString(),
  };

  saveLocalAnalyticsEvent(localRecord);

  // Async cloud write only when verified user is signed in (strict zero-trust rules)
  if (currentUser && currentUser.emailVerified) {
    void setDoc(doc(db, 'analyticsEvents', eventId), {
      eventName: input.eventName,
      visitorId,
      sessionId,
      ownerUid: currentUser.uid,
      role,
      section,
      subject,
      targetId,
      targetLabel,
      deviceType,
      browser,
      screenBucket,
      durationSec,
      isCorrect,
      isRetry,
      score10,
      createdAt: serverTimestamp(),
    }).catch(() => {
      // Never slow down or interrupt student learning if offline or quota-limited
    });
  }
}

/**
 * Updates anonymized real-time session presence (throttled to protect Firestore quota).
 */
export function sendPresenceHeartbeat(section: string, force = false): void {
  const now = Date.now();
  if (!force && now - lastPresenceWriteMs < 45000) return;
  lastPresenceWriteMs = now;

  const visitorId = getAnonymousVisitorId();
  const sessionId = getSessionId();
  const currentUser = auth.currentUser;
  const role = inferCurrentRole(section, currentUser);
  const deviceType = detectDeviceType();
  const activityLabel = getAnonymousActivityLabel(section).slice(0, 120);

  const localPresence: AnalyticsPresenceRecord = {
    sessionId,
    visitorId,
    role,
    section: section.slice(0, 40),
    activityLabel,
    deviceType,
    updatedAt: new Date(now).toISOString(),
  };
  saveLocalPresence(localPresence);

  if (currentUser && currentUser.emailVerified) {
    const ref = doc(db, 'analyticsPresence', sessionId);
    if (!presenceInitialized) {
      presenceInitialized = true;
      void setDoc(ref, {
        sessionId,
        visitorId,
        ownerUid: currentUser.uid,
        role,
        section: section.slice(0, 40),
        activityLabel,
        deviceType,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch(() => {
        presenceInitialized = false;
      });
    } else {
      void updateDoc(ref, {
        role,
        section: section.slice(0, 40),
        activityLabel,
        deviceType,
        updatedAt: serverTimestamp(),
      }).catch(() => {
        // Fallback create if doc does not exist yet
        void setDoc(ref, {
          sessionId,
          visitorId,
          ownerUid: currentUser.uid,
          role,
          section: section.slice(0, 40),
          activityLabel,
          deviceType,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      });
    }
  }
}

/**
 * Verifies whether the signed-in user holds Admin Teacher authorization.
 */
export async function checkIsAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

/**
 * Fetches live anonymized analytics events & active presence from Firestore (Admin-only).
 * Merges with local browser events (deduplicated by ID).
 */
export async function fetchAdminAnalyticsData(): Promise<{
  events: AnalyticsEventRecord[];
  presence: AnalyticsPresenceRecord[];
  cloudConnected: boolean;
}> {
  const localEvents = loadLocalAnalyticsEvents();
  const localPresence = loadLocalPresence();

  try {
    const [eventsSnap, presenceSnap] = await Promise.all([
      getDocs(query(collection(db, 'analyticsEvents'), orderBy('createdAt', 'desc'), limit(450))),
      getDocs(query(collection(db, 'analyticsPresence'), orderBy('updatedAt', 'desc'), limit(60))),
    ]);

    const cloudEvents: AnalyticsEventRecord[] = eventsSnap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        eventName: x.eventName || 'page_view',
        visitorId: String(x.visitorId || 'v_anon'),
        sessionId: String(x.sessionId || 's_anon'),
        role: x.role || 'guest',
        section: String(x.section || 'home'),
        subject: x.subject || 'general',
        targetId: String(x.targetId || ''),
        targetLabel: String(x.targetLabel || ''),
        deviceType: x.deviceType || 'desktop',
        browser: String(x.browser || 'Chrome'),
        screenBucket: String(x.screenBucket || 'Desktop (>=1280px)'),
        durationSec: Number(x.durationSec || 0),
        isCorrect: Boolean(x.isCorrect),
        isRetry: Boolean(x.isRetry),
        score10: Number(x.score10 || 0),
        createdAt: x.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
      };
    });

    const cloudPresence: AnalyticsPresenceRecord[] = presenceSnap.docs.map((d) => {
      const x = d.data();
      return {
        sessionId: String(x.sessionId || d.id),
        visitorId: String(x.visitorId || 'v_anon'),
        role: x.role || 'guest',
        section: String(x.section || 'home'),
        activityLabel: String(x.activityLabel || 'Một người dùng đang học tập'),
        deviceType: x.deviceType || 'desktop',
        updatedAt: x.updatedAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
      };
    });

    // Merge cloud + local without duplicates
    const seenIds = new Set(cloudEvents.map((e) => e.id));
    const mergedEvents = [...cloudEvents, ...localEvents.filter((e) => !seenIds.has(e.id))].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const seenSess = new Set(cloudPresence.map((p) => p.sessionId));
    const mergedPresence = [
      ...cloudPresence,
      ...localPresence.filter((p) => !seenSess.has(p.sessionId)),
    ].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

    return {
      events: mergedEvents,
      presence: mergedPresence,
      cloudConnected: true,
    };
  } catch {
    return {
      events: localEvents,
      presence: localPresence,
      cloudConnected: false,
    };
  }
}

/**
 * Optional, explicitly labeled DEMO DATA generator (only shown if admin toggles "Xem kèm DEMO DATA").
 * Helps teachers preview 30-day multi-class trend charts & alerts before full classroom rollout.
 */
export function generateLabeledDemoDataset(): {
  events: AnalyticsEventRecord[];
  presence: AnalyticsPresenceRecord[];
} {
  const now = Date.now();
  const dayMs = 86400000;
  const events: AnalyticsEventRecord[] = [];
  const mathTopics = [
    { id: 'math-19', label: 'Phép cộng (có nhớ) trong phạm vi 100' },
    { id: 'math-23', label: 'Phép trừ (có nhớ) trong phạm vi 100' },
    { id: 'math-7', label: 'Phép cộng (qua 10) trong phạm vi 20' },
    { id: 'math-28', label: 'Điểm, đoạn thẳng, đường gấp khúc' },
    { id: 'math-31', label: 'Ngày - giờ, giờ - phút' },
  ];
  const viLessons = [
    { id: 'vi-1', label: 'Tôi là học sinh lớp 2' },
    { id: 'vi-4', label: 'Cánh đồng của bố' },
    { id: 'vi-6', label: 'Cô giáo lớp em' },
    { id: 'vi-8', label: 'Mùa thu ở sân trường em' },
  ];
  const gamesList = [
    { id: 'speed-math', label: 'Tính nhanh – Speed Math' },
    { id: 'number-hunter', label: 'Thợ săn số – Number Hunter' },
    { id: 'word-hunter', label: 'Thợ săn từ – Word Hunter' },
    { id: 'memory-vocab', label: 'Lật thẻ Tiếng Anh – Vocab Flip' },
  ];
  const examsList = [
    { id: 'math-final-1', label: 'Đề kiểm tra Cuối học kỳ I – Toán 2 (Đề 1)', subject: 'exam' as const },
    { id: 'reading-final-1', label: 'Đề Đọc hiểu Cuối HK1 – Tiếng Việt 2', subject: 'exam' as const },
    { id: 'writing-final-1', label: 'Đề kiểm tra Viết Cuối HK1 – Tiếng Việt 2', subject: 'exam' as const },
    { id: 'combined-hk1-bilingual', label: 'Đề kiểm tra Tổng hợp HK1 Song ngữ', subject: 'exam' as const },
  ];
  const vocabWords = ['Open your book', 'Triangle', 'Addition', 'Subtraction', 'Kilogram', 'Listen carefully'];
  const devices: DeviceType[] = ['desktop', 'desktop', 'mobile', 'mobile', 'tablet'];
  const browsers = ['Chrome', 'Chrome', 'Safari', 'Edge', 'Chrome'];
  const roles: AnalyticsRole[] = ['student', 'student', 'student', 'parent', 'guest', 'teacher'];

  let seq = 1;
  for (let d = 29; d >= 0; d -= 1) {
    const sessionsToday = 3 + ((30 - d) % 5) + (d < 5 ? 3 : 0);
    for (let s = 0; s < sessionsToday; s += 1) {
      const visitorId = `demo_v_${((d * 7 + s * 3) % 28) + 1}`;
      const sessionId = `demo_s_${d}_${s}`;
      const role = roles[(d + s) % roles.length];
      const deviceType = devices[(d + s) % devices.length];
      const browser = browsers[(d + s) % browsers.length];
      const screenBucket =
        deviceType === 'mobile'
          ? 'Mobile (<768px)'
          : deviceType === 'tablet'
          ? 'Tablet (768-1279px)'
          : 'Desktop (>=1280px)';
      const ts = new Date(now - d * dayMs - (s * 2700000 + 300000)).toISOString();

      const pushEvt = (
        eventName: AnalyticsEventName,
        section: string,
        subject: AnalyticsSubject,
        targetId: string,
        targetLabel: string,
        extra?: Partial<AnalyticsEventRecord>
      ) => {
        events.push({
          id: `demo_${seq++}`,
          eventName,
          visitorId,
          sessionId,
          role,
          section,
          subject,
          targetId,
          targetLabel,
          deviceType,
          browser,
          screenBucket,
          durationSec: 45 + ((seq * 17) % 180),
          isCorrect: true,
          isRetry: false,
          score10: 0,
          createdAt: ts,
          isDemo: true,
          ...extra,
        });
      };

      pushEvt('session_start', 'home', 'general', 'home', 'Trang chủ', { durationSec: 15 });
      pushEvt('page_view', 'home', 'general', 'home', 'Trang chủ', { durationSec: 25 });
      if (role !== 'guest') {
        pushEvt('login', 'home', 'general', role, `Đăng nhập (${role})`, { durationSec: 5 });
      }

      const mt = mathTopics[(d + s) % mathTopics.length];
      pushEvt('page_view', 'math', 'math', mt.id, mt.label, { durationSec: 95 });
      pushEvt('lesson_view', 'math', 'math', mt.id, mt.label, { durationSec: 120 });
      const isSubtractionRegroup = mt.id === 'math-23';
      pushEvt('exercise_start', 'math', 'math', mt.id, mt.label, { durationSec: 30 });
      pushEvt('exercise_complete', 'math', 'math', mt.id, mt.label, {
        durationSec: 80,
        isCorrect: isSubtractionRegroup ? seq % 3 === 0 : seq % 5 !== 0,
        isRetry: isSubtractionRegroup,
      });
      if ((d + s) % 2 === 0) {
        pushEvt('task_complete', 'math', 'math', mt.id, mt.label, { durationSec: 140 });
      }

      if ((d + s) % 2 === 0) {
        const vl = viLessons[(d + s) % viLessons.length];
        pushEvt('page_view', 'vietnamese', 'vietnamese', vl.id, vl.label, { durationSec: 90 });
        pushEvt('lesson_view', 'vietnamese', 'vietnamese', vl.id, vl.label, { durationSec: 110 });
        pushEvt('exercise_complete', 'vietnamese', 'vietnamese', (d + s) % 4 === 0 ? 'vi-dictation' : 'vi-reading', vl.label, {
          durationSec: 75,
          isCorrect: true,
        });
      }

      if ((d + s) % 2 === 1) {
        const vw = vocabWords[(d + s) % vocabWords.length];
        pushEvt('page_view', 'english', 'english', 'english-corner', 'Góc Tiếng Anh', { durationSec: 65 });
        pushEvt('vocabulary_listen', 'english', 'english', vw.toLowerCase().replace(/\s+/g, '-'), vw, {
          durationSec: 12,
        });
        pushEvt('audio_play', 'english', 'english', vw.toLowerCase().replace(/\s+/g, '-'), vw, {
          durationSec: 10,
        });
      }

      if ((d + s) % 3 === 0) {
        const ex = examsList[(d + s) % examsList.length];
        pushEvt('page_view', 'exams', 'exam', ex.id, ex.label, { durationSec: 40 });
        pushEvt('exam_start', 'exams', 'exam', ex.id, ex.label, { durationSec: 20 });
        pushEvt('exam_submit', 'exams', 'exam', ex.id, ex.label, {
          durationSec: 420,
          isCorrect: true,
          isRetry: (d + s) % 6 === 0,
          score10: 7 + ((d + s) % 4),
        });
      }

      if ((d + s) % 2 === 0) {
        const gm = gamesList[(d + s) % gamesList.length];
        pushEvt('page_view', 'games', 'games', gm.id, gm.label, { durationSec: 30 });
        pushEvt('game_start', 'games', 'games', gm.id, gm.label, { durationSec: 15 });
        if ((d + s) % 4 !== 3) {
          pushEvt('game_complete', 'games', 'games', gm.id, gm.label, { durationSec: 135 });
        }
      }

      if (role === 'parent') {
        pushEvt('parent_activity', 'parent', 'general', 'parent-confirm', 'Xác nhận nhiệm vụ tại nhà', {
          durationSec: 60,
        });
      }
    }
  }

  const presence: AnalyticsPresenceRecord[] = [
    {
      sessionId: 'demo_live_1',
      visitorId: 'demo_v_1',
      role: 'student',
      section: 'math',
      activityLabel: 'Một người dùng đang học Toán (DEMO DATA)',
      deviceType: 'desktop',
      updatedAt: new Date(now - 35000).toISOString(),
      isDemo: true,
    },
    {
      sessionId: 'demo_live_2',
      visitorId: 'demo_v_4',
      role: 'student',
      section: 'exams',
      activityLabel: 'Một người dùng đang làm đề thi thử (DEMO DATA)',
      deviceType: 'tablet',
      updatedAt: new Date(now - 90000).toISOString(),
      isDemo: true,
    },
    {
      sessionId: 'demo_live_3',
      visitorId: 'demo_v_7',
      role: 'student',
      section: 'vietnamese',
      activityLabel: 'Một người dùng đang luyện đọc hiểu (DEMO DATA)',
      deviceType: 'mobile',
      updatedAt: new Date(now - 140000).toISOString(),
      isDemo: true,
    },
    {
      sessionId: 'demo_live_4',
      visitorId: 'demo_v_11',
      role: 'student',
      section: 'games',
      activityLabel: 'Một người dùng đang tham gia trò chơi (DEMO DATA)',
      deviceType: 'desktop',
      updatedAt: new Date(now - 190000).toISOString(),
      isDemo: true,
    },
  ];

  return { events, presence };
}

/**
 * Generates an Excel-compatible SpreadsheetML (.xls) file with clean Vietnamese UTF-8 support.
 */
export function exportAnalyticsExcel(
  filenameBase: string,
  sheetTitle: string,
  headers: string[],
  rows: (string | number)[][]
): void {
  const esc = (val: string | number) =>
    String(val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const metaXml = `<Row><Cell ss:StyleID="Meta"><Data ss:Type="String">${esc('MATH & VIETNAMESE ADVENTURE · Lớp 2, Trường Tiểu học Lê Kim Lăng · Giáo viên phụ trách: Đinh Thị Thuỳ Trang')}</Data></Cell></Row>`;

  const headerXml = `<Row>${headers
    .map((h) => `<Cell ss:StyleID="Header"><Data ss:Type="String">${esc(h)}</Data></Cell>`)
    .join('')}</Row>`;

  const rowsXml = rows
    .map(
      (r) =>
        `<Row>${r
          .map((cell) => {
            const isNum = typeof cell === 'number' && Number.isFinite(cell);
            return `<Cell><Data ss:Type="${isNum ? 'Number' : 'String'}">${esc(cell)}</Data></Cell>`;
          })
          .join('')}</Row>`
    )
    .join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="Meta">
      <Font ss:Bold="1" ss:Color="#0C4A6E"/>
    </Style>
    <Style ss:ID="Header">
      <Font ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#0284C7" ss:Pattern="Solid"/>
    </Style>
  </Styles>
  <Worksheet ss:Name="${esc(sheetTitle.slice(0, 30))}">
    <Table>
      ${metaXml}
      ${headerXml}
      ${rowsXml}
    </Table>
  </Worksheet>
</Workbook>`;

  const blob = new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filenameBase}-${new Date().toISOString().slice(0, 10)}.xls`;
  a.click();
  URL.revokeObjectURL(url);
}
