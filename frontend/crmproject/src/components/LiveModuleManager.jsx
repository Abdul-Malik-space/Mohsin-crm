import { useEffect, useMemo, useState } from "react";
import { Edit3, Loader2, Plus, RefreshCcw, Search, Trash2, UserPlus, X } from "lucide-react";
import api from "../api/axios";

function getDefaultValue(field) {
  if (typeof field.defaultValue === "function") return field.defaultValue();
  if (field.defaultValue !== undefined) return field.defaultValue;
  if (field.type === "number") return "";
  return "";
}

function buildInitialForm(fields = []) {
  return fields.reduce((acc, field) => {
    acc[field.name] = getDefaultValue(field);
    return acc;
  }, {});
}

function formatLabel(value = "") {
  return String(value)
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (char) => char.toUpperCase());
}

function formatValue(value) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object") return value.name || value.title || value.email || value._id || "Object";

  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
    return new Date(value).toLocaleString();
  }

  return value;
}

function parsePayload(form, fields) {
  const payload = {};

  fields.forEach((field) => {
    const value = form[field.name];

    if (field.type === "number") {
      payload[field.name] = value === "" || value === null || value === undefined ? 0 : Number(value);
    } else if (field.type === "checkbox") {
      payload[field.name] = Boolean(value);
    } else if (field.kind === "tags") {
      payload[field.name] = String(value || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    } else {
      payload[field.name] = value;
    }
  });

  return payload;
}

function StatusPill({ value }) {
  const text = String(value || "");
  const good = ["Active", "Won", "Paid", "Done", "Completed", "Resolved", "Read", "Converted"].includes(text);
  const bad = ["Lost", "Cancelled", "Overdue", "Blocked", "Archived", "Suspended", "Rejected"].includes(text);

  return (
    <span
      className={`inline-flex rounded-lg border px-2.5 py-1 text-xs font-bold ${
        good
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : bad
          ? "border-rose-200 bg-rose-50 text-rose-700"
          : "border-slate-200 bg-slate-50 text-slate-600"
      }`}
    >
      {text || "—"}
    </span>
  );
}

function FieldInput({ field, value, onChange }) {
  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 outline-none transition focus:border-slate-400 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:border-slate-600";

  if (field.type === "select") {
    return (
      <select
        value={value ?? ""}
        onChange={(event) => onChange(field.name, event.target.value)}
        className={inputClass}
        required={field.required}
      >
        {(field.options || []).map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    );
  }

  if (field.type === "textarea") {
    return (
      <textarea
        value={value ?? ""}
        onChange={(event) => onChange(field.name, event.target.value)}
        placeholder={field.placeholder}
        rows={3}
        className={inputClass}
        required={field.required}
      />
    );
  }

  return (
    <input
      type={field.type || "text"}
      value={value ?? ""}
      onChange={(event) => onChange(field.name, event.target.value)}
      placeholder={field.placeholder}
      className={inputClass}
      required={field.required}
    />
  );
}

function LiveModuleManager({ config, compact = false, onChanged }) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formOpen, setFormOpen] = useState(!compact && !config.readOnly);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(() => buildInitialForm(config.fields));

  const columns = useMemo(() => config.columns || [], [config.columns]);

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const res = await api.get(config.endpoint, {
        params: {
          limit: compact ? 8 : 100,
          search: search.trim() || undefined,
        },
      });

      let records = res.data?.data || [];

      if (config.hideConverted) {
        records = records.filter((item) => item.status !== "Converted");
      }

      setItems(records);
    } catch (err) {
      setError(err.response?.data?.message || `Unable to load ${config.title}. Check backend permissions.`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.endpoint]);

  function resetForm() {
    setEditingItem(null);
    setForm(buildInitialForm(config.fields));
  }

  function handleChange(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function startEdit(item) {
    const nextForm = buildInitialForm(config.fields);

    config.fields.forEach((field) => {
      nextForm[field.name] = item[field.name] ?? getDefaultValue(field);
    });

    setEditingItem(item);
    setForm(nextForm);
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = parsePayload(form, config.fields);

      if (editingItem?._id) {
        await api.put(`${config.endpoint}/${editingItem._id}`, payload);
        setSuccess(`${config.title} record updated successfully.`);
      } else {
        await api.post(config.endpoint, payload);
        setSuccess(`${config.title} record added successfully.`);
      }

      resetForm();
      await loadData();
      onChanged?.();
    } catch (err) {
      setError(err.response?.data?.message || `Unable to save ${config.recordName || "record"}.`);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item) {
    const name = item.name || item.title || item.client || item.customer || item.subject || item._id;
    const confirmed = window.confirm(`Delete ${name}? This will also remove it from MongoDB.`);
    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`${config.endpoint}/${item._id}`);
      setSuccess(`${config.title} record deleted successfully.`);
      await loadData();
      onChanged?.();
    } catch (err) {
      setError(err.response?.data?.message || `Unable to delete ${config.recordName || "record"}.`);
    }
  }

  async function handleConvertToCustomer(item) {
    const name = item.name || item.title || item.client || item.customer || item._id;
    const confirmed = window.confirm(`Convert ${name} to customer?`);
    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.post(`${config.endpoint}/${item._id}/convert`, {
        createCustomer: true,
        createDeal: false,
      });

      setSuccess("Lead converted to customer successfully.");
      await loadData();
      onChanged?.();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to convert lead to customer.");
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
        <div>
          <h3 className="text-lg font-black text-slate-950 dark:text-white">{config.title}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">{config.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={loadData}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <RefreshCcw className="h-4 w-4" />
            Refresh
          </button>

          {!config.readOnly && (
            <button
              onClick={() => {
                resetForm();
                setFormOpen((value) => !value);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-950"
            >
              {formOpen ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {formOpen ? "Close" : `Add ${config.recordName || "record"}`}
            </button>
          )}
        </div>
      </div>

      <div className="space-y-5 p-5">
        {(error || success) && (
          <div
            className={`rounded-xl border px-4 py-3 text-sm font-semibold ${
              error
                ? "border-rose-200 bg-rose-50 text-rose-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
          >
            {error || success}
          </div>
        )}

        {formOpen && !config.readOnly && (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="mb-4 flex items-center justify-between gap-4">
              <h4 className="text-sm font-black uppercase tracking-wide text-slate-500">
                {editingItem ? `Edit ${config.recordName || "record"}` : `Add ${config.recordName || "record"}`}
              </h4>

              {editingItem && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-bold text-slate-500 hover:text-slate-900"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {config.fields.map((field) => (
                <label key={field.name} className={field.full ? "md:col-span-2 xl:col-span-3" : "block"}>
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
                    {field.label} {field.required ? "*" : ""}
                  </span>
                  <FieldInput field={field} value={form[field.name]} onChange={handleChange} />
                </label>
              ))}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-6 py-3 text-sm font-black text-white transition hover:bg-slate-800 disabled:opacity-60 dark:bg-white dark:text-slate-950"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingItem ? "Update Record" : "Save to MongoDB"}
            </button>
          </form>
        )}

        <div className="flex flex-wrap gap-3">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") loadData();
              }}
              placeholder={`Search ${config.title.toLowerCase()}...`}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-slate-900 outline-none transition focus:border-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <button
            onClick={loadData}
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            Search
          </button>
        </div>

        <div className="w-full overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
                {columns.map((column) => (
                  <th
                    key={column}
                    className="whitespace-nowrap px-4 py-3 text-xs font-black uppercase tracking-wide text-slate-500"
                  >
                    {formatLabel(column)}
                  </th>
                ))}
                <th className="whitespace-nowrap px-4 py-3 text-right text-xs font-black uppercase tracking-wide text-slate-500">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={columns.length + 1} className="px-4 py-10 text-center text-slate-500">
                    <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin" />
                    Loading from backend...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1} className="px-4 py-10 text-center text-slate-400">
                    No records found. Add one to test MongoDB live save.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                    {columns.map((column) => {
                      const value = item[column];
                      const isStatus =
                        column.toLowerCase().includes("status") || column.toLowerCase() === "priority";

                      return (
                        <td key={column} className="whitespace-nowrap px-4 py-3 text-slate-700 dark:text-slate-300">
                          {isStatus ? <StatusPill value={value} /> : formatValue(value)}
                        </td>
                      );
                    })}

                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      {!config.readOnly ? (
                        <div className="inline-flex items-center gap-2">
                          {config.convertToCustomer && item.status !== "Converted" && (
                            <button
                              onClick={() => handleConvertToCustomer(item)}
                              className="rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-emerald-600 transition hover:bg-emerald-100"
                              title="Convert to Customer"
                            >
                              <UserPlus className="h-4 w-4" />
                            </button>
                          )}

                          <button
                            onClick={() => startEdit(item)}
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
                            title="Edit"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>

                          <button
                            onClick={() => handleDelete(item)}
                            className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-600 transition hover:bg-rose-100"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs font-bold text-slate-400">Read only</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default LiveModuleManager;