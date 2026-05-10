"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AppShell from "@/components/app-shell";

type Task = {
  id: number;
  title: string;
  project: string;
  assigneeName: string;
  dueDate: string;
  status: string;
};

type Stats = {
  total: number;
  done: number;
  pending: number;
  overdue: number;
  todayTasks: Task[];
};

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const q = (searchParams.get("q") || "").toLowerCase();

  const [stats, setStats] = useState<Stats | null>(null);
  const [showAllNames, setShowAllNames] = useState(false);
  const [allTasks, setAllTasks] = useState<Task[]>([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }

    fetch("/api/stats", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setStats(d));

    fetch("/api/tasks", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : []))
      .then(setAllTasks);
  }, [router]);

  const filteredToday = useMemo(() => {
    if (!stats) return [];
    if (!q) return stats.todayTasks;
    return stats.todayTasks.filter((t) => [t.title, t.project, t.assigneeName, t.status].join(" ").toLowerCase().includes(q));
  }, [stats, q]);

  const filteredAll = useMemo(() => {
    if (!q) return allTasks;
    return allTasks.filter((t) => [t.title, t.project, t.assigneeName, t.status].join(" ").toLowerCase().includes(q));
  }, [allTasks, q]);

  if (!stats) return <div className="p-6">Đang tải dữ liệu...</div>;

  const chartData = [
    { label: "Done", value: stats.done, color: "#16a34a" },
    { label: "Processing", value: stats.pending, color: "#f59e0b" },
    { label: "Overdue", value: stats.overdue, color: "#ef4444" },
  ];
  const maxValue = Math.max(1, ...chartData.map((i) => i.value));
  const pie = `conic-gradient(#16a34a 0 ${Math.max(1, (stats.done / Math.max(1, stats.total)) * 360)}deg, #f59e0b ${Math.max(1, (stats.done / Math.max(1, stats.total)) * 360)}deg ${Math.max(1, ((stats.done + stats.pending) / Math.max(1, stats.total)) * 360)}deg, #ef4444 ${Math.max(1, ((stats.done + stats.pending) / Math.max(1, stats.total)) * 360)}deg 360deg)`;

  return (
    <AppShell title="Thống kê công việc">
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {[["Tổng công việc", stats.total], ["Đã hoàn thành", stats.done], ["Đang chờ", stats.pending], ["Quá hạn", stats.overdue]].map(([label, value]) => (
            <div key={String(label)} className="rounded-2xl bg-white p-5 shadow-sm">
              <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <section className="rounded-2xl bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold">Biểu đồ trạng thái task</h2>
            <div className="mt-4 space-y-3">
              {chartData.map((item) => (
                <div key={item.label}>
                  <div className="mb-1 flex justify-between text-sm"><span>{item.label}</span><span>{item.value}</span></div>
                  <div className="h-3 rounded-full bg-slate-100">
                    <div className="h-3 rounded-full" style={{ width: `${(item.value / maxValue) * 100}%`, backgroundColor: item.color }} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold">Tỷ lệ hoàn thành</h2>
            <div className="mt-4 flex items-center gap-6">
              <div className="h-36 w-36 rounded-full" style={{ background: pie }} />
              <div className="space-y-2 text-sm">
                <p><span className="mr-2 inline-block h-2 w-2 rounded-full bg-green-600" />Done: {stats.done}</p>
                <p><span className="mr-2 inline-block h-2 w-2 rounded-full bg-amber-500" />Processing: {stats.pending}</p>
                <p><span className="mr-2 inline-block h-2 w-2 rounded-full bg-red-500" />Overdue: {stats.overdue}</p>
              </div>
            </div>
          </section>
        </div>

        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Danh sách công việc hôm nay</h2>
            <button className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white" onClick={() => setShowAllNames((v) => !v)}>
              Show tên task các ngày
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {filteredToday.length === 0 && <p className="text-slate-500">Không có task phù hợp bộ lọc tìm kiếm.</p>}
            {filteredToday.map((task) => (
              <div key={task.id} className="rounded-xl border border-slate-200 p-4">
                <p className="font-semibold">{task.title}</p>
                <p className="text-sm text-slate-600">Dự án: {task.project} | Nhân viên: {task.assigneeName} | Trạng thái: {task.status}</p>
              </div>
            ))}
          </div>

          {showAllNames && (
            <div className="mt-5 border-t border-slate-200 pt-4">
              <h3 className="font-semibold">Tên task theo các ngày của nhân viên</h3>
              <div className="mt-3 max-h-64 space-y-2 overflow-auto">
                {filteredAll.map((t) => (
                  <p key={t.id} className="text-sm">[{new Date(t.dueDate).toLocaleDateString("vi-VN")}] {t.assigneeName}: {t.title}</p>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="p-6">Đang tải dữ liệu...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
