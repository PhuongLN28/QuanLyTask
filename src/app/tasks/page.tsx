"use client";

import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AppShell from "@/components/app-shell";

type Task = {
  id: number;
  title: string;
  project: string;
  startDateText: string;
  dueDateText: string;
  progress: number;
  projectDescription: string;
  resultDescription?: string;
  status: string;
  assigneeName: string;
  completed: boolean;
};

type TaskForm = {
  title: string;
  project: string;
  startDate: string;
  dueDate: string;
  progress: number;
  projectDescription: string;
  resultDescription: string;
  assigneeName: string;
  status: string;
};

const initialForm: TaskForm = {
  title: "",
  project: "",
  startDate: "",
  dueDate: "",
  progress: 0,
  projectDescription: "",
  resultDescription: "",
  assigneeName: "",
  status: "todo",
};

function TasksContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const q = (searchParams.get("q") || "").toLowerCase();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState<TaskForm>(initialForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<TaskForm>(initialForm);

  async function loadTasks(status = filter) {
    const token = localStorage.getItem("token");
    const res = await fetch(`/api/tasks?status=${status}`, { headers: { Authorization: `Bearer ${token}` } });
    if (res.status === 401) {
      router.replace("/login");
      return;
    }
    setTasks(await res.json());
  }

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }
    loadTasks("all");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  async function addTask(e: FormEvent) {
    e.preventDefault();
    const token = localStorage.getItem("token");
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...form, progress: Number(form.progress) }),
    });
    if (res.ok) {
      setForm(initialForm);
      loadTasks();
    }
  }

  async function toggleComplete(task: Task) {
    const token = localStorage.getItem("token");
    const completed = !task.completed;
    await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ completed, status: completed ? "done" : "todo", progress: completed ? 100 : task.progress }),
    });
    loadTasks();
  }

  function startEdit(task: Task) {
    setEditingId(task.id);
    setEditForm({
      title: task.title,
      project: task.project,
      startDate: task.startDateText,
      dueDate: task.dueDateText,
      progress: task.progress,
      projectDescription: task.projectDescription,
      resultDescription: task.resultDescription || "",
      assigneeName: task.assigneeName,
      status: task.status,
    });
  }

  async function saveEdit(taskId: number) {
    const token = localStorage.getItem("token");
    await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...editForm, progress: Number(editForm.progress), completed: editForm.status === "done" }),
    });
    setEditingId(null);
    loadTasks();
  }

  const shownTasks = useMemo(() => {
    if (!q) return tasks;
    return tasks.filter((t) => [t.title, t.project, t.projectDescription, t.resultDescription || "", t.assigneeName, t.status].join(" ").toLowerCase().includes(q));
  }, [tasks, q]);

  return (
    <AppShell title="Quản lý công việc">
      <div className="space-y-4">
        <form onSubmit={addTask} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4">
            <h2 className="text-lg font-semibold">Tạo task mới</h2>
            <p className="text-sm text-slate-500">Điền đầy đủ thông tin để quản lý tiến độ công việc rõ ràng hơn.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {[
              { key: "title", label: "Tiêu đề task" },
              { key: "project", label: "Tên dự án" },
              { key: "startDate", label: "Ngày bắt đầu", type: "date" },
              { key: "dueDate", label: "Ngày kết thúc", type: "date" },
              { key: "progress", label: "Tiến độ (%)", type: "number" },
              { key: "assigneeName", label: "Nhân viên phụ trách" },
            ].map((f) => (
              <label key={f.key} className="block">
                <span className="mb-1 block text-sm font-medium text-slate-700">{f.label}</span>
                <input
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  type={f.type || "text"}
                  value={String(form[f.key as keyof TaskForm])}
                  onChange={(e) => setForm({ ...form, [f.key]: f.type === "number" ? Number(e.target.value) : e.target.value })}
                  required
                />
              </label>
            ))}

            <label>
              <span className="mb-1 block text-sm font-medium text-slate-700">Trạng thái</span>
              <select className="w-full rounded-lg border border-slate-300 px-3 py-2" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="todo">Đang chờ</option>
                <option value="in_progress">Đang làm</option>
                <option value="done">Hoàn thành</option>
              </select>
            </label>

            <label className="md:col-span-2">
              <span className="mb-1 block text-sm font-medium text-slate-700">Mô tả dự án</span>
              <textarea className="w-full rounded-lg border border-slate-300 px-3 py-2" value={form.projectDescription} onChange={(e) => setForm({ ...form, projectDescription: e.target.value })} rows={3} required />
            </label>

            <label className="md:col-span-2">
              <span className="mb-1 block text-sm font-medium text-slate-700">Mô tả kết quả dự án</span>
              <textarea className="w-full rounded-lg border border-slate-300 px-3 py-2" value={form.resultDescription} onChange={(e) => setForm({ ...form, resultDescription: e.target.value })} rows={3} />
            </label>
          </div>

          <button className="mt-4 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">Thêm task mới</button>
        </form>

        <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
          <span className="text-sm font-medium">Lọc theo trạng thái:</span>
          <select
            value={filter}
            className="rounded-lg border border-slate-300 px-3 py-2"
            onChange={(e) => {
              setFilter(e.target.value);
              loadTasks(e.target.value);
            }}
          >
            <option value="all">Tất cả</option>
            <option value="todo">Đang chờ</option>
            <option value="in_progress">Đang làm</option>
            <option value="done">Hoàn thành</option>
          </select>
        </div>

        <div className="space-y-3">
          {shownTasks.map((task) => (
            <article key={task.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              {editingId === task.id ? (
                <div className="space-y-3">
                  <div className="grid gap-3 md:grid-cols-2">
                    <label>
                      <span className="mb-1 block text-sm font-medium text-slate-700">Tiêu đề task</span>
                      <input className="w-full rounded border px-3 py-2" value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} />
                    </label>
                    <label>
                      <span className="mb-1 block text-sm font-medium text-slate-700">Tên dự án</span>
                      <input className="w-full rounded border px-3 py-2" value={editForm.project} onChange={(e) => setEditForm({ ...editForm, project: e.target.value })} />
                    </label>
                    <label>
                      <span className="mb-1 block text-sm font-medium text-slate-700">Ngày bắt đầu</span>
                      <input className="w-full rounded border px-3 py-2" type="date" value={editForm.startDate} onChange={(e) => setEditForm({ ...editForm, startDate: e.target.value })} />
                    </label>
                    <label>
                      <span className="mb-1 block text-sm font-medium text-slate-700">Ngày kết thúc</span>
                      <input className="w-full rounded border px-3 py-2" type="date" value={editForm.dueDate} onChange={(e) => setEditForm({ ...editForm, dueDate: e.target.value })} />
                    </label>
                    <label>
                      <span className="mb-1 block text-sm font-medium text-slate-700">Tiến độ (%)</span>
                      <input className="w-full rounded border px-3 py-2" type="number" min={0} max={100} value={editForm.progress} onChange={(e) => setEditForm({ ...editForm, progress: Number(e.target.value) })} />
                    </label>
                    <label>
                      <span className="mb-1 block text-sm font-medium text-slate-700">Nhân viên phụ trách</span>
                      <input className="w-full rounded border px-3 py-2" value={editForm.assigneeName} onChange={(e) => setEditForm({ ...editForm, assigneeName: e.target.value })} />
                    </label>
                    <label>
                      <span className="mb-1 block text-sm font-medium text-slate-700">Trạng thái</span>
                      <select className="w-full rounded border px-3 py-2" value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}>
                        <option value="todo">Đang chờ</option>
                        <option value="in_progress">Đang làm</option>
                        <option value="done">Hoàn thành</option>
                      </select>
                    </label>
                  </div>
                  <label>
                    <span className="mb-1 block text-sm font-medium text-slate-700">Mô tả dự án</span>
                    <textarea className="w-full rounded border px-3 py-2" rows={2} value={editForm.projectDescription} onChange={(e) => setEditForm({ ...editForm, projectDescription: e.target.value })} />
                  </label>
                  <label>
                    <span className="mb-1 block text-sm font-medium text-slate-700">Mô tả kết quả dự án</span>
                    <textarea className="w-full rounded border px-3 py-2" rows={2} value={editForm.resultDescription} onChange={(e) => setEditForm({ ...editForm, resultDescription: e.target.value })} />
                  </label>
                  <div className="flex gap-2">
                    <button onClick={() => saveEdit(task.id)} className="rounded bg-blue-600 px-3 py-2 text-sm font-semibold text-white">Lưu cập nhật</button>
                    <button onClick={() => setEditingId(null)} className="rounded bg-slate-200 px-3 py-2 text-sm">Hủy</button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <h2 className="text-lg font-bold">{task.title}</h2>
                    <p className="text-sm text-slate-600">Dự án: {task.project} | Nhân viên: {task.assigneeName} | Trạng thái: {task.status}</p>
                    <p className="text-sm text-slate-600">Bắt đầu: {task.startDateText} | Kết thúc: {task.dueDateText} | Tiến độ: {task.progress}%</p>
                    <p className="mt-2 text-sm"><span className="font-semibold">Mô tả dự án:</span> {task.projectDescription}</p>
                    <p className="mt-1 text-sm"><span className="font-semibold">Mô tả kết quả:</span> {task.resultDescription || "Chưa có"}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => startEdit(task)} className="rounded bg-blue-600 px-3 py-2 text-sm font-semibold text-white">Cập nhật task</button>
                    <button onClick={() => toggleComplete(task)} className="rounded bg-emerald-600 px-3 py-2 text-sm font-semibold text-white">
                      {task.completed ? "Đánh dấu chưa hoàn thành" : "Đánh dấu hoàn thành"}
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

export default function TasksPage() {
  return (
    <Suspense fallback={<div className="p-6">Đang tải dữ liệu...</div>}>
      <TasksContent />
    </Suspense>
  );
}
