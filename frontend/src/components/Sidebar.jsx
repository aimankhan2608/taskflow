
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  MessageSquare,
  Users,
  CalendarDays,
  Settings,
  HelpCircle,
  Zap,
  X,
  LogOut,
  ChevronRight,
} from "lucide-react";

const menuItems = [
  { label: "Overview", icon: LayoutDashboard, href: "/" },
  { label: "Projects", icon: FolderKanban, href: "/projects" },
  { label: "My Tasks", icon: CheckSquare, href: "/tasks" },
  { label: "Messages", icon: MessageSquare, href: "/messages" },
  { label: "Team", icon: Users, href: "/team" },
  { label: "Calendar", icon: CalendarDays, href: "/calendar" },
];

export default function Sidebar({ open, onClose }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    onClose?.();
    router.replace("/login");
  };

  return (
    <>
      {open && (
        <button
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[250px] flex-col border-r border-white/[0.07] bg-[#0E1422] px-4 py-6 transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Branding */}
        <div className="mb-9 flex items-center justify-between px-2">
          <Link
            href="/"
            onClick={onClose}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-600/20">
              <Zap size={22} className="text-white" fill="white" />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight">
                Task<span className="text-indigo-400">Flow</span>
              </h1>
              <p className="text-[10px] tracking-wider text-slate-500">
                TEAM WORKSPACE
              </p>
            </div>
          </Link>

          <button
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-400 hover:bg-white/5 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* Workspace label */}
        <div className="mb-3 px-3">
          <p className="text-[10px] font-bold uppercase tracking-[2px] text-slate-500">
            Workspace
          </p>
        </div>

        {/* Main navigation */}
        <nav className="flex-1 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`group relative flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-all ${
                  active
                    ? "bg-indigo-500/15 text-indigo-300"
                    : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                {active && (
                  <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-full bg-indigo-400" />
                )}

                <Icon
                  size={19}
                  className={
                    active
                      ? "text-indigo-400"
                      : "text-slate-500 group-hover:text-slate-300"
                  }
                />

                <span className="flex-1">{item.label}</span>

                {active && (
                  <ChevronRight size={15} className="text-indigo-400" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom navigation */}
        <div className="mt-5 border-t border-white/[0.07] pt-5">
          <Link
            href="/settings"
            onClick={onClose}
            className={`mb-1 flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm transition ${
              pathname.startsWith("/settings")
                ? "bg-indigo-500/15 text-indigo-300"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Settings size={19} />
            Settings
          </Link>

          <button
            type="button"
            className="mb-3 flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
          >
            <HelpCircle size={19} />
            Help & Support
          </button>

          {/* Workspace card */}
          <div className="rounded-2xl border border-indigo-400/10 bg-gradient-to-br from-indigo-500/10 to-violet-500/[0.04] p-4">
            <div className="mb-3 flex items-center gap-2">
              <Zap size={17} className="text-indigo-400" />
              <span className="text-sm font-semibold text-white">
                Your Workspace
              </span>
            </div>

            <p className="mb-3 text-xs leading-5 text-slate-400">
              Keep your projects, tasks and team conversations organized.
            </p>

            <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-2/3 rounded-full bg-indigo-500" />
            </div>

            <p className="mt-2 text-[10px] text-slate-500">
              TaskFlow workspace
            </p>
          </div>

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            className="mt-4 flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
