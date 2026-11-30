import { useState } from "react";
import { toast } from "sonner";
import { Save, X, Loader2, Briefcase, Calendar, Building2 } from "lucide-react";
import { createExperience } from "../../../Features/experience/experience";
import { formatDatePart, normalizeDateInput } from "./Experience";
import "./CreateExperience.css";

type Props = {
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

const CreateExperience = ({ onCancel, onCreated }: Props) => {
  const [form, setForm] = useState({
    companyName: "",
    roleTitle: "",
    description: "",
    startDate: "",
    endDate: "",
    displayOrder: 0,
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
      const response = await createExperience({
        companyName,
        roleTitle,
        description: form.description.trim() || null,
        startDate: startDate || null,
        endDate: endDate || null,
        displayOrder: form.displayOrder,
      });
      toast.success(response?.message || "Experience added");
      onCreated();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to create experience"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="ce-form">
      <div className="ce-form-header">
        <h3>New Experience</h3>
        <button type="button" className="ce-form-close" onClick={onCancel} disabled={saving}>
          <X size={15} />
        </button>
      </div>

      <div className="ce-grid">
        <div className="ce-field">
          <label>Company Name *</label>
          <div className="ce-input-wrapper">
            <Building2 size={14} className="ce-input-icon" />
            <input
              type="text"
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              placeholder="e.g. Google, Freelance"
              maxLength={255}
              required
              disabled={saving}
            />
          </div>
        </div>

        <div className="ce-field">
          <label>Role Title *</label>
          <div className="ce-input-wrapper">
            <Briefcase size={14} className="ce-input-icon" />
            <input
              type="text"
              value={form.roleTitle}
              onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
              placeholder="e.g. Frontend Developer"
              maxLength={255}
              required
              disabled={saving}
            />
          </div>
        </div>

        <div className="ce-field">
          <label>Start Date</label>
          <div className="ce-input-wrapper">
            <Calendar size={14} className="ce-input-icon" />
            <input
              type="text"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              placeholder="YYYY-MM (e.g. 2022-03) or YYYY"
              disabled={saving}
            />
          </div>
          {form.startDate && (
            <span className="ce-date-hint">
              {formatDatePart(normalizeDateInput(form.startDate)) || "—"}
            </span>
          )}
        </div>

        <div className="ce-field">
          <label>End Date</label>
          <div className="ce-input-wrapper">
            <Calendar size={14} className="ce-input-icon" />
            <input
              type="text"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              placeholder="YYYY-MM or leave empty for Present"
              disabled={saving}
            />
          </div>
          {form.endDate && (
            <span className="ce-date-hint">
              {formatDatePart(normalizeDateInput(form.endDate)) || "—"}
            </span>
          )}
        </div>

        <div className="ce-field">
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

      <div className="ce-field">
        <label>Description</label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={4}
          placeholder="Describe your responsibilities and achievements..."
          disabled={saving}
        />
      </div>

      <div className="ce-form-actions">
        <button type="button" className="ce-cancel-btn" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="ce-submit-btn" disabled={saving}>
          {saving ? <Loader2 size={14} className="ce-spin" /> : <Save size={14} />}
          {saving ? "Saving..." : "Add Experience"}
        </button>
      </div>
    </form>
  );
};

export default CreateExperience;