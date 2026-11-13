import assert from "node:assert/strict";
import test from "node:test";
import { roadmapCategories, roadmapTopics } from "../shared/roadmap-data.js";
import { withCanonicalResources } from "../backend/src/routes/roadmap.js";

test("roadmap includes all required topic groups and unique topic ids", () => {
  assert.deepEqual(roadmapCategories.map((category) => category.id), [
    "auxiliary-power", "marine-propulsion", "marine-navigation", "marine-colregs", "marine-safety", "marine-regulations"
  ]);
  assert.equal(roadmapTopics.length, 50);
  assert.equal(new Set(roadmapTopics.map((topic) => topic.id)).size, roadmapTopics.length);
});

test("every roadmap topic has a detail view payload", () => {
  for (const topic of roadmapTopics) {
    assert.ok(topic.title);
    assert.ok(topic.description);
    assert.ok(topic.why);
    assert.ok(topic.example);
    assert.ok(topic.expectedOutput);
    assert.ok(Array.isArray(topic.exercises));
    assert.ok(Array.isArray(topic.prerequisites));
  }
});

test("every roadmap topic has working internal and external learning links", () => {
  const topicTitles = new Set(roadmapTopics.map((topic) => topic.title));

  for (const topic of roadmapTopics) {
    assert.ok(topic.related.length > 0, `${topic.title} should link to related topics`);
    assert.ok(topic.related.every((title) => topicTitles.has(title)), `${topic.title} has an unresolved related topic`);
    assert.ok(topic.prerequisites.every((title) => topicTitles.has(title)), `${topic.title} has an unresolved prerequisite`);
    assert.ok(topic.resources.length > 0, `${topic.title} should include external learning resources`);
    assert.ok(topic.resources.every((resource) => /^https:\/\//.test(resource.url)), `${topic.title} has an invalid resource URL`);
  }
});

test("API responses include canonical learning links for persisted topics", () => {
  for (const topic of roadmapTopics) {
    const persistedTopic = { ...topic };
    delete persistedTopic.resources;

    assert.deepEqual(
      withCanonicalResources(persistedTopic).resources,
      topic.resources,
      `${topic.title} should include canonical external links`
    );
    assert.equal(persistedTopic.resources, undefined, "Persisted topic should not be mutated");
  }
});
