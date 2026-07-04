const asyncHandler = require("express-async-handler");
const logActivity = require("../utils/logActivity");

// Builds standard REST controllers for a given Mongoose model.
// options.moduleLabel -> human label used in activity logs (e.g. "Leads")
// options.nameField -> which field to use as "recordName" in logs (default "name")
// options.searchFields -> fields used for ?search= text query
// options.populate -> optional populate path(s)
function buildCrudController(Model, options = {}) {
  const moduleLabel = options.moduleLabel || Model.modelName;
  const nameField = options.nameField || "name";
  const searchFields = options.searchFields || [nameField];
  const populate = options.populate || null;

  // GET /api/<module>?search=&status=&page=&limit=&sort=
  const getAll = asyncHandler(async (req, res) => {
    const { search, page = 1, limit = 25, sort = "-createdAt", ...filters } = req.query;

    const query = {};

    // simple equality filters from query params (e.g. ?status=Active)
    Object.keys(filters).forEach((key) => {
      if (filters[key] !== undefined && filters[key] !== "") {
        query[key] = filters[key];
      }
    });

    if (search) {
      query.$or = searchFields.map((field) => ({
        [field]: { $regex: search, $options: "i" },
      }));
    }

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.max(parseInt(limit, 10) || 25, 1);

    let queryBuilder = Model.find(query)
      .sort(sort)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    if (populate) queryBuilder = queryBuilder.populate(populate);

    const [items, total] = await Promise.all([queryBuilder, Model.countDocuments(query)]);

    res.json({
      success: true,
      count: items.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      data: items,
    });
  });

  // GET /api/<module>/:id
  const getOne = asyncHandler(async (req, res) => {
    let queryBuilder = Model.findById(req.params.id);
    if (populate) queryBuilder = queryBuilder.populate(populate);
    const item = await queryBuilder;

    if (!item) {
      res.status(404);
      throw new Error(`${moduleLabel} record not found`);
    }
    res.json({ success: true, data: item });
  });

  // POST /api/<module>
  const createOne = asyncHandler(async (req, res) => {
    const payload = { ...req.body };
    if (req.user) payload.createdBy = req.user._id;

    const item = await Model.create(payload);

    await logActivity({
      req,
      module: moduleLabel,
      actionType: "Created",
      recordId: item._id,
      recordName: item[nameField] || item.title || item._id,
      description: `${moduleLabel} record created`,
    });

    res.status(201).json({ success: true, data: item });
  });

  // PUT /api/<module>/:id
  const updateOne = asyncHandler(async (req, res) => {
    const item = await Model.findById(req.params.id);
    if (!item) {
      res.status(404);
      throw new Error(`${moduleLabel} record not found`);
    }

    Object.assign(item, req.body);
    const updated = await item.save();

    await logActivity({
      req,
      module: moduleLabel,
      actionType: "Updated",
      recordId: updated._id,
      recordName: updated[nameField] || updated.title || updated._id,
      description: `${moduleLabel} record updated`,
    });

    res.json({ success: true, data: updated });
  });

  // DELETE /api/<module>/:id
  const deleteOne = asyncHandler(async (req, res) => {
    const item = await Model.findById(req.params.id);
    if (!item) {
      res.status(404);
      throw new Error(`${moduleLabel} record not found`);
    }

    await item.deleteOne();

    await logActivity({
      req,
      module: moduleLabel,
      actionType: "Deleted",
      recordId: req.params.id,
      recordName: item[nameField] || item.title || req.params.id,
      description: `${moduleLabel} record deleted`,
      riskLevel: "Medium",
    });

    res.json({ success: true, data: {} });
  });

  return { getAll, getOne, createOne, updateOne, deleteOne };
}

module.exports = buildCrudController;
