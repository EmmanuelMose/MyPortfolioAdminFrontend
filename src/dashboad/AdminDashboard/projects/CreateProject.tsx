import { useState } from "react";
import { toast } from "sonner";
import { Save, X, Loader2, Upload, Eye, EyeOff, Plus } from "lucide-react";
import { createProject, type ProjectPayload } from "../../../Features/projects/projects";
import "./CreateProject.css";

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

const CreateProject = ({ onCancel, onCreated }: Props) => {
  const [form, setForm] = useState({
    title: "",
    description: "",
    imageUrl: "",
    liveUrl: "",
    githubUrl: "",
    displayOrder: 0,
    isPublished: false,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [saving, setSaving] = useState(false);

  const [stacks, setStacks] = useState<string[]>([]);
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
      const response = await createProject(payload);
      toast.success(response?.message || "Project created");
      onCreated();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to create project"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="cp-form">
      <div className="cp-form-header">
        <h3>New Project</h3>
        <button type="button" className="cp-form-close" onClick={onCancel} disabled={saving}>
          <X size={15} />
        </button>
      </div>

      <div className="cp-grid">
        <div className="cp-field">
          <label>Title *</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Portfolio Website"
            maxLength={255}
            required
            disabled={saving}
          />
        </div>

        <div className="cp-field">
          <label>Display Order</label>
          <input
            type="number"
            value={form.displayOrder}
            onChange={(e) => setForm({ ...form, displayOrder: Math.max(0, Number(e.target.value)) })}
            min={0}
            disabled={saving}
          />
        </div>

        <div className="cp-field">
          <label>Live URL</label>
          <input
            type="url"
            value={form.liveUrl}
            onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
            placeholder="https://example.com"
            disabled={saving}
          />
        </div>

        <div className="cp-field">
          <label>GitHub URL</label>
          <input
            type="url"
            value={form.githubUrl}
            onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
            placeholder="https://github.com/username/repo"
            disabled={saving}
          />
        </div>

        <div className="cp-field">
          <label>External Image URL</label>
          <input
            type="url"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            placeholder="https://example.com/image.jpg"
            disabled={saving}
          />
        </div>

        <div className="cp-field">
          <label>Upload Image</label>
          <label className="cp-file-input">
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

      <div className="cp-field">
        <label>Tech Stack</label>
        <div className="cp-stack-area">
          <div className="cp-stack-list">
            {stacks.map((s) => (
              <span key={s} className="cp-stack-tag">
                {s}
                <button
                  type="button"
                  className="cp-stack-remove"
                  onClick={() => removeStack(s)}
                  disabled={saving}
                  aria-label={`Remove ${s}`}
                >
                  <X size={11} />
                </button>
              </span>
            ))}

            {showStackInput ? (
              <div className="cp-stack-input-row">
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
                  className="cp-stack-add-confirm"
                  onClick={addStack}
                  disabled={saving}
                >
                  Add
                </button>
                <button
                  type="button"
                  className="cp-stack-add-cancel"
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
                className="cp-stack-add"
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

      <div className="cp-field">
        <label>Description *</label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={4}
          placeholder="Describe the project, your role, and the outcome..."
          required
          disabled={saving}
        />
      </div>

      <div className="cp-toggle-row">
        <button
          type="button"
          className={`cp-toggle ${form.isPublished ? "cp-toggle-on" : ""}`}
          onClick={() => setForm({ ...form, isPublished: !form.isPublished })}
          disabled={saving}
        >
          {form.isPublished ? <Eye size={14} /> : <EyeOff size={14} />}
          {form.isPublished ? "Published" : "Hidden"}
        </button>
      </div>

      <div className="cp-form-actions">
        <button type="button" className="cp-cancel-btn" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="cp-submit-btn" disabled={saving}>
          {saving ? <Loader2 size={14} className="cp-spin" /> : <Save size={14} />}
          {saving ? "Saving..." : "Create Project"}
        </button>
      </div>
    </form>
  );
};

export default CreateProject;