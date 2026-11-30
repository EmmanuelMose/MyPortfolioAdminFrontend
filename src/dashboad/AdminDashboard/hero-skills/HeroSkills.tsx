import { useEffect, useState, useCallback, useRef } from "react";
import { toast } from "sonner";
import {
  listHeroSkills,
  updateHeroSkill,
  deleteHeroSkill,
  type HeroSkill,
} from "../../../Features/hero-skills/heroSkills";
import { Plus, Pencil, Trash2, Loader2, Sparkles, CheckCircle, XCircle } from "lucide-react";
import CreateHeroSkill from "./CreateHeroSkill";
import EditHeroSkill from "./EditHeroSkill";
import "./HeroSkills.css";

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

const HeroSkills = () => {
  const [skills, setSkills] = useState<HeroSkill[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<HeroSkill | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<HeroSkill | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const formRef = useRef<HTMLDivElement | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listHeroSkills();
      if (response?.success && response.data) {
        setSkills(response.data);
      } else {
        toast.error("Unexpected response from server");
      }
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to load skills"));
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

  const openEdit = (skill: HeroSkill) => {
    setShowCreate(false);
    setEditTarget(skill);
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

  const handleToggleActive = async (skill: HeroSkill) => {
    setTogglingId(skill.id);
    try {
      const response = await updateHeroSkill(skill.id, { isActive: !skill.isActive });
      toast.success(
        response?.message || (skill.isActive ? "Skill hidden" : "Skill visible")
      );
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to update skill"));
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      const response = await deleteHeroSkill(confirmDelete.id);
      toast.success(response?.message || "Skill deleted");
      setConfirmDelete(null);
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to delete skill"));
    }
  };

  const formOpen = showCreate || !!editTarget;
  const nextOrder = skills.length + 1;

  return (
    <div className="skills-page">
      <div className="skills-header">
        <div className="skills-header-text">
          <h2>Hero Skills</h2>
          <p className="skills-subtitle">Skills that appear in your portfolio hero section</p>
        </div>
        {!formOpen && (
          <button className="skills-add-btn" onClick={openCreate}>
            <Plus size={15} />
            Add Skill
          </button>
        )}
      </div>

      <div ref={formRef} className="skills-form-anchor">
        {showCreate && (
          <CreateHeroSkill
            nextOrder={nextOrder}
            onCancel={closeForms}
            onCreated={handleSaved}
          />
        )}
        {editTarget && (
          <EditHeroSkill
            skill={editTarget}
            onCancel={closeForms}
            onUpdated={handleSaved}
          />
        )}
      </div>

      {loading ? (
        <div className="skills-loading">
          <Loader2 size={22} className="skills-spin" />
          <span>Loading skills...</span>
        </div>
      ) : skills.length === 0 ? (
        <div className="skills-empty">
          <Sparkles size={26} className="skills-empty-icon" />
          <p>No skills yet. Add your first skill to get started.</p>
        </div>
      ) : (
        <div className="skills-list">
          {skills.map((skill, index) => (
            <div
              key={skill.id}
              className={`skills-item ${!skill.isActive ? "skills-item-inactive" : ""}`}
            >
              <div className="skills-item-order">{index + 1}</div>

              <div className="skills-item-main">
                <span className="skills-item-title">{skill.title}</span>
                <span
                  className={`skills-pill ${
                    skill.isActive ? "skills-pill-active" : "skills-pill-inactive"
                  }`}
                >
                  {skill.isActive ? <CheckCircle size={11} /> : <XCircle size={11} />}
                  {skill.isActive ? "Visible" : "Hidden"}
                </span>
              </div>

              <div className="skills-item-actions">
                <button
                  className="skills-action-btn"
                  onClick={() => handleToggleActive(skill)}
                  disabled={togglingId === skill.id}
                  title={skill.isActive ? "Hide skill" : "Show skill"}
                >
                  {togglingId === skill.id ? (
                    <Loader2 size={14} className="skills-spin" />
                  ) : skill.isActive ? (
                    <XCircle size={14} />
                  ) : (
                    <CheckCircle size={14} />
                  )}
                </button>
                <button
                  className="skills-action-btn"
                  onClick={() => openEdit(skill)}
                  title="Edit skill"
                >
                  <Pencil size={14} />
                </button>
                <button
                  className="skills-action-btn skills-action-danger"
                  onClick={() => setConfirmDelete(skill)}
                  title="Delete skill"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {confirmDelete && (
        <div className="skills-confirm-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="skills-confirm-card" onClick={(e) => e.stopPropagation()}>
            <h4>Delete this skill?</h4>
            <p>
              <strong>{confirmDelete.title}</strong> will be permanently removed from your hero
              skills.
            </p>
            <div className="skills-confirm-actions">
              <button
                className="skills-confirm-cancel"
                onClick={() => setConfirmDelete(null)}
              >
                Cancel
              </button>
              <button className="skills-confirm-delete" onClick={handleDelete}>
                Delete Skill
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HeroSkills;