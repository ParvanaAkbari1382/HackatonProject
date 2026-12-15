import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, roleHome } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function NotificationsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role === "ADMIN") redirect(roleHome(user.role));
  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: [{ readAt: "asc" }, { createdAt: "desc" }],
    take: 50,
  });

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-5 py-10">
      <a href="/dashboard" className="text-sm font-semibold text-[#315dc8]">← Dashboard</a>
      <h1 className="mt-5 text-3xl font-semibold text-slate-900">Notifications</h1>
      <div className="mt-6 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white px-5">
        {notifications.map((notification) => <Link key={notification.id} href={notification.href} className={`block py-4 ${notification.readAt ? "opacity-60" : ""}`}><p className="font-semibold text-slate-800">{notification.title}</p><p className="mt-1 text-sm text-slate-500">{notification.message}</p><p className="mt-1 text-xs text-slate-400">{notification.createdAt.toLocaleString()}</p></Link>)}
        {notifications.length === 0 && <p className="py-8 text-center text-sm text-slate-500">You’re all caught up. New friend and booking updates will appear here.</p>}
      </div>
    </main>
  );
}
