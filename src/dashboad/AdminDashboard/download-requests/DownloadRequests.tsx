import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import {
  CheckCircle,
  XCircle,
  Loader2,
  Clock,
  Mail,
  FileText,
  Award,
  User,
} from "lucide-react";
import {
  listDownloadRequests,
  approveDownloadRequest,
  rejectDownloadRequest,
  type DownloadRequest,
} from "../../../Features/downloadRequests/downloadRequests";
import "./DownloadRequests.css";

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

const typeIcon = (t: DownloadRequest["requestType"]) => {
  if (t === "CV") return <FileText size={14} />;
  if (t === "RESUME") return <FileText size={14} />;
  return <Award size={14} />;
};

const formatDate = (raw?: string) => {
  if (!raw) return "—";
  const d = new Date(raw);
  if (isNaN(d.getTime())) return raw;
  return d.toLocaleString();
};

const DownloadRequests = () => {
  const [items, setItems] = useState<DownloadRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listDownloadRequests();
      if (response?.success && response.data) setItems(response.data);
      else toast.error("Unexpected response from server");
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to load requests"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleApprove = async (id: number) => {
    setBusyId(id);
    try {
      const response = await approveDownloadRequest(id);
      toast.success(response?.message || "Request approved");
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to approve request"));
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (id: number) => {
    setBusyId(id);
    try {
      const response = await rejectDownloadRequest(id);
      toast.success(response?.message || "Request rejected");
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to reject request"));
    } finally {
      setBusyId(null);
    }
  };

  const pending = items.filter((i) => i.status === "PENDING");
  const others = items.filter((i) => i.status !== "PENDING");

  return (
    <div className="dr-page">
      <div className="dr-header">
        <div className="dr-header-text">
          <h2>Download Requests</h2>
          <p className="dr-subtitle">Review and approve file download requests from visitors</p>
        </div>
        <div className="dr-stats">
          <span className="dr-stat">
            <strong>{pending.length}</strong> Pending
          </span>
          <span className="dr-stat">
            <strong>{items.length}</strong> Total
          </span>
        </div>
      </div>

      <div className="dr-scroll">
        {loading ? (
          <div className="dr-loading">
            <Loader2 size={22} className="dr-spin" />
            <span>Loading requests...</span>
          </div>
        ) : items.length === 0 ? (
          <div className="dr-empty">
            <Clock size={26} className="dr-empty-icon" />
            <p>No download requests yet.</p>
          </div>
        ) : (
          <>
            <section className="dr-section">
              <h3 className="dr-section-title">
                Pending <span>{pending.length}</span>
              </h3>
              {pending.length === 0 ? (
                <div className="dr-empty-small">No pending requests.</div>
              ) : (
                <div className="dr-list">
                  {pending.map((item) => (
                    <div className="dr-card dr-card-pending" key={item.id}>
                      <div className="dr-card-icon">{typeIcon(item.requestType)}</div>
                      <div className="dr-card-main">
                        <div className="dr-card-head">
                          <span className="dr-type-pill">{item.requestType}</span>
                          {item.targetId && <span className="dr-target">#{item.targetId}</span>}
                        </div>
                        <div className="dr-card-email">
                          <User size={12} />
                          <span>{item.requesterEmail}</span>
                        </div>
                        <span className="dr-card-date">{formatDate(item.createdAt)}</span>
                      </div>
                      <div className="dr-card-actions">
                        <button
                          className="dr-action-btn dr-approve"
                          onClick={() => handleApprove(item.id)}
                          disabled={busyId === item.id}
                          title="Approve"
                        >
                          {busyId === item.id ? (
                            <Loader2 size={14} className="dr-spin" />
                          ) : (
                            <CheckCircle size={14} />
                          )}
                        </button>
                        <button
                          className="dr-action-btn dr-reject"
                          onClick={() => handleReject(item.id)}
                          disabled={busyId === item.id}
                          title="Reject"
                        >
                          <XCircle size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {others.length > 0 && (
              <section className="dr-section">
                <h3 className="dr-section-title">
                  History <span>{others.length}</span>
                </h3>
                <div className="dr-list">
                  {others.map((item) => (
                    <div className="dr-card" key={item.id}>
                      <div className="dr-card-icon">{typeIcon(item.requestType)}</div>
                      <div className="dr-card-main">
                        <div className="dr-card-head">
                          <span className="dr-type-pill">{item.requestType}</span>
                          <span className={`dr-status dr-status-${item.status.toLowerCase()}`}>
                            {item.status}
                          </span>
                        </div>
                        <div className="dr-card-email">
                          <Mail size={12} />
                          <span>{item.requesterEmail}</span>
                        </div>
                        <span className="dr-card-date">{formatDate(item.createdAt)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default DownloadRequests;