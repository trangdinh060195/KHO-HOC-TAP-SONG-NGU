import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDownUp,
  Award,
  BarChart3,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileSpreadsheet,
  Gamepad2,
  Globe,
  Laptop,
  Lock,
  Monitor,
  Printer,
  Radio,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Tablet,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLearning } from '../context/LearningContext';
import {
  exportAnalyticsExcel,
  fetchAdminAnalyticsData,
  generateLabeledDemoDataset,
} from '../lib/analytics';
import { AnalyticsEventRecord, AnalyticsPresenceRecord, TEACHER_FULL_NAME } from '../types';

type AdminMenuTab =
  | 'overview'
  | 'traffic'
  | 'realtime'
  | 'engagement'
  | 'math'
  | 'vietnamese'
  | 'english'
  | 'exams'
  | 'games'
  | 'reports';

type DatePreset = 'today' | '7d' | '30d' | 'this_month' | 'last_month' | 'semester' | 'all' | 'custom';
type TrafficGranularity = 'day' | 'week' | 'month';

const CHART_COLORS = ['#0284C7', '#EA580C', '#059669', '#D97706', '#475569'];

function formatEngagementTime(totalSec: number): string {
  const safe = Math.max(0, Math.round(totalSec));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) return `${hrs}g ${mins}p`;
  if (mins > 0) return `${mins}p ${secs}s`;
  return `${secs}s`;
}

function getDateWindow(
  preset: DatePreset,
  customStart: string,
  customEnd: string
): { startMs: number; endMs: number; prevStartMs: number; prevEndMs: number; label: string } {
  const now = new Date();
  const endMs = now.getTime();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const dayMs = 86400000;

  if (preset === 'today') {
    return {
      startMs: startOfToday,
      endMs,
      prevStartMs: startOfToday - dayMs,
      prevEndMs: startOfToday,
      label: 'Hôm nay',
    };
  }
  if (preset === '7d') {
    return {
      startMs: endMs - 7 * dayMs,
      endMs,
      prevStartMs: endMs - 14 * dayMs,
      prevEndMs: endMs - 7 * dayMs,
      label: '7 ngày gần nhất',
    };
  }
  if (preset === '30d') {
    return {
      startMs: endMs - 30 * dayMs,
      endMs,
      prevStartMs: endMs - 60 * dayMs,
      prevEndMs: endMs - 30 * dayMs,
      label: '30 ngày gần nhất',
    };
  }
  if (preset === 'this_month') {
    const startMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime();
    return {
      startMs: startMonth,
      endMs,
      prevStartMs: prevMonthStart,
      prevEndMs: startMonth,
      label: 'Tháng hiện tại',
    };
  }
  if (preset === 'last_month') {
    const startPrev = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime();
    const endPrev = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const startTwoPrev = new Date(now.getFullYear(), now.getMonth() - 2, 1).getTime();
    return {
      startMs: startPrev,
      endMs: endPrev,
      prevStartMs: startTwoPrev,
      prevEndMs: startPrev,
      label: 'Tháng trước',
    };
  }
  if (preset === 'semester') {
    return {
      startMs: endMs - 120 * dayMs,
      endMs,
      prevStartMs: endMs - 240 * dayMs,
      prevEndMs: endMs - 120 * dayMs,
      label: 'Học kỳ I (120 ngày)',
    };
  }
  if (preset === 'custom' && customStart && customEnd) {
    const s = new Date(customStart).getTime();
    const e = new Date(customEnd).getTime() + dayMs - 1;
    const span = Math.max(dayMs, e - s);
    return {
      startMs: s,
      endMs: e,
      prevStartMs: s - span,
      prevEndMs: s,
      label: `${customStart} → ${customEnd}`,
    };
  }
  return {
    startMs: 0,
    endMs,
    prevStartMs: 0,
    prevEndMs: 0,
    label: 'Từ khi hoạt động',
  };
}

function calcDeltaPct(curr: number, prev: number): string {
  if (prev === 0) return curr > 0 ? '+100%' : '0%';
  const diff = Math.round(((curr - prev) / prev) * 100);
  return `${diff >= 0 ? '+' : ''}${diff}%`;
}

