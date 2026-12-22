import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";

const getSocketUrl = (): string => {
  const api = import.meta.env.VITE_API_URL as string | undefined;
  if (api && api.trim().length > 0) {
    return api.replace(/\/api\/?$/, "").replace(/\/+$/, "");
  }
  return "http://localhost:5000";
};

type Handlers = {
  onPresenceList?: (p: any) => void;
  onPresenceOnline?: (p: any) => void;
  onPresenceOffline?: (p: any) => void;
  onNewMessage?: (p: any) => void;
  onDelivered?: (p: any) => void;
  onRead?: (p: any) => void;
  onTyping?: (p: any) => void;
  onEdited?: (p: any) => void;
  onNotify?: (p: any) => void;
};

export const useChatSocket = (handlers: Handlers) => {
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const s = io(getSocketUrl(), {
      path: "/socket.io",
      transports: ["websocket", "polling"],
      auth: { token },
      withCredentials: true,
      reconnection: true,
      reconnectionDelay: 800,
    });

    socketRef.current = s;

    s.on("connect", () => setConnected(true));
    s.on("disconnect", () => setConnected(false));

    s.on("presence:list", (p) => handlersRef.current.onPresenceList?.(p));
    s.on("presence:online", (p) => handlersRef.current.onPresenceOnline?.(p));
    s.on("presence:offline", (p) => handlersRef.current.onPresenceOffline?.(p));
    s.on("chat:new", (p) => handlersRef.current.onNewMessage?.(p));
    s.on("chat:delivered", (p) => handlersRef.current.onDelivered?.(p));
    s.on("chat:read", (p) => handlersRef.current.onRead?.(p));
    s.on("chat:typing", (p) => handlersRef.current.onTyping?.(p));
    s.on("chat:edited", (p) => handlersRef.current.onEdited?.(p));
    s.on("chat:new:notify", (p) => handlersRef.current.onNotify?.(p));

    return () => {
      s.removeAllListeners();
      s.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, []);

  const sendMessage = useCallback(
    (toUserId: number, body: string, toUserType: "admin" | "visitor" = "admin") => {
      return new Promise<{
        ok: boolean;
        error?: string;
        message?: any;
        conversationId?: number;
      }>((resolve) => {
        const s = socketRef.current;
        if (!s) return resolve({ ok: false, error: "Not connected" });
        s.emit(
          "chat:send",
          { toUserId, toUserType, body },
          (res: any) => resolve(res || { ok: false, error: "No response" })
        );
      });
    },
    []
  );

  const editMessage = useCallback((messageId: number, body: string) => {
    return new Promise<{ ok: boolean; error?: string; message?: any }>((resolve) => {
      const s = socketRef.current;
      if (!s) return resolve({ ok: false, error: "Not connected" });
      s.emit("chat:edit", { messageId, body }, (res: any) =>
        resolve(res || { ok: false, error: "No response" })
      );
    });
  }, []);

  const markRead = useCallback((conversationId: number, upToMessageId: number) => {
    socketRef.current?.emit("chat:read", { conversationId, upToMessageId });
  }, []);

  const sendTyping = useCallback(
    (
      toUserId: number,
      conversationId: number,
      isTyping: boolean,
      toUserType: "admin" | "visitor" = "admin"
    ) => {
      socketRef.current?.emit("chat:typing", {
        toUserId,
        toUserType,
        conversationId,
        isTyping,
      });
    },
    []
  );

  return { connected, sendMessage, editMessage, markRead, sendTyping };
};