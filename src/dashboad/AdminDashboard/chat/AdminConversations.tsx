import { useEffect, useMemo, useState, useCallback } from "react";
import { toast } from "sonner";
import {
  listAllAdminConversations,
  deleteConversation,
  listMessages,
  type AdminConversation,
  type ChatParticipant,
  type ChatMessage,
} from "../../../Features/chat/chat";
import { useChatSocket } from "../../../Features/chat/useChatSocket";
import "./AdminConversations.css";

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage && typeof serverMessage === "string") return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status === 404) return "Not found";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

const displayName = (p: ChatParticipant) => {
  if (p.role === "visitor") return p.username || p.email || "Visitor";
  const full = `${p.firstName || ""} ${p.lastName || ""}`.trim();
  return full || "Unknown";
};

const initialsOf = (p: ChatParticipant) => {
  if (p.role === "visitor") {
    const label = p.username || p.email || "?";
    return label.slice(0, 2).toUpperCase();
  }
  return `${p.firstName?.[0] || ""}${p.lastName?.[0] || ""}`.toUpperCase() || "?";
};

const formatDate = (raw: string): string => {
  try {
    const d = new Date(raw);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
};

const roleLabel = (role: string) =>
  role === "super_admin" ? "Super Admin" : role === "visitor" ? "Visitor" : "Admin";

type Filter = "all" | "admin-admin" | "super-admin" | "visitor";

const AdminConversations = () => {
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

  const [conversations, setConversations] = useState<AdminConversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [confirmDelete, setConfirmDelete] = useState<AdminConversation | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [onlineKeys, setOnlineKeys] = useState<Set<string>>(new Set());

  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [messagesByConv, setMessagesByConv] = useState<Record<number, ChatMessage[]>>({});
  const [loadingThread, setLoadingThread] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listAllAdminConversations();
      if (response?.success && Array.isArray(response.data)) {
        setConversations(response.data);
      }
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to load conversations"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useChatSocket({
    onPresenceList: (p) => {
      const set = new Set<string>();
      (p?.users || []).forEach((u: any) => set.add(`${u.role}:${u.id}`));
      setOnlineKeys(set);
    },
    onPresenceOnline: (p) => {
      if (typeof p?.userId === "number" && typeof p?.role === "string") {
        setOnlineKeys((prev) => {
          const n = new Set(prev);
          n.add(`${p.role}:${p.userId}`);
          return n;
        });
      }
    },
    onPresenceOffline: (p) => {
      if (typeof p?.userId === "number" && typeof p?.role === "string") {
        setOnlineKeys((prev) => {
          const n = new Set(prev);
          n.delete(`${p.role}:${p.userId}`);
          return n;
        });
      }
    },
    onNotify: () => {
      load();
    },
    onNewMessage: (p) => {
      const msg = p?.message as ChatMessage | undefined;
      const convId = p?.conversationId as number | undefined;
      if (!msg || !convId) return;
      setMessagesByConv((prev) => {
        if (!prev[convId]) return prev;
        if (prev[convId].some((m) => m.id === msg.id)) return prev;
        return { ...prev, [convId]: [...prev[convId], msg] };
      });
      load();
    },
  });

  const filtered = useMemo(() => {
    let base = conversations;
    if (filter === "admin-admin") {
      base = base.filter((c) => !c.isSuperAdminInvolved && !c.isVisitorInvolved);
    } else if (filter === "super-admin") {
      base = base.filter((c) => c.isSuperAdminInvolved && !c.isVisitorInvolved);
    } else if (filter === "visitor") {
      base = base.filter((c) => c.isVisitorInvolved);
    }
    const q = search.trim().toLowerCase();
    if (!q) return base;
    return base.filter((c) => {
      const names = c.participants.map(displayName).join(" ").toLowerCase();
      const preview = (c.lastMessagePreview || "").toLowerCase();
      return names.includes(q) || preview.includes(q);
    });
  }, [conversations, filter, search]);

  const counts = useMemo(() => {
    const adminAdmin = conversations.filter(
      (c) => !c.isSuperAdminInvolved && !c.isVisitorInvolved
    ).length;
    const superAdmin = conversations.filter(
      (c) => c.isSuperAdminInvolved && !c.isVisitorInvolved
    ).length;
    const visitor = conversations.filter((c) => c.isVisitorInvolved).length;
    return { all: conversations.length, adminAdmin, superAdmin, visitor };
  }, [conversations]);

  const toggleThread = async (conv: AdminConversation) => {
    if (expandedId === conv.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(conv.id);
    if (messagesByConv[conv.id]) return;
    setLoadingThread(conv.id);
    try {
      const response = await listMessages(conv.id);
      if (response?.success && Array.isArray(response.data)) {
        setMessagesByConv((prev) => ({ ...prev, [conv.id]: response.data }));
      }
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to load messages"));
    } finally {
      setLoadingThread(null);
    }
  };

  const doDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const response = await deleteConversation(confirmDelete.id);
      toast.success(response?.message || "Conversation deleted");
      if (expandedId === confirmDelete.id) {
        setExpandedId(null);
        setMessagesByConv((prev) => {
          const next = { ...prev };
          delete next[confirmDelete.id];
          return next;
        });
      }
      setConfirmDelete(null);
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to delete conversation"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="ac-page">
      <div className="ac-header">
        <div>
          <h2 className="ac-title">Conversations</h2>
          <p className="ac-subtitle">
            {isSuperAdmin
              ? "Every thread across the platform: admin ↔ admin, admin ↔ super admin, and admin ↔ visitor. Delete removes a thread permanently for everyone."
              : "Your conversations with other admins, the super admin, and visitors who messaged you."}
          </p>
        </div>
      </div>

      <div className="ac-toolbar">
        <div className="ac-tabs">
          <button
            className={`ac-tab ${filter === "all" ? "ac-tab-active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All <span>{counts.all}</span>
          </button>
          <button
            className={`ac-tab ${filter === "admin-admin" ? "ac-tab-active" : ""}`}
            onClick={() => setFilter("admin-admin")}
          >
            Admin ↔ Admin <span>{counts.adminAdmin}</span>
          </button>
          <button
            className={`ac-tab ${filter === "super-admin" ? "ac-tab-active" : ""}`}
            onClick={() => setFilter("super-admin")}
          >
            Super Admin <span>{counts.superAdmin}</span>
          </button>
          <button
            className={`ac-tab ${filter === "visitor" ? "ac-tab-active" : ""}`}
            onClick={() => setFilter("visitor")}
          >
            Visitors <span>{counts.visitor}</span>
          </button>
        </div>

        <input
          className="ac-search"
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search participants or preview..."
        />
      </div>

      {loading ? (
        <div className="ac-loading">
          <span className="ac-spin" />
          <span>Loading conversations...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="ac-empty">No conversations match the current filter.</div>
      ) : (
        <div className="ac-list">
          {filtered.map((c) => {
            const [a, b] = c.participants;
            const aOnline = a && onlineKeys.has(`${a.role}:${a.id}`);
            const bOnline = b && onlineKeys.has(`${b.role}:${b.id}`);
            const isExpanded = expandedId === c.id;
            const thread = messagesByConv[c.id];

            return (
              <div
                className={`ac-row-wrap ${
                  c.isSuperAdminInvolved ? "ac-row-super" : ""
                } ${c.isVisitorInvolved ? "ac-row-visitor" : ""}`}
                key={c.id}
              >
                <div className="ac-row">
                  <div className="ac-row-avatars">
                    {a && (
                      <div className="ac-avatar">
                        {initialsOf(a)}
                        <span
                          className={`ac-dot ${
                            aOnline ? "ac-dot-online" : "ac-dot-offline"
                          }`}
                        />
                      </div>
                    )}
                    {b && (
                      <div className="ac-avatar ac-avatar-second">
                        {initialsOf(b)}
                        <span
                          className={`ac-dot ${
                            bOnline ? "ac-dot-online" : "ac-dot-offline"
                          }`}
                        />
                      </div>
                    )}
                  </div>

                  <div className="ac-row-main">
                    <div className="ac-row-title">
                      {a ? displayName(a) : "Unknown"}
                      <span className="ac-sep">↔</span>
                      {b ? displayName(b) : "Unknown"}
                      {c.isSuperAdminInvolved && (
                        <span className="ac-pill-super">includes Super Admin</span>
                      )}
                      {c.isVisitorInvolved && (
                        <span className="ac-pill-super">includes Visitor</span>
                      )}
                    </div>
                    <div className="ac-row-preview">
                      {c.lastMessagePreview || "No messages yet"}
                    </div>
                    <div className="ac-row-meta">
                      <span>{formatDate(c.lastMessageAt)}</span>
                      <span>·</span>
                      <span>{aOnline || bOnline ? "online now" : "offline"}</span>
                    </div>
                  </div>

                  <div className="ac-row-actions">
                    <button
                      className="ac-view-btn"
                      onClick={() => toggleThread(c)}
                    >
                      {isExpanded ? "Hide" : "View"}
                    </button>
                    {isSuperAdmin && (
                      <button
                        className="ac-delete-btn"
                        onClick={() => setConfirmDelete(c)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="ac-thread">
                    {loadingThread === c.id ? (
                      <div className="ac-thread-loading">
                        <span className="ac-spin" />
                        <span>Loading messages...</span>
                      </div>
                    ) : !thread || thread.length === 0 ? (
                      <div className="ac-thread-empty">
                        No messages in this conversation yet.
                      </div>
                    ) : (
                      <div className="ac-thread-list">
                        {thread.map((m) => {
                          const fromVisitor = m.senderRole === "visitor";
                          const mine = m.senderId === meId && !fromVisitor;
                          return (
                            <div
                              key={m.id}
                              className={`ac-msg ${
                                mine ? "ac-msg-mine" : "ac-msg-other"
                              } ${fromVisitor ? "ac-msg-visitor" : ""}`}
                            >
                              <div className="ac-msg-head">
                                <span
                                  className={`ac-msg-role ac-msg-role-${m.senderRole}`}
                                >
                                  {roleLabel(m.senderRole)}
                                </span>
                                <span className="ac-msg-time">
                                  {formatDate(m.createdAt)}
                                </span>
                              </div>
                              <div className="ac-msg-body">{m.body}</div>
                              <div className="ac-msg-status">
                                {m.readAt
                                  ? "Read"
                                  : m.deliveredAt
                                  ? "Delivered"
                                  : "Sent"}
                                {m.editedAt ? " · edited" : ""}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {confirmDelete && (
        <div
          className="ac-confirm-overlay"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="ac-confirm-card"
            onClick={(e) => e.stopPropagation()}
          >
            <h4>Delete this conversation?</h4>
            <p>
              The entire thread between{" "}
              <strong>
                {confirmDelete.participants.map(displayName).join(" ↔ ")}
              </strong>{" "}
              will be permanently removed from the database for all participants. This
              cannot be undone.
            </p>
            <div className="ac-confirm-actions">
              <button
                className="ac-confirm-cancel"
                onClick={() => setConfirmDelete(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                className="ac-confirm-delete"
                onClick={doDelete}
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

export default AdminConversations;