const express = require("express");
const router = express.Router();
const multer = require("multer");
const Item = require("../models/Item");
const authMiddleware = require("../middleware/auth");

// === Configure multer for uploads ===
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // folder where images are saved
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname); // unique filename
  }
});
const upload = multer({ storage });

// === POST /api/items/lost ===
router.post("/lost", authMiddleware, upload.single("image"), async (req, res) => {
  try {
    const { itemName, description, dateLost, location } = req.body;
    const newItem = new Item({
      itemName,
      description,
      type: "lost",
      dateLost,
      location,
      reportedBy: req.user.id,
      image: req.file ? req.file.filename : null
    });
    await newItem.save();
    res.json({ message: "Lost item reported successfully", item: newItem });
  } catch (err) {
    res.status(500).json({ message: "Error reporting lost item" });
  }
});

// === POST /api/items/found ===
router.post("/found", authMiddleware, upload.single("image"), async (req, res) => {
  try {
    const { itemName, description, dateFound, location } = req.body;
    const newItem = new Item({
      itemName,
      description,
      type: "found",
      dateFound,
      location,
      reportedBy: req.user.id,
      image: req.file ? req.file.filename : null
    });
    await newItem.save();
    res.json({ message: "Found item reported successfully", item: newItem });
  } catch (err) {
    res.status(500).json({ message: "Error reporting found item" });
  }
});

// === GET all items ===
router.get("/", authMiddleware, async (req, res) => {
  try {
    const items = await Item.find().populate("reportedBy", "name").populate("claimedBy", "name");
    res.json({ items });
  } catch (err) {
    res.status(500).json({ message: "Error fetching items" });
  }
});

// === DELETE /api/items/:id ===
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    // Only the user who reported the item can delete it
    if (item.reportedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to delete this item" });
    }

    await Item.findByIdAndDelete(req.params.id);
    res.json({ message: "Item deleted successfully" });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ message: "Error deleting item" });
  }
});

// === POST /api/items/:id/claim ===
router.post("/:id/claim", authMiddleware, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    if (item.claimedBy) {
      return res.status(400).json({ message: "This item is already claimed" });
    }

    item.claimedBy = req.user.id;
    await item.save();

    res.json({ message: "Keeper has been messaged successfully!", item });
  } catch (err) {
    res.status(500).json({ message: "Error claiming item" });
  }
});

module.exports = router;