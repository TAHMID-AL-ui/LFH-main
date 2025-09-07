const adminMiddleware = (req, res, next) => {
  // Check if user exists and is admin
  if (req.user && req.user.isAdmin) {
    next(); // User is admin, proceed
  } else {
    res.status(403).json({ message: "Access denied. Admin privileges required." });
  }
};

module.exports = adminMiddleware;