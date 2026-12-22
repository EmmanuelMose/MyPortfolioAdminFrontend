import { useEffect, useRef, useState } from "react";
import {
  type ChatParticipant,
  type ChatMessage,
} from "../../../Features/chat/chat";
import ChatHeader from "./ChatHeader";
import "./ChatWindow.css";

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

const roleLabel = (role: string) =>
  role === "super_admin" ? "Super Admin" : role === "visitor" ? "Visitor" : "Admin";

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
  isSuperAdmin,
  isMonitoredView,
  onDeleteConversation,
}: Props) => {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const typingRef = useRef<number | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingFromPeer]);

  useEffect(() => {
    setText("");
    setEditingId(null);
    setEditText("");
  }, [participant?.id, participant?.role]);

  const canMessage = !!participant && (!isMonitoredView || isSuperAdmin);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || sending || !canMessage) return;
    setSending(true);
    try {
      await onSend(text.trim());
      setText("");
      onTyping(false);
    } catch (err: any) {
      setSending(false);
      throw err;
    } finally {
      setSending(false);
    }
  };

  const handleChange = (value: string) => {
    setText(value);
    onTyping(true);
    if (typingRef.current) window.clearTimeout(typingRef.current);
    typingRef.current = window.setTimeout(() => onTyping(false), 1500);
  };

  const startEdit = (m: ChatMessage) => {
    setEditingId(m.id);
    setEditText(m.body);
  };

  const submitEdit = async (id: number) => {
    if (!editText.trim()) return;
    try {
      await onEdit(id, editText.trim());
      setEditingId(null);
      setEditText("");
    } catch {
    }
  };

  const isMine = (m: ChatMessage) => m.senderRole !== "visitor" && m.senderId === meId;

  return (
    <div className="chat-window">
      <ChatHeader
        participant={participant}
        participants={participants}
        isOnline={isOnline}
        onlineIds={onlineIds}
        onBack={onBack}
        showBack={showBack}
        isMonitoredView={isMonitoredView}
      />

      {isSuperAdmin && participant && (
        <div className="chat-window-actions">
          <button className="chat-window-delete" onClick={onDeleteConversation}>
            Delete conversation
          </button>
        </div>
      )}

      <div className="chat-window-messages">
        {loading ? (
          <div className="chat-window-empty">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="chat-window-empty">No messages yet. Start the conversation.</div>
        ) : (
          messages.map((m) => {
            const mine = isMine(m);
            const isEditing = editingId === m.id;
            const edited = !!m.editedAt;
            const canEdit =
              mine && !isEditing && Date.now() - new Date(m.createdAt).getTime() < 60000;

            return (
              <div
                key={m.id}
                className={`chat-msg ${mine ? "chat-msg-out" : "chat-msg-in"}`}
              >
                <div className="chat-msg-meta">
                  <span className="chat-msg-sender">{roleLabel(m.senderRole)}</span>
                  <span className="chat-msg-time">
                    {new Date(m.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                    {edited ? " · edited" : ""}
                  </span>
                </div>

                {isEditing ? (
                  <div className="chat-msg-edit">
                    <textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      rows={2}
                    />
                    <div className="chat-msg-edit-actions">
                      <button onClick={() => setEditingId(null)}>Cancel</button>
                      <button onClick={() => submitEdit(m.id)}>Save</button>
                    </div>
                  </div>
                ) : (
                  <div className="chat-msg-body">{m.body}</div>
                )}

                <div className="chat-msg-status">
                  {mine && m.readAt
                    ? "Read"
                    : mine && m.deliveredAt
                    ? "Delivered"
                    : ""}
                  {canEdit && !isEditing && (
                    <button className="chat-msg-edit-btn" onClick={() => startEdit(m)}>
                      Edit
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}

        {typingFromPeer && (
          <div className="chat-window-typing">
            {participant
              ? participant.role === "visitor"
                ? participant.username || "Visitor"
                : participant.firstName || "Admin"
              : "Admin"}{" "}
            is typing...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {!participant || !canMessage ? (
        <div className="chat-window-empty chat-window-empty-bottom">
          Select a conversation to start messaging.
        </div>
      ) : (
        <form className="chat-window-form" onSubmit={handleSubmit}>
          <input
            type="text"
            value={text}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Type a message..."
            disabled={sending}
          />
          <button type="submit" disabled={sending || !text.trim()}>
            {sending ? "Sending..." : "Send"}
          </button>
        </form>
      )}
    </div>
  );
};

export default ChatWindow;