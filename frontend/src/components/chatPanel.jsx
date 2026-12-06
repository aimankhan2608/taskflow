
"use client";

import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:5000";

export default function ChatPanel() {
  const [username, setUsername] = useState("Saim");
  const [roomId, setRoomId] = useState("taskflow-general");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [connected, setConnected] = useState(false);

  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      autoConnect: true,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    socket.on("receive_message", (newMessage) => {
      setMessages((previous) => [...previous, newMessage]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  const joinRoom = () => {
    if (!socketRef.current?.connected || !roomId.trim()) return;

    setMessages([]);

    socketRef.current.emit("join_room", {
      roomId: roomId.trim(),
      username: username.trim() || "Guest",
    });
  };

  const sendMessage = (e) => {
    e.preventDefault();

    if (!message.trim() || !socketRef.current?.connected) return;

    socketRef.current.emit("send_message", {
      roomId: roomId.trim(),
      message,
    });

    setMessage("");
  };

  return (
    <div className="flex flex-col h-[600px] overflow-hidden rounded-2xl border border-white/10 bg-[#15151f] text-white">
      <div className="flex items-center justify-between border-b border-white/10 p-4">
        <div>
          <h2 className="text-lg font-semibold">Team Chat</h2>
          <p className="text-xs text-gray-400">
            Real-time TaskFlow messaging
          </p>
        </div>

        <span className={`text-xs ${connected ? "text-green-400" : "text-red-400"}`}>
          {connected ? "● Connected" : "● Disconnected"}
        </span>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-white/10 p-3">
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Your name"
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#20202c] p-2 text-sm outline-none"
        />

        <input
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          placeholder="Room ID"
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#20202c] p-2 text-sm outline-none"
        />

        <button
          onClick={joinRoom}
          disabled={!connected}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm disabled:opacity-50"
        >
          Join
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 && (
          <p className="mt-20 text-center text-sm text-gray-500">
            Join a room and send your first message.
          </p>
        )}

        {messages.map((item) => (
          <div key={item.id} className="max-w-[85%] rounded-xl bg-[#252536] p-3">
            <p className="mb-1 text-xs font-semibold text-indigo-400">
              {item.sender}
            </p>
            <p className="break-words text-sm">{item.message}</p>
            <p className="mt-2 text-right text-[10px] text-gray-500">
              {new Date(item.timestamp).toLocaleTimeString()}
            </p>
          </div>
        ))}

        <div ref={bottomRef} />
      </div>

      <form onSubmit={sendMessage} className="flex gap-2 border-t border-white/10 p-3">
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write a message..."
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#20202c] px-4 py-3 text-sm outline-none focus:border-indigo-500"
        />

        <button
          type="submit"
          disabled={!connected || !message.trim()}
          className="rounded-xl bg-indigo-600 px-5 text-sm font-medium disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
}
