const router = require("express").Router();
const Item = require("../models/Item");
const Claim = require("../models/Claim");
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");
router.use(protect, adminOnly);
router.get("/stats", async (req, res, next) => {
  try {
    const [users, items, lost, found, claims, pending] = await Promise.all([
      User.countDocuments(), Item.countDocuments(), Item.countDocuments({ type: "lost" }),
      Item.countDocuments({ type: "found" }), Claim.countDocuments(), Claim.countDocuments({ status: "pending" })
    ]);
    res.json({ success: true, stats: { users, items, lost, found, claims, pending } });
  } catch (e) { next(e); }
});
router.get("/items", async (req, res, next) => {
  try { res.json({ success: true, items: await Item.find().populate("owner", "name email").sort({ createdAt: -1 }) }); }
  catch (e) { next(e); }
});
router.get("/claims", async (req, res, next) => {
  try { res.json({ success: true, claims: await Claim.find().populate("item").populate("claimant", "name email").sort({ createdAt: -1 }) }); }
  catch (e) { next(e); }
});

router.get("/users", async (req, res, next) => {
  try {
    const users = await User.find().select("name email role createdAt").sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (e) { next(e); }
});
router.patch("/items/:id/status", async (req, res, next) => {
  try {
    const allowed = ["open", "claimed", "returned", "closed"];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ success: false, message: "Invalid item status" });
    const item = await Item.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!item) return res.status(404).json({ success: false, message: "Item not found" });
    res.json({ success: true, item });
  } catch (e) { next(e); }
});
module.exports = router;
