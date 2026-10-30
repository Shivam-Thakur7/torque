import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";
import Topic from "./models/Topic.js";
import { roadmapTopics } from "../../shared/roadmap-data.js";

const port = Number(process.env.PORT || 3001);

if (process.env.MONGODB_URI) {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    await Topic.bulkWrite(roadmapTopics.map((topic) => ({
      updateOne: {
        filter: { id: topic.id },
        update: { $setOnInsert: topic },
        upsert: true
      }
    })));
    console.info("MongoDB connected.");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exitCode = 1;
    throw error;
  }
} else {
  console.info("MONGODB_URI is not set; the API will serve the bundled roadmap dataset.");
}

app.listen(port, () => {
  console.info(`TORQUE API listening on http://localhost:${port}`);
});
