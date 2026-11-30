import { useState } from "react";
import { toast } from "sonner";
import { Save, X, Loader2, Upload, Link as LinkIcon } from "lucide-react";
import { createSocialLink } from "../../../Features/social-links/socialLinks";
import "./CreateSocialLink.css";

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

const CreateSocialLink = ({ nextOrder, onCancel, onCreated }: Props) => {
  const [form, setForm] = useState({
    platformName: "",
    url: "",
    platformIconUrl: "",
    displayOrder: nextOrder,
    isActive: true,
  });
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const platformName = form.platformName.trim();
    const url = form.url.trim();
    const platformIconUrl = form.platformIconUrl.trim();

    if (!platformName) return toast.error("Platform name is required");
    if (platformName.length > 100) return toast.error("Platform name is too long");
    if (!url) return toast.error("URL is required");
    if (!/^https?:\/\/.+\..+/i.test(url) && !url.includes("@")) {
      return toast.error("Enter a valid URL (https://...)");
    }
    if (platformIconUrl && !/^https?:\/\/.+\..+/i.test(platformIconUrl)) {
      return toast.error("Icon URL is invalid");
    }
    if (form.displayOrder < 0) return toast.error("Display order must be a non-negative number");

    setSaving(true);
    try {
      const data = new FormData();
      data.append("platformName", platformName);
      data.append("url", url);
      if (platformIconUrl) data.append("platformIconUrl", platformIconUrl);
      data.append("displayOrder", String(form.displayOrder));
      data.append("isActive", String(form.isActive));
      if (iconFile) data.append("platformIconFile", iconFile);

      const response = await createSocialLink(data);
      toast.success(response?.message || "Social link created");
      onCreated();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to create social link"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="csl-form">
      <div className="csl-form-header">
        <h3>New Social Link</h3>
        <button type="button" className="csl-form-close" onClick={onCancel} disabled={saving}>
          <X size={15} />
        </button>
      </div>

      <div className="csl-grid">
        <div className="csl-field">
          <label>Platform Name *</label>
          <input
            type="text"
            value={form.platformName}
            onChange={(e) => setForm({ ...form, platformName: e.target.value })}
            placeholder="e.g. GitHub, LinkedIn, Twitter"
            maxLength={100}
            required
            disabled={saving}
          />
        </div>

        <div className="csl-field">
          <label>URL *</label>
          <div className="csl-input-wrapper">
            <LinkIcon size={14} className="csl-input-icon" />
            <input
              type="text"
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              placeholder="https://github.com/username"
              required
              disabled={saving}
            />
          </div>
        </div>

        <div className="csl-field">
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

        <div className="csl-field">
          <label>Visibility</label>
          <button
            type="button"
            className={`csl-toggle ${form.isActive ? "csl-toggle-on" : ""}`}
            onClick={() => setForm({ ...form, isActive: !form.isActive })}
            disabled={saving}
          >
            {form.isActive ? "Visible" : "Hidden"}
          </button>
        </div>
      </div>

      <div className="csl-grid">
        <div className="csl-field">
          <label>Icon File</label>
          <label className="csl-file-input">
            <Upload size={14} />
            <span>{iconFile?.name || "Choose image..."}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setIconFile(e.target.files?.[0] || null)}
              disabled={saving}
            />
          </label>
        </div>

        <div className="csl-field">
          <label>Or Paste Icon URL</label>
          <input
            type="url"
            value={form.platformIconUrl}
            onChange={(e) => setForm({ ...form, platformIconUrl: e.target.value })}
            placeholder="https://..."
            disabled={saving}
          />
        </div>
      </div>

      <div className="csl-form-actions">
        <button type="button" className="csl-cancel-btn" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="csl-submit-btn" disabled={saving}>
          {saving ? <Loader2 size={14} className="csl-spin" /> : <Save size={14} />}
          {saving ? "Saving..." : "Create Link"}
        </button>
      </div>
    </form>
  );
};

export default CreateSocialLink;