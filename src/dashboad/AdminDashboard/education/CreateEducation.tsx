import { useState } from "react";
import { toast } from "sonner";
import { Save, X, Loader2, Upload, GraduationCap, BookOpen, Calendar } from "lucide-react";
import { createEducation, type EducationPayload } from "../../../Features/education/education";
import "./CreateEducation.css";

type Props = {
  onCancel: () => void;
  onCreated: () => void;
};

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

const normalizeDateInput = (value: string): string => {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^\d{4}$/.test(trimmed)) return trimmed;
  if (/^\d{4}-\d{1,2}$/.test(trimmed)) {
    const [year, month] = trimmed.split("-");
    const monthNum = parseInt(month, 10);
    if (monthNum >= 1 && monthNum <= 12) {
      return `${year}-${String(monthNum).padStart(2, "0")}`;
    }
  }
  return trimmed;
};

const formatDatePart = (raw?: string | null): string => {
  if (!raw) return "";
  const trimmed = String(raw).trim();
  if (!trimmed) return "";
  if (/^\d{4}$/.test(trimmed)) return trimmed;
  if (/^\d{4}-\d{1,2}$/.test(trimmed)) {
    const [year, month] = trimmed.split("-");
    const monthNum = parseInt(month, 10);
    if (monthNum >= 1 && monthNum <= 12) return `${MONTH_NAMES[monthNum - 1]} ${year}`;
    return `${year}-${month}`;
  }
  return trimmed;
};

const CreateEducation = ({ onCancel, onCreated }: Props) => {
  const [form, setForm] = useState({
    institutionName: "",
    degreeOrCourse: "",
    description: "",
    startDate: "",
    endDate: "",
    imageUrl: "",
    displayOrder: 0,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const institutionName = form.institutionName.trim();
    const degreeOrCourse = form.degreeOrCourse.trim();

    if (!institutionName) return toast.error("Institution name is required");
    if (institutionName.length < 2) return toast.error("Institution name is too short");
    if (!degreeOrCourse) return toast.error("Degree/course is required");
    if (degreeOrCourse.length < 2) return toast.error("Degree/course is too short");
    if (form.displayOrder < 0) return toast.error("Display order must be a non-negative number");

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
      const payload: EducationPayload = {
        institutionName,
        degreeOrCourse,
        description: form.description.trim() || null,
        startDate: startDate || null,
        endDate: endDate || null,
        imageUrl: form.imageUrl.trim() || null,
        displayOrder: form.displayOrder,
        imageFile,
      };
      const response = await createEducation(payload);
      toast.success(response?.message || "Education created");
      onCreated();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to create education"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="ce-form">
      <div className="ce-form-header">
        <h3>New Education</h3>
        <button type="button" className="ce-form-close" onClick={onCancel} disabled={saving}>
          <X size={15} />
        </button>
      </div>

      <div className="ce-grid">
        <div className="ce-field">
          <label>Institution Name *</label>
          <div className="ce-input-wrapper">
            <GraduationCap size={14} className="ce-input-icon" />
            <input
              type="text"
              value={form.institutionName}
              onChange={(e) => setForm({ ...form, institutionName: e.target.value })}
              placeholder="e.g. Harvard University"
              maxLength={255}
              required
              disabled={saving}
            />
          </div>
        </div>

        <div className="ce-field">
          <label>Degree / Course *</label>
          <div className="ce-input-wrapper">
            <BookOpen size={14} className="ce-input-icon" />
            <input
              type="text"
              value={form.degreeOrCourse}
              onChange={(e) => setForm({ ...form, degreeOrCourse: e.target.value })}
              placeholder="e.g. BSc Computer Science"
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
              placeholder="YYYY-MM or YYYY"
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

        <div className="ce-field">
          <label>External Image URL</label>
          <input
            type="url"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            placeholder="https://example.com/image.jpg"
            disabled={saving}
          />
        </div>

        <div className="ce-field ce-field-full">
          <label>Upload Image</label>
          <label className="ce-file-input">
            <Upload size={14} />
            <span>{fileName || "Choose image..."}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                setImageFile(file);
                setFileName(file?.name || "");
              }}
              disabled={saving}
            />
          </label>
        </div>
      </div>

      <div className="ce-field">
        <label>Description</label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={3}
          placeholder="Optional details..."
          disabled={saving}
        />
      </div>

      <div className="ce-form-actions">
        <button type="button" className="ce-cancel-btn" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="ce-submit-btn" disabled={saving}>
          {saving ? <Loader2 size={14} className="ce-spin" /> : <Save size={14} />}
          {saving ? "Saving..." : "Create Education"}
        </button>
      </div>
    </form>
  );
};

export default CreateEducation;