import { useEffect, useMemo, useState, useCallback } from "react";
import { toast } from "sonner";
import {
  listAllAdminConversations,
  deleteConversation,
  type AdminConversation,
  type ChatParticipant,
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

type Filter = "all" | "admin-admin" | "super-admin" | "visitor";

const AdminConversations = () => {
  const [conversations, setConversations] = useState<AdminConversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [confirmDelete, setConfirmDelete] = useState<AdminConversation | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [onlineIds, setOnlineIds] = useState<Set<number>>(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listAllAdminConversations();
      if (response?.success && Array.isArray(response.data)) {
        setConversations(response.data);
      }
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to load admin conversations"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useChatSocket({
    onPresenceList: (p) => {
      if (Array.isArray(p?.userIds)) setOnlineIds(new Set(p.userIds));
    },
    onPresenceOnline: (p) => {
      if (typeof p?.userId === "number") {
        setOnlineIds((prev) => {
          const n = new Set(prev);
          n.add(p.userId);
          return n;
        });
      }
    },
    onPresenceOffline: (p) => {
      if (typeof p?.userId === "number") {
        setOnlineIds((prev) => {
          const n = new Set(prev);
          n.delete(p.userId);
          return n;
        });
      }
    },
    onNotify: () => {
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

  const doDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const response = await deleteConversation(confirmDelete.id);
      toast.success(response?.message || "Conversation deleted");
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
          <h2 className="ac-title">All Conversations</h2>
          <p className="ac-subtitle">
            Every thread across the platform: admin ↔ admin, admin ↔ super admin, and
            admin ↔ visitor. You can delete any thread — deletion removes it for everyone.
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
            const aOnline = a && a.role !== "visitor" && onlineIds.has(a.id);
            const bOnline = b && b.role !== "visitor" && onlineIds.has(b.id);
            return (
              <div
                className={`ac-row ${
                  c.isSuperAdminInvolved ? "ac-row-super" : ""
                } ${c.isVisitorInvolved ? "ac-row-visitor" : ""}`}
                key={c.id}
              >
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
                    className="ac-delete-btn"
                    onClick={() => setConfirmDelete(c)}
                  >
                    Delete
                  </button>
                </div>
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
              will be removed for all participants. This cannot be undone.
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