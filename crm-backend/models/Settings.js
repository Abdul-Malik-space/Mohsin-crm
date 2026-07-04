const mongoose = require("mongoose");

const pipelineStageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    probability: { type: Number, default: 0 },
  },
  { _id: true }
);

const settingsSchema = new mongoose.Schema(
  {
    companyName: { type: String, default: "My Agency" },
    adminEmail: { type: String, default: "" },
    phone: { type: String, default: "" },
    website: { type: String, default: "" },
    address: { type: String, default: "" },
    defaultCurrency: { type: String, default: "PKR" },
    timezone: { type: String, default: "Asia/Karachi" },
    dateFormat: { type: String, default: "DD MMM YYYY" },
    fiscalYearStart: { type: String, default: "January" },
    defaultLeadStatus: { type: String, default: "New" },
    defaultDealStage: { type: String, default: "Requirement Taken" },
    defaultTaskStatus: { type: String, default: "To Do" },
    defaultOwner: { type: String, default: "Admin" },
    autoFollowUpDays: { type: Number, default: 2 },
    dealProbabilityMode: { type: String, default: "Auto by stage" },
    duplicateCheck: { type: Boolean, default: true },
    autoAssignLeads: { type: Boolean, default: false },
    showRevenueInReports: { type: Boolean, default: true },
    enableDarkModePreference: { type: Boolean, default: true },
    emailNotifications: { type: Boolean, default: true },
    desktopNotifications: { type: Boolean, default: true },
    followUpReminders: { type: Boolean, default: true },
    taskReminders: { type: Boolean, default: true },
    paymentReminders: { type: Boolean, default: true },
    dealAlerts: { type: Boolean, default: true },
    weeklyReportEmail: { type: Boolean, default: true },
    twoFactorAuth: { type: Boolean, default: false },
    sessionTimeout: { type: Number, default: 30 },
    passwordExpiry: { type: Number, default: 90 },
    loginAlerts: { type: Boolean, default: true },
    allowExport: { type: Boolean, default: true },
    auditLogs: { type: Boolean, default: true },
    backupFrequency: { type: String, default: "Weekly" },
    pipelineStages: { type: [pipelineStageSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Settings", settingsSchema);
