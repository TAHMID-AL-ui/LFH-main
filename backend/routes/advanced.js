const express = require("express");
const router = express.Router();
const Item = require("../models/Item");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware"); // ADD THIS

// === GET /api/advanced/my-reports - Get current user's reports ===
router.get("/my-reports", authMiddleware, async (req, res) => {
  try {
    const items = await Item.find({ reportedBy: req.user.id })
      .populate("reportedBy", "name")
      .populate("claimedBy", "name");
    res.json({ items });
  } catch (err) {
    console.error("My reports error:", err);
    res.status(500).json({ message: "Error fetching your reports" });
  }
});

// === GET /api/advanced/search?q=term&category=type - Search and filter items ===
router.get("/search", authMiddleware, async (req, res) => {
  try {
    const { q, category } = req.query;
    let query = {};
    
    if (q) {
      query.$or = [
        { itemName: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
        { location: { $regex: q, $options: "i" } }
      ];
    }
    
    if (category && category !== "all") {
      query.type = category;
    }
    
    const items = await Item.find(query)
      .populate("reportedBy", "name")
      .populate("claimedBy", "name");
    res.json({ items });
  } catch (err) {
    console.error("Search error:", err);
    res.status(500).json({ message: "Error searching items" });
  }
});

// === DELETE /api/advanced/admin/:id - Admin delete endpoint ===
// ADD adminMiddleware to protect this route
router.delete("/admin/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const itemId = req.params.id;
    
    console.log("Admin attempting to delete item with ID:", itemId);
    
    // Check if item exists
    const item = await Item.findById(itemId);
    if (!item) {
      console.log("Item not found:", itemId);
      return res.status(404).json({ message: "Item not found" });
    }

    // Delete the item
    const result = await Item.findByIdAndDelete(itemId);
    
    if (!result) {
      console.log("Item not found or already deleted:", itemId);
      return res.status(404).json({ message: "Item not found or already deleted" });
    }
    
    console.log("Item deleted successfully by admin:", itemId);
    res.json({ 
      message: "Item deleted by admin successfully",
      deletedItemId: itemId 
    });
  } catch (err) {
    console.error("Admin delete error:", err);
    
    // More specific error messages
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid item ID format" });
    }
    
    res.status(500).json({ 
      message: "Error deleting item",
      error: process.env.NODE_ENV === "development" ? err.message : undefined
    });
  }
});

module.exports = router;