import { useEffect, useState, useCallback, useRef } from "react";
import { toast } from "sonner";
import {
  listEducation,
  deleteEducation,
  type Education as EducationItem,
} from "../../../Features/education/education";
import { Plus, Pencil, Trash2, Loader2, GraduationCap, Calendar, Image as ImageIcon } from "lucide-react";
import CreateEducation from "./CreateEducation";
import EditEducation from "./EditEducation";
import "./Education.css";

const INITIAL_VISIBLE = 3;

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

const formatDatePart = (raw?: string | null): string => {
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

const formatPeriod = (start?: string | null, end?: string | null) => {
  const s = formatDatePart(start);
  const e = formatDatePart(end);

  if (!s && !e) return "—";
  if (s && !e) return `From ${s} — To Present`;
  if (!s && e) return `To ${e}`;
  return `From ${s} — To ${e}`;
};

const Education = () => {
  const [items, setItems] = useState<EducationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<EducationItem | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<EducationItem | null>(null);
  const [showAll, setShowAll] = useState(false);

  const formRef = useRef<HTMLDivElement | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listEducation();
      if (response?.success && response.data) setItems(response.data);
      else toast.error("Unexpected response from server");
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to load education"));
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

  const openEdit = (item: EducationItem) => {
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
      const response = await deleteEducation(confirmDelete.id);
      toast.success(response?.message || "Education deleted");
      setConfirmDelete(null);
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to delete education"));
    }
  };

  const visibleItems = showAll ? items : items.slice(0, INITIAL_VISIBLE);
  const hasMore = items.length > INITIAL_VISIBLE;
  const formOpen = showCreate || !!editTarget;

  return (
    <div className="edu-page">
      <div className="edu-header">
        <div className="edu-header-text">
          <h2>Education</h2>
          <p className="edu-subtitle">
            Degrees, courses, and certifications from institutions — manage your academic journey
          </p>
        </div>
        {!formOpen && (
          <button className="edu-add-btn" onClick={openCreate}>
            <Plus size={15} />
            Add Education
          </button>
        )}
      </div>

      <div ref={formRef} className="edu-form-anchor">
        {showCreate && <CreateEducation onCancel={closeForms} onCreated={handleSaved} />}
        {editTarget && (
          <EditEducation
            education={editTarget}
            onCancel={closeForms}
            onUpdated={handleSaved}
          />
        )}
      </div>

      {loading ? (
        <div className="edu-loading">
          <Loader2 size={22} className="edu-spin" />
          <span>Loading education...</span>
        </div>
      ) : items.length === 0 ? (
        <div className="edu-empty">
          <GraduationCap size={26} className="edu-empty-icon" />
          <p>No education entries yet. Add your first one above.</p>
        </div>
      ) : (
        <>
          <div className="edu-list">
            {visibleItems.map((item) => {
              const image = item.imageCloudinaryUrl || item.imageUrl || "";
              return (
                <div className="edu-card" key={item.id}>
                  <div className="edu-card-thumb">
                    {image ? (
                      <img src={image} alt={item.institutionName} />
                    ) : (
                      <ImageIcon size={18} />
                    )}
                  </div>

                  <div className="edu-card-main">
                    <div className="edu-card-head">
                      <h4>{item.degreeOrCourse}</h4>
                      <span className="edu-card-institution">{item.institutionName}</span>
                    </div>
                    <div className="edu-card-period">
                      <Calendar size={12} />
                      {formatPeriod(item.startDate, item.endDate)}
                    </div>
                    {item.description && <p className="edu-card-desc">{item.description}</p>}
                  </div>

                  <div className="edu-card-actions">
                    <button
                      className="edu-action-btn"
                      onClick={() => openEdit(item)}
                      title="Edit"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      className="edu-action-btn edu-action-danger"
                      onClick={() => setConfirmDelete(item)}
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {hasMore && (
            <div className="edu-more-row">
              <button className="edu-more-btn" onClick={() => setShowAll((v) => !v)}>
                {showAll ? "Show Less" : `Show More (${items.length - INITIAL_VISIBLE})`}
              </button>
            </div>
          )}
        </>
      )}

      {confirmDelete && (
        <div className="edu-confirm-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="edu-confirm-card" onClick={(e) => e.stopPropagation()}>
            <h4>Delete this education record?</h4>
            <p>
              <strong>
                {confirmDelete.degreeOrCourse} @ {confirmDelete.institutionName}
              </strong>{" "}
              will be permanently removed from your portfolio.
            </p>
            <div className="edu-confirm-actions">
              <button className="edu-confirm-cancel" onClick={() => setConfirmDelete(null)}>
                Cancel
              </button>
              <button className="edu-confirm-delete" onClick={handleDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Education;