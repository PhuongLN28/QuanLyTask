"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FormEvent, ReactNode, useState } from "react";

type Props = {
  title: string;
  children: ReactNode;
};

export default function AppShell({ title, children }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");

  function onSearch(e: FormEvent) {
    e.preventDefault();
    const query = new URLSearchParams(params.toString());
    if (q.trim()) query.set("q", q.trim());
    else query.delete("q");
    router.push(`${pathname}?${query.toString()}`);
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("fullName");
    router.replace("/login");
  }

  const links = [
    { href: "/dashboard", label: "Thống kê" },
    { href: "/tasks", label: "Quản lý task" },
  ];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="mx-auto flex max-w-[1400px] gap-4 p-4 md:p-6">
        <aside className="hidden md:flex md:w-64 md:flex-col rounded-2xl bg-slate-900 text-slate-100 p-4">
          <h2 className="text-lg font-bold">QL Task</h2>
          <p className="mt-1 text-xs text-slate-300">Jira-like Workspace</p>
          <nav className="mt-6 space-y-2">
            {links.map((link) => {
              const active = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`block rounded-lg px-3 py-2 text-sm ${
                    active ? "bg-blue-500 text-white" : "text-slate-200 hover:bg-slate-800"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <button
            onClick={logout}
            className="mt-auto rounded-lg border border-slate-600 px-3 py-2 text-sm hover:bg-slate-800"
          >
            Đăng xuất
          </button>
        </aside>

        <div className="flex-1 space-y-4">
          <header className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <h1 className="text-xl md:text-2xl font-bold">{title}</h1>
              <form onSubmit={onSearch} className="flex gap-2">
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Tìm kiếm nhanh task, dự án, nhân viên..."
                  className="w-full md:w-80 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
                  Tìm
                </button>
              </form>
            </div>
            <div className="mt-3 flex gap-2 md:hidden">
              {links.map((link) => (
                <Link key={link.href} href={link.href} className="rounded-lg bg-slate-100 px-3 py-2 text-sm">
                  {link.label}
                </Link>
              ))}
              <button onClick={logout} className="ml-auto rounded-lg bg-slate-200 px-3 py-2 text-sm">
                Đăng xuất
              </button>
            </div>
          </header>

          {children}
        </div>
      </div>
    </div>
  );
}
