const asyncHandler = require("express-async-handler");
const Settings = require("../models/Settings");
const logActivity = require("../utils/logActivity");

// There is only ever one Settings document. Create it lazily if missing.
const getOrCreateSettings = async () => {
  let settings = await Settings.findOne();
  if (!settings) {
    settings = await Settings.create({});
  }
  return settings;
};

// @desc Get global settings
// @route GET /api/settings
const getSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  res.json({ success: true, data: settings });
});

// @desc Update global settings (company info, defaults, notification toggles, security)
// @route PUT /api/settings
const updateSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();

  Object.assign(settings, req.body);
  const updated = await settings.save();

  await logActivity({
    req,
    module: "Settings",
    actionType: "Updated",
    recordId: updated._id,
    recordName: "Global Settings",
    description: "CRM settings updated",
    riskLevel: "Medium",
  });

  res.json({ success: true, data: updated });
});

// @desc Add a pipeline stage
// @route POST /api/settings/pipeline-stages
const addPipelineStage = asyncHandler(async (req, res) => {
  const { name, probability } = req.body;
  if (!name) {
    res.status(400);
    throw new Error("Stage name is required");
  }

  const settings = await getOrCreateSettings();
  settings.pipelineStages.push({ name, probability: probability || 0 });
  await settings.save();

  res.status(201).json({ success: true, data: settings.pipelineStages });
});

// @desc Delete a pipeline stage
// @route DELETE /api/settings/pipeline-stages/:stageId
const deletePipelineStage = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  settings.pipelineStages = settings.pipelineStages.filter(
    (s) => String(s._id) !== req.params.stageId
  );
  await settings.save();

  res.json({ success: true, data: settings.pipelineStages });
});

module.exports = { getSettings, updateSettings, addPipelineStage, deletePipelineStage };
