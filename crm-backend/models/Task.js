const mongoose = require("mongoose");

const subtaskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    done: { type: Boolean, default: false },
  },
  { _id: true }
);

const activitySchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    by: { type: String, default: "Admin" },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    createdBy: { type: String, default: "Admin" },
    assigned: { type: String, default: "Admin" },
    reviewer: { type: String, default: "" },
    client: { type: String, default: "" },
    type: { type: String, enum: ["Admin", "Sales", "Project", "Support", "Marketing"], default: "Admin" },
    relatedTo: { type: String, default: "General" },
    dueDate: { type: String, default: "" },
    dueTime: { type: String, default: "" },
    priority: { type: String, enum: ["High", "Medium", "Low"], default: "Medium" },
    status: { type: String, enum: ["To Do", "In Progress", "Review", "Done", "Blocked"], default: "To Do" },
    progress: { type: Number, default: 0 },
    estimatedHours: { type: Number, default: 0 },
    notes: { type: String, default: "" },
    subtasks: { type: [subtaskSchema], default: [] },
    activity: { type: [activitySchema], default: [] },
    ownerUser: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Task", taskSchema);
