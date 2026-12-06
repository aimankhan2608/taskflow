
"use client";

import { Check, CheckCheck } from "lucide-react";

export default function MessageBubble({ message, currentUserId }) {
  const isMine =
    String(message.sender?._id || message.sender) ===
    String(currentUserId);

  const senderName =
    message.sender?.name || "Team member";

  const time = message.createdAt
    ? new Date(message.createdAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  const isRead =
    Array.isArray(message.readBy) &&
    message.readBy.some(
      (id) => String(id?._id || id) !== String(message.sender?._id || message.sender)
    );

  return (
    <div className={`flex w-full ${isMine ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[78%] ${isMine ? "items-end" : "items-start"} flex flex-col`}>
        {!isMine && (
          <span className="mb-1 ml-1 text-[11px] font-medium text-indigo-300">
            {senderName}
          </span>
        )}

        <div
          className={`rounded-2xl px-4 py-3 shadow-sm ${
            isMine
              ? "rounded-br-md bg-indigo-600 text-white"
              : "rounded-bl-md border border-white/10 bg-[#20202d] text-gray-100"
          }`}
        >
          <p className="whitespace-pre-wrap break-words text-sm leading-6">
            {message.content}
          </p>
        </div>

        <div className="mt-1 flex items-center gap-1.5 px-1">
          <span className="text-[10px] text-gray-500">{time}</span>

          {isMine && (
            isRead ? (
              <CheckCheck size={13} className="text-sky-400" />
            ) : (
              <Check size={13} className="text-gray-500" />
            )
          )}
        </div>
      </div>
    </div>
  );
}
