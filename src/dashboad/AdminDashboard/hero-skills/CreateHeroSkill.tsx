import { useState } from "react";
import { toast } from "sonner";
import { Save, X, Loader2, Sparkles, Eye, EyeOff } from "lucide-react";
import { createHeroSkill } from "../../../Features/hero-skills/heroSkills";
import "./CreateHeroSkill.css";

type Props = {
  nextOrder: number;
  onCancel: () => void;
  onCreated: () => void;
};

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

const CreateHeroSkill = ({ nextOrder, onCancel, onCreated }: Props) => {
  const [title, setTitle] = useState("");
  const [displayOrder, setDisplayOrder] = useState<number>(nextOrder);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return toast.error("Enter a skill name");
    if (trimmed.length < 2) return toast.error("Skill name is too short");
    if (trimmed.length > 255) return toast.error("Skill name is too long");
    if (displayOrder < 0) return toast.error("Display order must be a non-negative number");

    setSaving(true);
    try {
      const response = await createHeroSkill({
        title: trimmed,
        displayOrder,
        isActive,
      });
      toast.success(response?.message || "Skill added");
      onCreated();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to create skill"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="csk-form">
      <div className="csk-form-header">
        <h3>New Skill</h3>
        <button type="button" className="csk-form-close" onClick={onCancel} disabled={saving}>
          <X size={15} />
        </button>
      </div>

      <div className="csk-grid">
        <div className="csk-field csk-field-full">
          <label>Skill Title *</label>
          <div className="csk-input-wrapper">
            <Sparkles size={14} className="csk-input-icon" />
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. React, TypeScript, Node.js"
              maxLength={255}
              autoFocus
              required
              disabled={saving}
            />
          </div>
        </div>

        <div className="csk-field">
          <label>Display Order</label>
          <input
            type="number"
            value={displayOrder}
            onChange={(e) => setDisplayOrder(Math.max(0, Number(e.target.value)))}
            min={0}
            disabled={saving}
          />
        </div>

        <div className="csk-field">
          <label>Visibility</label>
          <button
            type="button"
            className={`csk-toggle ${isActive ? "csk-toggle-on" : ""}`}
            onClick={() => setIsActive((v) => !v)}
            disabled={saving}
          >
            {isActive ? <Eye size={14} /> : <EyeOff size={14} />}
            {isActive ? "Visible" : "Hidden"}
          </button>
        </div>
      </div>

      <div className="csk-form-actions">
        <button type="button" className="csk-cancel-btn" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="csk-submit-btn" disabled={saving}>
          {saving ? <Loader2 size={14} className="csk-spin" /> : <Save size={14} />}
          {saving ? "Saving..." : "Add Skill"}
        </button>
      </div>
    </form>
  );
};

export default CreateHeroSkill;