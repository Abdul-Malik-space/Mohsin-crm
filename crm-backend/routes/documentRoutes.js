const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const asyncHandler = require("express-async-handler");
const Document = require("../models/Document");
const buildCrudRoutes = require("./routeFactory");
const { protect } = require("../middleware/auth");
const checkPermission = require("../middleware/permission");
const logActivity = require("../utils/logActivity");

const router = buildCrudRoutes(Document, "documents", {
  moduleLabel: "Documents",
  nameField: "title",
  searchFields: ["title", "client", "tags", "fileName"],
});

const uploadDir = path.join(__dirname, "..", "uploads", "documents");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const safeOriginal = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}-${safeOriginal}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
});

// Upload a real file and create a document record.
router.post(
  "/upload",
  protect,
  checkPermission("documents", "Create"),
  upload.single("file"),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      res.status(400);
      throw new Error("Please upload a file using form-data key: file");
    }

    const doc = await Document.create({
      title: req.body.title || req.file.originalname,
      client: req.body.client || "",
      relatedTo: req.body.relatedTo || "",
      category: req.body.category || "Other",
      folder: req.body.folder || "Sales Documents",
      uploadedBy: req.user?.name || "Admin",
      owner: req.body.owner || req.user?.name || "Admin",
      status: req.body.status || "Active",
      accessScope: req.body.accessScope || "Team",
      tags: req.body.tags || "",
      notes: req.body.notes || "",
      fileUrl: `/uploads/documents/${req.file.filename}`,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      createdBy: req.user?._id,
    });

    await logActivity({
      req,
      module: "Documents",
      actionType: "Created",
      recordId: doc._id,
      recordName: doc.title,
      description: "Document file uploaded",
    });

    res.status(201).json({ success: true, data: doc });
  })
);

module.exports = router;
