const mongoose = require("mongoose");

const calendarEventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    type: { type: String, enum: ["Meeting", "Call", "Follow-up", "Deadline", "Reminder", "Other"], default: "Meeting" },
    date: { type: String, required: true },
    time: { type: String, default: "" },
    endTime: { type: String, default: "" },
    status: { type: String, enum: ["Scheduled", "Completed", "Cancelled", "Rescheduled"], default: "Scheduled" },
    priority: { type: String, enum: ["High", "Medium", "Low"], default: "Medium" },
    assignedTo: { type: String, default: "Admin" },
    relatedName: { type: String, default: "" },
    channel: { type: String, enum: ["Office", "Online", "Phone", "Client Site"], default: "Office" },
    location: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    notes: { type: String, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CalendarEvent", calendarEventSchema);
