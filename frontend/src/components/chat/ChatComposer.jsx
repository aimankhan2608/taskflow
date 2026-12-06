
"use client";

import { useState } from "react";
import { Send, Smile, Paperclip } from "lucide-react";

export default function ChatComposer({
  onSendMessage,
  onTyping,
  disabled = false,
}) {
  const [message, setMessage] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    const content = message.trim();

    if (!content || disabled) return;

    onSendMessage(content);
    setMessage("");
  };

  const handleChange = (event) => {
    setMessage(event.target.value);
    onTyping?.();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-white/10 bg-[#151520] p-4"
    >
      <div className="flex items-end gap-3 rounded-2xl border border-white/10 bg-[#20202d] p-2 transition focus-within:border-indigo-500/50">
        <button
          type="button"
          disabled
          title="Attachments coming soon"
          className="mb-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-gray-500"
        >
          <Paperclip size={19} />
        </button>

        <textarea
          value={message}
          onChange={handleChange}
          disabled={disabled}
          placeholder={
            disabled ? "Connecting..." : "Write a message..."
          }
          rows={1}
          maxLength={5000}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              handleSubmit(event);
            }
          }}
          className="max-h-32 min-h-10 flex-1 resize-none bg-transparent py-2 text-sm text-white outline-none placeholder:text-gray-500"
        />

        <button
          type="button"
          disabled
          title="Emoji support coming soon"
          className="mb-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-gray-500"
        >
          <Smile size={19} />
        </button>

        <button
          type="submit"
          disabled={!message.trim() || disabled}
          className="mb-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Send size={17} />
        </button>
      </div>

      <p className="mt-2 text-center text-[10px] text-gray-600">
        Press Enter to send · Shift + Enter for a new line
      </p>
    </form>
  );
}
