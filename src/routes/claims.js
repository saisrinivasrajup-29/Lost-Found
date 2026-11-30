const router = require("express").Router();
const Claim = require("../models/Claim");
const Item = require("../models/Item");
const { protect } = require("../middleware/auth");

router.post("/", protect, async (req, res, next) => {
  try {
    const { itemId, message, proof } = req.body;
    if (!itemId || !message) return res.status(400).json({ success: false, message: "Item and claim explanation are required" });
    const item = await Item.findById(itemId);
    if (!item) return res.status(404).json({ success: false, message: "Item not found" });
    if (String(item.owner) === String(req.user._id)) return res.status(400).json({ success: false, message: "You cannot claim your own listing" });
    if (item.status !== "open") return res.status(409).json({ success: false, message: "This item is no longer open for claims" });
    const claim = await Claim.create({ item: itemId, claimant: req.user._id, message, proof: proof || "" });
    res.status(201).json({ success: true, claim });
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ success: false, message: "You have already submitted a claim for this item" });
    next(e);
  }
});
router.get("/mine", protect, async (req, res, next) => {
  try {
    const claims = await Claim.find({ claimant: req.user._id }).populate("item").sort({ createdAt: -1 });
    res.json({ success: true, claims });
  } catch (e) { next(e); }
});
router.get("/received", protect, async (req, res, next) => {
  try {
    const ownItems = await Item.find({ owner: req.user._id }).select("_id");
    const claims = await Claim.find({ item: { $in: ownItems.map(i => i._id) } }).populate("item").populate("claimant", "name email").sort({ createdAt: -1 });
    res.json({ success: true, claims });
  } catch (e) { next(e); }
});
router.patch("/:id/status", protect, async (req, res, next) => {
  try {
    const claim = await Claim.findById(req.params.id).populate("item");
    if (!claim) return res.status(404).json({ success: false, message: "Claim not found" });
    if (String(claim.item.owner) !== String(req.user._id) && req.user.role !== "admin") return res.status(403).json({ success: false, message: "Only the listing owner can review this claim" });
    if (!["approved", "rejected"].includes(req.body.status)) return res.status(400).json({ success: false, message: "Status must be approved or rejected" });
    claim.status = req.body.status;
    await claim.save();
    if (claim.status === "approved") await Item.findByIdAndUpdate(claim.item._id, { status: "claimed" });
    res.json({ success: true, claim });
  } catch (e) { next(e); }
});
module.exports = router;
