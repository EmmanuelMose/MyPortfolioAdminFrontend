import { useEffect, useRef, useState, useMemo } from "react";
import { toast } from "sonner";
import {
  type ChatMessage,
  type ChatParticipant,
} from "../../../Features/chat/chat";
import ChatHeader from "./ChatHeader";
import "./ChatWindow.css";

const EDIT_WINDOW_MS = 60 * 1000;

type Props = {
  participant: ChatParticipant | null;
  participants: ChatParticipant[];
  messages: ChatMessage[];
  meId: number;
  isOnline: boolean;
  onlineIds: Set<number>;
  loading: boolean;
  typingFromPeer: boolean;
  onSend: (body: string) => Promise<void>;
  onEdit: (messageId: number, body: string) => Promise<void>;
  onTyping: (isTyping: boolean) => void;
  onBack: () => void;
  showBack: boolean;
  conversationId: number | null;
  isSuperAdmin: boolean;
  isMonitoredView: boolean;
  onDeleteConversation: () => void;
};

const formatTime = (raw: string): string => {
  try {
    const d = new Date(raw);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
};

const formatDayLabel = (raw: string): string => {
  try {
    const d = new Date(raw);
    if (isNaN(d.getTime())) return "";
    const today = new Date();
    const yest = new Date();
    yest.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === yest.toDateString()) return "Yesterday";
    return d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: d.getFullYear() === today.getFullYear() ? undefined : "numeric",
    });
  } catch {
    return "";
  }
};

const MAX_LEN = 5000;

