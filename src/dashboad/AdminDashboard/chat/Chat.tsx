import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { toast } from "sonner";
import {
  listChatUsers,
  listConversations,
  startConversation,
  listMessages,
  markConversationRead,
  deleteConversation,
  type ChatConversation,
  type ChatMessage,
  type ChatParticipant,
} from "../../../Features/chat/chat";
import { useChatSocket } from "../../../Features/chat/useChatSocket";
import ChatSidebar from "./ChatSidebar";
import ChatWindow from "./ChatWindow";
import "./Chat.css";

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage && typeof serverMessage === "string") return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status === 404) return "Not found";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

const displayName = (p: ChatParticipant | null) => {
  if (!p) return "Unknown";
  if (p.role === "visitor") return p.username || p.email || "Visitor";
  const full = `${p.firstName || ""} ${p.lastName || ""}`.trim();
  return full || "Unknown";
};

const Chat = () => {
  const me = useMemo(() => {
    try {
      const raw = localStorage.getItem("user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const meId: number = me?.id ?? -1;
  const isSuperAdmin = me?.role === "super_admin";

  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [users, setUsers] = useState<ChatParticipant[]>([]);
  const [onlineKeys, setOnlineKeys] = useState<Set<string>>(new Set());
  const [activeId, setActiveId] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [typingPeer, setTypingPeer] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<ChatConversation | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [isMobileView, setIsMobileView] = useState(window.innerWidth <= 768);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeId) || null,
    [conversations, activeId]
  );

  const activePeer: ChatParticipant | null = useMemo(() => {
    if (!activeConversation) return null;
    return activeConversation.otherParticipant;
  }, [activeConversation]);

  const isMonitoredView = useMemo(() => {
    if (!isSuperAdmin || !activeConversation) return false;
    const isInA =
      activeConversation.participantAType === "admin" &&
      activeConversation.participantAId === meId;
    const isInB =
      activeConversation.participantBType === "admin" &&
      activeConversation.participantBId === meId;
    return !isInA && !isInB;
  }, [isSuperAdmin, activeConversation, meId]);

  const typingTimer = useRef<number | null>(null);

  const loadConversations = useCallback(async () => {
    try {
      const response = await listConversations();
      if (response?.success && Array.isArray(response.data)) {
        setConversations(response.data);
      }
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to load conversations"));
    }
  }, []);

  const loadUsers = useCallback(async () => {
    try {
      const response = await listChatUsers();
      if (response?.success && Array.isArray(response.data)) {
        setUsers(response.data);
      }
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to load users"));
    }
  }, []);

  useEffect(() => {
    loadConversations();
    loadUsers();
  }, [loadConversations, loadUsers]);

  useEffect(() => {
    const onResize = () => setIsMobileView(window.innerWidth <= 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const loadMessages = useCallback(async (conversationId: number) => {
    setLoadingMessages(true);
    try {
      const response = await listMessages(conversationId);
      if (response?.success && Array.isArray(response.data)) {
        setMessages(response.data);
        const last = response.data[response.data.length - 1];
        if (last) {
          await markConversationRead(conversationId, last.id);
        }
      }
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to load messages"));
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  const openConversation = useCallback(
    (id: number) => {
      setActiveId(id);
      setTypingPeer(false);
      setMessages([]);
      loadMessages(id);
      setConversations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c))
      );
    },
    [loadMessages]
  );

  const handleStartWithUser = useCallback(
    async (userId: number) => {
      if (userId === meId) {
        toast.error("You cannot start a conversation with yourself");
        return;
      }
      try {
        const response = await startConversation(userId);
        if (response?.success && response.data?.id) {
          await loadConversations();
          openConversation(response.data.id);
        }
      } catch (err: any) {
        toast.error(extractMessage(err, "Failed to start conversation"));
      }
    },
    [loadConversations, openConversation, meId]
  );

  const { connected, sendMessage, editMessage, markRead, sendTyping } = useChatSocket({
    onPresenceList: (p) => {
      const set = new Set<string>();
      (p?.users || []).forEach((u: any) => set.add(`${u.role}:${u.id}`));
      setOnlineKeys(set);
    },
    onPresenceOnline: (p) => {
      if (typeof p?.userId === "number" && typeof p?.role === "string") {
        setOnlineKeys((prev) => {
          const next = new Set(prev);
          next.add(`${p.role}:${p.userId}`);
          return next;
        });
      }
    },
    onPresenceOffline: (p) => {
      if (typeof p?.userId === "number" && typeof p?.role === "string") {
        setOnlineKeys((prev) => {
          const next = new Set(prev);
          next.delete(`${p.role}:${p.userId}`);
          return next;
        });
        setUsers((prev) =>
          prev.map((u) =>
            u.id === p.userId && u.role === p.role
              ? { ...u, lastSeenAt: p.lastSeenAt || new Date().toISOString() }
              : u
          )
        );
      }
    },
    onNewMessage: (p) => {
      const msg = p?.message as ChatMessage | undefined;
      const convId = p?.conversationId as number | undefined;
      if (!msg || !convId) return;

      if (convId === activeId) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
        markRead(convId, msg.id);
      }

      loadConversations();
    },
    onDelivered: (p) => {
      const mid = p?.messageId as number | undefined;
      const deliveredAt = p?.deliveredAt as string | undefined;
      if (!mid || !deliveredAt) return;
      setMessages((prev) =>
        prev.map((m) => (m.id === mid ? { ...m, deliveredAt } : m))
      );
    },
    onRead: (p) => {
      const convId = p?.conversationId as number | undefined;
      const ids = p?.messageIds as number[] | undefined;
      const readAt = p?.readAt as string | undefined;
      if (!convId || !ids || !readAt) return;
      if (convId !== activeId) return;
      const idSet = new Set(ids);
      setMessages((prev) =>
        prev.map((m) => (idSet.has(m.id) ? { ...m, readAt } : m))
      );
    },
    onTyping: (p) => {
      const fromUserId = p?.fromUserId as number | undefined;
      const convId = p?.conversationId as number | undefined;
      const isTyping = !!p?.isTyping;
      if (!fromUserId || !convId || convId !== activeId) return;
      if (!activePeer || activePeer.id !== fromUserId) return;
      setTypingPeer(isTyping);
      if (typingTimer.current) window.clearTimeout(typingTimer.current);
      if (isTyping) {
        typingTimer.current = window.setTimeout(() => setTypingPeer(false), 4000);
      }
    },
    onEdited: (p) => {
      const edited = p?.message as ChatMessage | undefined;
      if (!edited) return;
      setMessages((prev) =>
        prev.map((m) => (m.id === edited.id ? { ...m, ...edited } : m))
      );
      loadConversations();
    },
    onNotify: (p) => {
      const convId = p?.conversationId as number | undefined;
      if (convId === activeId) return;
      loadConversations();
    },
  });

  useEffect(() => {
    return () => {
      if (typingTimer.current) window.clearTimeout(typingTimer.current);
    };
  }, []);

  const peerType = useCallback(
    (peer: ChatParticipant | null): "admin" | "visitor" =>
      peer?.role === "visitor" ? "visitor" : "admin",
    []
  );

  const handleSend = useCallback(
    async (body: string) => {
      if (!activeConversation || !activePeer) throw new Error("No active conversation");
      if (activePeer.id === meId && peerType(activePeer) === "admin") {
        throw new Error("You cannot message yourself");
      }
      if (isSuperAdmin && activePeer.id === 0 && peerType(activePeer) === "admin") {
        throw new Error("You cannot message yourself");
      }
      const res = await sendMessage(activePeer.id, body, peerType(activePeer));
      if (!res.ok) throw new Error(res.error || "Failed to send");
      if (res.message) {
        setMessages((prev) => [...prev, res.message]);
      }
      loadConversations();
    },
    [activeConversation, activePeer, sendMessage, peerType, loadConversations, meId, isSuperAdmin]
  );

  const handleEdit = useCallback(
    async (messageId: number, body: string) => {
      const res = await editMessage(messageId, body);
      if (!res.ok) throw new Error(res.error || "Failed to edit");
      if (res.message) {
        setMessages((prev) =>
          prev.map((m) => (m.id === messageId ? { ...m, ...res.message } : m))
        );
      }
      loadConversations();
    },
    [editMessage, loadConversations]
  );

  const handleTyping = useCallback(
    (isTyping: boolean) => {
      if (!activeConversation || !activePeer) return;
      sendTyping(activePeer.id, activeConversation.id, isTyping, peerType(activePeer));
    },
    [activeConversation, activePeer, sendTyping, peerType]
  );

  const handleDeleteActive = () => {
    if (!activeConversation) return;
    setConfirmDelete(activeConversation);
  };

  const doDeleteConversation = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const response = await deleteConversation(confirmDelete.id);
      toast.success(response?.message || "Conversation deleted");
      if (activeId === confirmDelete.id) {
        setActiveId(null);
        setMessages([]);
      }
      setConfirmDelete(null);
      await loadConversations();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to delete conversation"));
    } finally {
      setDeleting(false);
    }
  };

  const confirmDeleteLabel = useMemo(() => {
    if (!confirmDelete) return "";
    if (confirmDelete.participants.length >= 2) {
      return confirmDelete.participants.map(displayName).join(" ↔ ");
    }
    if (confirmDelete.otherParticipant) {
      return displayName(confirmDelete.otherParticipant);
    }
    return "this conversation";
  }, [confirmDelete]);

  return (
    <div className="chat-page">
      <div className="chat-page-header">
        <div>
          <h1 className="chat-page-title">Team Chat</h1>
          <p className="chat-page-subtitle">
            {isSuperAdmin
              ? "Monitor all conversations, including visitor chats, admin↔admin and super-admin threads."
              : "Direct messages between you and other admins, the Super Admin, or visitors."}{" "}
            {connected ? (
              <span className="chat-page-status chat-page-status-online">Connected</span>
            ) : (
              <span className="chat-page-status chat-page-status-offline">Connecting...</span>
            )}
          </p>
        </div>
      </div>

      <div
        className={`chat-layout ${
          isMobileView && activeId !== null ? "chat-layout-mobile-window" : ""
        }`}
      >
        {(!isMobileView || activeId === null) && (
          <ChatSidebar
            conversations={conversations}
            users={users}
            onlineIds={onlineKeys}
            activeConversationId={activeId}
            onSelectConversation={openConversation}
            onStartWithUser={handleStartWithUser}
            isSuperAdmin={isSuperAdmin}
            currentUserId={meId}
          />
        )}

        {(!isMobileView || activeId !== null) && (
          <ChatWindow
            participant={activePeer}
            participants={activeConversation?.participants || []}
            messages={messages}
            meId={meId}
            isOnline={
              activePeer ? onlineKeys.has(`${activePeer.role}:${activePeer.id}`) : false
            }
            onlineKeys={onlineKeys}
            loading={loadingMessages}
            typingFromPeer={typingPeer}
            onSend={handleSend}
            onEdit={handleEdit}
            onTyping={handleTyping}
            onBack={() => setActiveId(null)}
            showBack={isMobileView}
            conversationId={activeId}
            isSuperAdmin={isSuperAdmin}
            isMonitoredView={isMonitoredView}
            onDeleteConversation={handleDeleteActive}
          />
        )}
      </div>

      {confirmDelete && (
        <div className="chat-page-confirm-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="chat-page-confirm-card" onClick={(e) => e.stopPropagation()}>
            <h4>Delete this conversation?</h4>
            <p>
              The entire thread between <strong>{confirmDeleteLabel}</strong> will be
              permanently deleted from the database and hidden for all participants.
            </p>
            <div className="chat-page-confirm-actions">
              <button
                className="chat-page-confirm-cancel"
                onClick={() => setConfirmDelete(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                className="chat-page-confirm-delete"
                onClick={doDeleteConversation}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chat;