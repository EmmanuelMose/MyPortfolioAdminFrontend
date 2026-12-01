import { useState } from "react";
import { toast } from "sonner";
import { Save, X, Loader2, Upload, Users, Calendar } from "lucide-react";
import {
  createCommunityMoment,
  type CommunityMomentPayload,
} from "../../../Features/community-moments/communityMoments";
import "./CreateCommunityMoment.css";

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

const CreateCommunityMoment = ({ onCancel, onCreated }: Props) => {
  const [form, setForm] = useState({
    title: "",
    description: "",
    dateOfEvent: "",
    imageUrl: "",
    displayOrder: 0,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = form.title.trim();

    if (!title) return toast.error("Title is required");
    if (title.length < 2) return toast.error("Title is too short");
    if (title.length > 255) return toast.error("Title is too long (max 255 chars)");
    if (form.displayOrder < 0) return toast.error("Display order must be a non-negative number");

    setSaving(true);
    try {
      const payload: CommunityMomentPayload = {
        title,
        description: form.description.trim() || null,
        dateOfEvent: form.dateOfEvent.trim() || null,
        imageUrl: form.imageUrl.trim() || null,
        displayOrder: form.displayOrder,
        imageFile,
      };
      const response = await createCommunityMoment(payload);
      toast.success(response?.message || "Community moment created");
      onCreated();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to create community moment"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="ccm-form">
      <div className="ccm-form-header">
        <h3>New Community Moment</h3>
        <button type="button" className="ccm-form-close" onClick={onCancel} disabled={saving}>
          <X size={15} />
        </button>
      </div>

      <div className="ccm-grid">
        <div className="ccm-field ccm-field-full">
          <label>Title *</label>
          <div className="ccm-input-wrapper">
            <Users size={14} className="ccm-input-icon" />
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. React Nairobi Meetup"
              maxLength={255}
              required
              disabled={saving}
            />
          </div>
        </div>

        <div className="ccm-field">
          <label>Date of Event</label>
          <div className="ccm-input-wrapper">
            <Calendar size={14} className="ccm-input-icon" />
            <input
              type="date"
              value={form.dateOfEvent}
              onChange={(e) => setForm({ ...form, dateOfEvent: e.target.value })}
              disabled={saving}
            />
          </div>
        </div>

        <div className="ccm-field">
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

        <div className="ccm-field ccm-field-full">
          <label>External Image URL</label>
          <input
            type="url"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            placeholder="https://example.com/image.jpg"
            disabled={saving}
          />
        </div>

        <div className="ccm-field ccm-field-full">
          <label>Upload Image</label>
          <label className="ccm-file-input">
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

      <div className="ccm-field">
        <label>Description</label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={4}
          placeholder="Describe the event, what happened, who attended..."
          disabled={saving}
        />
      </div>

      <div className="ccm-form-actions">
        <button type="button" className="ccm-cancel-btn" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="ccm-submit-btn" disabled={saving}>
          {saving ? <Loader2 size={14} className="ccm-spin" /> : <Save size={14} />}
          {saving ? "Saving..." : "Create Moment"}
        </button>
      </div>
    </form>
  );
};

export default CreateCommunityMoment;