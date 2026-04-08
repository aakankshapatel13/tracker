const mongoose = require("mongoose");

const progressSchema = new mongoose.Schema(
  {
    am: {
      type: Map,
      of: Boolean,
      default: () => new Map(),
    },
    pm: {
      type: Map,
      of: Boolean,
      default: () => new Map(),
    },
  },
  { _id: false }
);

const routineSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    am: [{ type: String }],
    pm: [{ type: String }],
    progress: {
      type: progressSchema,
      default: () => ({}),
    },
    streakCount: {
      type: Number,
      default: 0,
    },
    lastCompletedDate: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Routine", routineSchema);
