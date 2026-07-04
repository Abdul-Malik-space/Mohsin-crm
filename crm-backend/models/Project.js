const mongoose = require("mongoose");

const milestoneSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    dueDate: { type: String, default: "" },
    done: { type: Boolean, default: false },
  },
  { _id: true }
);

const deliverableSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    status: { type: String, default: "Pending" },
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    projectCode: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    client: { type: String, required: true },
    company: { type: String, default: "" },
    service: { type: String, default: "" },
    budget: { type: Number, default: 0 },
    paidAmount: { type: Number, default: 0 },
    startDate: { type: String, default: "" },
    deadline: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Planning", "In Progress", "On Hold", "Completed", "Cancelled"],
      default: "Planning",
    },
    priority: { type: String, enum: ["High", "Medium", "Low"], default: "Medium" },
    projectManager: { type: String, default: "Admin" },
    assignedTeam: { type: String, default: "" },
    progress: { type: Number, default: 0 },
    notes: { type: String, default: "" },
    milestones: { type: [milestoneSchema], default: [] },
    deliverables: { type: [deliverableSchema], default: [] },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Project", projectSchema);
