const asyncHandler = require("express-async-handler");
const Lead = require("../models/Lead");
const Customer = require("../models/Customer");
const Deal = require("../models/Deal");
const buildCrudController = require("./crudControllerFactory");
const logActivity = require("../utils/logActivity");

const base = buildCrudController(Lead, {
  moduleLabel: "Leads",
  nameField: "name",
  searchFields: ["name", "phone", "email", "company", "service", "source", "status"],
});

const convertLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id);

  if (!lead) {
    res.status(404);
    throw new Error("Lead not found");
  }

  if (lead.status === "Converted" && lead.convertedCustomer) {
    const existingCustomer = await Customer.findById(lead.convertedCustomer);
    const existingDeal = lead.convertedDeal ? await Deal.findById(lead.convertedDeal) : null;

    return res.status(400).json({
      success: false,
      message: "This lead is already converted",
      data: {
        lead,
        customer: existingCustomer,
        deal: existingDeal,
      },
    });
  }

  const {
    createCustomer = true,
    createDeal = false,
    dealAmount = 0,
    dealStage = "Requirement Taken",
    notes = "",
  } = req.body || {};

  let customer = null;

  if (createCustomer) {
    customer = await Customer.findOne({
      $or: [
        { phone: lead.phone },
        ...(lead.email ? [{ email: lead.email }] : []),
      ],
    });

    if (!customer) {
      customer = await Customer.create({
        name: lead.name,
        phone: lead.phone,
        email: lead.email || "",
        company: lead.company || "",
        service: lead.service || "",
        source: lead.source || "Direct",
        owner: lead.owner || req.user?.name || "Admin",
        notes: notes || lead.notes || `Converted from lead: ${lead.name}`,
        convertedFromLead: lead._id,
        createdBy: lead.createdBy || req.user?._id,
        status: "Active",
        paymentStatus: "Pending",
      });
    }
  }

  let deal = null;

  if (createDeal) {
    deal = await Deal.create({
      title: `${lead.service || "New"} deal - ${lead.name}`,
      client: lead.name,
      company: lead.company || "",
      phone: lead.phone || "",
      email: lead.email || "",
      service: lead.service || "",
      amount: Number(dealAmount || 0),
      stage: dealStage,
      status: "Open",
      source: lead.source || "Lead",
      owner: lead.owner || req.user?.name || "Admin",
      notes: notes || lead.notes || `Converted from lead: ${lead.name}`,
      convertedFromLead: lead._id,
      createdBy: lead.createdBy || req.user?._id,
    });
  }

  lead.status = "Converted";
  lead.convertedCustomer = customer?._id || null;
  lead.convertedDeal = deal?._id || null;
  lead.convertedBy = req.user?._id || null;
  lead.convertedAt = new Date();
  lead.conversionNotes = notes || "Lead converted successfully";

  await lead.save();

  await logActivity({
    req,
    module: "Leads",
    actionType: "Status Changed",
    recordId: lead._id,
    recordName: lead.name,
    description: customer
      ? `Lead converted to customer: ${customer.name}`
      : "Lead marked as converted",
  });

  res.status(200).json({
    success: true,
    message: "Lead converted to customer successfully",
    data: {
      lead,
      customer,
      deal,
    },
  });
});

module.exports = {
  ...base,
  convertLead,
};