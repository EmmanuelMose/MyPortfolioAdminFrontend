import { useState } from "react";
import { toast } from "sonner";
import { Save, X, Loader2, Upload, Eye, EyeOff, Plus } from "lucide-react";
import { updateProject, type Project, type ProjectPayload } from "../../../Features/projects/projects";
import "./EditProject.css";

type Props = {
  project: Project;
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

const parseStacks = (raw?: string | null): string[] => {
  if (!raw) return [];
  return raw
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
};

const EditProject = ({ project, onCancel, onUpdated }: Props) => {
  const [form, setForm] = useState({
    title: project.title,
    description: project.description,
    imageUrl: project.imageUrl || "",
    liveUrl: project.liveUrl || "",
    githubUrl: project.githubUrl || "",
    displayOrder: project.displayOrder,
    isPublished: project.isPublished,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [saving, setSaving] = useState(false);

  const [stacks, setStacks] = useState<string[]>(parseStacks(project.techStack));
  const [stackInput, setStackInput] = useState("");
  const [showStackInput, setShowStackInput] = useState(false);

  const addStack = () => {
    const value = stackInput.trim();
    if (!value) return;
    if (stacks.length >= 30) return toast.error("Too many tech stack items");
    if (stacks.some((s) => s.toLowerCase() === value.toLowerCase())) {
      setStackInput("");
      return toast.error("This tech is already added");
    }
    setStacks((prev) => [...prev, value]);
    setStackInput("");
  };

  const removeStack = (value: string) => {
    setStacks((prev) => prev.filter((s) => s !== value));
  };

  const handleStackKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addStack();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = form.title.trim();
    const description = form.description.trim();

    if (!title) return toast.error("Title is required");
    if (!description) return toast.error("Description is required");
    if (title.length > 255) return toast.error("Title is too long (max 255 chars)");
    if (form.displayOrder < 0) return toast.error("Display order must be a non-negative number");

    setSaving(true);
    try {
      const payload: ProjectPayload = {
        title,
        description,
        imageUrl: form.imageUrl.trim() || null,
        liveUrl: form.liveUrl.trim() || null,
        githubUrl: form.githubUrl.trim() || null,
        techStack: stacks.length ? stacks.join(" ") : null,
        displayOrder: form.displayOrder,
        isPublished: form.isPublished,
        imageFile,
      };
      const response = await updateProject(project.id, payload);
      toast.success(response?.message || "Project updated");
      onUpdated();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to update project"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="ep-form">
      <div className="ep-form-header">
        <h3>Edit Project</h3>
        <button type="button" className="ep-form-close" onClick={onCancel} disabled={saving}>
          <X size={15} />
        </button>
      </div>

      <p className="ep-editing-label">
        Editing <strong>{project.title}</strong>
      </p>

      <div className="ep-grid">
        <div className="ep-field">
          <label>Title *</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            maxLength={255}
            required
            disabled={saving}
          />
        </div>

        <div className="ep-field">
          <label>Display Order</label>
          <input
            type="number"
            value={form.displayOrder}
            onChange={(e) => setForm({ ...form, displayOrder: Math.max(0, Number(e.target.value)) })}
            min={0}
            disabled={saving}
          />
        </div>

        <div className="ep-field">
          <label>Live URL</label>
          <input
            type="url"
            value={form.liveUrl}
            onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
            disabled={saving}
          />
        </div>

        <div className="ep-field">
          <label>GitHub URL</label>
          <input
            type="url"
            value={form.githubUrl}
            onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
            disabled={saving}
          />
        </div>

        <div className="ep-field">
          <label>External Image URL</label>
          <input
            type="url"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            disabled={saving}
          />
        </div>

        <div className="ep-field">
          <label>Replace Image</label>
          <label className="ep-file-input">
            <Upload size={14} />
            <span>{fileName || "Choose new image..."}</span>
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

      <div className="ep-field">
        <label>Tech Stack</label>
        <div className="ep-stack-area">
          <div className="ep-stack-list">
            {stacks.map((s) => (
              <span key={s} className="ep-stack-tag">
                {s}
                <button
                  type="button"
                  className="ep-stack-remove"
                  onClick={() => removeStack(s)}
                  disabled={saving}
                  aria-label={`Remove ${s}`}
                >
                  <X size={11} />
                </button>
              </span>
            ))}

            {showStackInput ? (
              <div className="ep-stack-input-row">
                <input
                  type="text"
                  value={stackInput}
                  onChange={(e) => setStackInput(e.target.value)}
                  onKeyDown={handleStackKeyDown}
                  placeholder="e.g. React"
                  autoFocus
                  disabled={saving}
                  maxLength={40}
                />
                <button
                  type="button"
                  className="ep-stack-add-confirm"
                  onClick={addStack}
                  disabled={saving}
                >
                  Add
                </button>
                <button
                  type="button"
                  className="ep-stack-add-cancel"
                  onClick={() => {
                    setShowStackInput(false);
                    setStackInput("");
                  }}
                  disabled={saving}
                  aria-label="Cancel"
                >
                  <X size={12} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="ep-stack-add"
                onClick={() => setShowStackInput(true)}
                disabled={saving}
              >
                <Plus size={12} />
                Add Tech
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="ep-field">
        <label>Description *</label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={4}
          required
          disabled={saving}
        />
      </div>

      <div className="ep-toggle-row">
        <button
          type="button"
          className={`ep-toggle ${form.isPublished ? "ep-toggle-on" : ""}`}
          onClick={() => setForm({ ...form, isPublished: !form.isPublished })}
          disabled={saving}
        >
          {form.isPublished ? <Eye size={14} /> : <EyeOff size={14} />}
          {form.isPublished ? "Published" : "Hidden"}
        </button>
      </div>

      <div className="ep-form-actions">
        <button type="button" className="ep-cancel-btn" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="ep-submit-btn" disabled={saving}>
          {saving ? <Loader2 size={14} className="ep-spin" /> : <Save size={14} />}
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default EditProject;