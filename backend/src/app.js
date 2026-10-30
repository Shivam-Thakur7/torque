import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
import roadmapRouter from "./routes/roadmap.js";
import authRouter from "./routes/auth.js";
import uploadRouter from "./routes/upload.js";
import { uploadDirectory } from "./middleware/upload.js";

const app = express();
const allowedOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:5173";

app.use(cors({ origin: allowedOrigin }));
app.use(express.json({ limit: "32kb" }));

// Serve uploaded files statically
app.use("/uploads", express.static(uploadDirectory));

// Health check endpoint
app.get("/api/health", (_request, response) => {
  response.json({
    status: "ok",
    database: mongoose.connection.readyState === 1
      ? "connected"
      : process.env.MONGODB_URI ? "configured" : "bundled-data"
  });
});

// API Routes
app.use("/api", roadmapRouter);
app.use("/api/auth", authRouter);
app.use("/api/upload", uploadRouter);

// Frontend static serving
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const distPath = path.join(projectRoot, "dist");
app.use(express.static(distPath));

app.get("*", (request, response, next) => {
  if (request.path.startsWith("/api/")) return next();
  const entryPoint = request.path.startsWith("/roadmap") ? "roadmap.html" : "index.html";
  response.sendFile(path.join(distPath, entryPoint), (error) => {
    if (error) next(error);
  });
});

// Centralized Error Handling Middleware
app.use((error, _request, response, _next) => {
  console.error("Request failed:", error);

  // Multer-specific error handling
  if (error.name === "MulterError") {
    return response.status(400).json({
      error: { message: `File upload error: ${error.message}` }
    });
  }

  const statusCode = error.status || error.statusCode || 500;
  response.status(statusCode).json({
    error: { message: error.message || "An unexpected server error occurred." }
  });
});

export default app;
