
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Users,
  MessageCircle,
  Hash,
} from "lucide-react";

export default function ConversationList({
  conversations = [],
  activeConversation,
  onSelectConversation,
  onNewConversation,
}) {
  const [search, setSearch] = useState("");

  const filteredConversations = useMemo(() => {
    return conversations.filter((conversation) => {
      const participants = conversation.participants || [];

      const otherParticipants = participants.filter(
        (person) => person?._id !== conversation.currentUserId
      );

      const title =
        conversation.name ||
        otherParticipants.map((person) => person?.name).join(", ") ||
        "Conversation";

      return title.toLowerCase().includes(search.toLowerCase());
    });
  }, [conversations, search]);

  const getConversationTitle = (conversation) => {
    if (conversation.name) return conversation.name;

    const participants = conversation.participants || [];

    const others = participants.filter(
      (person) => person?._id !== conversation.currentUserId
    );

    return others.map((person) => person?.name).join(", ") || "Direct message";
  };

  const getLastMessage = (conversation) => {
    const message = conversation.lastMessage;

    if (!message) return "Start a conversation";

    return message.content || "Attachment";
  };

  const getTime = (conversation) => {
    const date =
      conversation.lastMessage?.createdAt ||
      conversation.updatedAt;

    if (!date) return "";

    return new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getInitials = (name) => {
    return (name || "T")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  return (
    <aside className="flex h-full min-h-0 flex-col border-r border-white/10 bg-[#11111b]">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-5">
        <div>
          <h2 className="text-xl font-bold text-white">Messages</h2>
          <p className="mt-1 text-xs text-gray-500">
            Your team conversations
          </p>
        </div>

        <button
          onClick={onNewConversation}
          title="New conversation"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-500"
        >
          <Plus size={19} />
        </button>
      </div>

      {/* Search */}
      <div className="px-4 pb-4">
        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3">
          <Search size={17} className="shrink-0 text-gray-500" />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search conversations..."
            className="h-10 w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-500"
          />
        </div>
      </div>

      {/* Conversation count */}
      <div className="flex items-center justify-between px-5 pb-3">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
          Recent conversations
        </span>

        <span className="text-xs text-gray-500">
          {filteredConversations.length}
        </span>
      </div>

      {/* Conversation list */}
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {filteredConversations.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <MessageCircle
              size={28}
              className="mx-auto mb-3 text-gray-600"
            />

            <p className="text-sm font-medium text-gray-300">
              No conversations found
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Start a new conversation with your team.
            </p>
          </div>
        ) : (
          filteredConversations.map((conversation) => {
            const selected =
              activeConversation?._id === conversation._id;

            const title = getConversationTitle(conversation);

            const isProject = conversation.type === "project";
            const isGroup = conversation.type === "group";

            const participants = conversation.participants || [];

            const otherParticipants = participants.filter(
              (person) => person?._id !== conversation.currentUserId
            );

            const online = otherParticipants.some(
              (person) => person?.isOnline
            );

            return (
              <button
                key={conversation._id}
                onClick={() => onSelectConversation(conversation)}
                className={`mb-1 flex w-full items-center gap-3 rounded-xl p-3 text-left transition ${
                  selected
                    ? "border border-indigo-500/20 bg-indigo-500/10"
                    : "border border-transparent hover:bg-white/[0.04]"
                }`}
              >
                {/* Avatar */}
                <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white">
                  {isProject ? (
                    <Hash size={20} />
                  ) : isGroup ? (
                    <Users size={20} />
                  ) : (
                    getInitials(title)
                  )}

                  {!isGroup && !isProject && online && (
                    <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#11111b] bg-emerald-400" />
                  )}
                </div>

                {/* Details */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`truncate text-sm font-semibold ${
                        selected ? "text-white" : "text-gray-200"
                      }`}
                    >
                      {title}
                    </span>

                    <span className="shrink-0 text-[10px] text-gray-500">
                      {getTime(conversation)}
                    </span>
                  </div>

                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p className="truncate text-xs text-gray-500">
                      {getLastMessage(conversation)}
                    </p>

                    {selected && (
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Bottom information */}
      <div className="border-t border-white/10 px-5 py-4">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Team messaging
          <span className="ml-auto">TaskFlow</span>
        </div>
      </div>
    </aside>
  );
}
