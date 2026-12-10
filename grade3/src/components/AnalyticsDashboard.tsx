import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  BarChart3,
  BookOpen,
  Download,
  FileCheck2,
  FileSpreadsheet,
  Gamepad2,
  Globe2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TEACHER_IDENTITY } from '../constants/branding';
import { AnalyticsEvent, ExamAttempt, StudentProgress } from '../types';
import { exportTableToExcel, exportTableToPdf } from '../utils/exporters';

interface AnalyticsDashboardProps {
  realEvents: AnalyticsEvent[];
  progress: StudentProgress;
  attempts: ExamAttempt[];
}

type AnalyticsTab =
  | 'overview'
  | 'traffic'
  | 'live'
  | 'engagement'
  | 'math'
  | 'vietnamese'
  | 'english'
  | 'exams'
  | 'games'
  | 'reports';

type TimeFilter = 'today' | '7d' | '30d' | 'all';

const PIE_COLORS = ['#0284c7', '#f59e0b', '#10b981', '#6366f1', '#f43f5e'];

function buildDemoEvents(): AnalyticsEvent[] {
  const now = Date.now();
  const day = 86400000;
  const specs: Partial<AnalyticsEvent>[] = [
    { type: 'session_start', role: 'student', device: 'desktop', browser: 'Chrome', section: 'home', subject: 'general' },
    { type: 'page_view', role: 'student', device: 'desktop', browser: 'Chrome', section: 'math', subject: 'math', itemTitle: 'Bài 9: Bảng nhân 6, bảng chia 6' },
    { type: 'lesson_view', role: 'student', device: 'tablet', browser: 'Safari', section: 'math', subject: 'math', itemTitle: 'Bài 18: Góc, góc vuông, góc không vuông' },
    { type: 'exercise_complete', role: 'student', device: 'desktop', browser: 'Chrome', section: 'math', subject: 'math', itemTitle: 'Bài 9: Bảng nhân 6', isCorrect: true, score: 10 },
    { type: 'lesson_view', role: 'student', device: 'mobile', browser: 'Safari', section: 'vietnamese', subject: 'vietnamese', itemTitle: 'Bài 1: Ngày gặp lại' },
    { type: 'exercise_complete', role: 'student', device: 'tablet', browser: 'Chrome', section: 'vietnamese', subject: 'vietnamese', itemTitle: 'Luyện từ và câu', isCorrect: true, score: 8 },
    { type: 'vocabulary_listen', role: 'student', device: 'desktop', browser: 'Edge', section: 'english', subject: 'english', itemTitle: 'Multiplication' },
    { type: 'audio_play', role: 'student', device: 'mobile', browser: 'Chrome', section: 'english', subject: 'english', itemTitle: 'Open your book' },
    { type: 'game_start', role: 'student', device: 'tablet', browser: 'Safari', section: 'games', subject: 'math', itemTitle: 'MULTIPLICATION RACE' },
    { type: 'game_complete', role: 'student', device: 'tablet', browser: 'Safari', section: 'games', subject: 'math', itemTitle: 'MULTIPLICATION RACE', score: 6 },
    { type: 'exam_start', role: 'student', device: 'desktop', browser: 'Chrome', section: 'exams', subject: 'math', itemTitle: 'Đề Toán HK1 – Đề số 1' },
    { type: 'exam_submit', role: 'student', device: 'desktop', browser: 'Chrome', section: 'exams', subject: 'math', itemTitle: 'Đề Toán HK1 – Đề số 1', score: 8.5 },
    { type: 'parent_activity', role: 'parent', device: 'mobile', browser: 'Safari', section: 'parent', subject: 'general', itemTitle: 'Xác nhận bài tập tối' },
    { type: 'task_complete', role: 'student', device: 'desktop', browser: 'Chrome', section: 'daily', subject: 'general', itemTitle: 'Thử thách mỗi ngày' },
  ];
  const out: AnalyticsEvent[] = [];
  for (let d = 6; d >= 0; d -= 1) {
    specs.forEach((sp, i) => {
      out.push({
        id: `demo_${d}_${i}`,
        type: sp.type || 'page_view',
        timestamp: new Date(now - d * day - i * 1800000).toISOString(),
        visitorId: `vis_demo_${(i % 5) + 1}`,
        sessionId: `ses_demo_${d}_${i % 4}`,
        role: sp.role || 'student',
        device: sp.device || 'desktop',
        browser: sp.browser || 'Chrome',
        screenBucket: sp.device === 'mobile' ? '< 640px (Mobile)' : sp.device === 'tablet' ? '640–1023px (Tablet)' : '1440px+ (Desktop)',
        section: sp.section,
        subject: sp.subject,
        itemTitle: sp.itemTitle,
        score: sp.score,
        isCorrect: sp.isCorrect,
        durationSec: 120 + i * 35,
        isDemo: true,
      });
    });
  }
  return out;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  realEvents,
  progress,
  attempts,
}) => {
  const [activeTab, setActiveTab] = useState<AnalyticsTab>('overview');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('7d');
  const [includeDemo, setIncludeDemo] = useState(false);
  const [sortAsc, setSortAsc] = useState(false);

  const demoEvents = useMemo(() => buildDemoEvents(), []);

  const events = useMemo(() => {
    const base = includeDemo ? [...demoEvents, ...realEvents] : realEvents;
    const now = Date.now();
    const cutoff =
      timeFilter === 'today'
        ? now - 86400000
        : timeFilter === '7d'
        ? now - 7 * 86400000
        : timeFilter === '30d'
        ? now - 30 * 86400000
        : 0;
    return base.filter((e) => new Date(e.timestamp).getTime() >= cutoff);
  }, [realEvents, demoEvents, includeDemo, timeFilter]);

  const metrics = useMemo(() => {
    const uniqueVisitors = new Set(events.map((e) => e.visitorId)).size;
    const uniqueSessions = new Set(events.map((e) => e.sessionId)).size;
    const pageViews = events.filter((e) => e.type === 'page_view').length;
    const audioPlays = events.filter((e) => e.type === 'audio_play' || e.type === 'vocabulary_listen').length;
    const gamePlays = events.filter((e) => e.type === 'game_start' || e.type === 'game_complete').length;
    const examSubmits = events.filter((e) => e.type === 'exam_submit').length;
    const mathEvents = events.filter((e) => e.subject === 'math').length;
    const vnEvents = events.filter((e) => e.subject === 'vietnamese').length;
    const enEvents = events.filter((e) => e.subject === 'english').length;
    const recentLiveSessions = new Set(
      events
        .filter((e) => Date.now() - new Date(e.timestamp).getTime() <= 15 * 60 * 1000)
        .map((e) => e.sessionId)
    ).size;

    // Daily trend data
    const dayMap: Record<string, { date: string; visits: number; interactions: number }> = {};
    events.forEach((e) => {
      const d = e.timestamp.slice(5, 10);
      if (!dayMap[d]) dayMap[d] = { date: d, visits: 0, interactions: 0 };
      if (e.type === 'page_view' || e.type === 'session_start') dayMap[d].visits += 1;
      else dayMap[d].interactions += 1;
    });
    const dailySeries = Object.values(dayMap).sort((a, b) => a.date.localeCompare(b.date));

    // Device breakdown
    const devCounts = { desktop: 0, tablet: 0, mobile: 0 };
    events.forEach((e) => {
      devCounts[e.device] = (devCounts[e.device] || 0) + 1;
    });
    const deviceSeries = [
      { name: 'Máy tính (Desktop)', value: devCounts.desktop },
      { name: 'Máy tính bảng (Tablet)', value: devCounts.tablet },
      { name: 'Điện thoại (Mobile)', value: devCounts.mobile },
    ].filter((d) => d.value > 0);

    // Role breakdown
    const roleCounts: Record<string, number> = {};
    events.forEach((e) => {
      roleCounts[e.role] = (roleCounts[e.role] || 0) + 1;
    });
    const roleSeries = Object.entries(roleCounts).map(([name, value]) => ({ name, value }));

    // Top content table
    const itemMap: Record<string, { title: string; subject: string; count: number }> = {};
    events.forEach((e) => {
      if (!e.itemTitle) return;
      if (!itemMap[e.itemTitle]) {
        itemMap[e.itemTitle] = { title: e.itemTitle, subject: e.subject || 'general', count: 0 };
      }
      itemMap[e.itemTitle].count += 1;
    });
    const topItems = Object.values(itemMap).sort((a, b) => (sortAsc ? a.count - b.count : b.count - a.count));

    return {
      uniqueVisitors,
      uniqueSessions,
      pageViews,
      audioPlays,
      gamePlays,
      examSubmits,
      mathEvents,
      vnEvents,
      enEvents,
      recentLiveSessions,
      dailySeries,
      deviceSeries,
      roleSeries,
      topItems,
    };
  }, [events, sortAsc]);

  const sidebarItems: { id: AnalyticsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: '1. Tổng quan', icon: BarChart3 },
    { id: 'traffic', label: '2. Lượt truy cập', icon: Users },
    { id: 'live', label: '3. Trực tuyến', icon: Activity },
    { id: 'engagement', label: '4. Tương tác học tập', icon: BookOpen },
    { id: 'math', label: '5. Thống kê Toán', icon: BarChart3 },
    { id: 'vietnamese', label: '6. Thống kê Tiếng Việt', icon: BookOpen },
    { id: 'english', label: '7. Thống kê Tiếng Anh', icon: Globe2 },
    { id: 'exams', label: '8. Thống kê Luyện đề', icon: FileCheck2 },
    { id: 'games', label: '9. Thống kê Trò chơi', icon: Gamepad2 },
    { id: 'reports', label: '10. Xuất báo cáo (6)', icon: Download },
  ];

  const exportReport = (kind: string, format: 'excel' | 'pdf') => {
    const title = `BÁO CÁO ${kind.toUpperCase()} – ${TEACHER_IDENTITY.websiteName}`;
    const headers = ['Thời gian', 'Sự kiện', 'Vai trò', 'Thiết bị', 'Chuyên mục', 'Nội dung'];
    const rows = events.slice(-200).map((e) => [
      e.timestamp.slice(0, 16).replace('T', ' '),
      e.type,
      e.role,
      e.device,
      e.section || '-',
      e.itemTitle || '-',
    ]);
    if (format === 'excel') {
      exportTableToExcel(kind, title, headers, rows, `Thong_Ke_${kind}_Co_Tan_Thi_Diep.xlsx`);
    } else {
      exportTableToPdf(title, headers, rows, `Thong_Ke_${kind}_Co_Tan_Thi_Diep.pdf`);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header + Filters */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-sky-700">
            Khu vực Giáo viên & Quản trị viên · Giáo viên phụ trách: {TEACHER_IDENTITY.fullNameUpper}
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">
            THỐNG KÊ HOẠT ĐỘNG WEBSITE
          </h1>
          <p className="text-xs italic text-sky-700">
            Website Activity Analytics — Real 14-event telemetry ({realEvents.length} sự kiện thật đã ghi nhận)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['today', '7d', '30d', 'all'] as TimeFilter[]).map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => setTimeFilter(tf)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${
                timeFilter === tf ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tf === 'today' ? 'Hôm nay' : tf === '7d' ? '7 ngày' : tf === '30d' ? '30 ngày' : 'Tất cả'}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setIncludeDemo((v) => !v)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-bold cursor-pointer ${
              includeDemo
                ? 'border-amber-400 bg-amber-100 text-amber-950'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {includeDemo ? 'Đang bật DEMO DATA (Tắt)' : 'Xem thử với DEMO DATA'}
          </button>
        </div>
      </div>

      {includeDemo && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs font-semibold text-amber-950 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
          <span>
            <b>DEMO DATA MODE:</b> Biểu đồ hiện đang trộn dữ liệu minh họa 7 ngày cùng {realEvents.length} sự kiện thật của bạn để xem trước giao diện báo cáo. Tắt nút trên để chỉ xem 100% số liệu thật.
          </span>
        </div>
      )}

      {/* 10-Sidebar Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-3 space-y-1">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="mt-4 pt-3 border-t border-slate-100 px-2 text-[11px] text-slate-500 flex items-start gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>Bảo mật trẻ em: Mã hóa ẩn danh Visitor ID, không thu thập dữ liệu nhạy cảm.</span>
          </div>
        </aside>

        <div className="lg:col-span-9 space-y-6">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {[
              { label: 'Tổng sự kiện', val: events.length, sub: includeDemo ? 'Gồm DEMO DATA' : 'Dữ liệu thật' },
              { label: 'Lượt xem trang', val: metrics.pageViews, sub: `${metrics.uniqueSessions} phiên học` },
              { label: 'Nghe phát âm EN', val: metrics.audioPlays, sub: 'TTS & Vocabulary' },
              { label: 'Đang hoạt động (15p)', val: metrics.recentLiveSessions, sub: `${metrics.uniqueVisitors} thiết bị ẩn danh` },
            ].map((k, i) => (
              <div key={i} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="text-xs font-semibold text-slate-500">{k.label}</div>
                <div className="mt-1 text-2xl font-extrabold text-slate-900 font-mono-num">{k.val}</div>
                <div className="text-[11px] text-slate-400">{k.sub}</div>
              </div>
            ))}
          </div>

          {/* Charts for Overview / Traffic / Subject tabs */}
          {activeTab !== 'reports' && activeTab !== 'live' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              <div className="xl:col-span-7 rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-sm font-extrabold text-slate-900 mb-3">
                  Xu hướng truy cập & Tương tác học tập theo ngày
                </h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={metrics.dailySeries.length ? metrics.dailySeries : [{ date: 'Hôm nay', visits: 1, interactions: 1 }]}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="visits" name="Truy cập" stroke="#0284c7" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="interactions" name="Tương tác" stroke="#f59e0b" strokeWidth={2.5} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="xl:col-span-5 rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-sm font-extrabold text-slate-900 mb-3">
                  Phân bố Thiết bị truy cập (Device)
                </h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={metrics.deviceSeries.length ? metrics.deviceSeries : [{ name: 'Desktop', value: 1 }]}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label
                      >
                        {(metrics.deviceSeries.length ? metrics.deviceSeries : [{ name: 'Desktop', value: 1 }]).map((_, idx) => (
                          <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="xl:col-span-12 rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-sm font-extrabold text-slate-900 mb-3">
                  Hoạt động theo môn học & Chuyên mục
                </h3>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[
                        { name: 'Toán 3', value: metrics.mathEvents },
                        { name: 'Tiếng Việt 3', value: metrics.vnEvents },
                        { name: 'Tiếng Anh A1', value: metrics.enEvents },
                        { name: 'Trò chơi (12)', value: metrics.gamePlays },
                        { name: 'Luyện đề', value: metrics.examSubmits + attempts.length },
                      ]}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="value" name="Lượt tương tác" fill="#0284c7" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* Live Anonymized Activity Feed */}
          {activeTab === 'live' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-base font-extrabold text-slate-900">
                Dòng hoạt động trực tuyến ẩn danh (Real-Time Feed)
              </h3>
              <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto text-xs">
                {events
                  .slice()
                  .reverse()
                  .slice(0, 30)
                  .map((e) => (
                    <div key={e.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono-num font-bold text-sky-700">{e.type}</span>
                        <span className="mx-2 text-slate-300">·</span>
                        <span className="font-semibold text-slate-800">{e.itemTitle || e.section || 'Trang chủ'}</span>
                        {e.isDemo && <span className="ml-2 text-amber-700 font-bold">[DEMO]</span>}
                      </div>
                      <div className="font-mono-num text-slate-500">
                        {e.role} · {e.device}/{e.browser} · {e.timestamp.slice(11, 19)}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Sortable Top Content Table */}
          {activeTab !== 'reports' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900">
                  Bảng xếp hạng nội dung được học nhiều nhất
                </h3>
                <button
                  type="button"
                  onClick={() => setSortAsc((v) => !v)}
                  className="text-xs font-bold text-sky-700 hover:underline cursor-pointer"
                >
                  Sắp xếp: {sortAsc ? 'Tăng dần ↑' : 'Giảm dần ↓'}
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase">
                    <tr>
                      <th className="px-3 py-2">Bài học / Hoạt động</th>
                      <th className="px-3 py-2">Môn / Khu vực</th>
                      <th className="px-3 py-2 text-right">Lượt tương tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {metrics.topItems.slice(0, 10).map((row, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-2 font-semibold text-slate-900">{row.title}</td>
                        <td className="px-3 py-2 text-slate-600">{row.subject}</td>
                        <td className="px-3 py-2 text-right font-mono-num font-bold text-sky-700">{row.count}</td>
                      </tr>
                    ))}
                    {metrics.topItems.length === 0 && (
                      <tr>
                        <td colSpan={3} className="px-3 py-4 text-center text-slate-400">
                          Hãy học vài bài hoặc bật DEMO DATA để xem bảng xếp hạng nội dung.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6 Exportable Reports Tab */}
          {activeTab === 'reports' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Xuất 6 Báo cáo Thống kê Chuẩn (Đóng dấu Giáo viên {TEACHER_IDENTITY.fullNameUpper})
                </h3>
                <p className="text-xs text-slate-500">
                  Mọi file Excel (.xlsx) và PDF (.pdf) đều tự động chèn tên Giáo viên phụ trách: TÁN THỊ DIỆP.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  { key: 'TongQuan', label: '1. Báo cáo Tổng quan hoạt động Website' },
                  { key: 'TruyCap', label: '2. Báo cáo Lượt truy cập & Thiết bị' },
                  { key: 'Toan3', label: '3. Báo cáo Tiến độ & Tương tác Toán 3' },
                  { key: 'TiengViet3', label: '4. Báo cáo Đọc hiểu & Viết Tiếng Việt 3' },
                  { key: 'LuyenDe', label: '5. Báo cáo Kết quả Exam Master Grade 3' },
                  { key: 'TroChoi_TiengAnh', label: '6. Báo cáo 12 Trò chơi & Nghe Tiếng Anh A1' },
                ].map((r) => (
                  <div
                    key={r.key}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="text-sm font-bold text-slate-900">{r.label}</div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => exportReport(r.key, 'excel')}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        <FileSpreadsheet className="h-3.5 w-3.5" />
                        <span>Excel (.xlsx)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => exportReport(r.key, 'pdf')}
                        className="inline-flex items-center gap-1 rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>PDF (.pdf)</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Teaching Insights Alert Box */}
          <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-4 text-xs text-slate-700">
            <b className="text-sky-900">Gợi ý sư phạm tự động cho cô Tán Thị Diệp:</b> Học sinh hiện đã hoàn thành{' '}
            <b className="font-mono-num">{progress.completedMathLessons.length}/44</b> bài Toán,{' '}
            <b className="font-mono-num">{progress.completedVnLessons.length}/32</b> bài Tiếng Việt và{' '}
            <b className="font-mono-num">{attempts.length}</b> đề thi thử. Khuyến nghị giao thêm bài luyện nghe phát âm tiếng Anh A1 và đề Toán HK1 số 1–3 cho nhóm học sinh cần củng cố.
          </div>
        </div>
      </div>
    </div>
  );
};
