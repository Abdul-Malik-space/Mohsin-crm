import { useEffect, useState } from "react";
import { AlertTriangle, Loader2, RefreshCcw } from "lucide-react";
import PageTitle from "../components/PageTitle";
import api from "../api/axios";

function ReportBox({ title, data }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <h3 className="text-lg font-black text-slate-950 dark:text-white">{title}</h3>
      <pre className="mt-4 max-h-96 overflow-auto rounded-xl bg-slate-950 p-4 text-xs leading-6 text-slate-100">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
}

function Reports() {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadReports() {
    setLoading(true);
    setError("");

    try {
      const [sales, financial, productivity, customers] = await Promise.all([
        api.get("/reports/sales"),
        api.get("/reports/financial"),
        api.get("/reports/productivity"),
        api.get("/reports/customers"),
      ]);

      setData({
        sales: sales.data?.data,
        financial: financial.data?.data,
        productivity: productivity.data?.data,
        customers: customers.data?.data,
      });
    } catch (err) {
      setError(err.response?.data?.message || "Reports API failed. Check backend permissions.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title="Reports" subtitle="Sales, financial, productivity and customer reports from backend" />
        <button onClick={loadReports} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-black text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-950">
          <RefreshCcw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
          <AlertTriangle className="mt-0.5 h-5 w-5" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <Loader2 className="mx-auto mb-3 h-8 w-8 animate-spin" />
          Loading reports...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <ReportBox title="Sales Report" data={data.sales} />
          <ReportBox title="Financial Report" data={data.financial} />
          <ReportBox title="Productivity Report" data={data.productivity} />
          <ReportBox title="Customer Report" data={data.customers} />
        </div>
      )}
    </div>
  );
}

export default Reports;
