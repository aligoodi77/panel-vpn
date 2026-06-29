import { redirect } from "next/navigation";
import { getAdminFromCookie } from "@/lib/auth";
import { serializeUser } from "@/lib/json";
import { prisma } from "@/lib/prisma";
import { appUrl } from "@/lib/public-url";
import UsersClient from "./UsersClient";

export default async function AdminUsersPage() {
  const admin = await getAdminFromCookie();

  if (!admin) {
    redirect("/admin/login");
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <UsersClient initialUsers={users.map(serializeUser)} appUrl={appUrl()} />
  );
}
