import { redirect } from "next/navigation";
import { getAdminFromCookie } from "@/lib/auth";
import LoginForm from "./LoginForm";

export default async function AdminLoginPage() {
  const admin = await getAdminFromCookie();

  if (admin) {
    redirect("/admin/users");
  }

  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-5" dir="rtl">
      <section className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <p className="text-sm font-bold text-teal-700">Admin</p>
          <h1 className="mt-2 text-2xl font-black">ورود به پنل BPB</h1>
        </div>
        <LoginForm />
      </section>
    </main>
  );
}
