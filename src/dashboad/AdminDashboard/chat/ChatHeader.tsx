import { type ChatParticipant } from "../../../Features/chat/chat";
import "./ChatHeader.css";

type Props = {
  participant: ChatParticipant | null;
  participants: ChatParticipant[];
  isOnline: boolean;
  onlineIds: Set<number>;
  onBack: () => void;
  showBack: boolean;
  isMonitoredView: boolean;
};

const formatLastSeen = (raw: string | null): string => {
  if (!raw) return "Offline";
  try {
    const d = new Date(raw);
    if (isNaN(d.getTime())) return "Offline";
    const diffMs = Date.now() - d.getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return "Last seen just now";
    if (mins < 60) return `Last seen ${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `Last seen ${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `Last seen ${days}d ago`;
    return `Last seen ${d.toLocaleDateString()}`;
  } catch {
    return "Offline";
  }
};

const initials = (p: ChatParticipant) =>
  `${p.firstName?.[0] || ""}${p.lastName?.[0] || ""}`.toUpperCase() || "?";

const ChatHeader = ({
  participant,
  participants,
  isOnline,
  onlineIds,
  onBack,
  showBack,
  isMonitoredView,
}: Props) => {
  if (!participant && participants.length === 0) {
    return (
      <div className="chat-header chat-header-empty">
        <span className="chat-header-empty-text">Select a conversation</span>
      </div>
    );
  }

  if (isMonitoredView && participants.length >= 2) {
    const [a, b] = participants;
    const aOnline = onlineIds.has(a.id);
    const bOnline = onlineIds.has(b.id);
    return (
      <div className="chat-header chat-header-monitored">
        {showBack && (
          <button className="chat-header-back" onClick={onBack} aria-label="Back">
            ←
          </button>
        )}
        <div className="chat-header-avatar chat-header-avatar-monitor">
          {initials(a)}
          <span
            className={`chat-header-dot ${
              aOnline ? "chat-header-dot-online" : "chat-header-dot-offline"
            }`}
          />
        </div>
        <div className="chat-header-info">
          <span className="chat-header-name">
            {a.firstName} {a.lastName}
            <span className="chat-header-monitor-sep">↔</span>
            {b.firstName} {b.lastName}
            <span className="chat-header-badge chat-header-badge-monitor">
              Monitored
            </span>
          </span>
          <span className="chat-header-status">
            Super Admin view —{" "}
            {aOnline && bOnline
              ? "both online"
              : aOnline
              ? `${a.firstName} online`
              : bOnline
              ? `${b.firstName} online`
              : "both offline"}
          </span>
        </div>
      </div>
    );
  }

  if (!participant) {
    return (
      <div className="chat-header chat-header-empty">
        <span className="chat-header-empty-text">Select a conversation</span>
      </div>
    );
  }

  return (
    <div className="chat-header">
      {showBack && (
        <button className="chat-header-back" onClick={onBack} aria-label="Back">
          ←
        </button>
      )}
      <div className="chat-header-avatar">
        {initials(participant)}
        <span
          className={`chat-header-dot ${
            isOnline ? "chat-header-dot-online" : "chat-header-dot-offline"
          }`}
        />
      </div>
      <div className="chat-header-info">
        <span className="chat-header-name">
          {participant.firstName} {participant.lastName}
          {participant.role === "super_admin" && (
            <span className="chat-header-badge">Super Admin</span>
          )}
        </span>
        <span className="chat-header-status">
          {isOnline ? "Online" : formatLastSeen(participant.lastSeenAt)}
        </span>
      </div>
    </div>
  );
};

export default ChatHeader;