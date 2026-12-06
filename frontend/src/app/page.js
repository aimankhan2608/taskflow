
"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  ArrowRight,
  Sparkles,
  CalendarDays,
  TrendingUp,
  RefreshCw,
} from "lucide-react";

import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import StatCard from "@/components/StatCard";
import ProjectCard from "@/components/ProjectCard";
import TaskList from "@/components/TaskList";
import ActivityFeed from "@/components/ActivityFeed";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const formatDate = (date) => {
  if (!date) return "No deadline";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "No deadline";

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "U";

const formatPriority = (priority) => {
  const value = (priority || "medium").toLowerCase();
  return value.charAt(0).toUpperCase() + value.slice(1);
};

const formatStatus = (status) => {
  const labels = {
    pending: "Pending",
    "in-progress": "In Progress",
    completed: "Completed",
  };

  return labels[status] || status || "Pending";
};

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [userName, setUserName] = useState("there");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        window.location.replace("/login");
        return;
      }

      const savedUser = localStorage.getItem("user");

      if (savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser);
          setUserName(parsedUser.name || "there");
        } catch {
          setUserName("there");
        }
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };

      const [projectsResponse, tasksResponse] = await Promise.all([
        fetch(`${API_URL}/api/projects`, { headers }),
        fetch(`${API_URL}/api/tasks`, { headers }),
      ]);

      if (
        projectsResponse.status === 401 ||
        projectsResponse.status === 403 ||
        tasksResponse.status === 401 ||
        tasksResponse.status === 403
      ) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.replace("/login");
        return;
      }

      const projectsData = await projectsResponse.json();
      const tasksData = await tasksResponse.json();

      if (!projectsResponse.ok || !projectsData.success) {
        throw new Error(
          projectsData.message || "Could not load projects."
        );
      }

      if (!tasksResponse.ok || !tasksData.success) {
        throw new Error(tasksData.message || "Could not load tasks.");
      }

      setProjects(Array.isArray(projectsData.projects) ? projectsData.projects : []);
      setTasks(Array.isArray(tasksData.tasks) ? tasksData.tasks : []);
    } catch (err) {
      setError(err.message || "Something went wrong while loading the dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  // Calculate statistics from actual API records.
  const activeTasks = tasks.filter(
    (task) => task.status !== "completed"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  const teamMembers = new Map();

  projects.forEach((project) => {
    if (project.owner?._id) {
      teamMembers.set(String(project.owner._id), project.owner);
    }

    (project.members || []).forEach((member) => {
      if (member?._id) {
        teamMembers.set(String(member._id), member);
      }
    });
  });

  tasks.forEach((task) => {
    (task.assignedTo || []).forEach((member) => {
      if (member?._id) {
        teamMembers.set(String(member._id), member);
      }
    });
  });

  const stats = [
    {
      title: "Total Projects",
      value: projects.length,
      icon: "FolderKanban",
      color: "indigo",
    },
    {
      title: "Active Tasks",
      value: activeTasks,
      icon: "ListTodo",
      color: "blue",
    },
    {
      title: "Completed Tasks",
      value: completedTasks,
      icon: "CheckCircle2",
      color: "green",
    },
    {
      title: "Team Members",
      value: teamMembers.size,
      icon: "Users",
      color: "purple",
    },
  ];

  // Convert database project records into the format ProjectCard expects.
  const recentProjects = projects.slice(0, 6).map((project) => {
    const projectTasks = tasks.filter(
      (task) => String(task.project?._id || task.project) === String(project._id)
    );

    const completed = projectTasks.filter(
      (task) => task.status === "completed"
    ).length;

    const progress = projectTasks.length
      ? Math.round((completed / projectTasks.length) * 100)
      : 0;

    const members = [];

    if (project.owner?.name) {
      members.push(project.owner);
    }

    (project.members || []).forEach((member) => {
      if (
        member?._id &&
        !members.some((existing) => String(existing._id) === String(member._id))
      ) {
        members.push(member);
      }
    });

    return {
      id: project._id,
      name: project.name,
      description: project.description || "No description provided.",
      progress,
      color: project.color || "#6366F1",
      members: members.slice(0, 5).map((member) => getInitials(member.name)),
      due: formatDate(project.dueDate),
    };
  });

  // Convert database task records into the format TaskList expects.
  const recentTasks = tasks.slice(0, 8).map((task) => ({
    id: task._id,
    title: task.title,
    project: task.project?.name || "Unknown project",
    priority: formatPriority(task.priority),
    status: formatStatus(task.status),
    date: formatDate(task.dueDate),
  }));

  return (
    <div className="min-h-screen bg-[#080C18] text-white">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-h-screen lg:pl-[250px]">
        <Header onMenuClick={() => setSidebarOpen(true)} />

        <main className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-9">
          {/* Welcome section */}
          <section className="relative mb-8 overflow-hidden rounded-3xl border border-indigo-400/10 bg-gradient-to-br from-[#171D38] via-[#12182B] to-[#101522] p-6 sm:p-8">
            <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-indigo-600/15 blur-3xl" />
            <div className="pointer-events-none absolute bottom-[-100px] right-1/3 h-48 w-48 rounded-full bg-violet-600/10 blur-3xl" />

            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3 py-1.5 text-xs font-medium text-indigo-300">
                  <Sparkles size={14} />
                  WORKSPACE OVERVIEW
                </div>

                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                  Welcome back, {userName}!
                </h1>

                <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
                  Here's what's happening with your projects.
                  Stay focused, collaborate with your team, and get things done.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                  <span className="flex items-center gap-2">
                    <CalendarDays size={15} className="text-indigo-400" />
                    Your workspace overview
                  </span>

                  <span className="flex items-center gap-2">
                    <TrendingUp size={15} className="text-emerald-400" />
                    Keep your work moving
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => window.location.assign("/projects")}
                className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-500"
              >
                <Plus size={18} />
                New Project
              </button>
            </div>
          </section>

          {/* Error state */}
          {error && (
            <div className="mb-6 flex flex-col gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-rose-300">{error}</p>

              <button
                onClick={loadDashboard}
                className="flex items-center gap-2 self-start text-sm font-medium text-rose-300 hover:text-white"
              >
                <RefreshCw size={15} />
                Try again
              </button>
            </div>
          )}

          {/* Statistics */}
          <section className="mb-10">
            <div className="mb-5">
              <h2 className="text-lg font-semibold">Workspace Statistics</h2>
              <p className="mt-1 text-xs text-slate-500">
                A live overview of your workspace data.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => (
                <StatCard key={stat.title} stat={stat} />
              ))}
            </div>
          </section>

          {/* Projects */}
          <section className="mb-10">
            <div className="mb-5 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">Recent Projects</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Keep track of your team's ongoing work.
                </p>
              </div>

              <button
                type="button"
                onClick={() => window.location.assign("/projects")}
                className="flex shrink-0 items-center gap-2 text-xs font-semibold text-indigo-400 transition hover:text-indigo-300"
              >
                View All <ArrowRight size={15} />
              </button>
            </div>

            {loading ? (
              <div className="rounded-2xl border border-white/[0.06] bg-[#111827] p-8 text-center text-sm text-slate-400">
                Loading projects...
              </div>
            ) : recentProjects.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 bg-[#111827] p-8 text-center">
                <p className="font-medium text-white">No projects yet</p>
                <p className="mt-2 text-sm text-slate-400">
                  Create your first project to see it here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {recentProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            )}
          </section>

          {/* Tasks and activity */}
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">
            <div className="min-w-0 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111827]">
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] p-5">
                <div>
                  <h2 className="font-semibold">Recent Tasks</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Your latest workspace tasks.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => window.location.assign("/tasks")}
                  className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 transition hover:border-indigo-400/40 hover:text-white"
                >
                  View All
                </button>
              </div>

              {loading ? (
                <div className="p-8 text-center text-sm text-slate-400">
                  Loading tasks...
                </div>
              ) : recentTasks.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="font-medium text-white">No tasks yet</p>
                  <p className="mt-2 text-sm text-slate-400">
                    Tasks will appear here once they are created.
                  </p>
                </div>
              ) : (
                <TaskList tasks={recentTasks} />
              )}
            </div>

            <div className="min-w-0 rounded-2xl border border-white/[0.07] bg-[#111827] p-5">
              <div className="mb-6 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold">Recent Activity</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Workspace updates.
                  </p>
                </div>
              </div>

              <ActivityFeed activities={[]} />
            </div>
          </section>

          <footer className="mt-12 flex flex-col justify-between gap-3 border-t border-white/[0.06] py-6 text-xs text-slate-500 sm:flex-row sm:items-center">
            <p>© 2026 TaskFlow. All rights reserved.</p>
            <p>Designed for productive teams.</p>
          </footer>
        </main>
      </div>
    </div>
  );
}
