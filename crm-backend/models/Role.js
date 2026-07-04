const mongoose = require("mongoose");

// Every permission module used by the CRM backend.
const MODULE_KEYS = [
  "dashboard",
  "leads",
  "customers",
  "followups",
  "deals",
  "proposals",
  "invoices",
  "payments",
  "ledger",
  "projects",
  "tasks",
  "calendar",
  "documents",
  "services",
  "communications",
  "reports",
  "team",
  "automations",
  "notifications",
  "activitylogs",
  "settings",
];

const PERMISSION_ACTIONS = [
  "View",
  "Create",
  "Edit",
  "Delete",
  "Convert",
  "Payments",
  "Won/Lost",
  "Reassign",
  "Export",
  "Send",
  "Approve",
  "Reconcile",
];

const roleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Role name is required"],
      trim: true,
      unique: true,
    },
    description: { type: String, default: "" },
    isSystem: { type: Boolean, default: false },
    permissions: {
      type: Map,
      of: [String],
      default: {},
    },
  },
  { timestamps: true }
);

roleSchema.statics.MODULE_KEYS = MODULE_KEYS;
roleSchema.statics.PERMISSION_ACTIONS = PERMISSION_ACTIONS;

module.exports = mongoose.model("Role", roleSchema);
