import QRCode from "qrcode";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { subscriptionUrl } from "@/lib/public-url";
import { formatGb } from "@/lib/traffic";

type PageProps = {
  params: Promise<{ token: string }>;
};

export default async function UserPage({ params }: PageProps) {
  const { token } = await params;
  const user = await prisma.user.findUnique({ where: { token } });

  if (!user) {
    notFound();
  }

  const sub = subscriptionUrl(user.token);
  const qr = await QRCode.toDataURL(sub, {
    margin: 1,
    width: 260,
    color: {
      dark: "#0f172a",
      light: "#ffffff",
    },
  });
  // This server page intentionally evaluates current subscription state per request.
  // eslint-disable-next-line react-hooks/purity
  const expired = user.expiresAt.getTime() <= Date.now();
  const finished = user.usedBytes >= user.trafficLimitBytes;
  const isAvailable = user.isActive && !expired && !finished;
  const percent = Math.min(
    100,
    (Number(user.usedBytes) / Number(user.trafficLimitBytes)) * 100,
  );

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-900" dir="rtl">
      <section className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-teal-700">اشتراک VPN</p>
            <h1 className="mt-2 text-2xl font-black">{user.username}</h1>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-sm font-black ${
              isAvailable
                ? "bg-emerald-100 text-emerald-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {isAvailable ? "فعال" : "غیرفعال"}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Info label="حجم کل" value={`${formatGb(user.trafficLimitBytes)} GB`} />
          <Info label="مصرف" value={`${formatGb(user.usedBytes)} GB`} />
          <Info
            label="انقضا"
            value={new Intl.DateTimeFormat("fa-IR").format(user.expiresAt)}
          />
        </div>

        <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-200">
          <span
            className="block h-full bg-teal-700"
            style={{ width: `${percent}%` }}
          />
        </div>

        <div className="mt-6 grid gap-5 rounded-lg bg-slate-100 p-5 sm:grid-cols-[280px_1fr]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qr}
            alt="Subscription QR Code"
            width={260}
            height={260}
            className="rounded-lg bg-white p-3"
          />
          <div className="grid content-center gap-3">
            <p className="font-bold">لینک subscription اختصاصی</p>
            <code className="block break-all rounded-lg bg-white p-3 text-left text-xs leading-6">
              {sub}
            </code>
            <a
              href={sub}
              className="rounded-lg bg-teal-700 px-4 py-3 text-center font-bold text-white"
            >
              باز کردن subscription
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 p-4">
      <p className="text-sm font-bold text-slate-500">{label}</p>
      <strong className="mt-1 block">{value}</strong>
    </div>
  );
}
