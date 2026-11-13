import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Route, Routes, useNavigate, useParams } from "react-router-dom";
import "./roadmap.css";

const progressKey = "torque-roadmap-completed";
const authTokenKey = "torqueAuthToken";

function readStoredProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey) || "[]");
    if (!Array.isArray(saved)) throw new Error("Saved roadmap progress is not a list.");
    return [...new Set(saved.filter((id) => typeof id === "string"))];
  } catch (error) {
    console.error("Saved roadmap progress could not be read.", error);
    return [];
  }
}

async function getJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Could not load roadmap data (${response.status}).`);
  }
  const result = await response.json();
  return result.data;
}

async function readApiResponse(response) {
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("The account service returned an unreadable response.");
  }
  if (!result || typeof result !== "object" || Array.isArray(result)) {
    throw new Error("The account service returned an invalid response.");
  }
  if (!response.ok) {
    throw new Error(result.error?.message || result.message || "The account request failed.");
  }
  return result;
}

async function saveAccountProgress(token, completedTopicIds) {
  const response = await fetch("/api/auth/progress", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ completedTopicIds })
  });
  const result = await readApiResponse(response);
  if (!result.user) throw new Error("The account service did not return the saved profile.");
  return result.user;
}

function RoadmapApp() {
  const [topics, setTopics] = useState([]);
  const [categories, setCategories] = useState([]);
  const [portals, setPortals] = useState([]);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [completed, setCompleted] = useState(readStoredProgress);
  const [loadError, setLoadError] = useState("");
  const [progressError, setProgressError] = useState("");
  const progressSaveQueue = useRef(Promise.resolve());

  const queueProgressSave = (topicIds, token) => {
    const save = progressSaveQueue.current
      .catch(() => undefined)
      .then(() => saveAccountProgress(token, topicIds));
    progressSaveQueue.current = save;
    save.then(
      () => setProgressError(""),
      (error) => setProgressError(`Progress could not be saved to your account: ${error.message}`)
    );
    return save;
  };

  useEffect(() => {
    const controller = new AbortController();
    const loadRoadmap = async () => {
      try {
        const [topicData, categoryData, portalData] = await Promise.all([
          getJson("/api/topics", controller.signal),
          getJson("/api/categories", controller.signal),
          getJson("/api/resources", controller.signal).catch(() => [])
        ]);
        const loadedTopics = Array.isArray(topicData) ? topicData : [];
        setTopics(loadedTopics);
        setCategories(categoryData || []);
        setPortals(portalData || []);

        const token = localStorage.getItem(authTokenKey);
        if (!token) return;

        try {
          const response = await fetch("/api/auth/me", {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal
          });
          const result = await readApiResponse(response);
          if (!result.user) throw new Error("The account service did not return a profile.");

          const validTopicIds = new Set(loadedTopics.map((topic) => topic.id));
          const accountTopicIds = Array.isArray(result.user.completedTopics)
            ? result.user.completedTopics.filter((id) => validTopicIds.has(id))
            : [];
          const localTopicIds = readStoredProgress().filter((id) => validTopicIds.has(id));
          const mergedTopicIds = [...new Set([...accountTopicIds, ...localTopicIds])];
          setCompleted(mergedTopicIds);
          localStorage.setItem(progressKey, JSON.stringify(mergedTopicIds));

          const isUnchanged = mergedTopicIds.length === result.user.completedTopics?.length
            && mergedTopicIds.every((id, index) => id === result.user.completedTopics[index]);
          if (isUnchanged) {
            setProgressError("");
          } else {
            await queueProgressSave(mergedTopicIds, token);
          }
        } catch (error) {
          if (error.name !== "AbortError") {
            setProgressError(`Saved roadmap progress could not be loaded: ${error.message}`);
          }
        }
      } catch (error) {
        if (error.name !== "AbortError") setLoadError(error.message);
      }
    };
    loadRoadmap();
    return () => controller.abort();
  }, []);

  const visibleTopics = useMemo(() => topics.filter((topic) => {
    const matchesCategory = categoryFilter === "all" || topic.category === categoryFilter;
    const searchText = `${topic.title} ${topic.description} ${topic.categoryTitle}`.toLowerCase();
    return matchesCategory && searchText.includes(query.trim().toLowerCase());
  }), [topics, categoryFilter, query]);

  const toggleCompleted = (id) => {
    const nextCompleted = completed.includes(id)
      ? completed.filter((item) => item !== id)
      : [...completed, id];
    setCompleted(nextCompleted);
    localStorage.setItem(progressKey, JSON.stringify(nextCompleted));

    const token = localStorage.getItem(authTokenKey);
    if (token) queueProgressSave(nextCompleted, token);
  };

  return (
    <BrowserRouter>
      <div className="roadmap-shell">
        {progressError && <p className="roadmap-error" role="alert">{progressError}</p>}
        <Routes>
          <Route path="/roadmap.html" element={
            <RoadmapIndex
              categories={categories}
              completed={completed}
              error={loadError}
              onComplete={toggleCompleted}
              query={query}
              setQuery={setQuery}
              categoryFilter={categoryFilter}
              setCategoryFilter={setCategoryFilter}
              topics={visibleTopics}
              totalTopics={topics.length}
              portals={portals}
            />
          } />
          <Route path="/roadmap/topic/:topicId" element={
            <TopicRoute topics={topics} completed={completed} onComplete={toggleCompleted} />
          } />
          <Route path="*" element={
            <RoadmapIndex
              categories={categories}
              completed={completed}
              error={loadError}
              onComplete={toggleCompleted}
              query={query}
              setQuery={setQuery}
              categoryFilter={categoryFilter}
              setCategoryFilter={setCategoryFilter}
              topics={visibleTopics}
              totalTopics={topics.length}
              portals={portals}
            />
          } />
        </Routes>
        <footer className="roadmap-footer">TORQUE // MARITIME CADET &amp; MARINE ENGINEERING LEARNING ROADMAP</footer>
      </div>
    </BrowserRouter>
  );
}

function RoadmapIndex({ categories, completed, error, onComplete, query, setQuery, categoryFilter, setCategoryFilter, topics, totalTopics, portals }) {
  const [expanded, setExpanded] = useState(() => new Set());
  const progress = totalTopics ? Math.round((completed.length / totalTopics) * 100) : 0;

  const toggleCategory = (id) => setExpanded((current) => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  });

  return (
    <main className="roadmap-main" id="curriculum">
      <section className="roadmap-hero">
        <p className="eyebrow">STANDARDS // SIMULATION // COMPETENCY</p>
        <h1>Maritime Engineering &amp; Nautical Roadmap</h1>
        <p className="roadmap-intro">
          A competency-based curriculum covering Marine Auxiliary Power, Propulsion Dynamics, Electronic Navigation (ECDIS/ARPA), COLREGs, STCW Emergency Protocols, and Maritime Regulations.
        </p>
        <div className="progress-panel">
          <div className="progress-copy">
            <span>YOUR CADET PROGRESS</span>
            <strong>{completed.length} / {totalTopics} TOPICS · {progress}%</strong>
          </div>
          <div className="progress-track" role="progressbar" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100">
            <span style={{ width: `${progress}%` }} />
          </div>
        </div>
      </section>

      {/* Simulator Operational Checklist */}
      <section className="prep-banner" id="checklist">
        <div className="prep-banner-title">⚓ TORQUE Simulator: Generator Startup Operational Rules</div>
        <div className="prep-grid">
          <div className="prep-card">
            <strong>1. Hydraulic Lock Pre-Check</strong>
            <p>Open indicator cocks &amp; turn flywheel 1 full rotation with turning gear before air admission.</p>
          </div>
          <div className="prep-card">
            <strong>2. Turning Gear Interlock</strong>
            <p>Disengage &amp; lock interlock pin to prevent mechanical destruction during 30-bar air admission.</p>
          </div>
          <div className="prep-card">
            <strong>3. Lube Oil Priming Pressure</strong>
            <p>Ensure priming pump maintains 2.5 to 4.5 bar hydrodynamic pressure before cranking.</p>
          </div>
          <div className="prep-card">
            <strong>4. Synchroscope 11:55 Rule</strong>
            <p>Close breaker at 11 o'clock position (clockwise rotation) to capture load at 12 o'clock.</p>
          </div>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="roadmap-controls" aria-label="Search and filter topics">
        <label className="search-field">
          <span>Search topics</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try “auxiliary”, “colregs”, or “mayday”"
          />
        </label>
        <label className="filter-field">
          <span>Category</span>
          <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option value={category.id} key={category.id}>{category.title}</option>
            ))}
          </select>
        </label>
      </section>

      {error && <div className="roadmap-error" role="alert">{error} Start the API with <code>npm run dev:api</code>.</div>}

      {/* Curriculum Categories */}
      {!error && categories.map((category) => {
        const categoryTopics = topics.filter((topic) => topic.category === category.id);
        if (!categoryTopics.length) return null;
        const isExpanded = expanded.has(category.id) || Boolean(query) || categoryFilter !== "all";
        return (
          <section className="category-panel" key={category.id}>
            <button className="category-heading" onClick={() => toggleCategory(category.id)} aria-expanded={isExpanded}>
              <span className="category-index">{String(categories.indexOf(category) + 1).padStart(2, "0")}</span>
              <span className="category-title">
                {category.title}
                <small>{category.description}</small>
              </span>
              <span className="category-count">{categoryTopics.length} TOPICS</span>
              <span className="category-chevron" aria-hidden="true">{isExpanded ? "−" : "+"}</span>
            </button>
            {isExpanded && (
              <div className="topic-list">
                {categoryTopics.map((topic) => (
                  <article className="topic-row" key={topic.id}>
                    <Link to={`/roadmap/topic/${topic.id}`} className="topic-link">
                      <span className={`completion-mark ${completed.includes(topic.id) ? "is-complete" : ""}`} aria-hidden="true">
                        {completed.includes(topic.id) ? "✓" : ""}
                      </span>
                      <span>
                        <strong>{topic.title}</strong>
                        <small>{topic.description}</small>
                      </span>
                      <span className="topic-arrow" aria-hidden="true">↗</span>
                    </Link>
                    <button
                      className="complete-button"
                      onClick={() => onComplete(topic.id)}
                      aria-label={`${completed.includes(topic.id) ? "Unmark" : "Mark"} ${topic.title} complete`}
                    >
                      {completed.includes(topic.id) ? "COMPLETED" : "MARK DONE"}
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        );
      })}

      {!error && topics.length === 0 && <p className="empty-state">No maritime topics match the current search query.</p>}

      {/* External Practice Portals & Simulators Section */}
      {portals && portals.length > 0 && (
        <section className="portal-section" id="portals">
          <div className="portal-section-header">
            <p className="eyebrow">PRACTICE &amp; SIMULATION PORTALS</p>
            <h2>External Maritime Practice Websites</h2>
            <p>Authoritative maritime simulators, official IMO standards, COLREGs drills, and marine engineering tutorials.</p>
          </div>
          <div className="portal-grid">
            {portals.map((portal) => (
              <a
                key={portal.name}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="portal-card"
              >
                <div>
                  <span className="portal-badge">{portal.badge || "PRACTICE"}</span>
                  <strong>{portal.name}</strong>
                  <p>{portal.description}</p>
                </div>
                <div className="portal-visit">
                  <span>Visit Portal</span>
                  <span>↗</span>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function TopicRoute({ topics, completed, onComplete }) {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const [topic, setTopic] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getJson(`/api/topics/${encodeURIComponent(topicId)}`, controller.signal)
      .then(setTopic)
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setError(requestError.message);
      });
    return () => controller.abort();
  }, [topicId]);

  if (error) return <main className="topic-detail"><p className="roadmap-error" role="alert">{error}</p><Link to="/roadmap.html">Back to roadmap</Link></main>;
  if (!topic) return <main className="topic-detail"><p>Loading topic…</p></main>;

  const categoryTopics = topics.filter((item) => item.category === topic.category);
  const currentIndex = categoryTopics.findIndex((item) => item.id === topic.id);
  const nextTopic = categoryTopics[currentIndex + 1];
  const previousTopic = categoryTopics[currentIndex - 1];
  const done = completed.includes(topic.id);

  return (
    <main className="topic-detail">
      <Link to="/roadmap.html" className="back-link">← All topics</Link>
      <p className="eyebrow">{topic.categoryTitle.toUpperCase()}</p>
      <h1>{topic.title}</h1>
      <p className="detail-lead">{topic.description}</p>

      <section className="detail-section">
        <h2>Why it matters</h2>
        <p>{topic.why}</p>
      </section>

      <section className="detail-section">
        <h2>Operating Checklist / Code</h2>
        <pre><code>{topic.example}</code></pre>
        <p className="output-label">EXPECTED RESULT / TOLERANCE</p>
        <p>{topic.expectedOutput}</p>
      </section>

      <section className="detail-columns">
        <div className="detail-section">
          <h2>Common Mistakes &amp; Hazards</h2>
          <ul>{topic.commonMistakes.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
        <div className="detail-section">
          <h2>Practice Drill</h2>
          <ol>{topic.exercises.map((item) => <li key={item}>{item}</li>)}</ol>
        </div>
      </section>

      {/* External Practice Websites for this Topic */}
      {topic.resources && topic.resources.length > 0 && (
        <section className="detail-section">
          <h2>External Practice &amp; Information Portals</h2>
          <p>Explore authoritative real-world guides, official IMO regulations, and simulation exercises for this topic:</p>
          <div className="resource-links-box">
            {topic.resources.map((res) => (
              <a
                key={res.title}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="external-resource-link"
              >
                <span><strong>{res.title}</strong></span>
                <small>{res.source} ↗</small>
              </a>
            ))}
          </div>
        </section>
      )}

      <section className="detail-section">
        <h2>Prerequisites</h2>
        {topic.prerequisites.length ? (
          <div className="related-links" aria-label="Prerequisite topics">
            {topic.prerequisites.map((prerequisite) => {
              const matchingTopic = topics.find((item) => item.title === prerequisite);
              return matchingTopic ? (
                <Link key={matchingTopic.id} to={`/roadmap/topic/${matchingTopic.id}`}>{prerequisite} ↗</Link>
              ) : (
                <span key={prerequisite}>{prerequisite}</span>
              );
            })}
          </div>
        ) : (
          <p>Fundamental entry topic in this category.</p>
        )}
        <h3>Related Topics</h3>
        <div className="related-links">
          {topic.related.map((related) => {
            const matchingTopic = topics.find((item) => item.title === related);
            return matchingTopic ? (
              <Link key={matchingTopic.id} to={`/roadmap/topic/${matchingTopic.id}`}>{related} ↗</Link>
            ) : (
              <span key={related}>{related}</span>
            );
          })}
        </div>
      </section>

      <div className="topic-actions">
        <button className="complete-button detail-complete" onClick={() => onComplete(topic.id)}>
          {done ? "COMPLETED ✓" : "MARK TOPIC COMPLETE"}
        </button>
        <div className="topic-pager">
          {previousTopic && <button onClick={() => navigate(`/roadmap/topic/${previousTopic.id}`)}>← Previous</button>}
          {nextTopic && <button onClick={() => navigate(`/roadmap/topic/${nextTopic.id}`)}>Next →</button>}
        </div>
      </div>
    </main>
  );
}

createRoot(document.getElementById("roadmap-root")).render(<RoadmapApp />);
