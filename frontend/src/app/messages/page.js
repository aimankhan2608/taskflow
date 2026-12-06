
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { connectSocket, disconnectSocket } from "@/lib/socket";
import { MessageCircle, RefreshCw } from "lucide-react";

import ConversationList from "@/components/chat/ConversationList";
import ChatWindow from "@/components/chat/ChatWindow";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function MessagesPage() {
  const [token, setToken] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState("connecting");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const socketRef = useRef(null);
  const activeConversationRef = useRef(null);

  // Keep the active conversation available to socket listeners
  useEffect(() => {
    activeConversationRef.current = activeConversation;
  }, [activeConversation]);

  // Authenticated API helper
  const apiRequest = useCallback(
    async (endpoint, options = {}) => {
      const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...options.headers,
        },
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Request failed");
      }

      return data;
    },
    [token]
  );

  // Load logged-in user and conversations
  useEffect(() => {
    const storedToken = localStorage.getItem("token");

    if (!storedToken) {
      setError("Please log in before opening Messages.");
      setLoading(false);
      return;
    }

    setToken(storedToken);
  }, []);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    async function loadInitialData() {
      try {
        setLoading(true);
        setError("");

        const [userData, conversationData] = await Promise.all([
          apiRequest("/api/auth/me"),
          apiRequest("/api/conversations"),
        ]);

        if (cancelled) return;

        setCurrentUser(userData.user || userData);
        setConversations(conversationData.conversations || []);
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadInitialData();

    return () => {
      cancelled = true;
    };
  }, [token, apiRequest]);

  // Connect authenticated Socket.IO client
  useEffect(() => {
    if (!token) return;

    const socket = connectSocket(token);
    socketRef.current = socket;

    const handleConnect = () => {
      setConnectionStatus("connected");

      const active = activeConversationRef.current;

      if (active?._id) {
        socket.emit("join_conversation", {
          conversationId: active._id,
        });
      }
    };

    const handleDisconnect = () => {
      setConnectionStatus("disconnected");
    };

    const handleConnectError = (err) => {
      console.error("Socket connection error:", err.message);
      setConnectionStatus("disconnected");
    };

    const handleReceiveMessage = (message) => {
      const active = activeConversationRef.current;

      if (
        active &&
        String(message.conversation) === String(active._id)
      ) {
        setMessages((previous) => {
          const exists = previous.some(
            (item) => String(item._id) === String(message._id)
          );

          return exists ? previous : [...previous, message];
        });
      }

      setConversations((previous) =>
        previous.map((conversation) =>
          String(conversation._id) === String(message.conversation)
            ? {
                ...conversation,
                lastMessage: message,
                updatedAt: message.createdAt,
              }
            : conversation
        )
      );
    };

    const handleTyping = ({ userId, name }) => {
      if (String(userId) === String(currentUser?._id)) return;

      setTypingUsers((previous) =>
        previous.includes(name) ? previous : [...previous, name]
      );
    };

    const handleStopTyping = ({ userId }) => {
      setTypingUsers((previous) =>
        previous.filter(
          (name) => name !== userId
        )
      );
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.on("receive_message", handleReceiveMessage);
    socket.on("user_typing", handleTyping);
    socket.on("user_stop_typing", handleStopTyping);

    if (socket.connected) handleConnect();

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.off("receive_message", handleReceiveMessage);
      socket.off("user_typing", handleTyping);
      socket.off("user_stop_typing", handleStopTyping);

      disconnectSocket();
      socketRef.current = null;
    };
  }, [token, currentUser?._id]);

  // Select conversation, join its socket room and load history
  const selectConversation = async (conversation) => {
    setActiveConversation(conversation);
    activeConversationRef.current = conversation;
    setMessages([]);
    setTypingUsers([]);
    setError("");

    const socket = socketRef.current;

    if (socket?.connected) {
      socket.emit(
        "join_conversation",
        { conversationId: conversation._id },
        async (result) => {
          if (!result?.success) {
            setError(result?.message || "Unable to join conversation");
          }
        }
      );
    }

    try {
      const data = await apiRequest(
        `/api/conversations/${conversation._id}/messages`
      );

      if (
        String(activeConversationRef.current?._id) ===
        String(conversation._id)
      ) {
        setMessages(data.messages || []);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // Send a message through Socket.IO
  const sendMessage = (content) => {
    const socket = socketRef.current;
    const conversation = activeConversationRef.current;

    if (!socket?.connected || !conversation?._id) {
      setError("Chat is not connected. Please try again.");
      return;
    }

    socket.emit(
      "send_message",
      {
        conversationId: conversation._id,
        content,
      },
      (result) => {
        if (!result?.success) {
          setError(result?.message || "Message could not be sent");
        } else {
          setError("");
        }
      }
    );
  };

  const markRead = useCallback((conversationId) => {
    const socket = socketRef.current;

    if (socket?.connected) {
      socket.emit("mark_read", { conversationId });
    }
  }, []);

  const sendTyping = () => {
    const socket = socketRef.current;
    const conversation = activeConversationRef.current;

    if (socket?.connected && conversation?._id) {
      socket.emit("typing", {
        conversationId: conversation._id,
      });
    }
  };

  const stopTyping = () => {
    const socket = socketRef.current;
    const conversation = activeConversationRef.current;

    if (socket?.connected && conversation?._id) {
      socket.emit("stop_typing", {
        conversationId: conversation._id,
      });
    }
  };

  // Start a direct conversation using another user's MongoDB ID
  const createDirectConversation = async () => {
    const participantId = window.prompt(
      "Enter the MongoDB User ID of the team member:"
    );

    if (!participantId?.trim()) return;

    try {
      const data = await apiRequest("/api/conversations", {
        method: "POST",
        body: JSON.stringify({
          type: "direct",
          participantIds: [participantId.trim()],
        }),
      });

      const conversation = data.conversation;

      setConversations((previous) => {
        const exists = previous.some(
          (item) => String(item._id) === String(conversation._id)
        );

        return exists
          ? previous
          : [conversation, ...previous];
      });

      await selectConversation(conversation);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0d0d15] text-gray-400">
        <RefreshCw className="mr-3 animate-spin" size={20} />
        Loading TaskFlow Messages...
      </div>
    );
  }

  if (!token || error === "Please log in before opening Messages.") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0d0d15] px-5 text-center">
        <MessageCircle size={42} className="mb-4 text-indigo-400" />
        <h1 className="text-xl font-bold text-white">
          Login required
        </h1>
        <p className="mt-2 text-sm text-gray-400">
          Please log in to access your team conversations.
        </p>
        <a
          href="/login"
          className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          Go to Login
        </a>
      </div>
    );
  }

  return (
    <main className="flex h-screen flex-col overflow-hidden bg-[#0d0d15] p-3 text-white md:p-5">
      {/* Page heading */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Messages
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Stay connected with your team.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2">
          <span
            className={`h-2 w-2 rounded-full ${
              connectionStatus === "connected"
                ? "bg-emerald-400"
                : "bg-amber-400"
            }`}
          />
          <span className="text-xs text-gray-400">
            {connectionStatus === "connected" ? "Live" : "Connecting"}
          </span>
        </div>
      </div>

      {error && (
        <div className="mb-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
          <button
            onClick={() => setError("")}
            className="ml-3 underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Messaging layout */}
      <div className="flex min-h-0 flex-1 overflow-hidden rounded-2xl border border-white/10 bg-[#151520] shadow-2xl">
        <div className="w-full shrink-0 md:w-80 lg:w-96">
          <ConversationList
            conversations={conversations.map((conversation) => ({
              ...conversation,
              currentUserId: currentUser?._id,
            }))}
            activeConversation={activeConversation}
            onSelectConversation={selectConversation}
            onNewConversation={createDirectConversation}
          />
        </div>

        <div
          className={`min-w-0 flex-1 ${
            activeConversation ? "flex" : "hidden md:flex"
          }`}
        >
          <ChatWindow
            conversation={activeConversation}
            messages={messages}
            currentUserId={currentUser?._id}
            typingUsers={typingUsers}
            onSendMessage={sendMessage}
            onTyping={sendTyping}
            onStopTyping={stopTyping}
            onMarkRead={markRead}
            connectionStatus={connectionStatus}
          />
        </div>
      </div>
    </main>
  );
}
