const Routine = require("../models/Routine");

function mapToObject(mapVal) {
  if (!mapVal) return {};
  if (mapVal instanceof Map) {
    const o = {};
    for (const [k, v] of mapVal) o[k] = v;
    return o;
  }
  if (typeof mapVal === "object" && !Array.isArray(mapVal)) {
    return { ...mapVal };
  }
  return {};
}

function progressMap(doc, period) {
  if (!doc || !doc.progress) return null;
  const block = doc.progress[period];
  return block || null;
}

function getProgValue(doc, period, item) {
  const block = progressMap(doc, period);
  if (!block) return false;
  if (typeof block.get === "function") return Boolean(block.get(item));
  return Boolean(block[item]);
}

function formatRoutine(doc) {
  if (!doc) return null;
  return {
    am: doc.am || [],
    pm: doc.pm || [],
    progress: {
      am: mapToObject(progressMap(doc, "am")),
      pm: mapToObject(progressMap(doc, "pm")),
    },
    streakCount: doc.streakCount ?? 0,
    lastCompletedDate: doc.lastCompletedDate ?? null,
  };
}

function ensureProgressMaps(routine) {
  if (!routine.progress) {
    routine.progress = { am: new Map(), pm: new Map() };
    return;
  }
  if (!routine.progress.am || typeof routine.progress.am.set !== "function") {
    routine.progress.am = new Map(
      routine.progress.am && typeof routine.progress.am === "object"
        ? Object.entries(routine.progress.am)
        : []
    );
  }
  if (!routine.progress.pm || typeof routine.progress.pm.set !== "function") {
    routine.progress.pm = new Map(
      routine.progress.pm && typeof routine.progress.pm === "object"
        ? Object.entries(routine.progress.pm)
        : []
    );
  }
}

function isFullyComplete(routine) {
  const amList = routine.am || [];
  const pmList = routine.pm || [];
  if (!amList.length || !pmList.length) return false;
  for (const item of amList) {
    if (!getProgValue(routine, "am", item)) return false;
  }
  for (const item of pmList) {
    if (!getProgValue(routine, "pm", item)) return false;
  }
  return true;
}

exports.getRoutine = async (req, res) => {
  try {
    let routine = await Routine.findOne({ user: req.user.id });
    if (!routine) {
      routine = new Routine({
        user: req.user.id,
        am: [],
        pm: [],
        streakCount: 0,
      });
      ensureProgressMaps(routine);
      await routine.save();
    } else {
      ensureProgressMaps(routine);
    }
    return res.status(200).json(formatRoutine(routine));
  } catch (err) {
    console.error("getRoutine error:", err);
    return res.status(500).json({ message: "Server error fetching routine" });
  }
};

exports.saveRoutine = async (req, res) => {
  try {
    const { am, pm } = req.body;
    let routine = await Routine.findOne({ user: req.user.id });
    if (!routine) {
      routine = new Routine({
        user: req.user.id,
        am: [],
        pm: [],
        progress: {
          am: new Map(),
          pm: new Map(),
        },
        streakCount: 0,
      });
    }
    ensureProgressMaps(routine);

    routine.am = Array.isArray(am) ? am : [];
    routine.pm = Array.isArray(pm) ? pm : [];

    const amSet = new Set(routine.am);
    const pmSet = new Set(routine.pm);

    for (const key of [...routine.progress.am.keys()]) {
      if (!amSet.has(key)) routine.progress.am.delete(key);
    }
    for (const key of [...routine.progress.pm.keys()]) {
      if (!pmSet.has(key)) routine.progress.pm.delete(key);
    }

    routine.markModified("progress.am");
    routine.markModified("progress.pm");
    await routine.save();
    return res.status(200).json(formatRoutine(routine));
  } catch (err) {
    console.error("saveRoutine error:", err);
    return res.status(500).json({ message: "Server error saving routine" });
  }
};

exports.updateProgress = async (req, res) => {
  try {
    const { type, item, value } = req.body;
    if (type !== "am" && type !== "pm") {
      return res.status(400).json({ message: "type must be am or pm" });
    }
    if (item == null || typeof item !== "string") {
      return res.status(400).json({ message: "item is required" });
    }
    if (typeof value !== "boolean") {
      return res.status(400).json({ message: "value must be a boolean" });
    }

    const routine = await Routine.findOne({ user: req.user.id });
    if (!routine) {
      return res.status(404).json({ message: "Routine not found" });
    }
    if (!routine[type].includes(item)) {
      return res.status(400).json({ message: "Item is not in this routine" });
    }

    ensureProgressMaps(routine);
    routine.progress[type].set(item, value);
    routine.markModified(`progress.${type}`);
    await routine.save();
    return res.status(200).json(formatRoutine(routine));
  } catch (err) {
    console.error("updateProgress error:", err);
    return res.status(500).json({ message: "Server error updating progress" });
  }
};

exports.updateStreak = async (req, res) => {
  try {
    const routine = await Routine.findOne({ user: req.user.id });
    if (!routine) {
      return res.status(404).json({ message: "Routine not found" });
    }

    ensureProgressMaps(routine);

    if (!isFullyComplete(routine)) {
      return res.status(200).json(formatRoutine(routine));
    }

    const today = new Date().toDateString();
    const lastStr = routine.lastCompletedDate
      ? new Date(routine.lastCompletedDate).toDateString()
      : null;

    if (lastStr === today) {
      return res.status(200).json(formatRoutine(routine));
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yStr = yesterday.toDateString();

    if (lastStr === yStr) {
      routine.streakCount = (routine.streakCount || 0) + 1;
    } else {
      routine.streakCount = 1;
    }
    routine.lastCompletedDate = new Date();
    await routine.save();
    return res.status(200).json(formatRoutine(routine));
  } catch (err) {
    console.error("updateStreak error:", err);
    return res.status(500).json({ message: "Server error updating streak" });
  }
};
