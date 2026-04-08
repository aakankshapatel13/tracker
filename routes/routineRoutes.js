const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const {
  getRoutine,
  saveRoutine,
  updateProgress,
  updateStreak,
} = require("../controllers/routineController");

router.get("/", authMiddleware, getRoutine);
router.post("/save", authMiddleware, saveRoutine);
router.post("/progress", authMiddleware, updateProgress);
router.post("/streak", authMiddleware, updateStreak);

module.exports = router;
