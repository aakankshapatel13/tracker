// GET /api/dashboard
exports.getDashboard = async (req, res) => {
  try {
    // req.user is set by authMiddleware (decoded JWT)
    const { email } = req.user;

    return res.status(200).json({
      message: "Welcome to your dashboard",
      user: req.user,
      info: `This is protected data only visible to authenticated users with email ${email}`,
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    return res.status(500).json({ message: "Server error loading dashboard" });
  }
};

