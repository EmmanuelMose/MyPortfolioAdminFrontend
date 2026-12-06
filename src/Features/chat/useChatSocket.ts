import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { ApiDomain } from "../../utils/APIDomain";

type Handlers = {
  onNewMessage?: (payload: any) => void;
  onDelivered?: (payload: any) => void;
  onRead?: (payload: any) => void;
  onTyping?: (payload: any) => void;
  onPresenceOnline?: (payload: any) => void;
  onPresenceOffline?: (payload: any) => void;
  onPresenceList?: (payload: any) => void;
  onNotify?: (payload: any) => void;
  onEdited?: (payload: any) => void;
};

const SOCKET_URL = ApiDomain.replace(/\/api\/?$/, "");

export const useChatSocket = (handlers: Handlers) => {
  const socketRef = useRef<Socket | null>(null);
  const handlersRef = useRef<Handlers>(handlers);
  const [connected, setConnected] = useState(false);

  handlersRef.current = handlers;

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const socket = io(SOCKET_URL, {
      auth: { token },
      path: "/socket.io",
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 1500,
      reconnectionAttempts: Infinity,
    });

    socketRef.current = socket;

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("chat:new", (p) => handlersRef.current.onNewMessage?.(p));
    socket.on("chat:delivered", (p) => handlersRef.current.onDelivered?.(p));
    socket.on("chat:read", (p) => handlersRef.current.onRead?.(p));
    socket.on("chat:typing", (p) => handlersRef.current.onTyping?.(p));
    socket.on("chat:edited", (p) => handlersRef.current.onEdited?.(p));
    socket.on("chat:new:notify", (p) => handlersRef.current.onNotify?.(p));
    socket.on("presence:list", (p) => handlersRef.current.onPresenceList?.(p));
    socket.on("presence:online", (p) => handlersRef.current.onPresenceOnline?.(p));
    socket.on("presence:offline", (p) => handlersRef.current.onPresenceOffline?.(p));

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sendMessage = useCallback(
    (toUserId: number, body: string) =>
      new Promise<{ ok: boolean; message?: any; conversationId?: number; error?: string }>(
        (resolve) => {
          const socket = socketRef.current;
          if (!socket || !socket.connected) {
            resolve({ ok: false, error: "Not connected" });
            return;
          }
          socket.emit(
            "chat:send",
            { toUserId, body },
            (ack: any) => resolve(ack || { ok: false, error: "No response" })
          );
        }
      ),
    []
  );

  const editMessage = useCallback(
    (messageId: number, body: string) =>
      new Promise<{ ok: boolean; message?: any; error?: string }>((resolve) => {
        const socket = socketRef.current;
        if (!socket || !socket.connected) {
          resolve({ ok: false, error: "Not connected" });
          return;
        }
        socket.emit(
          "chat:edit",
          { messageId, body },
          (ack: any) => resolve(ack || { ok: false, error: "No response" })
        );
      }),
    []
  );

  const markRead = useCallback((conversationId: number, upToMessageId: number) => {
    socketRef.current?.emit("chat:read", { conversationId, upToMessageId });
  }, []);

  const sendTyping = useCallback(
    (toUserId: number, conversationId: number, isTyping: boolean) => {
      socketRef.current?.emit("chat:typing", { toUserId, conversationId, isTyping });
    },
    []
  );

  return { connected, sendMessage, editMessage, markRead, sendTyping, socket: socketRef };
};