import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  CalendarClock,
  ChevronDown,
  FileBarChart,
  Handshake,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  UserRound,
  UsersRound,
  X,
  BriefcaseBusiness,
  ClipboardList,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const pageInfo = {
  "/": { title: "CRM Dashboard", subtitle: "Live backend overview", icon: LayoutDashboard },
  "/leads": { title: "Leads", subtitle: "Live leads from MongoDB", icon: Handshake },
  "/customers": { title: "Customers", subtitle: "Confirmed client records", icon: UsersRound },
  "/follow-ups": { title: "Follow-ups", subtitle: "Calls, WhatsApp, meetings", icon: CalendarClock },
  "/deals": { title: "Deals", subtitle: "Sales pipeline", icon: BriefcaseBusiness },
  "/proposals": { title: "Proposals", subtitle: "Quotes and offers", icon: FileBarChart },
  "/invoices": { title: "Invoices", subtitle: "Billing records", icon: FileBarChart },
  "/payments": { title: "Payments", subtitle: "Collections and balances", icon: FileBarChart },
  "/ledger": { title: "Ledger", subtitle: "Customer ledger records", icon: FileBarChart },
  "/projects": { title: "Projects", subtitle: "Project delivery", icon: BriefcaseBusiness },
  "/tasks": { title: "Tasks", subtitle: "Team task management", icon: ClipboardList },
  "/calendar": { title: "Calendar", subtitle: "Events and reminders", icon: CalendarClock },
  "/documents": { title: "Documents", subtitle: "Document records", icon: FileBarChart },
  "/services": { title: "Services", subtitle: "Service catalog", icon: BriefcaseBusiness },
  "/communications": { title: "Communications", subtitle: "Client conversations", icon: Handshake },
  "/reports": { title: "Reports", subtitle: "Sales and financial reports", icon: FileBarChart },
  "/team": { title: "Team", subtitle: "Users, roles and seats", icon: UsersRound },
  "/automations": { title: "Automations", subtitle: "Workflow rules", icon: Settings },
  "/notifications": { title: "Notifications", subtitle: "Alerts and reminders", icon: Bell },
  "/activity-logs": { title: "Activity Logs", subtitle: "Audit history", icon: FileBarChart },
  "/settings": { title: "Settings", subtitle: "CRM configuration", icon: Settings },
};

const searchablePages = Object.entries(pageInfo).map(([path, item]) => ({
  path,
  title: item.title,
  subtitle: item.subtitle,
  Icon: item.icon,
}));

function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function Topbar({ toggleSidebar }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const currentPage = pageInfo[location.pathname] || pageInfo["/"];
  const CurrentPageIcon = currentPage.icon;

  const profileRef = useRef(null);
  const searchRef = useRef(null);

  const [theme, setTheme] = useState(() => localStorage.getItem("crm-theme") || "light");
  const [searchValue, setSearchValue] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const roleName = user?.role?.name || user?.roleName || "CRM User";
  const displayUser = {
    name: user?.name || "Admin User",
    email: user?.email || "admin@ardrixas.com",
    role: roleName,
  };

  const filteredPages = useMemo(() => {
    const value = searchValue.toLowerCase().trim();
    if (!value) return searchablePages;
    return searchablePages.filter((page) =>
      [page.title, page.subtitle, page.path].some((item) => item.toLowerCase().includes(value))
    );
  }, [searchValue]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
    localStorage.setItem("crm-theme", theme);
  }, [theme]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) setProfileOpen(false);
      if (searchRef.current && !searchRef.current.contains(event.target)) setSearchOpen(false);
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setSearchOpen(false);
        setProfileOpen(false);
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function handlePageSelect(path) {
    navigate(path);
    setSearchValue("");
    setSearchOpen(false);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 px-5 py-4 shadow-sm backdrop-blur-xl transition dark:border-slate-800 dark:bg-slate-950/90">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <button
            onClick={toggleSidebar}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-800 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            aria-label="Toggle sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex min-w-0 items-center gap-3">
            <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950 md:flex">
              <CurrentPageIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-xl font-black text-slate-950 dark:text-white">{currentPage.title}</h2>
              <p className="hidden truncate text-sm text-slate-500 dark:text-slate-400 md:block">{currentPage.subtitle}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div ref={searchRef} className="relative hidden lg:block">
            <div className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-slate-700 transition focus-within:border-slate-400 focus-within:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search CRM..."
                value={searchValue}
                onFocus={() => setSearchOpen(true)}
                onChange={(event) => {
                  setSearchValue(event.target.value);
                  setSearchOpen(true);
                }}
                className="w-64 bg-transparent text-sm outline-none placeholder:text-slate-400"
              />
              <span className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-400 dark:border-slate-700 dark:bg-slate-800">Ctrl K</span>
            </div>

            {searchOpen && (
              <div className="absolute right-0 mt-3 w-[360px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-950">
                <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                  <p className="text-xs font-black uppercase tracking-wide text-slate-400">Quick Navigation</p>
                </div>
                <div className="max-h-80 overflow-y-auto p-2">
                  {filteredPages.map((page) => {
                    const Icon = page.Icon;
                    return (
                      <button
                        key={page.path}
                        onClick={() => handlePageSelect(page.path)}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-slate-50 dark:hover:bg-slate-900"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{page.title}</p>
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">{page.subtitle}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => setTheme((value) => (value === "dark" ? "light" : "dark"))}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          <div ref={profileRef} className="relative">
            <button
              onClick={() => setProfileOpen((value) => !value)}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-1.5 pr-3 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-950 text-xs font-bold text-white dark:bg-white dark:text-slate-950">
                {getInitials(displayUser.name)}
              </div>
              <div className="hidden text-left xl:block">
                <p className="text-xs font-bold text-slate-900 dark:text-white">{displayUser.name}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{displayUser.role}</p>
              </div>
              <ChevronDown className="hidden h-4 w-4 text-slate-400 xl:block" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-3 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-950">
                <div className="border-b border-slate-100 p-4 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-950 text-sm font-bold text-white dark:bg-white dark:text-slate-950">
                      {getInitials(displayUser.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-950 dark:text-white">{displayUser.name}</p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">{displayUser.email}</p>
                    </div>
                  </div>
                </div>

                <div className="p-2">
                  <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-900">
                    <UserRound className="h-4 w-4" />
                    {displayUser.role}
                  </button>

                  <button
                    onClick={() => {
                      navigate("/settings");
                      setProfileOpen(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-900"
                  >
                    <Settings className="h-4 w-4" />
                    Settings
                  </button>

                  <button
                    onClick={logout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {searchOpen && (
        <div className="mt-4 block rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-950 lg:hidden">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search CRM..."
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
              autoFocus
            />
            <button onClick={() => setSearchOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

export default Topbar;
