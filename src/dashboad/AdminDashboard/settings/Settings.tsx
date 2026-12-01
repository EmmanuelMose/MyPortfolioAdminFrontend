import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import {
  listSettings,
  bulkUpdateSettings,
  deleteSetting,
  type Setting,
} from "../../../Features/settings/settings";
import "./Settings.css";

type FieldDef = {
  key: string;
  label: string;
  description: string;
  placeholder: string;
  multiline?: boolean;
  required?: boolean;
};

const KNOWN_FIELDS: FieldDef[] = [
  {
    key: "site_title",
    label: "Site Title",
    description: "Shown in the browser tab and site header",
    placeholder: "Emmanuel Guru Portfolio",
    required: true,
  },
  {
    key: "footer_copyright",
    label: "Footer Copyright",
    description: "Appears at the bottom of every public page",
    placeholder: "© 2026 Emmanuel Guru. All rights reserved.",
    multiline: true,
  },
  {
    key: "super_admin_whatsapp",
    label: "Super Admin WhatsApp",
    description: "Contact number displayed on the public site",
    placeholder: "+254712345678",
  },
  {
    key: "max_admin_limit",
    label: "Maximum Admin Limit",
    description: "Maximum number of registered admins allowed",
    placeholder: "5",
  },
  {
    key: "contact_email",
    label: "Contact Email",
    description: "Public contact email address",
    placeholder: "hello@example.com",
  },
  {
    key: "contact_phone",
    label: "Contact Phone",
    description: "Public contact phone number",
    placeholder: "+254712345678",
  },
  {
    key: "site_description",
    label: "Site Description",
    description: "SEO meta description for the public site",
    placeholder: "Portfolio of Emmanuel Guru...",
    multiline: true,
  },
  {
    key: "maintenance_mode",
    label: "Maintenance Mode",
    description: "Set to true to show a maintenance notice",
    placeholder: "false",
  },
];

const extractMessage = (err: any, fallback: string) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (serverMessage) return serverMessage;
  if (status === 401 || status === 403) return "You do not have permission to do that";
  if (status) return `${fallback} (${status})`;
  return fallback;
};

