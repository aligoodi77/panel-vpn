"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    setLoading(false);

    if (!response.ok) {
      setError("نام کاربری یا رمز عبور اشتباه است.");
      return;
    }

    router.push("/admin/users");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <label className="grid gap-2 text-sm font-bold text-slate-700">
        نام کاربری
        <input
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          className="h-11 rounded-lg border border-slate-300 px-3 outline-none focus:border-teal-700"
        />
      </label>
      <label className="grid gap-2 text-sm font-bold text-slate-700">
        رمز عبور
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="h-11 rounded-lg border border-slate-300 px-3 outline-none focus:border-teal-700"
        />
      </label>
      {error && <p className="text-sm font-bold text-red-600">{error}</p>}
      <button
        disabled={loading}
        className="h-11 rounded-lg bg-teal-700 px-4 font-bold text-white disabled:opacity-60"
      >
        {loading ? "در حال ورود..." : "ورود"}
      </button>
    </form>
  );
}
