import { useEffect, useState } from "react";
import { AlertTriangle, Edit3, Loader2, Plus, RefreshCcw, Trash2, UsersRound, X } from "lucide-react";
import PageTitle from "../components/PageTitle";
import api from "../api/axios";

const emptyForm = {
  name: "",
  email: "",
  password: "",
  phone: "",
  roleId: "",
  department: "",
  manager: "",
  location: "",
  seatType: "Paid Seat",
  status: "Active",
  notes: "",
};

function Team() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [teamRes, rolesRes] = await Promise.all([api.get("/team"), api.get("/roles")]);
      const roleList = rolesRes.data?.data || [];
      setUsers(teamRes.data?.data || []);
      setRoles(roleList);
      setForm((prev) => ({ ...prev, roleId: prev.roleId || roleList[0]?._id || "" }));
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load team/roles from backend.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function handleChange(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function resetForm() {
    setEditing(null);
    setForm({ ...emptyForm, roleId: roles[0]?._id || "" });
  }

  function startEdit(user) {
    setEditing(user);
    setForm({
      name: user.name || "",
      email: user.email || "",
      password: "",
      phone: user.phone || "",
      roleId: user.role?._id || user.role || roles[0]?._id || "",
      department: user.department || "",
      manager: user.manager || "",
      location: user.location || "",
      seatType: user.seatType || "Paid Seat",
      status: user.status || "Active",
      notes: user.notes || "",
    });
    setFormOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = { ...form };
      if (!payload.password) delete payload.password;

      if (editing?._id) {
        delete payload.email;
        await api.put(`/team/${editing._id}`, payload);
        setSuccess("Team member updated successfully.");
      } else {
        await api.post("/team", payload);
        setSuccess("Team member created/invited successfully.");
      }

      resetForm();
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save team member.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(user) {
    if (!window.confirm(`Delete ${user.name}?`)) return;
    setError("");
    setSuccess("");

    try {
      await api.delete(`/team/${user._id}`);
      setSuccess("Team member deleted successfully.");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete team member.");
    }
  }

  const inputClass = "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 outline-none transition focus:border-slate-400 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-white";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title="Team" subtitle="Users, roles and permissions connected with backend" />
        <div className="flex gap-2">
          <button onClick={loadData} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
            <RefreshCcw className="h-4 w-4" /> Refresh
          </button>
          <button onClick={() => { resetForm(); setFormOpen((value) => !value); }} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-black text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-950">
            {formOpen ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {formOpen ? "Close" : "Add User"}
          </button>
        </div>
      </div>

      {(error || success) && (
        <div className={`rounded-2xl border p-4 text-sm font-semibold ${error ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}>
          {error || success}
        </div>
      )}

      {formOpen && (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <h3 className="mb-4 text-lg font-black text-slate-950 dark:text-white">{editing ? "Edit Team Member" : "Add Team Member"}</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <label>
              <span className="mb-1.5 block text-xs font-black uppercase tracking-wide text-slate-500">Name *</span>
              <input className={inputClass} value={form.name} onChange={(e) => handleChange("name", e.target.value)} required />
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-black uppercase tracking-wide text-slate-500">Email *</span>
              <input className={inputClass} type="email" value={form.email} onChange={(e) => handleChange("email", e.target.value)} disabled={Boolean(editing)} required />
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-black uppercase tracking-wide text-slate-500">Password {editing ? "" : "*"}</span>
              <input className={inputClass} type="password" value={form.password} onChange={(e) => handleChange("password", e.target.value)} required={!editing} />
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-black uppercase tracking-wide text-slate-500">Role *</span>
              <select className={inputClass} value={form.roleId} onChange={(e) => handleChange("roleId", e.target.value)} required>
                {roles.map((role) => <option key={role._id} value={role._id}>{role.name}</option>)}
              </select>
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-black uppercase tracking-wide text-slate-500">Phone</span>
              <input className={inputClass} value={form.phone} onChange={(e) => handleChange("phone", e.target.value)} />
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-black uppercase tracking-wide text-slate-500">Department</span>
              <input className={inputClass} value={form.department} onChange={(e) => handleChange("department", e.target.value)} />
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-black uppercase tracking-wide text-slate-500">Status</span>
              <select className={inputClass} value={form.status} onChange={(e) => handleChange("status", e.target.value)}>
                {['Active', 'Invited', 'Suspended', 'Deactivated'].map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-black uppercase tracking-wide text-slate-500">Location</span>
              <input className={inputClass} value={form.location} onChange={(e) => handleChange("location", e.target.value)} />
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-black uppercase tracking-wide text-slate-500">Manager</span>
              <input className={inputClass} value={form.manager} onChange={(e) => handleChange("manager", e.target.value)} />
            </label>
          </div>
          <button disabled={saving} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-6 py-3 text-sm font-black text-white transition hover:bg-slate-800 disabled:opacity-60 dark:bg-white dark:text-slate-950">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {editing ? "Update User" : "Create User"}
          </button>
        </form>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <UsersRound className="h-5 w-5 text-slate-500" />
          <h3 className="text-lg font-black text-slate-950 dark:text-white">Team Members</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
                {['Name', 'Email', 'Role', 'Department', 'Status', 'Actions'].map((heading) => <th key={heading} className="px-4 py-3 text-xs font-black uppercase tracking-wide text-slate-500">{heading}</th>)}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="px-4 py-10 text-center text-slate-500"><Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin" />Loading team...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan="6" className="px-4 py-10 text-center text-slate-400">No team members found.</td></tr>
              ) : users.map((user) => (
                <tr key={user._id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                  <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{user.name}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{user.email}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{user.role?.name || '—'}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{user.department || '—'}</td>
                  <td className="px-4 py-3"><span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-600">{user.status}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => startEdit(user)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"><Edit3 className="h-4 w-4" /></button>
                      <button onClick={() => handleDelete(user)} className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Team;
