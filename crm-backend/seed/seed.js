require("dotenv").config();
const connectDB = require("../config/db");
const Role = require("../models/Role");
const User = require("../models/User");

const FULL = ["View", "Create", "Edit", "Delete", "Convert", "Payments", "Won/Lost", "Reassign", "Export", "Send", "Approve", "Reconcile"];
const READ = ["View"];
const NONE = [];
const ALL_MODULES_FULL = Object.fromEntries(Role.MODULE_KEYS.map((k) => [k, FULL]));

const permissionsWithDefaults = (custom = {}) => {
  const out = Object.fromEntries(Role.MODULE_KEYS.map((k) => [k, NONE]));
  Object.keys(custom).forEach((key) => {
    out[key] = custom[key];
  });
  return out;
};

const ROLE_SEED = [
  {
    name: "Admin",
    description: "Full access to all CRM modules, roles, settings, finance and ledger.",
    isSystem: true,
    permissions: ALL_MODULES_FULL,
  },
  {
    name: "Manager",
    description: "Manage sales activity, team tasks, customers, approvals and reports.",
    permissions: permissionsWithDefaults({
      dashboard: READ,
      leads: ["View", "Create", "Edit", "Convert", "Export"],
      customers: ["View", "Create", "Edit", "Payments", "Export"],
      followups: ["View", "Create", "Edit", "Delete"],
      deals: ["View", "Create", "Edit", "Won/Lost", "Export"],
      proposals: ["View", "Create", "Edit", "Convert", "Send", "Approve", "Export"],
      invoices: ["View", "Create", "Edit", "Export"],
      payments: ["View", "Create", "Edit", "Export"],
      ledger: ["View", "Create", "Edit", "Reconcile", "Export"],
      projects: ["View", "Create", "Edit"],
      tasks: ["View", "Create", "Edit", "Reassign"],
      calendar: ["View", "Create", "Edit"],
      documents: ["View", "Create", "Edit"],
      services: ["View"],
      communications: ["View", "Create", "Edit", "Send"],
      reports: ["View", "Export"],
      team: ["View"],
      automations: ["View"],
      notifications: ["View", "Create"],
      activitylogs: ["View"],
      settings: ["View"],
    }),
  },
  {
    name: "Sales Agent",
    description: "Handle assigned leads, follow-ups, deals, proposals and tasks.",
    permissions: permissionsWithDefaults({
      dashboard: READ,
      leads: ["View", "Create", "Edit", "Convert"],
      customers: ["View", "Create", "Edit"],
      followups: ["View", "Create", "Edit"],
      deals: ["View", "Create", "Edit"],
      proposals: ["View", "Create", "Edit", "Send"],
      invoices: ["View"],
      payments: ["View"],
      ledger: READ,
      projects: READ,
      tasks: ["View", "Create", "Edit"],
      calendar: ["View", "Create", "Edit"],
      documents: ["View", "Create"],
      services: READ,
      communications: ["View", "Create", "Edit", "Send"],
      reports: READ,
      notifications: READ,
    }),
  },
  {
    name: "Finance",
    description: "Manage invoices, payments, customer ledger and financial reports.",
    permissions: permissionsWithDefaults({
      dashboard: READ,
      customers: ["View", "Edit", "Payments", "Export"],
      deals: READ,
      proposals: READ,
      invoices: ["View", "Create", "Edit", "Delete", "Export"],
      payments: ["View", "Create", "Edit", "Delete", "Export"],
      ledger: ["View", "Create", "Edit", "Delete", "Reconcile", "Export"],
      documents: ["View", "Create", "Edit"],
      reports: ["View", "Export"],
      notifications: READ,
      activitylogs: READ,
    }),
  },
  {
    name: "Support",
    description: "Handle customer support communications, follow-ups, tasks and documents.",
    permissions: permissionsWithDefaults({
      dashboard: READ,
      leads: READ,
      customers: ["View", "Edit"],
      followups: ["View", "Create", "Edit"],
      deals: READ,
      invoices: READ,
      payments: READ,
      ledger: READ,
      projects: READ,
      tasks: ["View", "Create", "Edit"],
      calendar: ["View", "Create"],
      documents: ["View", "Create"],
      services: READ,
      communications: ["View", "Create", "Edit", "Send"],
      notifications: READ,
    }),
  },
  {
    name: "Viewer",
    description: "Read-only access to core CRM data and reports.",
    permissions: permissionsWithDefaults(Object.fromEntries(Role.MODULE_KEYS.map((k) => [k, READ]))),
  },
];

const run = async () => {
  const connected = await connectDB();
  if (!connected) {
    console.error("Please add a valid MONGO_URI in .env before running npm run seed.");
    process.exit(1);
  }

  console.log("Seeding roles...");
  const roleDocs = {};
  for (const r of ROLE_SEED) {
    let role = await Role.findOne({ name: r.name });
    if (!role) {
      role = await Role.create(r);
      console.log(`  Created role: ${r.name}`);
    } else {
      role.permissions = r.permissions;
      role.description = r.description;
      role.isSystem = !!r.isSystem;
      await role.save();
      console.log(`  Updated role: ${r.name}`);
    }
    roleDocs[r.name] = role;
  }

  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@ardrixas.com").toLowerCase();
  const existingAdmin = await User.findOne({ email: adminEmail });

  if (!existingAdmin) {
    await User.create({
      name: process.env.SEED_ADMIN_NAME || "Admin User",
      email: adminEmail,
      password: process.env.SEED_ADMIN_PASSWORD || "Admin@12345",
      role: roleDocs.Admin._id,
      status: "Active",
    });
    console.log(`Created default Admin user -> email: ${adminEmail}`);
  } else {
    existingAdmin.role = roleDocs.Admin._id;
    existingAdmin.status = "Active";
    await existingAdmin.save();
    console.log("Admin user already exists. Role/status refreshed.");
  }

  console.log("Seed complete.");
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
