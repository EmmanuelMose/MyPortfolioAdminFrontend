import { useEffect, useState, useCallback, useMemo } from "react";
import { toast } from "sonner";
import {
  listContacts,
  getContactThread,
  replyToContact,
  updateContactStatus,
  deleteContact,
  deleteContactMessage,
  type Contact,
  type ContactMessage,
} from "../../../Features/contact/contact";
import "./Contact.css";

type Filter = "all" | "pending" | "solved";

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage && typeof serverMessage === "string") return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status === 404) return "Not found";
  if (status === 429) return "Too many requests. Please slow down.";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

const formatDate = (raw?: string | null): string => {
  if (!raw) return "";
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

const normalizeStatus = (raw: string | null | undefined) => {
  const v = String(raw ?? "").trim().toLowerCase();
  if (v === "solved") return "solved";
  return "pending";
};

const isAdminSender = (m: ContactMessage) =>
  m.direction === "outbound" || !!m.sentByAdminId;

const bubbleSenderLabel = (m: ContactMessage) => {
  if (isAdminSender(m)) return "You (Admin)";
  return m.fromAddress || "Visitor";
};

const bubbleRecipientLabel = (m: ContactMessage) => {
  if (isAdminSender(m)) return m.toAddress || "Visitor";
  return m.toAddress || "You (Admin)";
};

const ContactManagement = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [activeId, setActiveId] = useState<number | null>(null);
  const [threadMessages, setThreadMessages] = useState<ContactMessage[]>([]);
  const [threadContact, setThreadContact] = useState<Contact | null>(null);
  const [threadLoading, setThreadLoading] = useState(false);
  const [replySubject, setReplySubject] = useState("");
  const [replyBody, setReplyBody] = useState("");
  const [sending, setSending] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [confirmDeleteThread, setConfirmDeleteThread] = useState<Contact | null>(null);
  const [confirmDeleteMessage, setConfirmDeleteMessage] = useState<ContactMessage | null>(null);
  const [deleting, setDeleting] = useState(false);

  const REPLY_MAX = 10000;

  const user = useMemo(() => {
    try {
      const raw = localStorage.getItem("user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const isSuperAdmin = user?.role === "super_admin";

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listContacts();
      if (response?.success && Array.isArray(response.data)) {
        setContacts(response.data);
      } else {
        toast.error("Could not load contacts. Please try again.");
      }
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to load contacts"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const loadThread = useCallback(async (id: number) => {
    setThreadLoading(true);
    try {
      const response = await getContactThread(id);
      if (response?.success && response.data) {
        setThreadContact(response.data.contact);
        setThreadMessages(response.data.messages || []);
      }
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to load conversation"));
    } finally {
      setThreadLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeId === null) return;
    const interval = setInterval(() => {
      loadThread(activeId);
    }, 10000);
    return () => clearInterval(interval);
  }, [activeId, loadThread]);

  const openThread = (id: number) => {
    setActiveId(id);
    setReplySubject("");
    setReplyBody("");
    loadThread(id);
  };

  const closeThread = () => {
    setActiveId(null);
    setThreadContact(null);
    setThreadMessages([]);
    setReplySubject("");
    setReplyBody("");
  };

  const handleSendReply = async () => {
    if (!activeId) return;

    if (!replyBody.trim()) {
      toast.error("Write a reply first");
      return;
    }

    if (replyBody.length > REPLY_MAX) {
      toast.error(`Reply is too long (max ${REPLY_MAX} chars)`);
      return;
    }

    setSending(true);

    try {
      const response = await replyToContact(activeId, {
        subject: replySubject.trim() || undefined,
        body: replyBody.trim(),
      });

      toast.success(response?.message || "Reply sent");
      setReplySubject("");
      setReplyBody("");

      await loadThread(activeId);
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to send reply"));
    } finally {
      setSending(false);
    }
  };

  const handleToggleStatus = async (c: Contact) => {
    setToggling(true);

    try {
      const next = normalizeStatus(c.status) === "solved" ? "pending" : "solved";
      const response = await updateContactStatus(c.id, next);

      toast.success(response?.message || "Status updated");

      await load();

      if (activeId === c.id) {
        await loadThread(c.id);
      }
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to update status"));
    } finally {
      setToggling(false);
    }
  };

  const handleDeleteThread = async () => {
    if (!confirmDeleteThread) return;

    setDeleting(true);

    try {
      const response = await deleteContact(confirmDeleteThread.id);

      toast.success(response?.message || "Contact deleted");

      if (activeId === confirmDeleteThread.id) {
        closeThread();
      }

      setConfirmDeleteThread(null);
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to delete contact"));
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteMessage = async () => {
    if (!confirmDeleteMessage) return;

    setDeleting(true);

    try {
      const response = await deleteContactMessage(confirmDeleteMessage.id);

      toast.success(response?.message || "Message deleted");
      setConfirmDeleteMessage(null);

      if (activeId) {
        await loadThread(activeId);
      }
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to delete message"));
    } finally {
      setDeleting(false);
    }
  };

  const filtered = useMemo(() => {
    let base = contacts;

    if (filter !== "all") {
      base = base.filter((c) => normalizeStatus(c.status) === filter);
    }

    const q = search.trim().toLowerCase();

    if (!q) return base;

    return base.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.message.toLowerCase().includes(q) ||
        c.phoneNumber.toLowerCase().includes(q)
    );
  }, [contacts, filter, search]);

  const counts = useMemo(() => {
    const pending = contacts.filter((c) => normalizeStatus(c.status) === "pending").length;
    const solved = contacts.filter((c) => normalizeStatus(c.status) === "solved").length;

    return {
      all: contacts.length,
      pending,
      solved,
    };
  }, [contacts]);

  return (
    <div className="contact-page">
      <div className="contact-header">
        <div className="contact-header-text">
          <h2>Contact Inbox</h2>
          <p className="contact-subtitle">
            Reply to inquiries and mark conversations as resolved when help is delivered
          </p>
        </div>
      </div>

      <div className="contact-toolbar">
        <div className="contact-tabs">
          <button
            className={`contact-tab ${filter === "all" ? "contact-tab-active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All <span>{counts.all}</span>
          </button>

          <button
            className={`contact-tab ${filter === "pending" ? "contact-tab-active" : ""}`}
            onClick={() => setFilter("pending")}
          >
            Pending <span>{counts.pending}</span>
          </button>

          <button
            className={`contact-tab ${filter === "solved" ? "contact-tab-active" : ""}`}
            onClick={() => setFilter("solved")}
          >
            Solved <span>{counts.solved}</span>
          </button>
        </div>

        <input
          className="contact-search"
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, phone, message..."
        />
      </div>

      <div className="contact-scroll">
        {loading ? (
          <div className="contact-loading">
            <span className="contact-spin" />
            <span>Loading contacts...</span>
          </div>
        ) : contacts.length === 0 ? (
          <div className="contact-empty">
            No contact messages yet. Inquiries submitted through the public form will appear here.
          </div>
        ) : filtered.length === 0 ? (
          <div className="contact-empty">
            No messages match your current filter or search.
          </div>
        ) : (
          <div className="contact-list">
            {filtered.map((c) => {
              const status = normalizeStatus(c.status);
              return (
                <div
                  className={`contact-row ${status === "solved" ? "contact-row-solved" : ""}`}
                  key={c.id}
                >
                  <div className="contact-row-main" onClick={() => openThread(c.id)}>
                    <div className="contact-row-head">
                      <span className="contact-name">{c.name}</span>

                      <span
                        className={`contact-pill ${
                          status === "solved"
                            ? "contact-pill-solved"
                            : "contact-pill-pending"
                        }`}
                      >
                        {status === "solved" ? "Solved" : "Pending"}
                      </span>

                      <span className="contact-method">{c.contactMethod}</span>
                    </div>

                    <span className="contact-email">{c.email}</span>

                    <p className="contact-preview">{c.message}</p>

                    <span className="contact-meta">
                      {c.phoneNumber} · {formatDate(c.createdAt)}
                    </span>
                  </div>

                  <div className="contact-row-actions">
                    <button className="contact-btn" onClick={() => openThread(c.id)}>
                      Open
                    </button>

                    <button
                      className="contact-btn"
                      onClick={() => handleToggleStatus(c)}
                      disabled={toggling}
                    >
                      {status === "solved" ? "Reopen" : "Resolve"}
                    </button>

                    {isSuperAdmin && (
                      <button
                        className="contact-btn contact-btn-danger"
                        onClick={() => setConfirmDeleteThread(c)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {activeId !== null && (
        <div className="contact-thread-overlay" onClick={closeThread}>
          <div
            className="contact-thread-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="contact-thread-head">
              <div className="contact-thread-head-text">
                <h3>{threadContact ? threadContact.name : "Conversation"}</h3>

                <span className="contact-thread-sub">
                  {threadContact ? threadContact.email : ""}
                  {threadContact && normalizeStatus(threadContact.status) === "solved"
                    ? " · solved"
                    : ""}
                </span>
              </div>

              <button
                className="contact-thread-close"
                onClick={closeThread}
                aria-label="Close"
              >
                X
              </button>
            </div>

            {threadLoading ? (
              <div className="contact-loading contact-thread-loading">
                <span className="contact-spin" />
                <span>Loading conversation...</span>
              </div>
            ) : (
              <>
                <div className="contact-thread-messages">
                  {threadMessages.length === 0 && (
                    <div className="contact-thread-empty">
                      No messages yet. Send the first reply below.
                    </div>
                  )}

                  {threadMessages.map((m) => (
                    <div
                      className={`contact-bubble ${
                        isAdminSender(m) ? "contact-bubble-out" : "contact-bubble-in"
                      }`}
                      key={m.id}
                    >
                      <div className="contact-bubble-head">
                        <span className="contact-bubble-from">
                          {bubbleSenderLabel(m)}
                        </span>

                        <span className="contact-bubble-time">
                          {formatDate(m.createdAt)}
                        </span>
                      </div>

                      <div className="contact-bubble-to">
                        To: {bubbleRecipientLabel(m)}
                      </div>

                      {m.subject && (
                        <div className="contact-bubble-subject">
                          {m.subject}
                        </div>
                      )}

                      <div className="contact-bubble-body">{m.body}</div>

                      {isSuperAdmin && (
                        <button
                          className="contact-bubble-delete"
                          onClick={() => setConfirmDeleteMessage(m)}
                          disabled={deleting}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {threadContact && normalizeStatus(threadContact.status) === "solved" ? (
                  <div className="contact-thread-solved">
                    This conversation is resolved. Reopen it to send a reply.
                  </div>
                ) : (
                  <div className="contact-reply-form">
                    <input
                      className="contact-reply-subject"
                      type="text"
                      value={replySubject}
                      onChange={(e) => setReplySubject(e.target.value)}
                      placeholder="Subject (optional)"
                      disabled={sending}
                      maxLength={255}
                    />

                    <textarea
                      className="contact-reply-body"
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      placeholder="Write your reply..."
                      rows={4}
                      disabled={sending}
                      maxLength={REPLY_MAX}
                    />

                    <div className="contact-reply-meta">
                      <span
                        className={`contact-reply-count ${
                          replyBody.length > REPLY_MAX * 0.9 ? "contact-reply-count-warn" : ""
                        }`}
                      >
                        {replyBody.length}/{REPLY_MAX}
                      </span>
                    </div>

                    <div className="contact-reply-actions">
                      <button
                        className="contact-btn"
                        onClick={() => handleToggleStatus(threadContact!)}
                        disabled={toggling || sending}
                      >
                        Mark Resolved
                      </button>

                      <button
                        className="contact-btn contact-btn-primary"
                        onClick={handleSendReply}
                        disabled={sending || !replyBody.trim()}
                      >
                        {sending ? "Sending..." : "Send Reply"}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {confirmDeleteThread && (
        <div
          className="contact-confirm-overlay"
          onClick={() => setConfirmDeleteThread(null)}
        >
          <div
            className="contact-confirm-card"
            onClick={(e) => e.stopPropagation()}
          >
            <h4>Delete this entire conversation?</h4>

            <p>
              The thread with <strong>{confirmDeleteThread.name}</strong> and all its messages
              will be permanently deleted. This action cannot be undone.
            </p>

            <div className="contact-confirm-actions">
              <button
                className="contact-confirm-cancel"
                onClick={() => setConfirmDeleteThread(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                className="contact-confirm-delete"
                onClick={handleDeleteThread}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete Thread"}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDeleteMessage && (
        <div
          className="contact-confirm-overlay"
          onClick={() => setConfirmDeleteMessage(null)}
        >
          <div
            className="contact-confirm-card"
            onClick={(e) => e.stopPropagation()}
          >
            <h4>Delete this message?</h4>

            <p>This single message will be removed from the thread.</p>

            <div className="contact-confirm-actions">
              <button
                className="contact-confirm-cancel"
                onClick={() => setConfirmDeleteMessage(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                className="contact-confirm-delete"
                onClick={handleDeleteMessage}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete Message"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactManagement;