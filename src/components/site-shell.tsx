"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  CalendarDays,
  Compass,
  LayoutDashboard,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Users,
  UserRound,
  BriefcaseBusiness,
} from "lucide-react";
import type { UserRole } from "@prisma/client";
import { signOutAction } from "@/app/actions/auth";
import { FormSubmitButton } from "@/components/form-submit-button";

type SiteUser = { id: string; name: string; email: string; role: UserRole };

const navigation: Record<UserRole, { label: string; href: string; icon: typeof LayoutDashboard }[]> = {
  STUDENT: [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "Find mentors", href: "/mentors", icon: Compass },
    { label: "Find students", href: "/students", icon: Users },
    { label: "Friends", href: "/friends", icon: MessageCircle },
    { label: "Study groups", href: "/groups", icon: Users },
    { label: "My bookings", href: "/bookings", icon: CalendarDays },
    { label: "Notifications", href: "/notifications", icon: Bell },
    { label: "My profile", href: "/profile", icon: UserRound },
  ],
  MENTOR: [
    { label: "Mentor workspace", href: "/mentor/dashboard", icon: LayoutDashboard },
    { label: "My profile", href: "/mentor/dashboard#profile", icon: UserRound },
    { label: "My services", href: "/mentor/dashboard#services", icon: BriefcaseBusiness },
    { label: "Booking requests", href: "/mentor/dashboard#requests", icon: CalendarDays },
    { label: "Availability", href: "/mentor/dashboard#availability", icon: CalendarDays },
    { label: "Notifications", href: "/notifications", icon: Bell },
  ],
  ADMIN: [
    { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "User management", href: "/admin/dashboard#accounts", icon: Users },
    { label: "Groups", href: "/admin/dashboard#groups", icon: Compass },
    { label: "Bookings", href: "/admin/dashboard#bookings", icon: CalendarDays },
    { label: "Reports", href: "/admin/dashboard#reports", icon: ShieldCheck },
  ],
};

function NavigationLinks({
  user,
  pathname,
  currentHash,
  onHashNavigate,
  mobile = false,
}: {
  user: SiteUser;
  pathname: string;
  currentHash: string;
  onHashNavigate: (hash: string) => void;
  mobile?: boolean;
}) {
  return (
    <nav aria-label="Main navigation" className={mobile ? "flex min-w-max gap-1 px-4 pb-3" : "space-y-1"}>
      {navigation[user.role].map(({ label, href, icon: Icon }) => {
        const [path] = href.split("#");
        const hash = href.split("#")[1] ?? "";
        const isCurrent = hash
          ? pathname === path && currentHash === hash
          : !currentHash && (pathname === path || pathname.startsWith(`${path}/`));
        const activeClass = mobile
          ? "bg-[#e8eefb] font-semibold text-[#315dc8]"
          : "bg-white/12 font-semibold text-white";
        const inactiveClass = mobile
          ? "font-medium text-slate-600 transition hover:bg-slate-100 hover:text-[#142544]"
          : "font-medium text-slate-300 transition hover:bg-white/8 hover:text-white";
        return (
          <Link
            key={href}
            href={href}
            aria-current={isCurrent ? (hash ? "location" : "page") : undefined}
            onClick={(event) => {
              if (hash) onHashNavigate(hash);
              if (mobile) event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
            }}
            className={`${mobile ? "shrink-0 rounded-lg px-3 py-2 text-xs" : "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm"} ${isCurrent ? activeClass : inactiveClass}`}
          >
            <Icon size={17} aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function SiteShell({ user, children }: { user: SiteUser | null; children: React.ReactNode }) {
  const pathname = usePathname();
  const [currentHash, setCurrentHash] = useState("");

  useEffect(() => {
    const updateHash = () => setCurrentHash(window.location.hash.slice(1));
    updateHash();
    window.addEventListener("hashchange", updateHash);
    return () => window.removeEventListener("hashchange", updateHash);
  }, [pathname]);

  if (!user) return <>{children}</>;

  const initials = user.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  return (
    <div className="min-h-screen bg-[#f4f7fb] lg:flex">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-[#101c33] px-4 py-6 text-white lg:flex">
        <Link href={user.role === "ADMIN" ? "/admin/dashboard" : user.role === "MENTOR" ? "/mentor/dashboard" : "/dashboard"} className="flex items-center gap-3 px-2">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#dce7ff] text-[#244b9e]"><Sparkles size={20} /></span>
          <span className="text-xl font-bold tracking-tight">bridge</span>
        </Link>
        <p className="mb-3 mt-10 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Workspace</p>
        <NavigationLinks user={user} pathname={pathname} currentHash={currentHash} onHashNavigate={setCurrentHash} />
        <div className="mt-auto rounded-2xl border border-white/10 bg-white/5 p-3">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#dce7ff] text-sm font-bold text-[#244b9e]">{initials}</span>
            <span className="min-w-0"><span className="block truncate text-sm font-semibold">{user.name}</span><span className="block text-xs capitalize text-slate-400">{user.role.toLowerCase()}</span></span>
          </div>
          <form action={signOutAction}><FormSubmitButton pendingText="Signing out…" className="mt-3 w-full rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white">Sign out</FormSubmitButton></form>
        </div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Link href={user.role === "ADMIN" ? "/admin/dashboard" : user.role === "MENTOR" ? "/mentor/dashboard" : "/dashboard"} className="flex items-center gap-2 font-bold text-[#101c33]"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#e8eefb] text-[#315dc8]"><Sparkles size={17} /></span>bridge</Link>
          <div className="flex items-center gap-2"><span className="max-w-32 truncate text-xs font-semibold text-slate-600">{user.name}</span><form action={signOutAction}><FormSubmitButton pendingText="Signing out…" className="rounded-lg px-2 py-1 text-xs font-semibold text-[#315dc8]">Sign out</FormSubmitButton></form></div>
        </div>
        <div className="mobile-nav-scroll overflow-x-auto"><NavigationLinks user={user} pathname={pathname} currentHash={currentHash} onHashNavigate={setCurrentHash} mobile /></div>
      </header>

      <div className="min-w-0 flex-1 lg:ml-64">{children}</div>
    </div>
  );
}
