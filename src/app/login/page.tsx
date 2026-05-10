"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.message || "Đăng nhập thất bại.");
      return;
    }

    const data = await res.json();
    localStorage.setItem("token", data.token);
    localStorage.setItem("fullName", data.user.fullName);
    router.replace("/dashboard");
  }

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
      <form onSubmit={onSubmit} className="w-full max-w-md bg-white rounded-xl p-8 shadow">
        <h1 className="text-2xl font-bold text-slate-900">QL Task - Đăng nhập</h1>
        <p className="mt-2 text-sm text-slate-500">Tài khoản mặc định: admin/admin</p>
        <div className="mt-6 space-y-4">
          <input className="w-full border rounded-lg p-3" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Tài khoản" />
          <input className="w-full border rounded-lg p-3" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mật khẩu" />
        </div>
        {error && <p className="mt-3 text-red-600 text-sm">{error}</p>}
        <button className="mt-6 w-full rounded-lg bg-blue-600 text-white p-3 font-semibold">Đăng nhập</button>
      </form>
    </main>
  );
}
