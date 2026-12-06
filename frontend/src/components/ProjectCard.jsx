
import { CalendarDays, ArrowUpRight } from "lucide-react";

export default function ProjectCard({ project }) {
  const projectColor = project.color || "#6366F1";

  return (
    <div className="rounded-2xl border border-white/[0.06] bg-[#111827] p-5 transition hover:border-indigo-500/30">
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04]">
          <div
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: projectColor }}
          />
        </div>

        <ArrowUpRight size={18} className="text-gray-500" />
      </div>

      <h3 className="mt-4 font-semibold">{project.name}</h3>

      <p className="mt-1 min-h-8 text-xs text-gray-500">
        {project.description}
      </p>

      <div className="mt-6">
        <div className="mb-2 flex justify-between text-xs">
          <span className="text-gray-400">Progress</span>
          <span>{project.progress}%</span>
        </div>

        <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${project.progress}%`,
              backgroundColor: projectColor,
            }}
          />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
        <div className="flex -space-x-2">
          {(project.members || []).map((member, index) => (
            <div
              key={`${member}-${index}`}
              className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#111827] bg-slate-700 text-[9px]"
            >
              {member}
            </div>
          ))}

          {(!project.members || project.members.length === 0) && (
            <span className="text-xs text-gray-500">No members</span>
          )}
        </div>

        <span className="flex items-center gap-1.5 text-[11px] text-gray-400">
          <CalendarDays size={13} />
          {project.due}
        </span>
      </div>
    </div>
  );
}
