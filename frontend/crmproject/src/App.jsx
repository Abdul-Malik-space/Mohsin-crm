import { Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";

import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import ApiCrudPage from "./pages/ApiCrudPage";
import Ledger from "./pages/Ledger";
import Reports from "./pages/Reports";
import Team from "./pages/Team";
import Settings from "./pages/Settings";
import ComingSoon from "./pages/ComingSoon";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />

          <Route path="/leads" element={<ApiCrudPage moduleKey="leads" />} />
          <Route path="/customers" element={<ApiCrudPage moduleKey="customers" />} />
          <Route path="/follow-ups" element={<ApiCrudPage moduleKey="followups" />} />

          <Route path="/deals" element={<ApiCrudPage moduleKey="deals" />} />
          <Route path="/proposals" element={<ApiCrudPage moduleKey="proposals" />} />
          <Route path="/invoices" element={<ApiCrudPage moduleKey="invoices" />} />
          <Route path="/payments" element={<ApiCrudPage moduleKey="payments" />} />

          <Route path="/ledger" element={<Ledger />} />

          <Route path="/projects" element={<ApiCrudPage moduleKey="projects" />} />
          <Route path="/tasks" element={<ApiCrudPage moduleKey="tasks" />} />
          <Route path="/calendar" element={<ApiCrudPage moduleKey="calendar" />} />
          <Route path="/documents" element={<ApiCrudPage moduleKey="documents" />} />
          <Route path="/services" element={<ApiCrudPage moduleKey="services" />} />
          <Route path="/communications" element={<ApiCrudPage moduleKey="communications" />} />

          <Route path="/reports" element={<Reports />} />
          <Route path="/team" element={<Team />} />

          <Route path="/automations" element={<ApiCrudPage moduleKey="automations" />} />
          <Route path="/notifications" element={<ApiCrudPage moduleKey="notifications" />} />
          <Route path="/activity-logs" element={<ApiCrudPage moduleKey="activitylogs" />} />

          <Route path="/settings" element={<Settings />} />

          <Route
            path="*"
            element={
              <ComingSoon
                title="Page Not Found"
                subtitle="This route does not exist. Please check the sidebar path."
              />
            }
          />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;