import { Router } from "express";
import Topic from "../models/Topic.js";
import { roadmapCategoryDetails, roadmapTopics, marineExternalPortals } from "../../../shared/roadmap-data.js";

const router = Router();
const resourcesByTopicId = new Map(roadmapTopics.map(({ id, resources }) => [id, resources]));

export function withCanonicalResources(topic) {
  const resources = resourcesByTopicId.get(topic.id);
  return resources ? { ...topic, resources } : topic;
}

router.get("/categories", (_request, response) => {
  response.json({ data: roadmapCategoryDetails });
});

router.get("/resources", (_request, response) => {
  response.json({ data: marineExternalPortals });
});

router.get("/topics", async (request, response, next) => {
  try {
    const category = typeof request.query.category === "string" ? request.query.category : "";
    const search = typeof request.query.q === "string" ? request.query.q.trim() : "";
    const categoryIds = roadmapCategoryDetails.map((item) => item.id);
    if (category && !categoryIds.includes(category)) {
      return response.status(400).json({ error: { message: "Unknown roadmap category." } });
    }
    if (search.length > 100) {
      return response.status(400).json({ error: { message: "Search query must be 100 characters or fewer." } });
    }
    const filter = {};
    if (category) filter.category = category;
    if (search) filter.$or = [
      { title: { $regex: escapeRegex(search), $options: "i" } },
      { description: { $regex: escapeRegex(search), $options: "i" } },
      { categoryTitle: { $regex: escapeRegex(search), $options: "i" } }
    ];

    const topics = Topic.db.readyState === 1
      ? await Topic.find(filter).sort({ order: 1 }).lean()
      : roadmapTopics.filter((topic) =>
        (!category || topic.category === category) &&
        (!search || `${topic.title} ${topic.description} ${topic.categoryTitle}`.toLowerCase().includes(search.toLowerCase()))
      );
    const data = topics.map(withCanonicalResources);
    response.json({ data });
  } catch (error) {
    next(error);
  }
});

router.get("/topics/:id", async (request, response, next) => {
  try {
    const topic = Topic.db.readyState === 1
      ? await Topic.findOne({ id: request.params.id }).lean()
      : roadmapTopics.find((item) => item.id === request.params.id);
    if (!topic) {
      return response.status(404).json({ error: { message: "Topic not found." } });
    }
    return response.json({ data: withCanonicalResources(topic) });
  } catch (error) {
    return next(error);
  }
});

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export default router;
