import { useMemo, useState } from "react";
import {
  type ChatConversation,
  type ChatParticipant,
} from "../../../Features/chat/chat";
import "./ChatSidebar.css";

type Props = {
  conversations: ChatConversation[];
  users: ChatParticipant[];
  onlineIds: Set<number>;
  activeConversationId: number | null;
  onSelectConversation: (id: number) => void;
  onStartWithUser: (userId: number) => void;
  isSuperAdmin: boolean;
  currentUserId: number;
};

type Tab = "chats" | "people" | "all";

const initialsOf = (p: ChatParticipant | null) =>
  p
    ? `${p.firstName?.[0] || ""}${p.lastName?.[0] || ""}`.toUpperCase() || "?"
    : "?";

const displayName = (p: ChatParticipant | null) =>
  p ? `${p.firstName} ${p.lastName}`.trim() || "Unknown" : "Unknown";

const formatTime = (raw: string | null): string => {
  if (!raw) return "";
  try {
    const d = new Date(raw);
    if (isNaN(d.getTime())) return "";
    const diff = Date.now() - d.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "now";
    if (mins < 60) return `${mins}m`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d`;
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  } catch {
    return "";
  }
};

const conversationTitle = (
  c: ChatConversation,
  currentUserId: number,
  isSuperAdmin: boolean
): string => {
  const inIt =
    c.participantAId === currentUserId || c.participantBId === currentUserId;
  if (inIt) return displayName(c.otherParticipant);
  if (isSuperAdmin && c.participants.length >= 2) {
    return c.participants
      .map((p) => `${p.firstName} ${p.lastName}`.trim())
      .join(" ↔ ");
  }
  return displayName(c.otherParticipant);
};

const ChatSidebar = ({
  conversations,
  users,
  onlineIds,
  activeConversationId,
  onSelectConversation,
  onStartWithUser,
  isSuperAdmin,
  currentUserId,
}: Props) => {
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<Tab>("chats");

  const filteredConversations = useMemo(() => {
    const base =
      tab === "all" && isSuperAdmin
        ? conversations
        : conversations.filter(
            (c) =>
              c.participantAId === currentUserId || c.participantBId === currentUserId
          );
    const q = search.trim().toLowerCase();
    if (!q) return base;
    return base.filter((c) => {
      const title = conversationTitle(c, currentUserId, isSuperAdmin).toLowerCase();
      const preview = (c.lastMessagePreview || "").toLowerCase();
      return title.includes(q) || preview.includes(q);
    });
  }, [conversations, search, tab, isSuperAdmin, currentUserId]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const base = users.filter((u) => u.id !== currentUserId);
    if (!q) return base;
    return base.filter((u) => displayName(u).toLowerCase().includes(q));
  }, [users, search, currentUserId]);

  const unreadTotal = useMemo(
    () =>
      conversations
        .filter(
          (c) =>
            c.participantAId === currentUserId || c.participantBId === currentUserId
        )
        .reduce((s, c) => s + (c.unreadCount || 0), 0),
    [conversations, currentUserId]
  );

  return (
    <aside className="chat-sidebar">
      <div className="chat-sidebar-head">
        <div className="chat-sidebar-title-row">
          <h2 className="chat-sidebar-title">Messages</h2>
          {unreadTotal > 0 && (
            <span className="chat-sidebar-unread-badge">{unreadTotal}</span>
          )}
        </div>

        <div className="chat-sidebar-tabs">
          <button
            className={`chat-sidebar-tab ${
              tab === "chats" ? "chat-sidebar-tab-active" : ""
            }`}
            onClick={() => setTab("chats")}
          >
            Chats
          </button>
          <button
            className={`chat-sidebar-tab ${
              tab === "people" ? "chat-sidebar-tab-active" : ""
            }`}
            onClick={() => setTab("people")}
          >
            People
          </button>
          {isSuperAdmin && (
            <button
              className={`chat-sidebar-tab ${
                tab === "all" ? "chat-sidebar-tab-active" : ""
              }`}
              onClick={() => setTab("all")}
            >
              All
            </button>
          )}
        </div>

        <input
          className="chat-sidebar-search"
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search..."
        />
      </div>

      <div className="chat-sidebar-list">
        {tab === "people" ? (
          filteredUsers.length === 0 ? (
            <div className="chat-sidebar-empty">No users found.</div>
          ) : (
            filteredUsers.map((u) => {
              const isOnline = onlineIds.has(u.id);
              return (
                <button
                  key={u.id}
                  className="chat-sidebar-user"
                  onClick={() => onStartWithUser(u.id)}
                >
                  <div className="chat-sidebar-avatar">
                    {initialsOf(u)}
                    <span
                      className={`chat-sidebar-dot ${
                        isOnline ? "chat-sidebar-dot-online" : "chat-sidebar-dot-offline"
                      }`}
                    />
                  </div>
                  <div className="chat-sidebar-user-info">
                    <span className="chat-sidebar-user-name">
                      {displayName(u)}
                      {u.role === "super_admin" && (
                        <span className="chat-sidebar-super-pill">SA</span>
                      )}
                    </span>
                    <span className="chat-sidebar-user-status">
                      {isOnline ? "Online" : "Offline"}
                    </span>
                  </div>
                  <span className="chat-sidebar-user-cta">Message</span>
                </button>
              );
            })
          )
        ) : filteredConversations.length === 0 ? (
          <div className="chat-sidebar-empty">
            {tab === "all"
              ? "No conversations exist yet."
              : "No conversations yet. Open the People tab to start chatting."}
          </div>
        ) : (
          filteredConversations.map((c) => {
            const isActive = c.id === activeConversationId;
            const inIt =
              c.participantAId === currentUserId || c.participantBId === currentUserId;
            const otherOnline =
              c.otherParticipant && onlineIds.has(c.otherParticipant.id);

            const showMonitored = isSuperAdmin && !inIt;

            const onlineIndicator = inIt
              ? otherOnline
              : c.participants.some((p) => onlineIds.has(p.id));

            return (
              <button
                key={c.id}
                className={`chat-sidebar-conv ${
                  isActive ? "chat-sidebar-conv-active" : ""
                } ${showMonitored ? "chat-sidebar-conv-monitored" : ""}`}
                onClick={() => onSelectConversation(c.id)}
              >
                <div className="chat-sidebar-avatar">
                  {inIt
                    ? initialsOf(c.otherParticipant)
                    : initialsOf(c.participants[0] || null)}
                  <span
                    className={`chat-sidebar-dot ${
                      onlineIndicator
                        ? "chat-sidebar-dot-online"
                        : "chat-sidebar-dot-offline"
                    }`}
                  />
                </div>
                <div className="chat-sidebar-conv-main">
                  <div className="chat-sidebar-conv-row">
                    <span className="chat-sidebar-conv-name">
                      {conversationTitle(c, currentUserId, isSuperAdmin)}
                    </span>
                    <span className="chat-sidebar-conv-time">
                      {formatTime(c.lastMessageAt)}
                    </span>
                  </div>
                  <div className="chat-sidebar-conv-row">
                    <span className="chat-sidebar-conv-preview">
                      {c.lastMessagePreview || "No messages yet"}
                    </span>
                    {c.unreadCount > 0 && inIt && (
                      <span className="chat-sidebar-conv-badge">{c.unreadCount}</span>
                    )}
                  </div>
                  {showMonitored && (
                    <span className="chat-sidebar-monitored-pill">
                      Monitored · Super Admin viewing
                    </span>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
};

export default ChatSidebar;