const Settings = () => {
  const [values, setValues] = useState<Record<string, string>>({});
  const [originalValues, setOriginalValues] = useState<Record<string, string>>({});
  const [customSettings, setCustomSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Setting | null>(null);
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listSettings();
      if (response?.success && Array.isArray(response.data)) {
        const all: Setting[] = response.data;
        const map: Record<string, string> = {};
        all.forEach((s) => {
          map[s.settingKey] = s.settingValue;
        });
        setValues(map);
        setOriginalValues(map);

        const knownKeys = new Set(KNOWN_FIELDS.map((f) => f.key));
        setCustomSettings(all.filter((s) => !knownKeys.has(s.settingKey)));
      } else {
        toast.error("Unexpected response from server");
      }
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to load settings"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleChange = (key: string, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const isDirty = () => {
    const allKeys = new Set([
      ...Object.keys(values),
      ...Object.keys(originalValues),
    ]);
    for (const key of allKeys) {
      if ((values[key] || "") !== (originalValues[key] || "")) return true;
    }
    return false;
  };

  const changedEntries = () => {
    const allKeys = new Set([
      ...Object.keys(values),
      ...Object.keys(originalValues),
    ]);
    const changes: { key: string; value: string }[] = [];
    for (const key of allKeys) {
      const v = values[key] || "";
      const o = originalValues[key] || "";
      if (v !== o) changes.push({ key, value: v });
    }
    return changes;
  };

  const handleSave = async () => {
    const changes = changedEntries();
    if (changes.length === 0) {
      toast.error("No changes to save");
      return;
    }
    setSaving(true);
    try {
      const response = await bulkUpdateSettings(changes);
      toast.success(response?.message || "Settings saved successfully");
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to save settings"));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setValues({ ...originalValues });
    toast.success("Changes discarded");
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeletingKey(confirmDelete.settingKey);
    try {
      const response = await deleteSetting(confirmDelete.settingKey);
      toast.success(response?.message || "Setting deleted");
      setConfirmDelete(null);
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to delete setting"));
    } finally {
      setDeletingKey(null);
    }
  };

  const handleAddCustom = async () => {
    const key = newKey.trim();
    const value = newValue.trim();
    if (!key) {
      toast.error("Enter a setting key");
      return;
    }
    if (!/^[a-z0-9_]+$/i.test(key)) {
      toast.error("Key may only contain letters, numbers, and underscores");
      return;
    }
    if (originalValues[key] !== undefined) {
      toast.error("This key already exists");
      return;
    }
    setSaving(true);
    try {
      const response = await bulkUpdateSettings([{ key, value }]);
      toast.success(response?.message || "Setting added");
      setNewKey("");
      setNewValue("");
      setShowAddForm(false);
      await load();
    } catch (err: any) {
      toast.error(extractMessage(err, "Failed to add setting"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="settings-page">
        <div className="settings-loading">
          <span className="settings-spin" />
          <span>Loading settings...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div className="settings-header-text">
          <h2>Settings</h2>
          <p className="settings-subtitle">
            Configure public site metadata, contact info, and admin limits
          </p>
        </div>
        {isDirty() && (
          <div className="settings-header-actions">
            <button
              className="settings-cancel-btn"
              onClick={handleReset}
              disabled={saving}
            >
              Discard
            </button>
            <button
              className="settings-save-btn"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? <span className="settings-spin settings-spin-dark" /> : null}
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        )}
      </div>

      <section className="settings-section">
        <h3 className="settings-section-title">
          General <span>{KNOWN_FIELDS.length}</span>
        </h3>
        <div className="settings-grid">
          {KNOWN_FIELDS.map((field) => {
            const value = values[field.key] || "";
            const changed = value !== (originalValues[field.key] || "");
            return (
              <div
                key={field.key}
                className={`settings-field ${changed ? "settings-field-changed" : ""}`}
              >
                <label className="settings-label">
                  {field.label}
                  {field.required && <span className="settings-required">*</span>}
                </label>
                {field.multiline ? (
                  <textarea
                    value={value}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    disabled={saving}
                    rows={3}
                  />
                ) : (
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    disabled={saving}
                  />
                )}
                <span className="settings-hint">{field.description}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-head">
          <h3 className="settings-section-title">
            Custom Settings <span>{customSettings.length}</span>
          </h3>
          {!showAddForm && (
            <button
              className="settings-add-btn"
              onClick={() => setShowAddForm(true)}
            >
              Add Setting
            </button>
          )}
        </div>

        {showAddForm && (
          <div className="settings-add-form">
            <div className="settings-add-grid">
              <div className="settings-field">
                <label className="settings-label">Key</label>
                <input
                  type="text"
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value)}
                  placeholder="my_custom_setting"
                  disabled={saving}
                />
                <span className="settings-hint">
                  Letters, numbers, underscores only
                </span>
              </div>
              <div className="settings-field">
                <label className="settings-label">Value</label>
                <input
                  type="text"
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  placeholder="Some value"
                  disabled={saving}
                />
              </div>
            </div>
            <div className="settings-add-actions">
              <button
                className="settings-cancel-btn"
                onClick={() => {
                  setShowAddForm(false);
                  setNewKey("");
                  setNewValue("");
                }}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                className="settings-save-btn"
                onClick={handleAddCustom}
                disabled={saving}
              >
                {saving ? <span className="settings-spin settings-spin-dark" /> : null}
                {saving ? "Adding..." : "Add"}
              </button>
            </div>
          </div>
        )}

        {customSettings.length === 0 ? (
          <div className="settings-empty">
            No custom settings yet. Add one above to store arbitrary configuration.
          </div>
        ) : (
          <div className="settings-custom-list">
            {customSettings.map((s) => {
              const value = values[s.settingKey] || "";
              const changed = value !== (originalValues[s.settingKey] || "");
              return (
                <div
                  className={`settings-custom-item ${
                    changed ? "settings-custom-item-changed" : ""
                  }`}
                  key={s.settingKey}
                >
                  <div className="settings-custom-key">
                    <span className="settings-custom-key-text">{s.settingKey}</span>
                    {changed && <span className="settings-custom-badge">Edited</span>}
                  </div>
                  <div className="settings-custom-value">
                    <input
                      type="text"
                      value={value}
                      onChange={(e) => handleChange(s.settingKey, e.target.value)}
                      placeholder="Value"
                      disabled={saving}
                    />
                  </div>
                  <button
                    className="settings-delete-btn"
                    onClick={() => setConfirmDelete(s)}
                    disabled={saving || deletingKey === s.settingKey}
                    title="Delete setting"
                  >
                    Delete
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {confirmDelete && (
        <div
          className="settings-confirm-overlay"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="settings-confirm-card"
            onClick={(e) => e.stopPropagation()}
          >
            <h4>Delete this setting?</h4>
            <p>
              Setting <strong>{confirmDelete.settingKey}</strong> will be
              permanently removed. Its current value is{" "}
              <strong>{confirmDelete.settingValue || "(empty)"}</strong>.
            </p>
            <div className="settings-confirm-actions">
              <button
                className="settings-confirm-cancel"
                onClick={() => setConfirmDelete(null)}
                disabled={!!deletingKey}
              >
                Cancel
              </button>
              <button
                className="settings-confirm-delete"
                onClick={handleDelete}
                disabled={!!deletingKey}
              >
                {deletingKey ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;