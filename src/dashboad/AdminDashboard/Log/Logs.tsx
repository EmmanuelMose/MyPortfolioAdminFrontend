import { useEffect, useState, useCallback, useMemo } from "react";
import { toast } from "sonner";
import {
  listLogs,
  deleteLog,
  deleteAllLogs,
  type ActivityLog,
} from "../../../Features/activity-logs/activity-logs";
import "./Logs.css";

type Tab = "all" | "visitors" | "admins";

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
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

const INITIAL_VISIBLE = 15;

const Logs = () => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<ActivityLog | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [clearing, setClearing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listLogs();
      if (response?.success && Array.isArray(response.data)) {
        setLogs(response.data);
      } else {
        toast.error("Unexpected response from server");
      }
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to load logs"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    let base = logs;

    if (tab === "visitors") {
      base = base.filter((l) => l.userType === "visitor");
    } else if (tab === "admins") {
      base = base.filter((l) => l.userType !== "visitor");
    }

    const q = search.trim().toLowerCase();
    if (!q) return base;

    return base.filter((l) => {
      return (
        (l.userType || "").toLowerCase().includes(q) ||
        (l.userIdentifier || "").toLowerCase().includes(q) ||
        (l.actionType || "").toLowerCase().includes(q) ||
        (l.actionDetails || "").toLowerCase().includes(q) ||
        (l.ipAddress || "").toLowerCase().includes(q)
      );
    });
  }, [logs, tab, search]);

  const counts = useMemo(() => {
    const visitors = logs.filter((l) => l.userType === "visitor").length;
    const admins = logs.filter((l) => l.userType !== "visitor").length;
    return { all: logs.length, visitors, admins };
  }, [logs]);

  useEffect(() => {
    setShowAll(false);
  }, [tab, search]);

  const visible = showAll ? filtered : filtered.slice(0, INITIAL_VISIBLE);
  const hasMore = filtered.length > INITIAL_VISIBLE;

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeletingId(confirmDelete.id);
    try {
      const response = await deleteLog(confirmDelete.id);
      toast.success(response?.message || "Log deleted");
      setConfirmDelete(null);
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to delete log"));
    } finally {
      setDeletingId(null);
    }
  };

  const handleClearAll = async () => {
    setClearing(true);
    try {
      const response = await deleteAllLogs();
      toast.success(response?.message || "All logs cleared");
      setConfirmClearAll(false);
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to clear logs"));
    } finally {
      setClearing(false);
    }
  };

  const typeBadgeClass = (userType: string) => {
    if (userType === "visitor") return "logs-badge logs-badge-visitor";
    if (userType === "super_admin") return "logs-badge logs-badge-super";
    return "logs-badge logs-badge-admin";
  };

  const typeLabel = (userType: string) => {
    if (userType === "visitor") return "Visitor";
    if (userType === "super_admin") return "Super Admin";
    return "Admin";
  };

  return (
    <div className="logs-page">
      <div className="logs-header">
        <div className="logs-header-text">
          <h2>Activity Logs</h2>
          <p className="logs-subtitle">
            Full audit trail of visitor and admin activity across the portfolio
          </p>
        </div>
        {logs.length > 0 && (
          <button
            className="logs-clear-btn"
            onClick={() => setConfirmClearAll(true)}
            disabled={clearing}
          >
            Clear All Logs
          </button>
        )}
      </div>

      <div className="logs-toolbar">
        <div className="logs-tabs">
          <button
            className={`logs-tab ${tab === "all" ? "logs-tab-active" : ""}`}
            onClick={() => setTab("all")}
          >
            All <span>{counts.all}</span>
          </button>
          <button
            className={`logs-tab ${tab === "visitors" ? "logs-tab-active" : ""}`}
            onClick={() => setTab("visitors")}
          >
            Visitors <span>{counts.visitors}</span>
          </button>
          <button
            className={`logs-tab ${tab === "admins" ? "logs-tab-active" : ""}`}
            onClick={() => setTab("admins")}
          >
            Admins <span>{counts.admins}</span>
          </button>
        </div>

        <input
          className="logs-search"
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by user, action, IP..."
        />
      </div>

      <div className="logs-scroll">
        {loading ? (
          <div className="logs-loading">
            <span className="logs-spin" />
            <span>Loading logs...</span>
          </div>
        ) : logs.length === 0 ? (
          <div className="logs-empty">
            No activity logs yet. Actions performed by visitors and admins will appear here.
          </div>
        ) : filtered.length === 0 ? (
          <div className="logs-empty">
            No logs match your current filter or search.
          </div>
        ) : (
          <>
            <div className="logs-table">
              <div className="logs-table-head">
                <span>Type</span>
                <span>User</span>
                <span>Action</span>
                <span>Details</span>
                <span>IP</span>
                <span>When</span>
                <span></span>
              </div>

              {visible.map((log) => (
                <div className="logs-row" key={log.id}>
                  <div className="logs-cell">
                    <span className={typeBadgeClass(log.userType)}>
                      {typeLabel(log.userType)}
                    </span>
                  </div>
                  <div className="logs-cell logs-cell-user">
                    <span className="logs-user-text">
                      {log.userIdentifier || "anonymous"}
                    </span>
                  </div>
                  <div className="logs-cell">
                    <span className="logs-action">{log.actionType}</span>
                  </div>
                  <div className="logs-cell logs-cell-details">
                    <span className="logs-details">{log.actionDetails || "-"}</span>
                  </div>
                  <div className="logs-cell">
                    <span className="logs-ip">{log.ipAddress || "-"}</span>
                  </div>
                  <div className="logs-cell">
                    <span className="logs-when">{formatDate(log.createdAt)}</span>
                  </div>
                  <div className="logs-cell logs-cell-actions">
                    <button
                      className="logs-delete-btn"
                      onClick={() => setConfirmDelete(log)}
                      disabled={deletingId === log.id}
                      title="Delete log"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {hasMore && (
              <div className="logs-more-row">
                <button className="logs-more-btn" onClick={() => setShowAll((v) => !v)}>
                  {showAll
                    ? "Show Less"
                    : `Show More (${filtered.length - INITIAL_VISIBLE})`}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {confirmDelete && (
        <div
          className="logs-confirm-overlay"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="logs-confirm-card"
            onClick={(e) => e.stopPropagation()}
          >
            <h4>Delete this log entry?</h4>
            <p>
              <strong>{confirmDelete.actionType}</strong> by{" "}
              <strong>{confirmDelete.userIdentifier || "anonymous"}</strong> will
              be permanently removed from the audit trail.
            </p>
            <div className="logs-confirm-actions">
              <button
                className="logs-confirm-cancel"
                onClick={() => setConfirmDelete(null)}
                disabled={deletingId !== null}
              >
                Cancel
              </button>
              <button
                className="logs-confirm-delete"
                onClick={handleDelete}
                disabled={deletingId !== null}
              >
                {deletingId !== null ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmClearAll && (
        <div
          className="logs-confirm-overlay"
          onClick={() => setConfirmClearAll(false)}
        >
          <div
            className="logs-confirm-card"
            onClick={(e) => e.stopPropagation()}
          >
            <h4>Clear all activity logs?</h4>
            <p>
              This will permanently delete <strong>all {logs.length} log entries</strong>{" "}
              from the audit trail. This action cannot be undone.
            </p>
            <div className="logs-confirm-actions">
              <button
                className="logs-confirm-cancel"
                onClick={() => setConfirmClearAll(false)}
                disabled={clearing}
              >
                Cancel
              </button>
              <button
                className="logs-confirm-delete"
                onClick={handleClearAll}
                disabled={clearing}
              >
                {clearing ? "Clearing..." : "Clear All"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Logs;