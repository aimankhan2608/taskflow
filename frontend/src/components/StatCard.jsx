
import {
  FolderKanban,
  ListTodo,
  CheckCircle2,
  Users,
  Database,
} from "lucide-react";

const icons = {
  FolderKanban,
  ListTodo,
  CheckCircle2,
  Users,
};

const styles = {
  indigo: "bg-indigo-500/10 text-indigo-400",
  blue: "bg-blue-500/10 text-blue-400",
  green: "bg-emerald-500/10 text-emerald-400",
  purple: "bg-purple-500/10 text-purple-400",
};

export default function StatCard({ stat }) {
  const Icon = icons[stat.icon] || Database;

  return (
    <div className="rounded-2xl border border-white/[0.06] bg-[#111827] p-5 transition hover:-translate-y-1 hover:border-indigo-500/30">
      <div className="flex items-center justify-between">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${
            styles[stat.color] || styles.indigo
          }`}
        >
          <Icon size={21} />
        </div>

        <span className="rounded-lg bg-indigo-500/10 px-2 py-1 text-xs text-indigo-300">
          Live data
        </span>
      </div>

      <div className="mt-5">
        <p className="text-sm text-gray-400">{stat.title}</p>
        <h2 className="mt-1 text-3xl font-bold">{stat.value}</h2>
      </div>
    </div>
  );
}
