import { useEffect, useState, useCallback, useRef } from "react";
import { toast } from "sonner";
import {
  listTechnologies,
  deleteTechnology,
  type Technology,
} from "../../../Features/technologies/technologies";
import { Plus, Pencil, Trash2, Loader2, Cpu, Image as ImageIcon } from "lucide-react";
import CreateTechnology from "./CreateTechnology";
import EditTechnology from "./EditTechnology";
import "./Technologies.css";

const INITIAL_VISIBLE = 3;

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

const Technologies = () => {
  const [items, setItems] = useState<Technology[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<Technology | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Technology | null>(null);
  const [showAll, setShowAll] = useState(false);

  const formRef = useRef<HTMLDivElement | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listTechnologies();
      if (response?.success && response.data) setItems(response.data);
      else toast.error("Unexpected response from server");
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to load technologies"));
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

  const openEdit = (item: Technology) => {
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
      const response = await deleteTechnology(confirmDelete.id);
      toast.success(response?.message || "Technology deleted");
      setConfirmDelete(null);
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to delete technology"));
    }
  };

  const visibleItems = showAll ? items : items.slice(0, INITIAL_VISIBLE);
  const hasMore = items.length > INITIAL_VISIBLE;
  const formOpen = showCreate || !!editTarget;

  return (
    <div className="tech-page">
      <div className="tech-header">
        <div className="tech-header-text">
          <h2>Technologies</h2>
          <p className="tech-subtitle">
            Skills and tools you work with — manage the tech stack that appears on your portfolio
          </p>
        </div>
        {!formOpen && (
          <button className="tech-add-btn" onClick={openCreate}>
            <Plus size={15} />
            Add Technology
          </button>
        )}
      </div>

      <div ref={formRef} className="tech-form-anchor">
        {showCreate && <CreateTechnology onCancel={closeForms} onCreated={handleSaved} />}
        {editTarget && (
          <EditTechnology
            technology={editTarget}
            onCancel={closeForms}
            onUpdated={handleSaved}
          />
        )}
      </div>

      {loading ? (
        <div className="tech-loading">
          <Loader2 size={22} className="tech-spin" />
          <span>Loading technologies...</span>
        </div>
      ) : items.length === 0 ? (
        <div className="tech-empty">
          <Cpu size={26} className="tech-empty-icon" />
          <p>No technologies yet. Add your first one above.</p>
        </div>
      ) : (
        <div className="tech-scroll">
          <div className="tech-grid">
            {visibleItems.map((item) => {
              const image = item.imageCloudinaryUrl || item.imageUrl || "";
              return (
                <div className="tech-card" key={item.id}>
                  <div className="tech-card-thumb">
                    {image ? (
                      <img src={image} alt={item.name} />
                    ) : (
                      <ImageIcon size={20} />
                    )}
                  </div>

                  <div className="tech-card-main">
                    <span className="tech-card-name">{item.name}</span>
                    <span className="tech-card-order">Order #{item.displayOrder}</span>
                  </div>

                  <div className="tech-card-actions">
                    <button
                      className="tech-action-btn"
                      onClick={() => openEdit(item)}
                      title="Edit"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      className="tech-action-btn tech-action-danger"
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
            <div className="tech-more-row">
              <button className="tech-more-btn" onClick={() => setShowAll((v) => !v)}>
                {showAll ? "Show Less" : `Show More (${items.length - INITIAL_VISIBLE})`}
              </button>
            </div>
          )}
        </div>
      )}

      {confirmDelete && (
        <div className="tech-confirm-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="tech-confirm-card" onClick={(e) => e.stopPropagation()}>
            <h4>Delete this technology?</h4>
            <p>
              <strong>{confirmDelete.name}</strong> will be permanently removed from your portfolio.
            </p>
            <div className="tech-confirm-actions">
              <button className="tech-confirm-cancel" onClick={() => setConfirmDelete(null)}>
                Cancel
              </button>
              <button className="tech-confirm-delete" onClick={handleDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Technologies;