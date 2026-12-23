import { useEffect, useState, useCallback, useRef } from "react";
import { toast } from "sonner";
import {
  listCommunityMoments,
  deleteCommunityMoment,
  type CommunityMoment,
} from "../../../Features/community-moments/communityMoments";
import { Plus, Pencil, Trash2, Loader2, Calendar, Image as ImageIcon, Users } from "lucide-react";
import CreateCommunityMoment from "./CreateCommunityMoment";
import EditCommunityMoment from "./EditCommunityMoment";
import "./CommunityMoments.css";

const INITIAL_VISIBLE = 3;

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

const formatEventDate = (raw?: string | null) => {
  if (!raw) return "—";
  const trimmed = String(raw).trim();
  if (!trimmed) return "—";

  const d = new Date(trimmed);
  if (!isNaN(d.getTime())) {
    return d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  return trimmed;
};

const CommunityMoments = () => {
  const [items, setItems] = useState<CommunityMoment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<CommunityMoment | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<CommunityMoment | null>(null);
  const [showAll, setShowAll] = useState(false);

  const formRef = useRef<HTMLDivElement | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listCommunityMoments();
      if (response?.success && response.data) setItems(response.data);
      else toast.error("Unexpected response from server");
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to load community moments"));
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

  const openEdit = (item: CommunityMoment) => {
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
      const response = await deleteCommunityMoment(confirmDelete.id);
      toast.success(response?.message || "Community moment deleted");
      setConfirmDelete(null);
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to delete community moment"));
    }
  };

  const visibleItems = showAll ? items : items.slice(0, INITIAL_VISIBLE);
  const hasMore = items.length > INITIAL_VISIBLE;
  const formOpen = showCreate || !!editTarget;

  return (
    <div className="cm-page">
      <div className="cm-header">
        <div className="cm-header-text">
          <h2>Community Moments</h2>
          <p className="cm-subtitle">
            Meetups, events, and community highlights — manage what shows on your portfolio
          </p>
        </div>
        {!formOpen && (
          <button className="cm-add-btn" onClick={openCreate}>
            <Plus size={15} />
            Add Moment
          </button>
        )}
      </div>

      <div ref={formRef} className="cm-form-anchor">
        {showCreate && <CreateCommunityMoment onCancel={closeForms} onCreated={handleSaved} />}
        {editTarget && (
          <EditCommunityMoment
            moment={editTarget}
            onCancel={closeForms}
            onUpdated={handleSaved}
          />
        )}
      </div>

      <div className="cm-scroll">
        {loading ? (
          <div className="cm-loading">
            <Loader2 size={22} className="cm-spin" />
            <span>Loading community moments...</span>
          </div>
        ) : items.length === 0 ? (
          <div className="cm-empty">
            <Users size={26} className="cm-empty-icon" />
            <p>No community moments yet. Add your first one above.</p>
          </div>
        ) : (
          <>
            <div className="cm-grid">
              {visibleItems.map((item) => {
                const image = item.imageCloudinaryUrl || item.imageUrl || "";
                return (
                  <div className="cm-card" key={item.id}>
                    <div className="cm-card-thumb">
                      {image ? (
                        <img src={image} alt={item.title} />
                      ) : (
                        <ImageIcon size={20} />
                      )}
                    </div>

                    <div className="cm-card-main">
                      <div className="cm-card-head">
                        <h4>{item.title}</h4>
                        <span className="cm-card-date">
                          <Calendar size={11} />
                          {formatEventDate(item.dateOfEvent)}
                        </span>
                      </div>
                      {item.description && (
                        <p className="cm-card-desc">{item.description}</p>
                      )}
                    </div>

                    <div className="cm-card-actions">
                      <button
                        className="cm-action-btn"
                        onClick={() => openEdit(item)}
                        title="Edit"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        className="cm-action-btn cm-action-danger"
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
              <div className="cm-more-row">
                <button className="cm-more-btn" onClick={() => setShowAll((v) => !v)}>
                  {showAll ? "Show Less" : `Show More (${items.length - INITIAL_VISIBLE})`}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {confirmDelete && (
        <div className="cm-confirm-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="cm-confirm-card" onClick={(e) => e.stopPropagation()}>
            <h4>Delete this community moment?</h4>
            <p>
              <strong>{confirmDelete.title}</strong> will be permanently removed from your
              portfolio.
            </p>
            <div className="cm-confirm-actions">
              <button className="cm-confirm-cancel" onClick={() => setConfirmDelete(null)}>
                Cancel
              </button>
              <button className="cm-confirm-delete" onClick={handleDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommunityMoments;