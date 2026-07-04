import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, BadgeDollarSign, BarChart3, CheckCircle2, CreditCard, Database, Handshake, Loader2, RefreshCcw, UsersRound } from "lucide-react";
import PageTitle from "../components/PageTitle";
import LiveModuleManager from "../components/LiveModuleManager";
import { moduleConfigs } from "../config/moduleConfigs";
import api from "../api/axios";

const currencyFormatter = new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  maximumFractionDigits: 0,
});

function formatStatValue(title, value) {
  const isMoney = /revenue|invoice|outstanding|amount|payment/i.test(title);
  return isMoney ? currencyFormatter.format(Number(value || 0)) : new Intl.NumberFormat("en-PK").format(Number(value || 0));
}

function StatCard({ title, value, subtitle, icon, tone = "default" }) {
  const toneMap = {
    default: "bg-slate-100 text-slate-700",
    success: "bg-emerald-100 text-emerald-700",
    warning: "bg-amber-100 text-amber-700",
    danger: "bg-rose-100 text-rose-700",
    info: "bg-blue-100 text-blue-700",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-slate-400">{title}</p>
          <h3 className="mt-2 text-2xl font-black text-slate-950 dark:text-white">{value}</h3>
          <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">{subtitle}</p>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${toneMap[tone] || toneMap.default}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function SimpleChart({ title, data, labelKey, valueKey }) {
  const max = Math.max(...data.map((item) => Number(item[valueKey] || 0)), 1);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <h3 className="text-base font-black text-slate-950 dark:text-white">{title}</h3>
      <div className="mt-4 space-y-3">
        {data.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-sm text-slate-400 dark:border-slate-800">No chart data yet.</p>
        ) : (
          data.map((item) => {
            const label = item[labelKey] || "Unknown";
            const value = Number(item[valueKey] || 0);
            return (
              <div key={label}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-bold text-slate-700 dark:text-slate-200">{label}</span>
                  <span className="text-xs font-black text-slate-500">{value}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div className="h-full rounded-full bg-slate-950 dark:bg-white" style={{ width: `${Math.max(5, (value / max) * 100)}%` }} />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const res = await api.get("/dashboard");
      setDashboard(res.data?.data || null);
    } catch (err) {
      setError(err.response?.data?.message || "Dashboard API not loaded. Please check backend and login token.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, [reloadKey]);

  const stats = dashboard?.stats || [];

  const quickStats = useMemo(() => {
    const map = Object.fromEntries(stats.map((item) => [item.title, item.value]));
    return [
      {
        title: "Total Leads",
        value: formatStatValue("Total Leads", map["Total Leads"] || 0),
        subtitle: "Live from MongoDB leads collection",
        icon: <Handshake className="h-5 w-5" />,
        tone: "info",
      },
      {
        title: "Customers",
        value: formatStatValue("Customers", map.Customers || 0),
        subtitle: "Active customers in database",
        icon: <UsersRound className="h-5 w-5" />,
        tone: "success",
      },
      {
        title: "Expected Revenue",
        value: formatStatValue("Expected Revenue", map["Expected Revenue"] || 0),
        subtitle: "Open deals pipeline value",
        icon: <BadgeDollarSign className="h-5 w-5" />,
        tone: "warning",
      },
      {
        title: "Collected Revenue",
        value: formatStatValue("Collected Revenue", map["Collected Revenue"] || 0),
        subtitle: "Payments collected in backend",
        icon: <CreditCard className="h-5 w-5" />,
        tone: "default",
      },
    ];
  }, [stats]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle
          title="Dashboard"
          subtitle="Live CRM dashboard connected with backend, JWT login, roles and MongoDB Atlas"
        />
        <button
          onClick={() => setReloadKey((key) => key + 1)}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-black text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-950"
        >
          <RefreshCcw className="h-4 w-4" />
          Refresh Dashboard
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
          <AlertTriangle className="mt-0.5 h-5 w-5" />
          <span>{error}</span>
        </div>
      )}

      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="h-5 w-5" />
          <span>Backend connection is active after login. Add/Edit/Delete below will directly update MongoDB Atlas.</span>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <Loader2 className="mx-auto mb-3 h-8 w-8 animate-spin" />
          Loading live dashboard from backend...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {quickStats.map((item) => (
              <StatCard key={item.title} {...item} />
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
            <SimpleChart title="Leads by Source" data={dashboard?.leadsBySource || []} labelKey="source" valueKey="leads" />
            <SimpleChart title="Deals by Stage" data={dashboard?.dealsByStage || []} labelKey="stage" valueKey="value" />
            <SimpleChart title="Proposals by Status" data={dashboard?.proposalsByStatus || []} labelKey="status" valueKey="count" />
          </div>
        </>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-950 dark:text-white">Dashboard Live CRUD Test</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">یہاں سے data add/delete کر کے MongoDB Atlas میں live update check کریں۔</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 2xl:grid-cols-2">
          <LiveModuleManager key={`leads-${reloadKey}`} config={moduleConfigs.leads} compact onChanged={() => setReloadKey((key) => key + 1)} />
          <LiveModuleManager key={`customers-${reloadKey}`} config={moduleConfigs.customers} compact onChanged={() => setReloadKey((key) => key + 1)} />
          <LiveModuleManager key={`deals-${reloadKey}`} config={moduleConfigs.deals} compact onChanged={() => setReloadKey((key) => key + 1)} />
          <LiveModuleManager key={`tasks-${reloadKey}`} config={moduleConfigs.tasks} compact onChanged={() => setReloadKey((key) => key + 1)} />
        </div>
      </div>

      <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5 text-sm leading-7 text-blue-800">
        <div className="flex items-start gap-3">
          <BarChart3 className="mt-0.5 h-5 w-5" />
          <p>
            Test flow: Login → Dashboard → Add Lead/Customer/Deal/Task → MongoDB Atlas Data Explorer میں اسی database <b>crm_db</b> کی collection refresh کریں۔ Record فوراً نظر آئے گا۔ Delete کرنے پر وہاں سے بھی remove ہو جائے گا۔
          </p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
