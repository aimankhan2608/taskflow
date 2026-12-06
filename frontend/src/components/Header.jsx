
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";

import {
  Search,
  Bell,
  Menu,
  ChevronDown,
  User,
  Settings,
  LogOut,
} from "lucide-react";

const pageInfo = {
  "/": {
    title: "Dashboard",
    description: "Manage your workspace and projects",
  },
  "/messages": {
    title: "Messages",
    description: "Stay connected with your team",
  },
  "/projects": {
    title: "Projects",
    description: "Organize and manage your projects",
  },
  "/tasks": {
    title: "My Tasks",
    description: "Track your work and deadlines",
  },
  "/team": {
    title: "Team",
    description: "Collaborate with your teammates",
  },
  "/calendar": {
    title: "Calendar",
    description: "Manage schedules and deadlines",
  },
  "/settings": {
    title: "Settings",
    description: "Manage your account preferences",
  },
};

export default function Header({ onMenuClick }) {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [search, setSearch] = useState("");

  const currentPage =
    pageInfo[pathname] ||
    Object.entries(pageInfo).find(
      ([path]) => path !== "/" && pathname.startsWith(`${path}/`)
    )?.[1] || {
      title: "TaskFlow",
      description: "Your team workspace",
    };

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch {
      setUser(null);
    }
  }, []);

  const displayName = user?.name || "Saim Khan";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.replace("/login");
  };

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-white/[0.07] bg-[#080C18]/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">

      {/* Left */}
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <button
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold tracking-tight sm:text-lg">
            {currentPage.title}
          </h1>
          <p className="hidden text-xs text-slate-500 sm:block">
            {currentPage.description}
          </p>
        </div>
      </div>

      {/* Right */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">

        {/* Search */}
        <div className="hidden items-center gap-2 rounded-xl border border-white/[0.07] bg-[#111827] px-3 py-2.5 transition focus-within:border-indigo-500/50 sm:flex">
          <Search size={16} className="text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            aria-label="Search"
            className="w-24 bg-transparent text-xs outline-none placeholder:text-slate-600 md:w-40"
          />
          <span className="hidden rounded border border-white/10 px-1.5 py-0.5 text-[9px] text-slate-500 md:block">
            Search
          </span>
        </div>

        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          title="Notifications"
          className="relative rounded-xl p-2.5 text-slate-400 transition hover:bg-white/5 hover:text-white"
        >
          <Bell size={19} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-[#080C18] bg-indigo-500" />
        </button>

        {/* Profile */}
        <div className="relative border-l border-white/10 pl-3 sm:pl-4">
          <button
            type="button"
            onClick={() => setProfileOpen(!profileOpen)}
            aria-expanded={profileOpen}
            className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-white/5"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow-lg shadow-indigo-600/20">
              {initials || "TF"}
            </div>

            <div className="hidden text-left sm:block">
              <p className="max-w-28 truncate text-xs font-semibold text-white">
                {displayName}
              </p>
              <p className="text-[10px] text-slate-500">
                {user?.role || "Workspace member"}
              </p>
            </div>

            <ChevronDown
              size={15}
              className="hidden text-slate-500 sm:block"
            />
          </button>

          {profileOpen && (
            <>
              <button
                aria-label="Close profile menu"
                className="fixed inset-0 z-40 cursor-default"
                onClick={() => setProfileOpen(false)}
              />

              <div className="absolute right-0 top-14 z-50 w-52 rounded-xl border border-white/10 bg-[#151D2D] p-2 shadow-2xl">
                <div className="border-b border-white/[0.07] px-3 py-3">
                  <p className="truncate text-sm font-semibold">
                    {displayName}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {user?.email || "TaskFlow account"}
                  </p>
                </div>

                <Link
                  href="/settings"
                  onClick={() => setProfileOpen(false)}
                  className="mt-2 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white"
                >
                  <User size={16} />
                  My Profile
                </Link>

                <Link
                  href="/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white"
                >
                  <Settings size={16} />
                  Settings
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10"
                >
                  <LogOut size={16} />
                  Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
