const pad = (num, size = 4) => String(num).padStart(size, "0");

const todayStamp = () => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}${mm}${dd}`;
};

const generateDocumentNo = async (Model, fieldName, prefix) => {
  const stamp = todayStamp();
  const start = `${prefix}-${stamp}`;
  const count = await Model.countDocuments({ [fieldName]: { $regex: `^${start}` } });
  return `${start}-${pad(count + 1)}`;
};

module.exports = { generateDocumentNo };
