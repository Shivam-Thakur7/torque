import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { authenticate, JWT_SECRET } from "../middleware/auth.js";
import { roadmapTopics } from "../../../shared/roadmap-data.js";

const router = express.Router();
const roadmapTopicIds = new Set(roadmapTopics.map(({ id }) => id));

async function buildUserProfile(user) {
  const profile = user.toObject();
  delete profile.password;

  const completedTopics = Array.isArray(profile.completedTopics) ? profile.completedTopics : [];
  const history = profile.evaluationHistory || [];
  const scores = history.map((attempt) => attempt.score).filter(Number.isFinite);
  const bestScore = scores.length ? Math.max(...scores) : null;
  const latestAttempt = history.length ? history[history.length - 1] : null;
  let ranking = null;

  if (bestScore !== null && profile.role === "student") {
    const [rankingData] = await User.aggregate([
      { $match: { role: "student", "evaluationHistory.0": { $exists: true } } },
      { $project: { bestScore: { $max: "$evaluationHistory.score" } } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          studentsAhead: {
            $sum: { $cond: [{ $gt: ["$bestScore", bestScore] }, 1, 0] }
          }
        }
      }
    ]);

    if (rankingData) {
      ranking = {
        position: rankingData.studentsAhead + 1,
        total: rankingData.total
      };
    }
  }

  return {
    ...profile,
    completedTopics,
    evaluationHistory: history.slice(-10).reverse(),
    stats: {
      bestScore,
      latestScore: latestAttempt?.score ?? null,
      completedAssessments: history.length,
      ranking,
      completedTopics: completedTopics.length,
      totalTopics: roadmapTopics.length,
      progressPercent: Math.round((completedTopics.length / roadmapTopics.length) * 100)
    }
  };
}

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({
        error: { message: "Name, email, and password are required." }
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        error: { message: "An account with this email address already exists." }
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: "student"
    });

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: "Registration successful.",
      token,
      user: await buildUserProfile(user)
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/auth/login
 * Authenticate user and return JWT
 */
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        error: { message: "Email and password are required." }
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        error: { message: "Invalid email or password." }
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        error: { message: "Invalid email or password." }
      });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful.",
      token,
      user: await buildUserProfile(user)
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/auth/me
 * Get current authenticated user profile
 */
router.get("/me", authenticate, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: { message: "User not found." } });
    }
    res.json({ user: await buildUserProfile(user) });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/auth/progress
 * Save completed roadmap topics for the authenticated cadet.
 */
router.put("/progress", authenticate, async (req, res, next) => {
  try {
    const { completedTopicIds } = req.body || {};
    if (
      !Array.isArray(completedTopicIds) ||
      completedTopicIds.length > roadmapTopics.length ||
      completedTopicIds.some((id) => typeof id !== "string" || !roadmapTopicIds.has(id))
    ) {
      return res.status(400).json({
        error: { message: "A valid list of completed roadmap topics is required." }
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: { message: "User not found." } });
    }

    user.completedTopics = [...new Set(completedTopicIds)];
    await user.save();

    res.json({
      message: "Roadmap progress saved.",
      user: await buildUserProfile(user)
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/auth/evaluations
 * Save a completed assessment for the authenticated cadet.
 */
router.post("/evaluations", authenticate, async (req, res, next) => {
  try {
    const { assessmentKey, assessmentTitle, correctAnswers, totalQuestions } = req.body || {};
    if (
      typeof assessmentKey !== "string" ||
      !assessmentKey.trim() ||
      assessmentKey.length > 60 ||
      typeof assessmentTitle !== "string" ||
      !assessmentTitle.trim() ||
      assessmentTitle.length > 120 ||
      !Number.isInteger(correctAnswers) ||
      !Number.isInteger(totalQuestions) ||
      totalQuestions < 1 ||
      totalQuestions > 100 ||
      correctAnswers < 0 ||
      correctAnswers > totalQuestions
    ) {
      return res.status(400).json({
        error: { message: "A valid assessment and score are required." }
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: { message: "User not found." } });
    }

    user.evaluationHistory.push({
      assessmentKey: assessmentKey.trim(),
      assessmentTitle: assessmentTitle.trim(),
      correctAnswers,
      totalQuestions,
      score: Math.round((correctAnswers / totalQuestions) * 100),
      completedAt: new Date()
    });
    await user.save();

    res.status(201).json({
      message: "Evaluation saved.",
      user: await buildUserProfile(user)
    });
  } catch (error) {
    next(error);
  }
});

export default router;

