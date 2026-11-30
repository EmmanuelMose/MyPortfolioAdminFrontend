import { useEffect, useState, useCallback, useRef } from "react";
import { toast } from "sonner";
import {
  listSocialLinks,
  updateSocialLink,
  deleteSocialLink,
  type SocialLink,
} from "../../../Features/social-links/socialLinks";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Link as LinkIcon,
  ExternalLink,
  Image as ImageIcon,
  CheckCircle,
  XCircle,
} from "lucide-react";
import CreateSocialLink from "./CreateSocialLink";
import EditSocialLink from "./EditSocialLink";
import "./SocialLinks.css";

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

const SocialLinks = () => {
  const [links, setLinks] = useState<SocialLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<SocialLink | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<SocialLink | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const formRef = useRef<HTMLDivElement | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listSocialLinks();
      if (response?.success && response.data) setLinks(response.data);
      else toast.error("Unexpected response from server");
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to load social links"));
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

  const openEdit = (link: SocialLink) => {
    setShowCreate(false);
    setEditTarget(link);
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

  const handleToggleActive = async (link: SocialLink) => {
    setBusyId(link.id);
    try {
      const data = new FormData();
      data.append("isActive", String(!link.isActive));
      const response = await updateSocialLink(link.id, data);
      toast.success(response?.message || "Status updated");
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to update status"));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      const response = await deleteSocialLink(confirmDelete.id);
      toast.success(response?.message || "Social link deleted");
      setConfirmDelete(null);
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to delete social link"));
    }
  };

  const getIconSrc = (link: SocialLink) =>
    link.platformIconCloudinaryUrl || link.platformIconUrl || null;

  const formOpen = showCreate || !!editTarget;
  const nextOrder = links.length;

  return (
    <div className="social-page">
      <div className="social-header">
        <div className="social-header-text">
          <h2>Social Links</h2>
          <p className="social-subtitle">
            Manage the social media links that appear on your portfolio
          </p>
        </div>
        {!formOpen && (
          <button className="social-add-btn" onClick={openCreate}>
            <Plus size={15} />
            Add Link
          </button>
        )}
      </div>

      <div ref={formRef} className="social-form-anchor">
        {showCreate && (
          <CreateSocialLink
            nextOrder={nextOrder}
            onCancel={closeForms}
            onCreated={handleSaved}
          />
        )}
        {editTarget && (
          <EditSocialLink
            link={editTarget}
            onCancel={closeForms}
            onUpdated={handleSaved}
          />
        )}
      </div>

      {loading ? (
        <div className="social-loading">
          <Loader2 size={22} className="social-spin" />
          <span>Loading social links...</span>
        </div>
      ) : links.length === 0 ? (
        <div className="social-empty">
          <LinkIcon size={26} className="social-empty-icon" />
          <p>No social links yet. Add your first one above.</p>
        </div>
      ) : (
        <div className="social-list">
          {links.map((link) => {
            const icon = getIconSrc(link);
            return (
              <div
                key={link.id}
                className={`social-item ${!link.isActive ? "social-item-inactive" : ""}`}
              >
                <div className="social-item-icon">
                  {icon ? (
                    <img src={icon} alt={link.platformName} />
                  ) : (
                    <ImageIcon size={18} />
                  )}
                </div>

                <div className="social-item-main">
                  <div className="social-item-title-row">
                    <span className="social-item-title">{link.platformName}</span>
                    <span
                      className={`social-pill ${
                        link.isActive ? "social-pill-active" : "social-pill-inactive"
                      }`}
                    >
                      {link.isActive ? <CheckCircle size={11} /> : <XCircle size={11} />}
                      {link.isActive ? "Visible" : "Hidden"}
                    </span>
                  </div>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="social-item-url"
                  >
                    {link.url}
                    <ExternalLink size={11} />
                  </a>
                </div>

                <div className="social-item-actions">
                  <button
                    className="social-action-btn"
                    onClick={() => handleToggleActive(link)}
                    disabled={busyId === link.id}
                    title={link.isActive ? "Hide" : "Show"}
                  >
                    {busyId === link.id ? (
                      <Loader2 size={14} className="social-spin" />
                    ) : link.isActive ? (
                      <XCircle size={14} />
                    ) : (
                      <CheckCircle size={14} />
                    )}
                  </button>
                  <button
                    className="social-action-btn"
                    onClick={() => openEdit(link)}
                    title="Edit"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    className="social-action-btn social-action-danger"
                    onClick={() => setConfirmDelete(link)}
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {confirmDelete && (
        <div className="social-confirm-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="social-confirm-card" onClick={(e) => e.stopPropagation()}>
            <h4>Delete this social link?</h4>
            <p>
              <strong>{confirmDelete.platformName}</strong> will be removed from your portfolio.
            </p>
            <div className="social-confirm-actions">
              <button className="social-confirm-cancel" onClick={() => setConfirmDelete(null)}>
                Cancel
              </button>
              <button className="social-confirm-delete" onClick={handleDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SocialLinks;