const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    client: { type: String, default: "" },
    relatedTo: { type: String, default: "" },
    category: {
      type: String,
      enum: ["Proposal", "Contract", "Invoice", "Receipt", "Report", "Design", "Other"],
      default: "Proposal",
    },
    folder: { type: String, default: "Sales Documents" },
    uploadedBy: { type: String, default: "Admin" },
    owner: { type: String, default: "Admin" },
    version: { type: String, default: "v1.0" },
    status: { type: String, enum: ["Active", "Approved", "Archived", "Draft"], default: "Active" },
    accessScope: {
      type: String,
      enum: ["Team", "Selected Members", "Private", "Public"],
      default: "Team",
    },
    selectedMembers: { type: [String], default: [] },
    allowDownload: { type: Boolean, default: true },
    passwordProtected: { type: Boolean, default: false },
    documentPassword: { type: String, default: "" },
    clientCanView: { type: Boolean, default: false },
    publicLinkEnabled: { type: Boolean, default: false },
    expiry: { type: String, default: "" },
    tags: { type: String, default: "" },
    notes: { type: String, default: "" },
    fileUrl: { type: String, default: "" },
    fileName: { type: String, default: "" },
    fileSize: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Document", documentSchema);
