import { useEffect, useState, useCallback, useRef } from "react";
import { toast } from "sonner";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Award,
  Image as ImageIcon,
  FileText,
  ExternalLink,
} from "lucide-react";
import {
  listCertifications,
  deleteCertification,
  isPdfUrl,
  type Certification,
} from "../../../Features/certifications/certifications";
import CreateCertification from "./CreateCertification";
import EditCertification from "./EditCertification";
import "./Certifications.css";

const INITIAL_VISIBLE = 3;

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

const Certifications = () => {
  const [items, setItems] = useState<Certification[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<Certification | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Certification | null>(null);
  const [showAll, setShowAll] = useState(false);

  const formRef = useRef<HTMLDivElement | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listCertifications();
      if (response?.success && response.data) setItems(response.data);
      else toast.error("Unexpected response from server");
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to load certifications"));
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

  const openEdit = (item: Certification) => {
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
      const response = await deleteCertification(confirmDelete.id);
      toast.success(response?.message || "Certification deleted");
      setConfirmDelete(null);
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to delete certification"));
    }
  };

  const openFile = (item: Certification) => {
    const url = item.imageCloudinaryUrl || item.imageUrl;
    if (!url) return toast.error("No file attached to this certification");
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const visibleItems = showAll ? items : items.slice(0, INITIAL_VISIBLE);
  const hasMore = items.length > INITIAL_VISIBLE;
  const formOpen = showCreate || !!editTarget;

  return (
    <div className="cert-page">
      <div className="cert-header">
        <div className="cert-header-text">
          <h2>Certifications</h2>
          <p className="cert-subtitle">
            Manage credentials — upload as an image or a PDF document
          </p>
        </div>
        {!formOpen && (
          <button className="cert-add-btn" onClick={openCreate}>
            <Plus size={15} />
            Add Certification
          </button>
        )}
      </div>

      <div ref={formRef} className="cert-form-anchor">
        {showCreate && <CreateCertification onCancel={closeForms} onCreated={handleSaved} />}
        {editTarget && (
          <EditCertification
            certification={editTarget}
            onCancel={closeForms}
            onUpdated={handleSaved}
          />
        )}
      </div>

      {loading ? (
        <div className="cert-loading">
          <Loader2 size={22} className="cert-spin" />
          <span>Loading certifications...</span>
        </div>
      ) : items.length === 0 ? (
        <div className="cert-empty">
          <Award size={26} className="cert-empty-icon" />
          <p>No certifications yet. Add your first one above.</p>
        </div>
      ) : (
        <>
          <div className="cert-list">
            {visibleItems.map((item) => {
              const fileUrl = item.imageCloudinaryUrl || item.imageUrl || "";
              const isPdf = isPdfUrl(fileUrl);
              const hasFile = !!fileUrl;

              return (
                <div className="cert-card" key={item.id}>
                  <div className="cert-card-thumb">
                    {hasFile && !isPdf ? (
                      <img src={fileUrl} alt={item.title} />
                    ) : hasFile && isPdf ? (
                      <FileText size={22} />
                    ) : (
                      <ImageIcon size={18} />
                    )}
                  </div>

                  <div className="cert-card-main">
                    <div className="cert-card-head">
                      <h4>{item.title}</h4>
                      <span className="cert-card-issuer">{item.issuer}</span>
                    </div>
                    {item.description && <p className="cert-card-desc">{item.description}</p>}

                    {hasFile && (
                      <div className="cert-card-links">
                        <button
                          type="button"
                          className="cert-link"
                          onClick={() => openFile(item)}
                          title={isPdf ? "Open PDF" : "View image"}
                        >
                          <ExternalLink size={13} />
                          {isPdf ? "Open PDF" : "View Image"}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="cert-card-actions">
                    <button className="cert-action-btn" onClick={() => openEdit(item)} title="Edit">
                      <Pencil size={14} />
                    </button>
                    <button
                      className="cert-action-btn cert-action-danger"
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
            <div className="cert-more-row">
              <button className="cert-more-btn" onClick={() => setShowAll((v) => !v)}>
                {showAll ? "Show Less" : `Show More (${items.length - INITIAL_VISIBLE})`}
              </button>
            </div>
          )}
        </>
      )}

      {confirmDelete && (
        <div className="cert-confirm-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="cert-confirm-card" onClick={(e) => e.stopPropagation()}>
            <h4>Delete this certification?</h4>
            <p>
              <strong>{confirmDelete.title}</strong> will be permanently removed from your portfolio.
            </p>
            <div className="cert-confirm-actions">
              <button className="cert-confirm-cancel" onClick={() => setConfirmDelete(null)}>
                Cancel
              </button>
              <button className="cert-confirm-delete" onClick={handleDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Certifications;