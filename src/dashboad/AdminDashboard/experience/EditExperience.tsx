import { useState } from "react";
import { toast } from "sonner";
import { Save, X, Loader2, Briefcase, Calendar, Building2 } from "lucide-react";
import { updateExperience } from "../../../Features/experience/experience";
import { formatDatePart, normalizeDateInput, type ExperienceItem } from "./Experience";
import "./EditExperience.css";

type Props = {
  experience: ExperienceItem;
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

const EditExperience = ({ experience, onCancel, onUpdated }: Props) => {
  const [form, setForm] = useState({
    companyName: experience.companyName,
    roleTitle: experience.roleTitle,
    description: experience.description || "",
    startDate: experience.startDate || "",
    endDate: experience.endDate || "",
    displayOrder: experience.displayOrder,
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const companyName = form.companyName.trim();
    const roleTitle = form.roleTitle.trim();

    if (!companyName) return toast.error("Company name is required");
    if (!roleTitle) return toast.error("Role title is required");

    const startDate = normalizeDateInput(form.startDate);
    const endDate = normalizeDateInput(form.endDate);

    if (startDate && !/^\d{4}(-\d{2})?$/.test(startDate)) {
      return toast.error("Start date must be YYYY-MM or YYYY");
    }
    if (endDate && !/^\d{4}(-\d{2})?$/.test(endDate)) {
      return toast.error("End date must be YYYY-MM or YYYY");
    }

    setSaving(true);
    try {
      const response = await updateExperience(experience.id, {
        companyName,
        roleTitle,
        description: form.description.trim() || null,
        startDate: startDate || null,
        endDate: endDate || null,
        displayOrder: form.displayOrder,
      });
      toast.success(response?.message || "Experience updated");
      onUpdated();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to update experience"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="ee-form">
      <div className="ee-form-header">
        <h3>Edit Experience</h3>
        <button type="button" className="ee-form-close" onClick={onCancel} disabled={saving}>
          <X size={15} />
        </button>
      </div>

      <p className="ee-editing-label">
        Editing <strong>{experience.roleTitle}</strong> @ <strong>{experience.companyName}</strong>
      </p>

      <div className="ee-grid">
        <div className="ee-field">
          <label>Company Name *</label>
          <div className="ee-input-wrapper">
            <Building2 size={14} className="ee-input-icon" />
            <input
              type="text"
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              maxLength={255}
              required
              disabled={saving}
            />
          </div>
        </div>

        <div className="ee-field">
          <label>Role Title *</label>
          <div className="ee-input-wrapper">
            <Briefcase size={14} className="ee-input-icon" />
            <input
              type="text"
              value={form.roleTitle}
              onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
              maxLength={255}
              required
              disabled={saving}
            />
          </div>
        </div>

        <div className="ee-field">
          <label>Start Date</label>
          <div className="ee-input-wrapper">
            <Calendar size={14} className="ee-input-icon" />
            <input
              type="text"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              placeholder="YYYY-MM or YYYY"
              disabled={saving}
            />
          </div>
          {form.startDate && (
            <span className="ee-date-hint">
              {formatDatePart(normalizeDateInput(form.startDate)) || "—"}
            </span>
          )}
        </div>

        <div className="ee-field">
          <label>End Date</label>
          <div className="ee-input-wrapper">
            <Calendar size={14} className="ee-input-icon" />
            <input
              type="text"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              placeholder="YYYY-MM or leave empty for Present"
              disabled={saving}
            />
          </div>
          {form.endDate && (
            <span className="ee-date-hint">
              {formatDatePart(normalizeDateInput(form.endDate)) || "—"}
            </span>
          )}
        </div>

        <div className="ee-field">
          <label>Display Order</label>
          <input
            type="number"
            value={form.displayOrder}
            onChange={(e) =>
              setForm({ ...form, displayOrder: Math.max(0, Number(e.target.value)) })
            }
            min={0}
            disabled={saving}
          />
        </div>
      </div>

      <div className="ee-field">
        <label>Description</label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={4}
          disabled={saving}
        />
      </div>

      <div className="ee-form-actions">
        <button type="button" className="ee-cancel-btn" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="ee-submit-btn" disabled={saving}>
          {saving ? <Loader2 size={14} className="ee-spin" /> : <Save size={14} />}
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default EditExperience;