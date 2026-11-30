import { useState } from "react";
import { toast } from "sonner";
import { Save, X, Loader2, Sparkles, Eye, EyeOff } from "lucide-react";
import { updateHeroSkill, type HeroSkill } from "../../../Features/hero-skills/heroSkills";
import "./EditHeroSkill.css";

type Props = {
  skill: HeroSkill;
  onCancel: () => void;
  onUpdated: () => void;
};

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

const EditHeroSkill = ({ skill, onCancel, onUpdated }: Props) => {
  const [title, setTitle] = useState(skill.title);
  const [displayOrder, setDisplayOrder] = useState(skill.displayOrder);
  const [isActive, setIsActive] = useState(skill.isActive);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return toast.error("Skill name cannot be empty");
    if (trimmed.length < 2) return toast.error("Skill name is too short");
    if (trimmed.length > 255) return toast.error("Skill name is too long");
    if (displayOrder < 0) return toast.error("Display order must be a non-negative number");

    setSaving(true);
    try {
      const response = await updateHeroSkill(skill.id, {
        title: trimmed,
        displayOrder,
        isActive,
      });
      toast.success(response?.message || "Skill updated");
      onUpdated();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to update skill"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="esk-form">
      <div className="esk-form-header">
        <h3>Edit Skill</h3>
        <button type="button" className="esk-form-close" onClick={onCancel} disabled={saving}>
          <X size={15} />
        </button>
      </div>

      <p className="esk-editing-label">
        Editing <strong>{skill.title}</strong>
      </p>

      <div className="esk-grid">
        <div className="esk-field esk-field-full">
          <label>Skill Title *</label>
          <div className="esk-input-wrapper">
            <Sparkles size={14} className="esk-input-icon" />
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={255}
              required
              disabled={saving}
            />
          </div>
        </div>

        <div className="esk-field">
          <label>Display Order</label>
          <input
            type="number"
            value={displayOrder}
            onChange={(e) => setDisplayOrder(Math.max(0, Number(e.target.value)))}
            min={0}
            disabled={saving}
          />
        </div>

        <div className="esk-field">
          <label>Visibility</label>
          <button
            type="button"
            className={`esk-toggle ${isActive ? "esk-toggle-on" : ""}`}
            onClick={() => setIsActive((v) => !v)}
            disabled={saving}
          >
            {isActive ? <Eye size={14} /> : <EyeOff size={14} />}
            {isActive ? "Visible" : "Hidden"}
          </button>
        </div>
      </div>

      <div className="esk-form-actions">
        <button type="button" className="esk-cancel-btn" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="esk-submit-btn" disabled={saving}>
          {saving ? <Loader2 size={14} className="esk-spin" /> : <Save size={14} />}
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default EditHeroSkill;