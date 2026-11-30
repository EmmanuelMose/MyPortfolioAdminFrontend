import { useState } from "react";
import { toast } from "sonner";
import { Save, X, Loader2, User, FileText, Image as ImageIcon } from "lucide-react";
import { createHeroProfile } from "../../../Features/hero-profile/heroProfile";
import "./CreateHeroProfile.css";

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

const CreateHeroProfile = ({ onCancel, onCreated }: Props) => {
  const [form, setForm] = useState({
    fullName: "",
    greeting: "",
    bio: "",
    cvUploadUrl: "",
    profileImageUrl: "",
  });
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.fullName.trim()) return toast.error("Full name is required");
    if (form.fullName.trim().length < 2) return toast.error("Full name is too short");
    if (!form.greeting.trim()) return toast.error("Greeting is required");
    if (!form.bio.trim()) return toast.error("Bio is required");
    if (form.bio.trim().length < 20) return toast.error("Bio should be at least 20 characters");
    if (!cvFile && !form.cvUploadUrl.trim()) {
      return toast.error("Upload a CV file or paste a CV URL");
    }

    setSaving(true);
    try {
      const data = new FormData();
      data.append("fullName", form.fullName.trim());
      data.append("greeting", form.greeting.trim());
      data.append("bio", form.bio.trim());
      if (form.cvUploadUrl.trim()) data.append("cvUploadUrl", form.cvUploadUrl.trim());
      if (form.profileImageUrl.trim()) data.append("profileImageUrl", form.profileImageUrl.trim());
      if (cvFile) data.append("cvFile", cvFile);
      if (profileImageFile) data.append("profileImageFile", profileImageFile);

      const response = await createHeroProfile(data);
      toast.success(response?.message || "Hero profile created");
      onCreated();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to create profile"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="hcp-form">
      <div className="hcp-form-header">
        <h3>Create Hero Profile</h3>
        <button type="button" className="hcp-form-close" onClick={onCancel} disabled={saving}>
          <X size={15} />
        </button>
      </div>

      <section className="hcp-section">
        <div className="hcp-section-head">
          <div className="hcp-section-icon">
            <User size={15} />
          </div>
          <div>
            <h4>Basic Information</h4>
            <p>What visitors see first on your portfolio.</p>
          </div>
        </div>

        <div className="hcp-fields">
          <div className="hcp-field">
            <label>Full Name *</label>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="e.g. Emmanuel Guru"
              required
              disabled={saving}
            />
          </div>

          <div className="hcp-field">
            <label>Greeting *</label>
            <input
              type="text"
              value={form.greeting}
              onChange={(e) => setForm({ ...form, greeting: e.target.value })}
              placeholder="e.g. Hi, It's"
              required
              disabled={saving}
            />
          </div>

          <div className="hcp-field">
            <label>Bio *</label>
            <textarea
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              rows={5}
              placeholder="Tell visitors about yourself..."
              required
              disabled={saving}
            />
          </div>
        </div>
      </section>

      <section className="hcp-section">
        <div className="hcp-section-head">
          <div className="hcp-section-icon">
            <FileText size={15} />
          </div>
          <div>
            <h4>Curriculum Vitae</h4>
            <p>Upload a PDF file or paste a direct link to your CV.</p>
          </div>
        </div>

        <div className="hcp-row">
          <div className="hcp-field">
            <label>Upload CV (PDF)</label>
            <label className="hcp-file-input">
              <FileText size={14} />
              <span>{cvFile?.name || "Choose PDF..."}</span>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                disabled={saving}
              />
            </label>
          </div>

          <div className="hcp-field">
            <label>Or Paste CV URL</label>
            <input
              type="url"
              value={form.cvUploadUrl}
              onChange={(e) => setForm({ ...form, cvUploadUrl: e.target.value })}
              placeholder="https://..."
              disabled={saving}
            />
          </div>
        </div>
      </section>

      <section className="hcp-section">
        <div className="hcp-section-head">
          <div className="hcp-section-icon">
            <ImageIcon size={15} />
          </div>
          <div>
            <h4>Profile Image</h4>
            <p>Square images look best. 800×800 or larger recommended.</p>
          </div>
        </div>

        <div className="hcp-row">
          <div className="hcp-field">
            <label>Upload Profile Image</label>
            <label className="hcp-file-input">
              <ImageIcon size={14} />
              <span>{profileImageFile?.name || "Choose image..."}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setProfileImageFile(e.target.files?.[0] || null)}
                disabled={saving}
              />
            </label>
          </div>

          <div className="hcp-field">
            <label>Or Paste Image URL</label>
            <input
              type="url"
              value={form.profileImageUrl}
              onChange={(e) => setForm({ ...form, profileImageUrl: e.target.value })}
              placeholder="https://..."
              disabled={saving}
            />
          </div>
        </div>
      </section>

      <div className="hcp-form-actions">
        <button type="button" className="hcp-cancel-btn" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="hcp-submit-btn" disabled={saving}>
          {saving ? <Loader2 size={14} className="hcp-spin" /> : <Save size={14} />}
          {saving ? "Saving..." : "Create Profile"}
        </button>
      </div>
    </form>
  );
};

export default CreateHeroProfile;