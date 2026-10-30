import assert from "node:assert/strict";
import test from "node:test";
import { roadmapCategories, roadmapTopics } from "../shared/roadmap-data.js";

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
