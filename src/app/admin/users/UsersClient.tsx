"use client";

import { useMemo, useState } from "react";

type User = {
  id: string;
  username: string;
  token: string;
  isActive: boolean;
  trafficLimitBytes: string;
  usedBytes: string;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
};

type Props = {
  initialUsers: User[];
  appUrl: string;
};

const bytesToGb = (bytes: string) => Number(bytes) / 1024 ** 3;
const toDateInput = (iso: string) => iso.slice(0, 10);
const defaultExpiryDate = () =>
  new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

export default function UsersClient({ initialUsers, appUrl }: Props) {
  const [users, setUsers] = useState(initialUsers);
  const [form, setForm] = useState(() => ({
    username: "",
    trafficLimitGb: 10,
    expiresAt: defaultExpiryDate(),
  }));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const totals = useMemo(() => {
    const used = users.reduce((sum, user) => sum + bytesToGb(user.usedBytes), 0);
    const limit = users.reduce(
      (sum, user) => sum + bytesToGb(user.trafficLimitBytes),
      0,
    );

    return { used, limit, active: users.filter((user) => user.isActive).length };
  }, [users]);

  const subUrl = (token: string) => `${appUrl}/sub/${token}?app=xray`;
  const userUrl = (token: string) => `${appUrl}/u/${token}`;

  async function createUser(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const response = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        username: form.username,
        trafficLimitGb: form.trafficLimitGb,
        expiresAt: new Date(form.expiresAt).toISOString(),
      }),
    });
    const data = await response.json();
    setSaving(false);

    if (!response.ok) {
      setError(data.error || "ساخت کاربر ناموفق بود.");
      return;
    }

    setUsers((current) => [data.user, ...current]);
    setForm((current) => ({ ...current, username: "" }));
  }

  async function patchUser(id: string, body: Record<string, unknown>) {
    const response = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "ویرایش کاربر ناموفق بود.");
      return;
    }

    setUsers((current) =>
      current.map((user) => (user.id === id ? data.user : user)),
    );
  }

  async function deleteUser(id: string) {
    const response = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });

    if (!response.ok) {
      setError("حذف کاربر ناموفق بود.");
      return;
    }

    setUsers((current) => current.filter((user) => user.id !== id));
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  }

  return (
    <main className="min-h-screen bg-slate-50 p-5 text-slate-900" dir="rtl">
      <section className="mx-auto max-w-7xl space-y-5">
        <header className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-sm font-bold text-teal-700">BPB Admin</p>
            <h1 className="mt-2 text-2xl font-black">مدیریت کاربران و حجم</h1>
          </div>
          <button
            onClick={logout}
            className="rounded-lg border border-slate-300 px-4 py-2 font-bold"
          >
            خروج
          </button>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          <Metric label="کاربر فعال" value={totals.active.toString()} />
          <Metric label="حجم کل" value={`${totals.limit.toFixed(1)} GB`} />
          <Metric label="مصرف ثبت‌شده" value={`${totals.used.toFixed(1)} GB`} />
        </section>

        <section className="grid gap-5 lg:grid-cols-[360px_1fr]">
          <form
            onSubmit={createUser}
            className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <h2 className="mb-4 text-lg font-black">ساخت کاربر</h2>
            <div className="grid gap-4">
              <label className="grid gap-2 text-sm font-bold text-slate-700">
                نام کاربر
                <input
                  value={form.username}
                  onChange={(event) =>
                    setForm({ ...form, username: event.target.value })
                  }
                  className="h-11 rounded-lg border border-slate-300 px-3 outline-none focus:border-teal-700"
                  required
                />
              </label>
              <label className="grid gap-2 text-sm font-bold text-slate-700">
                حجم GB
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={form.trafficLimitGb}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      trafficLimitGb: Number(event.target.value),
                    })
                  }
                  className="h-11 rounded-lg border border-slate-300 px-3 outline-none focus:border-teal-700"
                />
              </label>
              <label className="grid gap-2 text-sm font-bold text-slate-700">
                تاریخ انقضا
                <input
                  type="date"
                  value={form.expiresAt}
                  onChange={(event) =>
                    setForm({ ...form, expiresAt: event.target.value })
                  }
                  className="h-11 rounded-lg border border-slate-300 px-3 outline-none focus:border-teal-700"
                />
              </label>
              {error && <p className="text-sm font-bold text-red-600">{error}</p>}
              <button
                disabled={saving}
                className="h-11 rounded-lg bg-teal-700 font-bold text-white disabled:opacity-60"
              >
                {saving ? "در حال ساخت..." : "ساخت کاربر"}
              </button>
            </div>
          </form>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-right text-sm">
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    <th className="p-3">کاربر</th>
                    <th className="p-3">وضعیت</th>
                    <th className="p-3">حجم</th>
                    <th className="p-3">مصرف</th>
                    <th className="p-3">انقضا</th>
                    <th className="p-3">لینک‌ها</th>
                    <th className="p-3">حذف</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => {
                    const limitGb = bytesToGb(user.trafficLimitBytes);
                    const usedGb = bytesToGb(user.usedBytes);
                    const percent = Math.min(100, (usedGb / limitGb) * 100);

                    return (
                      <tr key={user.id} className="border-t border-slate-200">
                        <td className="p-3 font-bold">{user.username}</td>
                        <td className="p-3">
                          <button
                            onClick={() =>
                              patchUser(user.id, { isActive: !user.isActive })
                            }
                            className={`rounded-lg px-3 py-2 font-bold ${
                              user.isActive
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {user.isActive ? "فعال" : "غیرفعال"}
                          </button>
                        </td>
                        <td className="p-3">
                          <input
                            type="number"
                            min="0.1"
                            step="0.1"
                            defaultValue={limitGb.toFixed(1)}
                            onBlur={(event) =>
                              patchUser(user.id, {
                                trafficLimitGb: Number(event.target.value),
                              })
                            }
                            className="h-10 w-24 rounded-lg border border-slate-300 px-2"
                          />
                        </td>
                        <td className="p-3">
                          <div className="grid gap-2">
                            <input
                              type="number"
                              min="0"
                              step="0.1"
                              defaultValue={usedGb.toFixed(1)}
                              onBlur={(event) =>
                                patchUser(user.id, {
                                  usedGb: Number(event.target.value),
                                })
                              }
                              className="h-10 w-24 rounded-lg border border-slate-300 px-2"
                            />
                            <div className="h-2 w-32 overflow-hidden rounded-full bg-slate-200">
                              <span
                                className="block h-full bg-teal-700"
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          <input
                            type="date"
                            defaultValue={toDateInput(user.expiresAt)}
                            onBlur={(event) =>
                              patchUser(user.id, {
                                expiresAt: new Date(event.target.value).toISOString(),
                              })
                            }
                            className="h-10 rounded-lg border border-slate-300 px-2"
                          />
                        </td>
                        <td className="p-3">
                          <div className="flex flex-wrap gap-2">
                            <CopyButton text={subUrl(user.token)} label="Sub" />
                            <CopyButton text={userUrl(user.token)} label="User" />
                            <a
                              href={userUrl(user.token)}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-lg border border-slate-300 px-3 py-2 font-bold"
                            >
                              باز
                            </a>
                          </div>
                        </td>
                        <td className="p-3">
                          <button
                            onClick={() => deleteUser(user.id)}
                            className="rounded-lg bg-red-600 px-3 py-2 font-bold text-white"
                          >
                            حذف
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!users.length && (
                <p className="p-8 text-center font-bold text-slate-500">
                  هنوز کاربری ساخته نشده است.
                </p>
              )}
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-bold text-slate-500">{label}</p>
      <strong className="mt-2 block text-2xl font-black">{value}</strong>
    </div>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1200);
      }}
      className="rounded-lg border border-slate-300 px-3 py-2 font-bold"
    >
      {copied ? "کپی شد" : label}
    </button>
  );
}
