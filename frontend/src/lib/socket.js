
import { io } from "socket.io-client";

let socket;

export const connectSocket = (token) => {
  if (!token) {
    throw new Error("Authentication token is required");
  }

  if (socket?.connected) {
    return socket;
  }

  if (socket) {
    socket.disconnect();
  }

  socket = io(
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000",
    {
      auth: { token },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    }
  );

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
