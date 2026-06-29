import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-900" dir="rtl">
      <section className="mx-auto grid max-w-5xl gap-8 rounded-xl border border-slate-200 bg-white p-8 shadow-sm md:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          <span className="text-sm font-bold text-teal-700">BPB Real Panel</span>
          <h1 className="text-3xl font-black leading-relaxed md:text-5xl">
            پنل واقعی مدیریت subscription، quota و کاربر
          </h1>
          <p className="leading-8 text-slate-600">
            لینک اصلی BPB پشت بک‌اند مخفی می‌ماند. کاربر فقط لینک اختصاصی خودش را
            دریافت می‌کند و بک‌اند قبل از برگشت subscription، وضعیت، تاریخ انقضا
            و حجم را بررسی می‌کند.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/login"
              className="rounded-lg bg-teal-700 px-5 py-3 font-bold text-white"
            >
              ورود ادمین
            </Link>
            <Link
              href="/admin/users"
              className="rounded-lg border border-slate-300 px-5 py-3 font-bold"
            >
              مدیریت کاربران
            </Link>
          </div>
        </div>
        <div className="grid content-center gap-3 rounded-lg bg-slate-100 p-5">
          {["Next.js API", "PostgreSQL + Prisma", "JWT Admin Auth", "BPB Proxy"].map(
            (item) => (
              <div key={item} className="rounded-lg bg-white p-4 font-bold shadow-sm">
                {item}
              </div>
            ),
          )}
        </div>
      </section>
    </main>
  );
}
