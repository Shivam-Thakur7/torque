import express from "express";
import { upload } from "../middleware/upload.js";
import { authenticate, authorize } from "../middleware/auth.js";
import User from "../models/User.js";

const router = express.Router();

/**
 * POST /api/upload/avatar
 * Upload user profile image
 */
router.post("/avatar", authenticate, upload.single("avatar"), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: { message: "No avatar image file provided." } });
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { profileImage: fileUrl },
      { new: true }
    );

    res.json({
      message: "Avatar uploaded successfully.",
      profileImage: fileUrl,
      user
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/upload/document
 * Upload maritime certificates, CDC, passport, or assignments
 */
router.post("/document", authenticate, upload.single("document"), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: { message: "No document file provided." } });
    }

    const docEntry = {
      title: req.body.title || req.file.originalname,
      fileName: req.file.filename,
      filePath: `/uploads/${req.file.filename}`,
      fileType: req.file.mimetype,
      uploadedAt: new Date()
    };

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $push: { documents: docEntry } },
      { new: true }
    );

    res.status(201).json({
      message: "Document uploaded successfully.",
      document: docEntry,
      user
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/upload/admin/all-documents
 * Admin-only route demonstrating Authorization
 */
router.get("/admin/all-documents", authenticate, authorize("admin"), async (_req, res, next) => {
  try {
    const usersWithDocs = await User.find(
      { "documents.0": { $exists: true } },
      "name email role documents"
    );
    res.json({ count: usersWithDocs.length, data: usersWithDocs });
  } catch (error) {
    next(error);
  }
});

export default router;