function MiniSparkline({ values, color = '#0284C7' }: { values: number[]; color?: string }) {
  const safe = values.length >= 2 ? values : [0, 1];
  const max = Math.max(1, ...safe);
  const pts = safe
    .map((v, i) => {
      const x = (i / (safe.length - 1)) * 72;
      const y = 22 - (v / max) * 18;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg viewBox="0 0 72 24" className="w-18 h-6 shrink-0" aria-hidden="true">
      <polyline fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={pts} />
    </svg>
  );
}

export function AdminAnalyticsDashboard() {
  const { user, isAdmin, authReady, loginWithGoogle, logout } = useLearning();

  const [menuTab, setMenuTab] = useState<AdminMenuTab>('overview');
  const [datePreset, setDatePreset] = useState<DatePreset>('30d');
  const [customStart, setCustomStart] = useState(() =>
    new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10)
  );
  const [customEnd, setCustomEnd] = useState(() => new Date().toISOString().slice(0, 10));
  const [granularity, setGranularity] = useState<TrafficGranularity>('day');
  const [sortDesc, setSortDesc] = useState(true);
  const [includeDemoData, setIncludeDemoData] = useState(false);

  const [loading, setLoading] = useState(false);
  const [cloudConnected, setCloudConnected] = useState(false);
  const [rawEvents, setRawEvents] = useState<AnalyticsEventRecord[]>([]);
  const [rawPresence, setRawPresence] = useState<AnalyticsPresenceRecord[]>([]);
  const [lastRefreshed, setLastRefreshed] = useState<string>('');

  const loadAnalytics = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    const data = await fetchAdminAnalyticsData();
    setRawEvents(data.events);
    setRawPresence(data.presence);
    setCloudConnected(data.cloudConnected);
    setLastRefreshed(new Date().toLocaleTimeString('vi-VN'));
    setLoading(false);
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      void loadAnalytics();
    }
  }, [isAdmin, loadAnalytics]);

  const demoDataset = useMemo(() => generateLabeledDemoDataset(), []);

  const allEvents = useMemo(
    () => (includeDemoData ? [...rawEvents, ...demoDataset.events] : rawEvents),
    [rawEvents, demoDataset.events, includeDemoData]
  );

  const allPresence = useMemo(
    () => (includeDemoData ? [...rawPresence, ...demoDataset.presence] : rawPresence),
    [rawPresence, demoDataset.presence, includeDemoData]
  );

  const dateWindow = useMemo(
    () => getDateWindow(datePreset, customStart, customEnd),
    [datePreset, customStart, customEnd]
  );

  const filteredEvents = useMemo(
    () =>
      allEvents.filter((e) => {
        const ms = new Date(e.createdAt).getTime();
        return ms >= dateWindow.startMs && ms <= dateWindow.endMs;
      }),
    [allEvents, dateWindow]
  );

  const prevPeriodEvents = useMemo(() => {
    if (dateWindow.prevEndMs === 0) return [];
    return allEvents.filter((e) => {
      const ms = new Date(e.createdAt).getTime();
      return ms >= dateWindow.prevStartMs && ms < dateWindow.prevEndMs;
    });
  }, [allEvents, dateWindow]);

  // --- COMPUTED METRICS (Strict distinction: Page Views vs Unique Visitors vs Sessions vs Active Users) ---
  const metrics = useMemo(() => {
    const nowMs = Date.now();
    const todayStart = new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()).getTime();
    const fiveMinAgo = nowMs - 5 * 60 * 1000;

    const countStats = (evts: AnalyticsEventRecord[]) => {
      const pageViews = evts.filter((e) => e.eventName === 'page_view').length;
      const visitors = new Set(evts.map((e) => e.visitorId)).size;
      const sessions = new Set(evts.map((e) => e.sessionId)).size;
      const engagementSec = evts.reduce((sum, e) => sum + (e.durationSec || 0), 0);
      const learningActivities = evts.filter((e) =>
        ['lesson_view', 'exercise_start', 'exercise_complete', 'vocabulary_listen', 'task_complete'].includes(
          e.eventName
        )
      ).length;
      const examAttempts = evts.filter((e) => e.eventName === 'exam_submit').length;
      const gamePlays = evts.filter((e) => e.eventName === 'game_start' || e.eventName === 'game_complete').length;
      const completedLessons = evts.filter((e) => e.eventName === 'task_complete').length;
      return {
        pageViews,
        visitors,
        sessions,
        engagementSec,
        learningActivities,
        examAttempts,
        gamePlays,
        completedLessons,
      };
    };

    const curr = countStats(filteredEvents);
    const prev = countStats(prevPeriodEvents);

    const todayEvents = allEvents.filter((e) => new Date(e.createdAt).getTime() >= todayStart);
    const todayVisitors = new Set(todayEvents.map((e) => e.visitorId)).size;

    const activePresence = allPresence.filter((p) => new Date(p.updatedAt).getTime() >= fiveMinAgo);
    const recent5mEvents = allEvents.filter((e) => new Date(e.createdAt).getTime() >= fiveMinAgo);
    const activeSessionsSet = new Set([
      ...activePresence.map((p) => p.sessionId),
      ...recent5mEvents.map((e) => e.sessionId),
    ]);
    const activeVisitorsSet = new Set([
      ...activePresence.map((p) => p.visitorId),
      ...recent5mEvents.map((e) => e.visitorId),
    ]);

    return {
      curr,
      prev,
      todayVisitors,
      activeSessions: activeSessionsSet.size,
      activeVisitors: activeVisitorsSet.size,
      recent5mPageViews: recent5mEvents.filter((e) => e.eventName === 'page_view').length,
      recent5mInteractions: recent5mEvents.length,
      activePresence,
    };
  }, [filteredEvents, prevPeriodEvents, allEvents, allPresence]);

  // --- TIME SERIES CHART (Page Views, Unique Visitors, Sessions) ---
  const trafficSeries = useMemo(() => {
    const map = new Map<string, { pv: number; visitors: Set<string>; sessions: Set<string> }>();
    filteredEvents.forEach((e) => {
      const d = new Date(e.createdAt);
      let key = d.toISOString().slice(0, 10);
      if (granularity === 'month') {
        key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      } else if (granularity === 'week') {
        const start = new Date(d);
        start.setDate(d.getDate() - d.getDay());
        key = `Tuần ${start.toISOString().slice(5, 10)}`;
      }
      if (!map.has(key)) {
        map.set(key, { pv: 0, visitors: new Set(), sessions: new Set() });
      }
      const bucket = map.get(key)!;
      if (e.eventName === 'page_view') bucket.pv += 1;
      bucket.visitors.add(e.visitorId);
      bucket.sessions.add(e.sessionId);
    });

    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([label, v]) => ({
        label: granularity === 'day' ? label.slice(5) : label,
        fullDate: label,
        pageViews: v.pv,
        uniqueVisitors: v.visitors.size,
        sessions: v.sessions.size,
      }));
  }, [filteredEvents, granularity]);

  const sparkPv = trafficSeries.slice(-7).map((t) => t.pageViews);
  const sparkUv = trafficSeries.slice(-7).map((t) => t.uniqueVisitors);

  // --- DETAILED INTERACTION TABLE (Section VII) ---
  const interactionRows = useMemo(() => {
    const base = [
      {
        id: 'math-view',
        label: 'Xem bài Toán',
        en: 'View Math Lessons',
        count: filteredEvents.filter(
          (e) => (e.eventName === 'lesson_view' || e.eventName === 'page_view') && e.subject === 'math'
        ).length,
      },
      {
        id: 'vi-view',
        label: 'Xem bài Tiếng Việt',
        en: 'View Vietnamese Lessons',
        count: filteredEvents.filter(
          (e) => (e.eventName === 'lesson_view' || e.eventName === 'page_view') && e.subject === 'vietnamese'
        ).length,
      },
      {
        id: 'exercise',
        label: 'Làm bài tập',
        en: 'Do Exercises',
        count: filteredEvents.filter(
          (e) => e.eventName === 'exercise_start' || e.eventName === 'exercise_complete'
        ).length,
      },
      {
        id: 'exam',
        label: 'Luyện đề',
        en: 'Exam Practice',
        count: filteredEvents.filter((e) => e.eventName === 'exam_start' || e.eventName === 'exam_submit').length,
      },
      {
        id: 'games',
        label: 'Chơi trò chơi',
        en: 'Play Learning Games',
        count: filteredEvents.filter((e) => e.eventName === 'game_start' || e.eventName === 'game_complete').length,
      },
      {
        id: 'english-audio',
        label: 'Nghe tiếng Anh',
        en: 'Listen to English',
        count: filteredEvents.filter(
          (e) => e.eventName === 'vocabulary_listen' || (e.eventName === 'audio_play' && e.subject === 'english')
        ).length,
      },
    ];
    const total = Math.max(
      1,
      base.reduce((s, r) => s + r.count, 0)
    );
    const enriched = base.map((r) => ({
      ...r,
      pct: Math.round((r.count / total) * 1000) / 10,
    }));
    return enriched.sort((a, b) => (sortDesc ? b.count - a.count : a.count - b.count));
  }, [filteredEvents, sortDesc]);

  // --- DEVICE, BROWSER, SCREEN & ROLE STATS (Sections V & VI) ---
  const deviceAndRoleStats = useMemo(() => {
    const devCounts = { desktop: 0, mobile: 0, tablet: 0 };
    const browserMap = new Map<string, number>();
    const screenMap = new Map<string, number>();
    const roleVisitors = {
      student: new Set<string>(),
      parent: new Set<string>(),
      teacher: new Set<string>(),
      guest: new Set<string>(),
    };
    const roleEvents = { student: 0, parent: 0, teacher: 0, guest: 0 };
    const roleLogins = { student: 0, parent: 0, teacher: 0, guest: 0 };

    filteredEvents.forEach((e) => {
      devCounts[e.deviceType] = (devCounts[e.deviceType] || 0) + 1;
      browserMap.set(e.browser, (browserMap.get(e.browser) || 0) + 1);
      screenMap.set(e.screenBucket, (screenMap.get(e.screenBucket) || 0) + 1);
      roleVisitors[e.role].add(e.visitorId);
      roleEvents[e.role] += 1;
      if (e.eventName === 'login') roleLogins[e.role] += 1;
    });

    const totalDev = Math.max(1, devCounts.desktop + devCounts.mobile + devCounts.tablet);
    const devicePie = [
      { name: 'Máy tính (Desktop)', key: 'desktop', value: devCounts.desktop, pct: Math.round((devCounts.desktop / totalDev) * 100) },
      { name: 'Điện thoại (Mobile)', key: 'mobile', value: devCounts.mobile, pct: Math.round((devCounts.mobile / totalDev) * 100) },
      { name: 'Máy tính bảng (Tablet)', key: 'tablet', value: devCounts.tablet, pct: Math.round((devCounts.tablet / totalDev) * 100) },
    ];

    const roleChart = [
      { name: 'Học sinh', key: 'student', visitors: roleVisitors.student.size, actions: roleEvents.student, logins: roleLogins.student },
      { name: 'Phụ huynh', key: 'parent', visitors: roleVisitors.parent.size, actions: roleEvents.parent, logins: roleLogins.parent },
      { name: 'Giáo viên', key: 'teacher', visitors: roleVisitors.teacher.size, actions: roleEvents.teacher, logins: roleLogins.teacher },
      { name: 'Khách (Ẩn danh)', key: 'guest', visitors: roleVisitors.guest.size, actions: roleEvents.guest, logins: 0 },
    ];

    const signedInVisitors = roleVisitors.student.size + roleVisitors.parent.size + roleVisitors.teacher.size;
    const anonVisitors = roleVisitors.guest.size;

    return {
      devicePie,
      browsers: Array.from(browserMap.entries()).sort((a, b) => b[1] - a[1]),
      screens: Array.from(screenMap.entries()).sort((a, b) => b[1] - a[1]),
      roleChart,
      signedInVisitors,
      anonVisitors,
    };
  }, [filteredEvents]);

  // --- SUBJECT-SPECIFIC BREAKDOWNS (Section IV) ---
  const subjectAnalytics = useMemo(() => {
    const topByLabel = (evts: AnalyticsEventRecord[], limitCount = 5) => {
      const m = new Map<string, number>();
      evts.forEach((e) => {
        if (!e.targetLabel) return;
        m.set(e.targetLabel, (m.get(e.targetLabel) || 0) + 1);
      });
      return Array.from(m.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, limitCount)
        .map(([label, count]) => ({ label, count }));
    };

    const mathEvts = filteredEvents.filter((e) => e.subject === 'math');
    const mathExercises = mathEvts.filter((e) => e.eventName === 'exercise_complete');
    const mathWrongRetries = mathExercises.filter((e) => !e.isCorrect || e.isRetry);

    const viEvts = filteredEvents.filter((e) => e.subject === 'vietnamese');
    const enEvts = filteredEvents.filter((e) => e.subject === 'english');
    const examEvts = filteredEvents.filter((e) => e.subject === 'exam');
    const gameEvts = filteredEvents.filter((e) => e.subject === 'games');

    // Subject comparison chart
    const subjectBarData = [
      { name: 'Toán 2', views: mathEvts.length },
      { name: 'Tiếng Việt 2', views: viEvts.length },
      { name: 'Tiếng Anh', views: enEvts.length },
      { name: 'Luyện đề', views: examEvts.length },
      { name: 'Trò chơi', views: gameEvts.length },
    ];

    // Completion funnel data
    const taskCompletionData = [
      {
        name: 'Bài tập',
        started: filteredEvents.filter((e) => e.eventName === 'exercise_start' || e.eventName === 'exercise_complete').length,
        completed: filteredEvents.filter((e) => e.eventName === 'exercise_complete' && e.isCorrect).length,
      },
      {
        name: 'Bài học',
        started: filteredEvents.filter((e) => e.eventName === 'lesson_view').length,
        completed: filteredEvents.filter((e) => e.eventName === 'task_complete').length,
      },
      {
        name: 'Luyện đề',
        started: examEvts.filter((e) => e.eventName === 'exam_start').length,
        completed: examEvts.filter((e) => e.eventName === 'exam_submit').length,
      },
      {
        name: 'Trò chơi',
        started: gameEvts.filter((e) => e.eventName === 'game_start').length,
        completed: gameEvts.filter((e) => e.eventName === 'game_complete').length,
      },
    ];

    // Game stats breakdown
    const gameMap = new Map<string, { label: string; starts: number; completes: number; totalSec: number }>();
    gameEvts.forEach((e) => {
      if (e.eventName !== 'game_start' && e.eventName !== 'game_complete') return;
      const key = e.targetLabel || e.targetId || 'Trò chơi';
      if (!gameMap.has(key)) gameMap.set(key, { label: key, starts: 0, completes: 0, totalSec: 0 });
      const row = gameMap.get(key)!;
      if (e.eventName === 'game_start') row.starts += 1;
      if (e.eventName === 'game_complete') {
        row.completes += 1;
        row.totalSec += e.durationSec || 0;
      }
    });
    const gamesTable = Array.from(gameMap.values())
      .map((g) => ({
        ...g,
        rate: g.starts > 0 ? Math.min(100, Math.round((g.completes / g.starts) * 100)) : g.completes > 0 ? 100 : 0,
        avgSec: g.completes > 0 ? Math.round(g.totalSec / g.completes) : 0,
      }))
      .sort((a, b) => b.starts + b.completes - (a.starts + a.completes));

    // Exam breakdown
    const examMap = new Map<string, { label: string; starts: number; submits: number; retries: number; sumScore: number }>();
    examEvts.forEach((e) => {
      if (e.eventName !== 'exam_start' && e.eventName !== 'exam_submit') return;
      const key = e.targetLabel || e.targetId || 'Đề kiểm tra';
      if (!examMap.has(key)) examMap.set(key, { label: key, starts: 0, submits: 0, retries: 0, sumScore: 0 });
      const row = examMap.get(key)!;
      if (e.eventName === 'exam_start') row.starts += 1;
      if (e.eventName === 'exam_submit') {
        row.submits += 1;
        row.sumScore += e.score10 || 0;
        if (e.isRetry) row.retries += 1;
      }
    });
    const examsTable = Array.from(examMap.values())
      .map((x) => ({
        ...x,
        avgScore: x.submits > 0 ? Math.round((x.sumScore / x.submits) * 10) / 10 : 0,
      }))
      .sort((a, b) => b.starts + b.submits - (a.starts + a.submits));

    // Math topic accuracy for smart pedagogical alerts
    const mathTopicStats = new Map<string, { total: number; correct: number; retries: number }>();
    mathExercises.forEach((e) => {
      const lbl = e.targetLabel || 'Toán 2';
      if (!mathTopicStats.has(lbl)) mathTopicStats.set(lbl, { total: 0, correct: 0, retries: 0 });
      const row = mathTopicStats.get(lbl)!;
      row.total += 1;
      if (e.isCorrect) row.correct += 1;
      if (e.isRetry || !e.isCorrect) row.retries += 1;
    });
    const mathTopicBreakdown = Array.from(mathTopicStats.entries())
      .map(([topic, st]) => ({
        topic,
        total: st.total,
        correct: st.correct,
        retries: st.retries,
        accuracy: st.total > 0 ? Math.round((st.correct / st.total) * 100) : 100,
      }))
      .sort((a, b) => b.total - a.total);

    return {
      math: {
        visits: mathEvts.filter((e) => e.eventName === 'page_view').length,
        topLessons: topByLabel(mathEvts.filter((e) => e.eventName === 'lesson_view')),
        exerciseStarts: mathEvts.filter((e) => e.eventName === 'exercise_start').length + mathExercises.length,
        exerciseCompletes: mathExercises.length,
        wrongAndRetries: mathWrongRetries.length,
        mathGames: gameEvts.filter((e) => e.targetId.includes('math') || e.targetId.includes('number')).length,
        topicBreakdown: mathTopicBreakdown,
      },
      vietnamese: {
        visits: viEvts.filter((e) => e.eventName === 'page_view').length,
        topReadings: topByLabel(viEvts.filter((e) => e.eventName === 'lesson_view')),
        audioReads: viEvts.filter((e) => e.eventName === 'audio_play').length,
        readingComp: viEvts.filter((e) => e.eventName === 'exercise_complete' && !e.targetId.includes('dictation')).length,
        dictation: viEvts.filter((e) => e.targetId.includes('dictation') || e.targetLabel.toLowerCase().includes('chính tả')).length,
        writingTasks: examEvts.filter((e) => e.targetId.includes('writing')).length + viEvts.filter((e) => e.eventName === 'task_complete').length,
        completedExercises: viEvts.filter((e) => e.eventName === 'exercise_complete' || e.eventName === 'task_complete').length,
      },
      english: {
        vocabViews: enEvts.filter((e) => e.eventName === 'page_view' || e.eventName === 'vocabulary_listen').length,
        audioListens: enEvts.filter((e) => e.eventName === 'vocabulary_listen' || e.eventName === 'audio_play').length,
        bilingualDrills: enEvts.filter((e) => e.eventName === 'exercise_complete').length,
        topWords: topByLabel(enEvts.filter((e) => e.eventName === 'vocabulary_listen')),
        completedQuizzes: enEvts.filter((e) => e.eventName === 'exercise_complete' && e.isCorrect).length,
      },
      exams: {
        starts: examEvts.filter((e) => e.eventName === 'exam_start').length,
        submits: examEvts.filter((e) => e.eventName === 'exam_submit').length,
        retries: examEvts.filter((e) => e.eventName === 'exam_submit' && e.isRetry).length,
        topExams: examsTable,
      },
      games: {
        starts: gameEvts.filter((e) => e.eventName === 'game_start').length,
        completes: gameEvts.filter((e) => e.eventName === 'game_complete').length,
        table: gamesTable,
      },
      subjectBarData,
      taskCompletionData,
    };
  }, [filteredEvents]);

  // --- SMART PEDAGOGICAL ALERTS & INSIGHTS (Section IX) ---
  const smartAlerts = useMemo(() => {
    const list: { tone: 'emerald' | 'amber' | 'sky'; title: string; body: string }[] = [];

    if (metrics.curr.pageViews > metrics.prev.pageViews && metrics.prev.pageViews > 0) {
      list.push({
        tone: 'emerald',
        title: 'Lượt truy cập website đang tăng',
        body: `Ghi nhận ${metrics.curr.pageViews} lượt xem trang (${calcDeltaPct(metrics.curr.pageViews, metrics.prev.pageViews)} so với kỳ trước).`,
      });
    }

    const hardTopic = subjectAnalytics.math.topicBreakdown.find((t) => t.total >= 2 && t.accuracy < 70);
    if (hardTopic) {
      list.push({
        tone: 'amber',
        title: `Chủ đề "${hardTopic.topic}" có nhiều lượt làm lại`,
        body: `Chủ đề này có ${hardTopic.total} lượt luyện tập nhưng tỷ lệ trả lời đúng đạt ${hardTopic.accuracy}%. Giáo viên có thể bổ sung thêm ví dụ trực quan hoặc bài tập củng cố (không đánh giá năng lực học sinh chỉ qua số lượt bấm).`,
      });
    }

    const lowUsed = subjectAnalytics.subjectBarData.find((s) => s.views === 0);
    if (lowUsed) {
      list.push({
        tone: 'sky',
        title: `Khu vực "${lowUsed.name}" chưa có nhiều lượt truy cập`,
        body: `Trong khoảng thời gian ${dateWindow.label}, khu vực ${lowUsed.name} có ít lượt tương tác nhất. Giáo viên có thể giao nhiệm vụ ngắn để khuyến khích học sinh khám phá thêm.`,
      });
    }

    if (subjectAnalytics.exams.starts > subjectAnalytics.exams.submits + 2) {
      list.push({
        tone: 'amber',
        title: 'Một số phiên luyện đề chưa nộp bài hoàn tất',
        body: `Có ${subjectAnalytics.exams.starts} lượt bắt đầu làm đề và ${subjectAnalytics.exams.submits} lượt nộp bài. Giáo viên có thể hướng dẫn học sinh nhấn nút "Nộp bài" sau khi hoàn thành.`,
      });
    }

    if (!cloudConnected) {
      list.push({
        tone: 'sky',
        title: 'Đang hiển thị dữ liệu phiên cục bộ',
        body: 'Trình duyệt hiện đang đọc nhật ký từ bộ nhớ thiết bị. Kiểm tra kết nối mạng hoặc nhấn "Làm mới" để đồng bộ từ Firebase.',
      });
    }

    if (list.length === 0) {
      list.push({
        tone: 'emerald',
        title: 'Hệ thống hoạt động ổn định',
        body: 'Các khu vực học tập đang ghi nhận sự kiện bình thường và không phát hiện lỗi truy cập nào.',
      });
    }
    return list;
  }, [metrics, subjectAnalytics, dateWindow.label, cloudConnected]);

  // --- EXPORT HANDLERS (Section X: Excel + Printable PDF) ---
  const handleExportReport = (reportType: string) => {
    const suffix = includeDemoData ? 'kem-demo' : 'thuc-te';
    if (reportType === 'daily-traffic') {
      exportAnalyticsExcel(
        `bao-cao-truy-cap-ngay-${suffix}`,
        'TruyCapTheoNgay',
        ['Ngày / Giai đoạn', 'Lượt xem trang (Page Views)', 'Khách duy nhất (Unique Visitors)', 'Số phiên (Sessions)'],
        trafficSeries.map((r) => [r.fullDate, r.pageViews, r.uniqueVisitors, r.sessions])
      );
      return;
    }
    if (reportType === 'monthly-traffic') {
      const mMap = new Map<string, { pv: number; uv: Set<string>; sess: Set<string> }>();
      filteredEvents.forEach((e) => {
        const k = e.createdAt.slice(0, 7);
        if (!mMap.has(k)) mMap.set(k, { pv: 0, uv: new Set(), sess: new Set() });
        const b = mMap.get(k)!;
        if (e.eventName === 'page_view') b.pv += 1;
        b.uv.add(e.visitorId);
        b.sess.add(e.sessionId);
      });
      exportAnalyticsExcel(
        `bao-cao-truy-cap-thang-${suffix}`,
        'TruyCapTheoThang',
        ['Tháng', 'Page Views', 'Unique Visitors', 'Sessions'],
        Array.from(mMap.entries()).map(([m, v]) => [m, v.pv, v.uv.size, v.sess.size])
      );
      return;
    }
    if (reportType === 'interactions') {
      exportAnalyticsExcel(
        `bao-cao-tuong-tac-${suffix}`,
        'TuongTacChiTiet',
        ['Hoạt động', 'Tiếng Anh', 'Số lượt', 'Tỷ lệ (%)'],
        interactionRows.map((r) => [r.label, r.en, r.count, r.pct])
      );
      return;
    }
    if (reportType === 'subjects') {
      exportAnalyticsExcel(
        `bao-cao-mon-hoc-${suffix}`,
        'ThongKeMonHoc',
        ['Môn học / Khu vực', 'Tổng lượt tương tác'],
        subjectAnalytics.subjectBarData.map((r) => [r.name, r.views])
      );
      return;
    }
    if (reportType === 'learning') {
      exportAnalyticsExcel(
        `bao-cao-hoat-dong-hoc-tap-${suffix}`,
        'HoatDongHocTap',
        ['Chỉ tiêu', 'Số lượng'],
        [
          ['Lượt xem bài Toán', subjectAnalytics.math.visits],
          ['Bài tập Toán hoàn thành', subjectAnalytics.math.exerciseCompletes],
          ['Lượt xem Tiếng Việt', subjectAnalytics.vietnamese.visits],
          ['Lượt nghe Tiếng Anh', subjectAnalytics.english.audioListens],
          ['Đề thi đã nộp', subjectAnalytics.exams.submits],
          ['Trò chơi hoàn thành', subjectAnalytics.games.completes],
        ]
      );
      return;
    }
    // Full summary report
    exportAnalyticsExcel(
      `bao-cao-tong-hop-website-${suffix}`,
      'TongHopWebsite',
      ['Chỉ số', 'Giá trị', 'Khoảng thời gian'],
      [
        ['Tổng lượt xem trang (Page Views)', metrics.curr.pageViews, dateWindow.label],
        ['Tổng khách truy cập (Unique Visitors)', metrics.curr.visitors, dateWindow.label],
        ['Khách truy cập hôm nay', metrics.todayVisitors, 'Hôm nay'],
        ['Người đang trực tuyến (5 phút)', metrics.activeVisitors, 'Hiện tại'],
        ['Tổng số phiên (Sessions)', metrics.curr.sessions, dateWindow.label],
        ['Tổng thời gian sử dụng', formatEngagementTime(metrics.curr.engagementSec), dateWindow.label],
        ['Số lượt học tập', metrics.curr.learningActivities, dateWindow.label],
        ['Số lượt nộp bài kiểm tra', metrics.curr.examAttempts, dateWindow.label],
        ['Số lượt chơi trò chơi', metrics.curr.gamePlays, dateWindow.label],
        ['Số lượt hoàn thành bài học', metrics.curr.completedLessons, dateWindow.label],
      ]
    );
  };

  // --- STRICT ADMIN-ONLY GATE (Never exposed publicly to students) ---
  if (!authReady) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-600">
        Đang xác thực quyền Giáo viên quản trị...
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 max-w-2xl mx-auto text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto">
          <Lock className="w-7 h-7 text-slate-800" />
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-sky-700">
            Khu vực Quản trị Nội bộ · Admin Teacher Restricted Area
          </p>
          <h2 className="text-2xl font-extrabold text-slate-900">
            THỐNG KÊ HOẠT ĐỘNG WEBSITE
          </h2>
          <p className="text-sm italic text-sky-800">Website Analytics &amp; Admin Dashboard</p>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Chức năng này dành riêng cho <strong>Giáo viên quản trị website</strong> và không hiển thị công khai cho học sinh. Dữ liệu thống kê được ẩn danh hoàn toàn và bảo vệ bởi phân quyền truy cập Firebase.
        </p>

        {user ? (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950 space-y-3">
            <p>
              Tài khoản đang đăng nhập (<strong>{user.email}</strong>) chưa có quyền Quản trị viên website. Vui lòng đăng nhập bằng tài khoản Google Giáo viên quản trị.
            </p>
            <button
              type="button"
              onClick={logout}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
            >
              Đăng xuất để đổi tài khoản quản trị
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={loginWithGoogle}
            className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Đăng nhập Google Giáo viên Quản trị · Admin Sign-In</span>
          </button>
        )}
      </div>
    );
  }

  const menuItems: { id: AdminMenuTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: '1. Tổng quan', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'traffic', label: '2. Lượt truy cập', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'realtime', label: '3. Người dùng trực tuyến', icon: <Radio className="w-4 h-4" /> },
    { id: 'engagement', label: '4. Tương tác học tập', icon: <Activity className="w-4 h-4" /> },
    { id: 'math', label: '5. Thống kê Toán', icon: <Calculator className="w-4 h-4" /> },
    { id: 'vietnamese', label: '6. Thống kê Tiếng Việt', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'english', label: '7. Thống kê tiếng Anh', icon: <Globe className="w-4 h-4" /> },
    { id: 'exams', label: '8. Thống kê luyện đề', icon: <Trophy className="w-4 h-4" /> },
    { id: 'games', label: '9. Thống kê trò chơi', icon: <Gamepad2 className="w-4 h-4" /> },
    { id: 'reports', label: '10. Báo cáo', icon: <FileSpreadsheet className="w-4 h-4" /> },
  ];

  const kpiCards = [
    {
      titleVi: 'Tổng lượt truy cập',
      titleEn: 'Total Page Views',
      value: metrics.curr.pageViews,
      delta: calcDeltaPct(metrics.curr.pageViews, metrics.prev.pageViews),
      icon: <Eye className="w-4 h-4 text-sky-700" />,
      spark: sparkPv,
      color: '#0284C7',
    },
    {
      titleVi: 'Tổng người truy cập',
      titleEn: 'Total Visitors (Unique)',
      value: metrics.curr.visitors,
      delta: calcDeltaPct(metrics.curr.visitors, metrics.prev.visitors),
      icon: <Users className="w-4 h-4 text-emerald-700" />,
      spark: sparkUv,
      color: '#059669',
    },
    {
      titleVi: 'Truy cập hôm nay',
      titleEn: "Today's Visitors",
      value: metrics.todayVisitors,
      delta: 'Hôm nay',
      icon: <TrendingUp className="w-4 h-4 text-sky-700" />,
      spark: sparkUv,
      color: '#0284C7',
    },
    {
      titleVi: 'Đang trực tuyến',
      titleEn: 'Active Visitors (5m)',
      value: metrics.activeVisitors,
      delta: `${metrics.activeSessions} phiên`,
      icon: <Radio className="w-4 h-4 text-emerald-600" />,
      spark: [1, 2, 2, metrics.activeVisitors || 1],
      color: '#059669',
    },
    {
      titleVi: 'Tổng số phiên',
      titleEn: 'Total Sessions',
      value: metrics.curr.sessions,
      delta: calcDeltaPct(metrics.curr.sessions, metrics.prev.sessions),
      icon: <Activity className="w-4 h-4 text-slate-700" />,
      spark: sparkPv,
      color: '#475569',
    },
    {
      titleVi: 'Thời gian sử dụng',
      titleEn: 'Engagement Time',
      value: formatEngagementTime(metrics.curr.engagementSec),
      delta: calcDeltaPct(metrics.curr.engagementSec, metrics.prev.engagementSec),
      icon: <Clock className="w-4 h-4 text-amber-700" />,
      spark: sparkPv,
      color: '#D97706',
    },
    {
      titleVi: 'Số lượt học tập',
      titleEn: 'Learning Activities',
      value: metrics.curr.learningActivities,
      delta: calcDeltaPct(metrics.curr.learningActivities, metrics.prev.learningActivities),
      icon: <BookOpen className="w-4 h-4 text-orange-700" />,
      spark: sparkPv,
      color: '#EA580C',
    },
    {
      titleVi: 'Lượt làm bài kiểm tra',
      titleEn: 'Exam Attempts',
      value: metrics.curr.examAttempts,
      delta: calcDeltaPct(metrics.curr.examAttempts, metrics.prev.examAttempts),
      icon: <Trophy className="w-4 h-4 text-amber-700" />,
      spark: sparkUv,
      color: '#D97706',
    },
    {
      titleVi: 'Lượt chơi trò chơi',
      titleEn: 'Game Plays',
      value: metrics.curr.gamePlays,
      delta: calcDeltaPct(metrics.curr.gamePlays, metrics.prev.gamePlays),
      icon: <Gamepad2 className="w-4 h-4 text-sky-700" />,
      spark: sparkUv,
      color: '#0284C7',
    },
    {
      titleVi: 'Bài học hoàn thành',
      titleEn: 'Completed Lessons',
      value: metrics.curr.completedLessons,
      delta: calcDeltaPct(metrics.curr.completedLessons, metrics.prev.completedLessons),
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-700" />,
      spark: sparkUv,
      color: '#059669',
    },
  ];

  return (
    <div className="space-y-6 admin-print-root">
      {/* Top Contextual Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Quản trị Website · Admin Only · {cloudConnected ? 'Kết nối Firebase trực tuyến' : 'Dữ liệu cục bộ'}
              {lastRefreshed ? ` · Cập nhật lúc ${lastRefreshed}` : ''}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
              THỐNG KÊ HOẠT ĐỘNG WEBSITE
            </h2>
            <p className="text-sm italic text-sky-800">
              Website Analytics Dashboard · MATH &amp; VIETNAMESE ADVENTURE · Giáo viên phụ trách: {TEACHER_FULL_NAME}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={includeDemoData}
                onChange={(e) => setIncludeDemoData(e.target.checked)}
                className="w-3.5 h-3.5 accent-amber-600"
              />
              <span>Xem kèm DEMO DATA (30 ngày)</span>
            </label>
            <button
              type="button"
              onClick={() => void loadAnalytics()}
              disabled={loading}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Làm mới</span>
            </button>
            <button
              type="button"
              onClick={() => handleExportReport('summary')}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Xuất Excel</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>In / PDF</span>
            </button>
          </div>
        </div>

        {/* Explicit DEMO DATA transparency banner when enabled */}
        {includeDemoData && (
          <div className="rounded-xl bg-amber-50 border border-amber-300 px-4 py-2.5 text-xs text-amber-950 font-semibold">
            DEMO DATA ĐANG BẬT: Biểu đồ đang kết hợp sự kiện thực tế ({rawEvents.length} bản ghi) cùng bộ dữ liệu minh họa 30 ngày (DEMO DATA) để giáo viên xem trước xu hướng lớp học. Bỏ chọn ô trên để chỉ xem 100% dữ liệu thực tế.
          </div>
        )}

        {/* Global Date Range Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 no-print">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['today', 'Hôm nay'],
                ['7d', '7 ngày'],
                ['30d', '30 ngày'],
                ['this_month', 'Tháng này'],
                ['last_month', 'Tháng trước'],
                ['semester', 'Học kỳ'],
                ['all', 'Tất cả'],
                ['custom', 'Tùy chọn'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setDatePreset(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  datePreset === id
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-50 border border-slate-200 text-slate-700 hover:border-sky-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {datePreset === 'custom' && (
            <div className="flex items-center gap-2 text-xs">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300"
              />
              <span>→</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300"
              />
            </div>
          )}
        </div>
      </div>

      {/* Main 2-Column Workspace: 240px Sidebar + Content Stage */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-3 space-y-1 no-print">
          <p className="px-3 py-2 text-xs font-bold text-slate-500 border-b border-slate-100 mb-1">
            Danh mục Quản trị (10 mục)
          </p>
          <div className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
            {menuItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMenuTab(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-left transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  menuTab === item.id
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </aside>

        <div className="lg:col-span-9 space-y-6 min-w-0">
          {/* 1. OVERVIEW TAB */}
          {menuTab === 'overview' && (
            <div className="space-y-6">
              {/* 10 KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3.5">
                {kpiCards.map((kpi) => (
                  <div
                    key={kpi.titleVi}
                    className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-700 leading-tight">{kpi.titleVi}</p>
                        <p className="text-[11px] italic text-slate-500 truncate">{kpi.titleEn}</p>
                      </div>
                      <span className="shrink-0">{kpi.icon}</span>
                    </div>
                    <div className="flex items-end justify-between gap-2">
                      <div>
                        <p className="text-2xl font-mono font-extrabold text-slate-900 tabular-nums">
                          {kpi.value}
                        </p>
                        <p className="text-[11px] font-mono text-emerald-700 font-semibold mt-0.5">
                          {kpi.delta}
                        </p>
                      </div>
                      <MiniSparkline values={kpi.spark} color={kpi.color} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Alerts & Pedagogical Insights (Section IX) */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    Thông báo &amp; Gợi ý điều chỉnh giảng dạy · Alerts &amp; Insights
                  </h3>
                  <p className="text-xs text-slate-500">
                    Phân tích tự động dựa trên sự kiện học tập thực tế — không đánh giá học sinh chỉ từ số lượt truy cập.
                  </p>
                </div>
                <div className="grid md:grid-cols-2 gap-3.5">
                  {smartAlerts.map((alert, i) => (
                    <div
                      key={i}
                      className={`rounded-xl border p-4 space-y-1 text-sm ${
                        alert.tone === 'amber'
                          ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                          : alert.tone === 'emerald'
                          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                          : 'bg-sky-50/70 border-sky-200 text-sky-950'
                      }`}
                    >
                      <p className="font-bold flex items-center gap-2">
                        {alert.tone === 'amber' ? (
                          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                        )}
                        <span>{alert.title}</span>
                      </p>
                      <p className="text-xs leading-relaxed opacity-90">{alert.body}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Combined Charts Preview */}
              <div className="grid md:grid-cols-2 gap-5">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Xu hướng lượt truy cập · Traffic Trend</h3>
                    <p className="text-xs text-slate-500">So sánh Page Views vs Unique Visitors ({dateWindow.label})</p>
                  </div>
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trafficSeries}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Line type="monotone" dataKey="pageViews" name="Page Views" stroke="#0284C7" strokeWidth={2.5} dot={false} />
                        <Line type="monotone" dataKey="uniqueVisitors" name="Unique Visitors" stroke="#059669" strokeWidth={2.5} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Mức độ sử dụng từng môn học · Subject Usage</h3>
                    <p className="text-xs text-slate-500">Tổng hợp sự kiện theo 5 khu vực học tập chính</p>
                  </div>
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={subjectAnalytics.subjectBarData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                        <Tooltip />
                        <Bar dataKey="views" name="Số lượt" radius={[6, 6, 0, 0]}>
                          {subjectAnalytics.subjectBarData.map((_, idx) => (
                            <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. TRAFFIC TAB */}
          {menuTab === 'traffic' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Biểu đồ lượt truy cập theo thời gian · Traffic Analysis
                    </h3>
                    <p className="text-xs text-slate-500">
                      Phân biệt rõ: Page Views ({metrics.curr.pageViews}) · Unique Visitors ({metrics.curr.visitors}) · Sessions ({metrics.curr.sessions}) · Active Users ({metrics.activeVisitors})
                    </p>
                  </div>
                  <div className="flex gap-1 p-1 bg-slate-100 rounded-lg text-xs font-semibold">
                    {(
                      [
                        ['day', 'Theo ngày'],
                        ['week', 'Theo tuần'],
                        ['month', 'Theo tháng'],
                      ] as const
                    ).map(([g, lbl]) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGranularity(g)}
                        className={`px-3 py-1 rounded-md cursor-pointer ${
                          granularity === g ? 'bg-white text-sky-800 shadow-sm' : 'text-slate-600'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trafficSeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Line type="monotone" dataKey="pageViews" name="Page Views (Lượt xem trang)" stroke="#0284C7" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="uniqueVisitors" name="Unique Visitors (Khách duy nhất)" stroke="#059669" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="sessions" name="Sessions (Phiên truy cập)" stroke="#EA580C" strokeWidth={2} strokeDasharray="4 4" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <strong className="text-sky-800 block">Page Views ({metrics.curr.pageViews})</strong>
                    Tổng số lần các trang hoặc khu vực học tập được mở xem.
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <strong className="text-emerald-800 block">Unique Visitors ({metrics.curr.visitors})</strong>
                    Số người truy cập duy nhất theo mã ẩn danh (không trùng lặp lượt xem).
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <strong className="text-orange-800 block">Sessions ({metrics.curr.sessions})</strong>
                    Số phiên truy cập liên tục trên trình duyệt của người học.
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <strong className="text-slate-900 block">Active Users ({metrics.activeVisitors})</strong>
                    Số người dùng có tương tác trong 5 phút gần nhất.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. REAL-TIME ACTIVITY TAB */}
          {menuTab === 'realtime' && (
            <div className="space-y-6">
              <div className="bg-white border border-emerald-200 rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-emerald-700">Hoạt động ẩn danh thời gian thực · Live Window 5 phút</p>
                    <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
                      AI ĐANG SỬ DỤNG WEBSITE? – REAL-TIME ACTIVITY
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => void loadAnalytics()}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Cập nhật trực tiếp</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 font-mono tabular-nums">
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                    <span className="font-sans text-xs text-emerald-800 block">Phiên đang hoạt động</span>
                    <span className="text-3xl font-extrabold text-slate-900">{metrics.activeSessions}</span>
                  </div>
                  <div className="p-4 rounded-xl bg-sky-50 border border-sky-200">
                    <span className="font-sans text-xs text-sky-800 block">Người đang xem web</span>
                    <span className="text-3xl font-extrabold text-slate-900">{metrics.activeVisitors}</span>
                  </div>
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                    <span className="font-sans text-xs text-amber-800 block">Truy cập 5 phút qua</span>
                    <span className="text-3xl font-extrabold text-slate-900">{metrics.recent5mPageViews}</span>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="font-sans text-xs text-slate-600 block">Tương tác 5 phút qua</span>
                    <span className="text-3xl font-extrabold text-slate-900">{metrics.recent5mInteractions}</span>
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <h4 className="text-sm font-bold text-slate-900">
                    Luồng hoạt động ẩn danh gần đây (Không hiển thị thông tin cá nhân học sinh):
                  </h4>
                  {metrics.activePresence.length === 0 ? (
                    <p className="text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl p-5">
                      Chưa ghi nhận phiên trực tuyến khác trong 5 phút gần nhất. Khi học sinh mở bài học, hoạt động ẩn danh sẽ xuất hiện tại đây.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                      {metrics.activePresence.map((p) => (
                        <div key={p.sessionId} className="px-4 py-3 bg-white flex flex-wrap items-center justify-between gap-2 text-sm">
                          <div className="space-y-0.5">
                            <p className="font-semibold text-slate-900">{p.activityLabel}</p>
                            <p className="text-xs text-slate-500">
                              Khu vực: {p.section} · Vai trò: {p.role} · Thiết bị: {p.deviceType}
                            </p>
                          </div>
                          <span className="text-xs font-mono text-slate-500">
                            {new Date(p.updatedAt).toLocaleTimeString('vi-VN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 4. ENGAGEMENT + DEVICES + ROLES + TABLE TAB */}
          {menuTab === 'engagement' && (
            <div className="space-y-6">
              {/* Sortable Detailed Interaction Table (Section VII) */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Bảng thống kê tương tác chi tiết · Detailed Interaction Table
                    </h3>
                    <p className="text-xs text-slate-500">Tự động thống kê số lượt và tính tỷ lệ % trong khoảng {dateWindow.label}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSortDesc((s) => !s)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowDownUp className="w-3.5 h-3.5" />
                    <span>{sortDesc ? 'Đang xếp: Cao → Thấp' : 'Đang xếp: Thấp → Cao'}</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs text-slate-500">
                        <th className="py-2.5 pr-4">Hoạt động</th>
                        <th className="py-2.5 px-4 text-right">Số lượt</th>
                        <th className="py-2.5 pl-4 text-right">Tỷ lệ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {interactionRows.map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50/70">
                          <td className="py-3 pr-4">
                            <span className="font-semibold text-slate-900">{row.label}</span>
                            <span className="ml-2 text-xs italic text-slate-500">{row.en}</span>
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 tabular-nums">
                            {row.count}
                          </td>
                          <td className="py-3 pl-4 text-right font-mono font-semibold text-sky-800 tabular-nums">
                            {row.pct}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Devices & User Roles Charts (Sections V & VI) */}
              <div className="grid md:grid-cols-2 gap-5">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Thống kê theo Thiết bị · Device Breakdown</h3>
                    <p className="text-xs text-slate-500">Chỉ thống kê tổng hợp trình duyệt &amp; nhóm kích thước màn hình</p>
                  </div>
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={deviceAndRoleStats.devicePie}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={78}
                          paddingAngle={3}
                        >
                          {deviceAndRoleStats.devicePie.map((_, idx) => (
                            <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs text-center pt-2 border-t border-slate-100 font-mono tabular-nums">
                    <div className="p-2 rounded-lg bg-slate-50">
                      <Monitor className="w-4 h-4 mx-auto text-sky-700 mb-1" />
                      <span className="block font-bold">{deviceAndRoleStats.devicePie[0].pct}%</span>
                      <span className="font-sans text-[11px] text-slate-500">Desktop</span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50">
                      <Smartphone className="w-4 h-4 mx-auto text-orange-600 mb-1" />
                      <span className="block font-bold">{deviceAndRoleStats.devicePie[1].pct}%</span>
                      <span className="font-sans text-[11px] text-slate-500">Mobile</span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50">
                      <Tablet className="w-4 h-4 mx-auto text-emerald-700 mb-1" />
                      <span className="block font-bold">{deviceAndRoleStats.devicePie[2].pct}%</span>
                      <span className="font-sans text-[11px] text-slate-500">Tablet</span>
                    </div>
                  </div>
                  <div className="text-xs text-slate-600 space-y-1">
                    <p>
                      <strong>Trình duyệt phổ biến:</strong>{' '}
                      {deviceAndRoleStats.browsers.map(([b, c]) => `${b} (${c})`).join(' · ') || 'Chưa có dữ liệu'}
                    </p>
                    <p>
                      <strong>Nhóm màn hình:</strong>{' '}
                      {deviceAndRoleStats.screens.map(([s, c]) => `${s}: ${c}`).join(' · ') || 'Chưa có dữ liệu'}
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Đối tượng sử dụng · Users by Role</h3>
                    <p className="text-xs text-slate-500">
                      Tài khoản đã đăng nhập: <strong>{deviceAndRoleStats.signedInVisitors}</strong> · Khách ẩn danh:{' '}
                      <strong>{deviceAndRoleStats.anonVisitors}</strong>
                    </p>
                  </div>
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={deviceAndRoleStats.roleChart}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Bar dataKey="visitors" name="Người dùng" fill="#0284C7" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="logins" name="Lượt đăng nhập" fill="#059669" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Task Completion Rate Chart */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                <h3 className="font-bold text-slate-900 text-sm">
                  Biểu đồ mức độ hoàn thành nhiệm vụ · Started vs Completed Tasks
                </h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={subjectAnalytics.taskCompletionData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Bar dataKey="started" name="Lượt bắt đầu" fill="#94A3B8" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="completed" name="Lượt hoàn thành" fill="#059669" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* 5. MATH ANALYTICS TAB */}
          {menuTab === 'math' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5 font-mono tabular-nums">
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Truy cập khu Toán</span>
                  <span className="text-2xl font-extrabold text-sky-800">{subjectAnalytics.math.visits}</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Lượt làm bài tập</span>
                  <span className="text-2xl font-extrabold text-slate-900">{subjectAnalytics.math.exerciseStarts}</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Hoàn thành bài tập</span>
                  <span className="text-2xl font-extrabold text-emerald-700">{subjectAnalytics.math.exerciseCompletes}</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Làm sai &amp; làm lại</span>
                  <span className="text-2xl font-extrabold text-orange-700">{subjectAnalytics.math.wrongAndRetries}</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Trò chơi Toán</span>
                  <span className="text-2xl font-extrabold text-amber-700">{subjectAnalytics.math.mathGames}</span>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <h3 className="font-bold text-slate-900 text-sm">Bài học Toán được xem nhiều nhất</h3>
                  {subjectAnalytics.math.topLessons.length === 0 ? (
                    <p className="text-xs text-slate-500">Chưa có lượt mở bài học Toán trong khoảng thời gian này.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 text-sm">
                      {subjectAnalytics.math.topLessons.map((item) => (
                        <div key={item.label} className="py-2.5 flex justify-between gap-3">
                          <span className="text-slate-800 font-medium">{item.label}</span>
                          <span className="font-mono font-bold text-sky-800">{item.count} lượt</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <h3 className="font-bold text-slate-900 text-sm">Tỷ lệ trả lời đúng theo chủ đề Toán</h3>
                  {subjectAnalytics.math.topicBreakdown.length === 0 ? (
                    <p className="text-xs text-slate-500">Chưa có dữ liệu làm bài tập Toán.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 text-sm">
                      {subjectAnalytics.math.topicBreakdown.slice(0, 6).map((t) => (
                        <div key={t.topic} className="py-2.5 flex items-center justify-between gap-3">
                          <span className="text-slate-800 font-medium truncate">{t.topic}</span>
                          <span className="font-mono text-xs shrink-0">
                            <strong className={t.accuracy < 70 ? 'text-orange-700' : 'text-emerald-700'}>
                              {t.accuracy}%
                            </strong>{' '}
                            ({t.total} lượt)
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 6. VIETNAMESE ANALYTICS TAB */}
          {menuTab === 'vietnamese' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 font-mono tabular-nums">
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Truy cập Tiếng Việt</span>
                  <span className="text-2xl font-extrabold text-orange-700">{subjectAnalytics.vietnamese.visits}</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Luyện đọc (Loa)</span>
                  <span className="text-2xl font-extrabold text-slate-900">{subjectAnalytics.vietnamese.audioReads}</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Bài Đọc hiểu</span>
                  <span className="text-2xl font-extrabold text-sky-700">{subjectAnalytics.vietnamese.readingComp}</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Luyện chính tả</span>
                  <span className="text-2xl font-extrabold text-amber-700">{subjectAnalytics.vietnamese.dictation}</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Luyện viết đoạn</span>
                  <span className="text-2xl font-extrabold text-emerald-700">{subjectAnalytics.vietnamese.writingTasks}</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Hoàn thành bài tập</span>
                  <span className="text-2xl font-extrabold text-emerald-800">{subjectAnalytics.vietnamese.completedExercises}</span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                <h3 className="font-bold text-slate-900 text-sm">Bài đọc Tiếng Việt được xem nhiều nhất</h3>
                {subjectAnalytics.vietnamese.topReadings.length === 0 ? (
                  <p className="text-xs text-slate-500">Chưa có lượt mở bài đọc Tiếng Việt trong khoảng thời gian này.</p>
                ) : (
                  <div className="divide-y divide-slate-100 text-sm">
                    {subjectAnalytics.vietnamese.topReadings.map((r) => (
                      <div key={r.label} className="py-2.5 flex justify-between gap-3">
                        <span className="font-medium text-slate-800">{r.label}</span>
                        <span className="font-mono font-bold text-orange-700">{r.count} lượt</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 7. ENGLISH ANALYTICS TAB */}
          {menuTab === 'english' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 font-mono tabular-nums">
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Lượt xem từ vựng</span>
                  <span className="text-2xl font-extrabold text-emerald-700">{subjectAnalytics.english.vocabViews}</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Lượt nghe phát âm</span>
                  <span className="text-2xl font-extrabold text-sky-700">{subjectAnalytics.english.audioListens}</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Luyện câu song ngữ</span>
                  <span className="text-2xl font-extrabold text-amber-700">{subjectAnalytics.english.bilingualDrills}</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Hoàn thành bài EN</span>
                  <span className="text-2xl font-extrabold text-emerald-800">{subjectAnalytics.english.completedQuizzes}</span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                <h3 className="font-bold text-slate-900 text-sm">Từ vựng &amp; câu lệnh Tiếng Anh được nghe học nhiều nhất</h3>
                {subjectAnalytics.english.topWords.length === 0 ? (
                  <p className="text-xs text-slate-500">Chưa có lượt nghe từ vựng trong khoảng thời gian này.</p>
                ) : (
                  <div className="divide-y divide-slate-100 text-sm">
                    {subjectAnalytics.english.topWords.map((w) => (
                      <div key={w.label} className="py-2.5 flex justify-between gap-3">
                        <span className="font-semibold text-slate-800">{w.label}</span>
                        <span className="font-mono font-bold text-emerald-700">{w.count} lượt nghe</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 8. EXAMS ANALYTICS TAB */}
          {menuTab === 'exams' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 font-mono tabular-nums">
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Bắt đầu làm đề</span>
                  <span className="text-2xl font-extrabold text-sky-800">{subjectAnalytics.exams.starts}</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Đã hoàn thành / nộp bài</span>
                  <span className="text-2xl font-extrabold text-emerald-700">{subjectAnalytics.exams.submits}</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Số lượt làm lại đề</span>
                  <span className="text-2xl font-extrabold text-amber-700">{subjectAnalytics.exams.retries}</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Tỷ lệ nộp bài</span>
                  <span className="text-2xl font-extrabold text-slate-900">
                    {subjectAnalytics.exams.starts > 0
                      ? `${Math.min(100, Math.round((subjectAnalytics.exams.submits / subjectAnalytics.exams.starts) * 100))}%`
                      : '0%'}
                  </span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <h3 className="font-bold text-slate-900 text-sm">Thống kê chi tiết từng đề kiểm tra</h3>
                {subjectAnalytics.exams.topExams.length === 0 ? (
                  <p className="text-xs text-slate-500">Chưa có lượt làm đề trong khoảng thời gian đã chọn.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs text-slate-500">
                          <th className="py-2 pr-4">Tên đề kiểm tra</th>
                          <th className="py-2 px-3 text-right">Bắt đầu</th>
                          <th className="py-2 px-3 text-right">Nộp bài</th>
                          <th className="py-2 px-3 text-right">Làm lại</th>
                          <th className="py-2 pl-3 text-right">Điểm TB</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                        {subjectAnalytics.exams.topExams.map((ex) => (
                          <tr key={ex.label}>
                            <td className="py-2.5 pr-4 font-sans font-semibold text-slate-900">{ex.label}</td>
                            <td className="py-2.5 px-3 text-right">{ex.starts}</td>
                            <td className="py-2.5 px-3 text-right text-emerald-700 font-bold">{ex.submits}</td>
                            <td className="py-2.5 px-3 text-right text-amber-700">{ex.retries}</td>
                            <td className="py-2.5 pl-3 text-right font-bold text-sky-800">{ex.avgScore}/10</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 9. GAMES ANALYTICS TAB */}
          {menuTab === 'games' && (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-3.5 font-mono tabular-nums">
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Lượt bắt đầu chơi</span>
                  <span className="text-2xl font-extrabold text-sky-800">{subjectAnalytics.games.starts}</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Lượt hoàn thành</span>
                  <span className="text-2xl font-extrabold text-emerald-700">{subjectAnalytics.games.completes}</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4">
                  <span className="font-sans text-xs text-slate-500 block">Tỷ lệ hoàn thành</span>
                  <span className="text-2xl font-extrabold text-amber-700">
                    {subjectAnalytics.games.starts > 0
                      ? `${Math.min(100, Math.round((subjectAnalytics.games.completes / subjectAnalytics.games.starts) * 100))}%`
                      : '0%'}
                  </span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <h3 className="font-bold text-slate-900 text-sm">Bảng xếp hạng Trò chơi được yêu thích nhất</h3>
                {subjectAnalytics.games.table.length === 0 ? (
                  <p className="text-xs text-slate-500">Chưa có lượt chơi trò chơi nào trong khoảng thời gian đã chọn.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs text-slate-500">
                          <th className="py-2 pr-4">Trò chơi</th>
                          <th className="py-2 px-3 text-right">Bắt đầu</th>
                          <th className="py-2 px-3 text-right">Hoàn thành</th>
                          <th className="py-2 px-3 text-right">Tỷ lệ %</th>
                          <th className="py-2 pl-3 text-right">TB thời gian</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                        {subjectAnalytics.games.table.map((g) => (
                          <tr key={g.label}>
                            <td className="py-2.5 pr-4 font-sans font-semibold text-slate-900">{g.label}</td>
                            <td className="py-2.5 px-3 text-right">{g.starts}</td>
                            <td className="py-2.5 px-3 text-right text-emerald-700 font-bold">{g.completes}</td>
                            <td className="py-2.5 px-3 text-right text-sky-800">{g.rate}%</td>
                            <td className="py-2.5 pl-3 text-right text-slate-600">{formatEngagementTime(g.avgSec)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 10. REPORTS & PRIVACY TAB */}
          {menuTab === 'reports' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    Xuất Báo Cáo Thống Kê (Excel &amp; PDF) · Export Reports
                  </h3>
                  <p className="text-xs text-slate-500">
                    Đang áp dụng bộ lọc thời gian: <strong>{dateWindow.label}</strong> ·{' '}
                    {includeDemoData ? 'Bao gồm DEMO DATA' : '100% Dữ liệu thực tế'}
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { id: 'daily-traffic', title: 'Báo cáo lượt truy cập theo ngày', desc: 'Page Views, Unique Visitors và Sessions từng ngày.' },
                    { id: 'monthly-traffic', title: 'Báo cáo lượt truy cập theo tháng', desc: 'Tổng hợp xu hướng truy cập hàng tháng.' },
                    { id: 'learning', title: 'Báo cáo hoạt động học tập', desc: 'Thống kê bài học, bài tập, đề thi và trò chơi.' },
                    { id: 'interactions', title: 'Báo cáo mức độ tương tác', desc: 'Bảng chi tiết 6 nhóm tương tác và tỷ lệ %.' },
                    { id: 'subjects', title: 'Báo cáo sử dụng từng môn học', desc: 'So sánh Toán 2, Tiếng Việt 2, Tiếng Anh, Luyện đề.' },
                    { id: 'summary', title: 'Báo cáo tổng hợp toàn website', desc: 'Toàn bộ 10 chỉ số KPI chính trong kỳ lọc.' },
                  ].map((rep) => (
                    <div key={rep.id} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 flex flex-col justify-between gap-4">
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">{rep.title}</h4>
                        <p className="text-xs text-slate-600 mt-1">{rep.desc}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleExportReport(rep.id)}
                          className="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5" />
                          <span>Excel (.xls)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="flex-1 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>PDF / In</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Privacy & Security Policy Notice (Section XI) */}
              <div className="bg-sky-50/60 border border-sky-200 rounded-2xl p-6 space-y-2.5 text-sm text-slate-700">
                <h3 className="font-extrabold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-sky-700" />
                  <span>Chính sách Bảo mật &amp; Quyền riêng tư dữ liệu học tập</span>
                </h3>
                <ul className="space-y-1.5 text-xs sm:text-sm list-disc pl-5">
                  <li>Chỉ tài khoản Giáo viên quản trị được xác thực qua Firebase mới có quyền đọc dữ liệu thống kê.</li>
                  <li>Khách truy cập và hoạt động trực tuyến được định danh bằng mã ẩn danh (<code>v_...</code>); không hiển thị họ tên, email, mật khẩu, số điện thoại hay dữ liệu nhạy cảm của học sinh.</li>
                  <li>Chỉ thu thập sự kiện học tập cần thiết (14 sự kiện chuẩn) nhằm hỗ trợ giáo viên tối ưu bài giảng; không theo dõi nội dung riêng tư trên thiết bị người dùng.</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
