
"use client";

import { useEffect, useRef } from "react";
import {
  Hash,
  Users,
  MoreVertical,
  Phone,
  Video,
  MessageCircle,
} from "lucide-react";

import MessageBubble from "./MessageBubble";
import ChatComposer from "./ChatComposer";

export default function ChatWindow({
  conversation,
  messages = [],
  currentUserId,
  typingUsers = [],
  onSendMessage,
  onTyping,
  onStopTyping,
  onMarkRead,
  connectionStatus = "connected",
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  useEffect(() => {
    if (conversation?._id) {
      onMarkRead?.(conversation._id);
    }
  }, [conversation?._id, messages.length, onMarkRead]);

  if (!conversation) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-[#151520] px-6 text-center">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-indigo-500/20 bg-indigo-500/10">
          <MessageCircle size={34} className="text-indigo-400" />
        </div>

        <h2 className="text-xl font-bold text-white">
          Your conversations, all in one place
        </h2>

        <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
          Select a conversation from the sidebar to start chatting with your team.
        </p>
      </div>
    );
  }

  const isProject = conversation.type === "project";
  const isGroup = conversation.type === "group";

  const participants = conversation.participants || [];

  const title =
    conversation.name ||
    participants
      .filter((person) => String(person?._id) !== String(currentUserId))
      .map((person) => person?.name)
      .join(", ") ||
    "Conversation";

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#151520]">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
            {isProject ? (
              <Hash size={20} />
            ) : (
              <Users size={20} />
            )}
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold text-white">
              {title}
            </h2>

            <p className="mt-0.5 text-xs text-gray-500">
              {connectionStatus === "connected"
                ? `${participants.length} members`
                : "Connecting to chat..."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            disabled
            title="Voice calls coming soon"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500"
          >
            <Phone size={17} />
          </button>

          <button
            disabled
            title="Video calls coming soon"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500"
          >
            <Video size={18} />
          </button>

          <button
            disabled
            title="More options coming soon"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500"
          >
            <MoreVertical size={18} />
          </button>
        </div>
      </header>

      {/* Messages */}
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-6">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <MessageCircle size={28} className="mb-3 text-gray-600" />
            <p className="text-sm font-medium text-gray-300">
              No messages yet
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Send the first message to get things started.
            </p>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble
              key={message._id || message.id}
              message={message}
              currentUserId={currentUserId}
            />
          ))
        )}

        {typingUsers.length > 0 && (
          <div className="text-xs text-indigo-300">
            {typingUsers.join(", ")} typing...
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <ChatComposer
        onSendMessage={onSendMessage}
        onTyping={onTyping}
        onStopTyping={onStopTyping}
        disabled={connectionStatus !== "connected"}
      />
    </div>
  );
}
