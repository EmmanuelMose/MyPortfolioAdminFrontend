import { useEffect, useState, useCallback, useRef } from "react";
import { toast } from "sonner";
import {
  listPictorialsByCategory,
  deletePictorial,
  PICTORIAL_CATEGORIES,
  categoryLabel,
  type Pictorial,
  type PictorialCategory,
} from "../../../Features/pictorials/pictorials";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  ImageIcon,
  Image as ImagePlaceholder,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import CreatePictorial from "./CreatePictorial";
import EditPictorial from "./EditPictorial";
import "./Pictorials.css";

const INITIAL_VISIBLE = 5;

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

const Pictorials = () => {
  const [activeCategory, setActiveCategory] = useState<PictorialCategory>("TECH_FIELD");
  const [items, setItems] = useState<Pictorial[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<Pictorial | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Pictorial | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const formRef = useRef<HTMLDivElement | null>(null);

  const load = useCallback(async (category: PictorialCategory) => {
    setLoading(true);
    try {
      const response = await listPictorialsByCategory(category);
      if (response?.success && response.data) setItems(response.data);
      else toast.error("Unexpected response from server");
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to load pictorials"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(activeCategory);
    setShowAll(false);
  }, [activeCategory, load]);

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

  const openEdit = (item: Pictorial) => {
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
    await load(activeCategory);
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      const response = await deletePictorial(confirmDelete.id);
      toast.success(response?.message || "Pictorial deleted");
      setConfirmDelete(null);
      await load(activeCategory);
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to delete pictorial"));
    }
  };

  const handleCategoryChange = (category: PictorialCategory) => {
    if (category === activeCategory) return;
    setActiveCategory(category);
    closeForms();
    setLightboxIndex(null);
  };

  const visibleItems = showAll ? items : items.slice(0, INITIAL_VISIBLE);
  const hasMore = items.length > INITIAL_VISIBLE;
  const formOpen = showCreate || !!editTarget;

  const openLightbox = (index: number) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);

  const nextImage = () => {
    setLightboxIndex((prev) => {
      if (prev === null) return null;
      return prev === visibleItems.length - 1 ? 0 : prev + 1;
    });
  };

  const prevImage = () => {
    setLightboxIndex((prev) => {
      if (prev === null) return null;
      return prev === 0 ? visibleItems.length - 1 : prev - 1;
    });
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") nextImage();
      if (e.key === "ArrowLeft") prevImage();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, visibleItems.length]);

  const activeLightbox =
    lightboxIndex !== null && visibleItems[lightboxIndex]
      ? visibleItems[lightboxIndex]
      : null;
  const activeLightboxImage = activeLightbox
    ? activeLightbox.imageCloudinaryUrl || activeLightbox.imageUrl || ""
    : "";

  return (
    <div className="pic-page">
      <div className="pic-header">
        <div className="pic-header-text">
          <h2>Pictorials</h2>
          <p className="pic-subtitle">
            Photo galleries across two categories — tech moments and everyday life
          </p>
        </div>
        {!formOpen && (
          <button className="pic-add-btn" onClick={openCreate}>
            <Plus size={15} />
            Add Pictorial
          </button>
        )}
      </div>

      <div className="pic-tabs">
        {PICTORIAL_CATEGORIES.map((c) => (
          <button
            key={c.value}
            type="button"
            className={`pic-tab ${activeCategory === c.value ? "pic-tab-active" : ""}`}
            onClick={() => handleCategoryChange(c.value)}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div ref={formRef} className="pic-form-anchor">
        {showCreate && (
          <CreatePictorial
            defaultCategory={activeCategory}
            onCancel={closeForms}
            onCreated={handleSaved}
          />
        )}
        {editTarget && (
          <EditPictorial pictorial={editTarget} onCancel={closeForms} onUpdated={handleSaved} />
        )}
      </div>

      {loading ? (
        <div className="pic-loading">
          <Loader2 size={22} className="pic-spin" />
          <span>Loading pictorials...</span>
        </div>
      ) : items.length === 0 ? (
        <div className="pic-empty">
          <ImageIcon size={26} className="pic-empty-icon" />
          <p>No pictorials in {categoryLabel(activeCategory)} yet. Add your first one above.</p>
        </div>
      ) : (
        <div className="pic-scroll">
          <div className="pic-grid">
            {visibleItems.map((item, idx) => {
              const image = item.imageCloudinaryUrl || item.imageUrl || "";
              return (
                <div className="pic-card" key={item.id}>
                  <button
                    type="button"
                    className="pic-card-thumb"
                    onClick={() => openLightbox(idx)}
                    title="Click to view"
                  >
                    {image ? (
                      <img src={image} alt={item.title || "Pictorial"} />
                    ) : (
                      <ImagePlaceholder size={28} />
                    )}
                    <span className="pic-expand-btn" aria-hidden="true">
                      <Maximize2 size={14} />
                    </span>
                  </button>

                  <div className="pic-card-body">
                    <div className="pic-card-title">
                      {item.title || "Untitled"}
                    </div>
                    {item.description && (
                      <p className="pic-card-desc">{item.description}</p>
                    )}
                  </div>

                  <div className="pic-card-actions">
                    <button
                      className="pic-action-btn"
                      onClick={() => openEdit(item)}
                      title="Edit"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      className="pic-action-btn pic-action-danger"
                      onClick={() => setConfirmDelete(item)}
                      title="Delete"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {hasMore && (
            <div className="pic-more-row">
              <button className="pic-more-btn" onClick={() => setShowAll((v) => !v)}>
                {showAll ? "Show Less" : `Show More (${items.length - INITIAL_VISIBLE})`}
              </button>
            </div>
          )}
        </div>
      )}

      {activeLightbox && activeLightboxImage && (
        <div className="pic-lightbox" onClick={closeLightbox}>
          <button
            type="button"
            className="pic-lightbox-close"
            onClick={(e) => {
              e.stopPropagation();
              closeLightbox();
            }}
            aria-label="Close"
          >
            <X size={20} />
          </button>

          {visibleItems.length > 1 && (
            <>
              <button
                type="button"
                className="pic-lightbox-nav pic-lightbox-prev"
                onClick={(e) => {
                  e.stopPropagation();
                  prevImage();
                }}
                aria-label="Previous"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                type="button"
                className="pic-lightbox-nav pic-lightbox-next"
                onClick={(e) => {
                  e.stopPropagation();
                  nextImage();
                }}
                aria-label="Next"
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}

          <div
            className="pic-lightbox-body"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeLightboxImage}
              alt={activeLightbox.title || "Pictorial"}
              className="pic-lightbox-image"
            />
            {(activeLightbox.title || activeLightbox.description) && (
              <div className="pic-lightbox-caption">
                {activeLightbox.title && (
                  <div className="pic-lightbox-title">{activeLightbox.title}</div>
                )}
                {activeLightbox.description && (
                  <div className="pic-lightbox-desc">{activeLightbox.description}</div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="pic-confirm-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="pic-confirm-card" onClick={(e) => e.stopPropagation()}>
            <h4>Delete this pictorial?</h4>
            <p>
              <strong>{confirmDelete.title || `Pictorial #${confirmDelete.id}`}</strong> will be
              permanently removed from your portfolio.
            </p>
            <div className="pic-confirm-actions">
              <button className="pic-confirm-cancel" onClick={() => setConfirmDelete(null)}>
                Cancel
              </button>
              <button className="pic-confirm-delete" onClick={handleDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Pictorials;