const ChatWindow = ({
  participant,
  participants,
  messages,
  meId,
  isOnline,
  onlineIds,
  loading,
  typingFromPeer,
  onSend,
  onEdit,
  onTyping,
  onBack,
  showBack,
  conversationId,
  isSuperAdmin,
  isMonitoredView,
  onDeleteConversation,
}: Props) => {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");
  const [editSaving, setEditSaving] = useState(false);
  const [now, setNow] = useState(Date.now());
  const endRef = useRef<HTMLDivElement | null>(null);
  const typingTimer = useRef<number | null>(null);

  const participantMap = useMemo(() => {
    const map = new Map<number, ChatParticipant>();
    participants.forEach((p) => map.set(p.id, p));
    if (participant) map.set(participant.id, participant);
    return map;
  }, [participants, participant]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, typingFromPeer]);

  useEffect(() => {
    setText("");
    setError("");
    setEditingId(null);
    setEditText("");
  }, [conversationId]);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 5000);
    return () => window.clearInterval(interval);
  }, []);

  const handleChange = (v: string) => {
    setText(v);
    onTyping(v.length > 0);
    if (typingTimer.current) window.clearTimeout(typingTimer.current);
    typingTimer.current = window.setTimeout(() => onTyping(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    if (trimmed.length > MAX_LEN) {
      setError(`Message is too long (max ${MAX_LEN} chars)`);
      return;
    }
    setSending(true);
    setError("");
    try {
      await onSend(trimmed);
      setText("");
      onTyping(false);
    } catch (err: any) {
      setError(err?.message || "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  const canEdit = (m: ChatMessage): boolean => {
    if (m.senderId !== meId) return false;
    if (isMonitoredView) return false;
    return now - new Date(m.createdAt).getTime() <= EDIT_WINDOW_MS;
  };

  const startEdit = (m: ChatMessage) => {
    if (!canEdit(m)) return;
    setEditingId(m.id);
    setEditText(m.body);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText("");
  };

  const saveEdit = async () => {
    if (editingId === null) return;
    const trimmed = editText.trim();
    if (!trimmed) {
      toast.error("Message cannot be empty");
      return;
    }
    setEditSaving(true);
    try {
      await onEdit(editingId, trimmed);
      setEditingId(null);
      setEditText("");
    } catch (err: any) {
      toast.error(err?.message || "Failed to edit message");
    } finally {
      setEditSaving(false);
    }
  };

  const senderLabel = (msg: ChatMessage): string => {
    if (msg.senderId === 0) return "Super Admin";
    const p = participantMap.get(msg.senderId);
    if (p) return `${p.firstName} ${p.lastName}`.trim() || "Admin";
    return "Admin";
  };

  const canSend = !!participant && !isMonitoredView;

  if (!participant && participants.length === 0) {
    return (
      <section className="chat-window chat-window-empty">
        <div className="chat-window-empty-inner">
          <div className="chat-window-empty-icon">💬</div>
          <h3>Select a conversation</h3>
          <p>
            Pick someone from the sidebar to start chatting, or open the People tab to
            find a new contact.
          </p>
        </div>
      </section>
    );
  }

  let lastDay = "";

  return (
    <section className="chat-window">
      <ChatHeader
        participant={participant}
        participants={participants}
        isOnline={isOnline}
        onlineIds={onlineIds}
        onBack={onBack}
        showBack={showBack}
        isMonitoredView={isMonitoredView}
      />

      {isMonitoredView && (
        <div className="chat-window-monitor-bar">
          <span className="chat-window-monitor-text">
            Super admin view — you are observing this conversation.
          </span>
          {conversationId !== null && (
            <button
              className="chat-window-delete-btn"
              onClick={onDeleteConversation}
              type="button"
            >
              Delete
            </button>
          )}
        </div>
      )}

      {isSuperAdmin && !isMonitoredView && conversationId !== null && (
        <div className="chat-window-monitor-bar chat-window-monitor-bar-own">
          <span className="chat-window-monitor-text">Your own conversation.</span>
          <button
            className="chat-window-delete-btn"
            onClick={onDeleteConversation}
            type="button"
          >
            Delete
          </button>
        </div>
      )}

      <div className="chat-window-messages">
        {loading ? (
          <div className="chat-window-loading">
            <span className="chat-window-spin" />
            <span>Loading messages...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="chat-window-empty-thread">
            No messages yet.
            {isMonitoredView
              ? " They haven't started chatting yet."
              : " Say hi to start the conversation."}
          </div>
        ) : (
          messages.map((m) => {
            const isMine = !isMonitoredView && m.senderId === meId;
            const day = formatDayLabel(m.createdAt);
            const showDay = day !== lastDay;
            lastDay = day;
            const isEditing = editingId === m.id;
            return (
              <div key={m.id}>
                {showDay && <div className="chat-window-day">{day}</div>}
                <div
                  className={`chat-bubble-row ${
                    isMine ? "chat-bubble-row-mine" : "chat-bubble-row-their"
                  }`}
                >
                  <div
                    className={`chat-bubble ${
                      isMine ? "chat-bubble-mine" : "chat-bubble-their"
                    } ${isMonitoredView ? "chat-bubble-observed" : ""}`}
                  >
                    {isMonitoredView && (
                      <div className="chat-bubble-sender">{senderLabel(m)}</div>
                    )}
                    {isEditing ? (
                      <div className="chat-bubble-edit">
                        <textarea
                          className="chat-bubble-edit-input"
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          rows={2}
                          maxLength={MAX_LEN}
                          disabled={editSaving}
                        />
                        <div className="chat-bubble-edit-actions">
                          <button
                            type="button"
                            className="chat-bubble-edit-cancel"
                            onClick={cancelEdit}
                            disabled={editSaving}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            className="chat-bubble-edit-save"
                            onClick={saveEdit}
                            disabled={editSaving || !editText.trim()}
                          >
                            {editSaving ? "Saving..." : "Save"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="chat-bubble-body">{m.body}</div>
                    )}
                    <div className="chat-bubble-meta">
                      <span className="chat-bubble-time">
                        {formatTime(m.createdAt)}
                        {m.editedAt && " · edited"}
                      </span>
                      {isMine && (
                        <span className="chat-bubble-status">
                          {m.readAt ? "Read" : m.deliveredAt ? "Delivered" : "Sent"}
                        </span>
                      )}
                      {isMine && !isEditing && canEdit(m) && (
                        <button
                          type="button"
                          className="chat-bubble-edit-btn"
                          onClick={() => startEdit(m)}
                        >
                          Edit
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}

        {typingFromPeer && !isMonitoredView && (
          <div className="chat-bubble-row chat-bubble-row-their">
            <div className="chat-bubble chat-bubble-their chat-bubble-typing">
              <span className="chat-typing-dot" />
              <span className="chat-typing-dot" />
              <span className="chat-typing-dot" />
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {canSend ? (
        <form className="chat-composer" onSubmit={handleSubmit}>
          <textarea
            className="chat-composer-input"
            value={text}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Type a message..."
            rows={2}
            maxLength={MAX_LEN}
            disabled={sending}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e as any);
              }
            }}
          />
          <div className="chat-composer-footer">
            <span
              className={`chat-composer-counter ${
                text.length > MAX_LEN * 0.9 ? "chat-composer-counter-warn" : ""
              }`}
            >
              {text.length}/{MAX_LEN}
            </span>
            <button
              className="chat-composer-send"
              type="submit"
              disabled={sending || !text.trim()}
            >
              {sending ? "Sending..." : "Send"}
            </button>
          </div>
          {error && <div className="chat-composer-error">{error}</div>}
        </form>
      ) : (
        <div className="chat-window-observer-note">
          You are observing this conversation. Sending is disabled in monitored view.
        </div>
      )}
    </section>
  );
};

export default ChatWindow;