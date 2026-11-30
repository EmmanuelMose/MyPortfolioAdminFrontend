import { useEffect, useState, useCallback, useRef } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2, Briefcase, Calendar, Building2 } from "lucide-react";
import { listExperience, deleteExperience } from "../../../Features/experience/experience";
import CreateExperience from "./CreateExperience";
import EditExperience from "./EditExperience";
import "./Experience.css";

const INITIAL_VISIBLE = 3;

export type ExperienceItem = {
  id: number;
  companyName: string;
  roleTitle: string;
  description?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
};

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

export const formatDatePart = (raw?: string | null): string => {
  if (!raw) return "";
  const trimmed = String(raw).trim();
  if (!trimmed) return "";

  if (/^\d{4}$/.test(trimmed)) return trimmed;

  if (/^\d{4}-\d{1,2}$/.test(trimmed)) {
    const [year, month] = trimmed.split("-");
    const monthNum = parseInt(month, 10);
    if (monthNum >= 1 && monthNum <= 12) {
      return `${MONTH_NAMES[monthNum - 1]} ${year}`;
    }
    return `${year}-${month}`;
  }

  return trimmed;
};

export const formatPeriod = (start?: string | null, end?: string | null) => {
  const s = formatDatePart(start);
  const e = formatDatePart(end);

  if (!s && !e) return "—";
  if (s && !e) return `From ${s} — To Present`;
  if (!s && e) return `To ${e}`;
  return `From ${s} — To ${e}`;
};

export const normalizeDateInput = (value: string): string => {
  const trimmed = value.trim();
  if (!trimmed) return "";

  if (/^\d{4}$/.test(trimmed)) return trimmed;

  if (/^\d{4}-\d{1,2}$/.test(trimmed)) {
    const [year, month] = trimmed.split("-");
    const monthNum = parseInt(month, 10);
    if (monthNum >= 1 && monthNum <= 12) {
      return `${year}-${String(monthNum).padStart(2, "0")}`;
    }
  }

  return trimmed;
};

const Experience = () => {
  const [items, setItems] = useState<ExperienceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<ExperienceItem | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<ExperienceItem | null>(null);
  const [showAll, setShowAll] = useState(false);

  const formRef = useRef<HTMLDivElement | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listExperience();
      if (response?.success && response.data) setItems(response.data);
      else toast.error("Unexpected response from server");
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to load experience"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const scrollToForm = () => {
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const openCreate = () => {
    setEditTarget(null);
    setShowCreate(true);
    scrollToForm();
  };

  const openEdit = (item: ExperienceItem) => {
    setShowCreate(false);
    setEditTarget(item);
    scrollToForm();
  };

  const closeForms = () => {
    setShowCreate(false);
    setEditTarget(null);
  };

  const handleSaved = async () => {
    closeForms();
    await load();
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      const response = await deleteExperience(confirmDelete.id);
      toast.success(response?.message || "Experience deleted");
      setConfirmDelete(null);
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to delete experience"));
    }
  };

  const visibleItems = showAll ? items : items.slice(0, INITIAL_VISIBLE);
  const hasMore = items.length > INITIAL_VISIBLE;
  const formOpen = showCreate || !!editTarget;

  return (
    <div className="exp-page">
      <div className="exp-header">
        <div className="exp-header-text">
          <h2>Work Experience</h2>
          <p className="exp-subtitle">
            Your professional journey — companies, roles, and what you did there
          </p>
        </div>
        {!formOpen && (
          <button className="exp-add-btn" onClick={openCreate}>
            <Plus size={15} />
            Add Experience
          </button>
        )}
      </div>

      <div ref={formRef} className="exp-form-anchor">
        {showCreate && <CreateExperience onCancel={closeForms} onCreated={handleSaved} />}
        {editTarget && (
          <EditExperience experience={editTarget} onCancel={closeForms} onUpdated={handleSaved} />
        )}
      </div>

      {loading ? (
        <div className="exp-loading">
          <Loader2 size={22} className="exp-spin" />
          <span>Loading experience...</span>
        </div>
      ) : items.length === 0 ? (
        <div className="exp-empty">
          <Briefcase size={26} className="exp-empty-icon" />
          <p>No experience entries yet. Add your first one above.</p>
        </div>
      ) : (
        <>
          <div className="exp-list">
            {visibleItems.map((item) => (
              <div className="exp-card" key={item.id}>
                <div className="exp-card-icon">
                  <Building2 size={18} />
                </div>

                <div className="exp-card-main">
                  <div className="exp-card-head">
                    <h4>{item.roleTitle}</h4>
                    <span className="exp-card-company">{item.companyName}</span>
                  </div>
                  <div className="exp-card-period">
                    <Calendar size={12} />
                    {formatPeriod(item.startDate, item.endDate)}
                  </div>
                  {item.description && <p className="exp-card-desc">{item.description}</p>}
                </div>

                <div className="exp-card-actions">
                  <button className="exp-action-btn" onClick={() => openEdit(item)} title="Edit">
                    <Pencil size={14} />
                  </button>
                  <button
                    className="exp-action-btn exp-action-danger"
                    onClick={() => setConfirmDelete(item)}
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {hasMore && (
            <div className="exp-more-row">
              <button className="exp-more-btn" onClick={() => setShowAll((v) => !v)}>
                {showAll ? "Show Less" : `Show More (${items.length - INITIAL_VISIBLE})`}
              </button>
            </div>
          )}
        </>
      )}

      {confirmDelete && (
        <div className="exp-confirm-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="exp-confirm-card" onClick={(e) => e.stopPropagation()}>
            <h4>Delete this experience?</h4>
            <p>
              <strong>
                {confirmDelete.roleTitle} @ {confirmDelete.companyName}
              </strong>{" "}
              will be permanently removed from your portfolio.
            </p>
            <div className="exp-confirm-actions">
              <button className="exp-confirm-cancel" onClick={() => setConfirmDelete(null)}>
                Cancel
              </button>
              <button className="exp-confirm-delete" onClick={handleDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Experience;