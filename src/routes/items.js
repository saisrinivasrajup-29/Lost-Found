const router = require("express").Router();
const Item = require("../models/Item");
const Claim = require("../models/Claim");
const { protect, adminOnly } = require("../middleware/auth");

router.get("/", async (req, res, next) => {
  try {
    const { q, category, location, type, sort = "newest" } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (location) filter.location = new RegExp(location.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    if (type) filter.type = type;
    if (q) filter.$text = { $search: q };
    const sortBy = sort === "oldest" ? { date: 1 } : sort === "dateAsc" ? { date: 1 } : { createdAt: -1 };
    const items = await Item.find(filter).populate("owner", "name").sort(sortBy).limit(100);
    res.json({ success: true, count: items.length, items });
  } catch (e) { next(e); }
});
router.get("/mine", protect, async (req, res, next) => {
  try { res.json({ success: true, items: await Item.find({ owner: req.user._id }).sort({ createdAt: -1 }) }); }
  catch (e) { next(e); }
});
router.get("/:id", async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id).populate("owner", "name");
    if (!item) return res.status(404).json({ success: false, message: "Item not found" });
    res.json({ success: true, item });
  } catch (e) { next(e); }
});
router.post("/", protect, async (req, res, next) => {
  try {
    const { title, type, category, description, location, date, imageUrl } = req.body;
    if (![title, type, category, description, location, date].every(Boolean)) return res.status(400).json({ success: false, message: "Please complete all required fields" });
    if (!["lost", "found"].includes(type)) return res.status(400).json({ success: false, message: "Type must be lost or found" });
    const item = await Item.create({ title, type, category, description, location, date, imageUrl: imageUrl || "", owner: req.user._id });
    res.status(201).json({ success: true, item });
  } catch (e) { next(e); }
});
router.patch("/:id", protect, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Item not found" });
    if (String(item.owner) !== String(req.user._id) && req.user.role !== "admin") return res.status(403).json({ success: false, message: "You cannot edit this listing" });
    const allowed = ["title", "category", "description", "location", "date", "imageUrl", "status"];
    allowed.forEach(key => { if (req.body[key] !== undefined) item[key] = req.body[key]; });
    await item.save();
    res.json({ success: true, item });
  } catch (e) { next(e); }
});
router.delete("/:id", protect, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Item not found" });
    if (String(item.owner) !== String(req.user._id) && req.user.role !== "admin") return res.status(403).json({ success: false, message: "You cannot delete this listing" });
    await Claim.deleteMany({ item: item._id });
    await item.deleteOne();
    res.json({ success: true, message: "Listing deleted" });
  } catch (e) { next(e); }
});
module.exports = router;
