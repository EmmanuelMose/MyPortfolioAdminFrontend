import { useEffect, useState, useCallback, useRef } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2, FolderKanban, Image as ImageIcon, ExternalLink, Code2 } from "lucide-react";
import { listProjects, deleteProject, type Project } from "../../../Features/projects/projects";
import CreateProject from "./CreateProject";
import EditProject from "./EditProject";
import "./Projects.css";

const INITIAL_VISIBLE = 3;

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

const parseStacks = (raw?: string | null): string[] => {
  if (!raw) return [];
  return raw
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
};

const Projects = () => {
  const [items, setItems] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<Project | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Project | null>(null);
  const [showAll, setShowAll] = useState(false);

  const formRef = useRef<HTMLDivElement | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listProjects();
      if (response?.success && response.data) setItems(response.data);
      else toast.error("Unexpected response from server");
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to load projects"));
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

  const openEdit = (item: Project) => {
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
      const response = await deleteProject(confirmDelete.id);
      toast.success(response?.message || "Project deleted");
      setConfirmDelete(null);
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to delete project"));
    }
  };

  const visibleItems = showAll ? items : items.slice(0, INITIAL_VISIBLE);
  const hasMore = items.length > INITIAL_VISIBLE;

  const formOpen = showCreate || !!editTarget;

  return (
    <div className="proj-page">
      <div className="proj-header">
        <div className="proj-header-text">
          <h2>Projects</h2>
          <p className="proj-subtitle">Showcase your work — publish, reorder, and manage projects</p>
        </div>
        {!formOpen && (
          <button className="proj-add-btn" onClick={openCreate}>
            <Plus size={15} />
            Add Project
          </button>
        )}
      </div>

      <div ref={formRef} className="proj-form-anchor">
        {showCreate && <CreateProject onCancel={closeForms} onCreated={handleSaved} />}
        {editTarget && (
          <EditProject project={editTarget} onCancel={closeForms} onUpdated={handleSaved} />
        )}
      </div>

      {loading ? (
        <div className="proj-loading">
          <Loader2 size={22} className="proj-spin" />
          <span>Loading projects...</span>
        </div>
      ) : items.length === 0 ? (
        <div className="proj-empty">
          <FolderKanban size={26} className="proj-empty-icon" />
          <p>No projects yet. Add your first one above.</p>
        </div>
      ) : (
        <>
          <div className="proj-list">
            {visibleItems.map((item) => {
              const stacks = parseStacks(item.techStack);
              return (
                <div className="proj-card" key={item.id}>
                  <div className="proj-card-thumb">
                    {item.imageCloudinaryUrl || item.imageUrl ? (
                      <img src={item.imageCloudinaryUrl || item.imageUrl || ""} alt={item.title} />
                    ) : (
                      <ImageIcon size={18} />
                    )}
                  </div>

                  <div className="proj-card-main">
                    <div className="proj-card-head">
                      <h4>{item.title}</h4>
                      <span className={`proj-pill ${item.isPublished ? "proj-pill-live" : "proj-pill-hidden"}`}>
                        {item.isPublished ? "Published" : "Hidden"}
                      </span>
                    </div>

                    <p className="proj-card-desc">{item.description}</p>

                    {stacks.length > 0 && (
                      <div className="proj-stack-list">
                        {stacks.map((s, idx) => (
                          <span key={`${s}-${idx}`} className="proj-stack-tag">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}

                    {(item.liveUrl || item.githubUrl) && (
                      <div className="proj-card-links">
                        {item.liveUrl && (
                          <a
                            href={item.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="proj-link proj-link-live"
                          >
                            <ExternalLink size={13} /> Live Demo
                          </a>
                        )}
                        {item.githubUrl && (
                          <a
                            href={item.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="proj-link proj-link-code"
                          >
                            <Code2 size={13} /> Source Code
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="proj-card-actions">
                    <button className="proj-action-btn" onClick={() => openEdit(item)} title="Edit">
                      <Pencil size={14} />
                    </button>
                    <button
                      className="proj-action-btn proj-action-danger"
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
            <div className="proj-more-row">
              <button className="proj-more-btn" onClick={() => setShowAll((v) => !v)}>
                {showAll ? "Show Less" : `Show More (${items.length - INITIAL_VISIBLE})`}
              </button>
            </div>
          )}
        </>
      )}

      {confirmDelete && (
        <div className="proj-confirm-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="proj-confirm-card" onClick={(e) => e.stopPropagation()}>
            <h4>Delete this project?</h4>
            <p>
              <strong>{confirmDelete.title}</strong> will be permanently removed from your portfolio.
            </p>
            <div className="proj-confirm-actions">
              <button className="proj-confirm-cancel" onClick={() => setConfirmDelete(null)}>
                Cancel
              </button>
              <button className="proj-confirm-delete" onClick={handleDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;