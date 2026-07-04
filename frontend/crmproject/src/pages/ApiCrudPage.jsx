import PageTitle from "../components/PageTitle";
import LiveModuleManager from "../components/LiveModuleManager";
import { getModuleConfig } from "../config/moduleConfigs";

function ApiCrudPage({ moduleKey }) {
  const config = getModuleConfig(moduleKey);

  if (!config) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700">
        Module config not found: {moduleKey}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageTitle title={config.title} subtitle={config.subtitle} />
      <LiveModuleManager config={config} />
    </div>
  );
}

export default ApiCrudPage;