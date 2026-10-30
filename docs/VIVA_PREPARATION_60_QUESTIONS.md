# TORQUE ACADEMY — 60 COMPREHENSIVE VIVA VOCE QUESTIONS & ANSWERS
**Curriculum Coverage:** Node.js, Express.js, Multer, Authentication & Authorization, MongoDB & Mongoose, and React.js (Full Stack Web Development & System Architecture)

---

## TABLE OF CONTENTS
1. [Module 1: Node.js Core Architecture (Q1 – Q10)](#module-1-nodejs-core-architecture)
2. [Module 2: Express.js Framework & Middleware Pipeline (Q11 – Q20)](#module-2-expressjs-framework--middleware-pipeline)
3. [Module 3: Multer & Binary File Stream Handling (Q21 – Q30)](#module-3-multer--binary-file-stream-handling)
4. [Module 4: Authentication, Authorization & Security (Q31 – Q40)](#module-4-authentication-authorization--security)
5. [Module 5: MongoDB & Mongoose Object-Data Modeling (Q41 – Q50)](#module-5-mongodb--mongoose-object-data-modeling)
6. [Module 6: React.js, State Management & System Integration (Q51 – Q60)](#module-6-reactjs-state-management--system-integration)

---

## MODULE 1: NODE.JS CORE ARCHITECTURE

### Q1: What is Node.js and how does its runtime architecture differ from traditional multi-threaded server environments like Apache/PHP or Java Tomcat?
**Answer:**
Node.js is an open-source, cross-platform runtime environment built on Google Chrome's V8 JavaScript engine. Unlike traditional servers (e.g., Apache) that spawn a dedicated thread for every incoming client connection (thread-per-request model), Node.js operates on a **single-threaded, non-blocking, event-driven architecture**.
* **Traditional Servers:** 1,000 concurrent requests require 1,000 threads, consuming high RAM (typically 1–2 MB stack per thread) and suffering from context-switching overhead.
* **Node.js:** A single main thread delegates I/O operations (file reading, network calls, database queries) to the OS kernel or the internal C++ thread pool (`libuv`). The main thread remains available to accept new requests immediately.

### Q2: What is the `libuv` library and what is its role in Node.js?
**Answer:**
`libuv` is a multi-platform C library designed specifically for Node.js to provide asynchronous I/O support. Its primary components include:
1. **The Event Loop:** Manages execution of timers, I/O callbacks, poll phase, check phase, and close callbacks.
2. **The Worker Thread Pool:** By default, contains 4 background threads (configurable via `UV_THREADPOOL_SIZE`). It handles synchronous or blocking system calls that the OS cannot perform asynchronously—such as filesystem operations (`fs`), DNS resolution, and cryptographic CPU tasks (`crypto.pbkdf2`, `bcrypt`).

### Q3: Explain the phases of the Node.js Event Loop in exact order.
**Answer:**
Each tick of the Event Loop runs through six distinct phases:
1. **Timers:** Executes callbacks scheduled by `setTimeout()` and `setInterval()`.
2. **Pending Callbacks:** Executes I/O callbacks deferred to the next loop iteration (e.g., specific system-level errors like `ECONNREFUSED`).
3. **Idle, Prepare:** Internal use only by `libuv`.
4. **Poll:** Retrieves new I/O events; executes I/O-related callbacks. If no timers are ready, it will block and wait for incoming connections.
5. **Check:** Executes callbacks scheduled specifically by `setImmediate()`.
6. **Close Callbacks:** Executes socket and handle close callbacks (e.g., `socket.on('close', ...)`).

*Note on Microtasks:* `process.nextTick()` and resolved Promise microtasks run **immediately after each operation completes**, before the loop transitions to the next phase.

### Q4: What is the difference between `process.nextTick()` and `setImmediate()`?
**Answer:**
* **`process.nextTick()`:** Not technically part of the Event Loop phases. It runs on the **Microtask Queue** immediately after the currently running operation finishes, before the Event Loop proceeds to any other phase. Starving the event loop is possible if called recursively.
* **`setImmediate()`:** Placed on the **Check phase** queue of the Event Loop. It executes after the Poll phase has finished checking for I/O events.

### Q5: What is the difference between CommonJS (`require`) and ES Modules (`import/export`)? How is this project configured?
**Answer:**
* **CommonJS (CJS):** Synchronous module loading system developed for Node.js (`const x = require('x')`). Evaluated at runtime; dynamic imports are synchronous.
* **ES Modules (ESM):** The official ECMAScript standard (`import x from 'x'`). Evaluated statically at parse time, allowing static analysis, tree-shaking, and asynchronous module resolution.
* **In TORQUE:** In `package.json`, `"type": "module"` is configured. All backend source files in `backend/src/` use modern ESM syntax (`import express from "express"`).

### Q6: How does Node.js handle CPU-intensive tasks without freezing the Event Loop?
**Answer:**
Because the Event Loop runs on a single thread, long synchronous operations (e.g., image processing, heavy matrix calculations, complex regex) block all other client requests. To resolve this:
1. **Worker Threads (`worker_threads` module):** Spawns separate threads that share memory via `ArrayBuffer` or pass messages.
2. **Cluster Module (`cluster`):** Forks multiple instances of the Node.js process (one per CPU core) that share the same server port.
3. **Child Processes (`child_process`):** Spawns separate OS processes using `spawn()` or `exec()`.

### Q7: What are Streams and Buffers in Node.js, and why are they critical for scalable backends?
**Answer:**
* **Buffer:** A temporary chunk of raw binary memory allocated outside the V8 heap by Node's C++ layer.
* **Stream:** An abstract interface for working with streaming data sequentially without loading the entire payload into RAM all at once.
* **Types of Streams:** `Readable`, `Writable`, `Duplex`, and `Transform`.
* **Benefit:** When uploading a 500 MB video, reading the whole file into RAM with `fs.readFile()` exhausts server memory for concurrent users. Using `fs.createReadStream().pipe(res)` keeps memory consumption constant (typically ~64 KB per chunk).

### Q8: What causes memory leaks in a Node.js process, and how do you diagnose them?
**Answer:**
* **Common Causes:**
  1. Global variables retaining references to large objects.
  2. Uncleared `setInterval()` timers.
  3. Forgotten event listeners (`emitter.on()`) that keep closures alive.
  4. Unbounded in-memory caching objects that grow indefinitely.
* **Diagnosis:**
  1. Inspect heap usage via `process.memoryUsage()`.
  2. Generate heap snapshots using Chrome DevTools via `--inspect` flag or Node's `v8.writeHeapSnapshot()`.
  3. Compare two heap snapshots to see objects retaining memory between requests.

### Q9: What is the role of `package-lock.json`, and why should it always be committed to Git?
**Answer:**
`package.json` specifies version ranges (e.g., `"express": "^4.21.2"`, where `^` allows minor/patch updates). If two developers or deployment servers run `npm install` at different times, they might install different sub-versions, leading to "works on my machine" bugs.
`package-lock.json` records the **exact resolved dependency tree**, including exact semantic versions, download URLs, and cryptographic SHA integrity hashes (`integrity`) of all nested dependencies. It guarantees deterministic builds across all environments.

### Q10: How does Node.js handle uncaught exceptions and unhandled promise rejections?
**Answer:**
* **Uncaught Exception:** Emitted when an exception bubbles all the way back to the event loop:
  ```js
  process.on('uncaughtException', (err) => { ... });
  ```
  *Best Practice:* Log the error and shut down the process (`process.exit(1)`), relying on a process supervisor (PM2, Docker, Kubernetes) to restart a clean instance. Continuing execution after an uncaught exception leaves the application in an indeterminate, corrupted state.
* **Unhandled Rejection:** Emitted when a Promise is rejected without a `.catch()` block:
  ```js
  process.on('unhandledRejection', (reason, promise) => { ... });
  ```

---

## MODULE 2: EXPRESS.JS FRAMEWORK & MIDDLEWARE PIPELINE

### Q11: What is Express.js, and what is the fundamental architecture of an Express application?
**Answer:**
Express.js is a minimalist, unopinionated routing and middleware web framework for Node.js. Architecturally, an Express application is essentially a **pipeline of middleware functions** executed sequentially in the order they are mounted (`app.use()` or route verbs like `app.get()`, `app.post()`).

### Q12: What is an Express middleware function, and what are its standard parameters?
**Answer:**
A middleware function has access to the Request object (`req`), Response object (`res`), and the `next` function in the application’s request-response cycle.
```js
function customMiddleware(req, res, next) {
    // 1. Perform logic or mutate req
    req.requestTime = Date.now();
    // 2. Either end the request or pass control to the next middleware
    next();
}
```
If a middleware neither sends a response (`res.send()`, `res.json()`) nor calls `next()`, the client request hangs indefinitely until a network timeout occurs.

### Q13: What are the different types of middleware in Express?
**Answer:**
1. **Application-level:** Mounted on `app.use()` (e.g., `app.use(cors())`, `app.use(express.json())`).
2. **Router-level:** Mounted on an `express.Router()` instance (e.g., `authRouter.use(authMiddleware)`).
3. **Built-in middleware:** Shipped with Express (e.g., `express.json()`, `express.static()`, `express.urlencoded()`).
4. **Third-party middleware:** Installed via npm (e.g., `cors`, `multer`, `helmet`, `morgan`).
5. **Error-handling middleware:** Defined with exactly four parameters: `(err, req, res, next)`.

### Q14: How does Error-Handling Middleware work in Express, and how does Express differentiate it from regular middleware?
**Answer:**
Express checks the **arity** (number of declared arguments using `fn.length`) of the middleware function:
* Regular middleware: 3 parameters `(req, res, next)`.
* Error-handling middleware: **exactly 4 parameters** `(err, req, res, next)`.

Whenever an error occurs in an asynchronous handler or is passed to `next(error)`, Express bypasses all remaining regular routes/middlewares and jumps directly to the nearest 4-parameter error handler:
```js
// backend/src/app.js
app.use((error, _request, response, _next) => {
  console.error("Request failed:", error);
  const status = error.statusCode || error.status || 500;
  response.status(status).json({
    error: {
      message: error.message || "Internal server error.",
      code: error.code || "INTERNAL_ERROR"
    }
  });
});
```

### Q15: What is the purpose of `express.json()` and why must it be configured before your route handlers?
**Answer:**
HTTP requests transport raw TCP socket byte streams. By default, `req.body` is `undefined`.
`express.json()` is a built-in middleware based on `body-parser`. It intercepts incoming requests with `Content-Type: application/json`, streams the data into a buffer, parses the raw JSON string into a native JavaScript object, and populates `req.body`.
It must be mounted before route handlers so that endpoints can access parsed request data.

### Q16: What is Cross-Origin Resource Sharing (CORS), and how does the `cors` middleware solve it?
**Answer:**
CORS is a browser security mechanism enforced by the **Same-Origin Policy** (SOP). A browser blocks JavaScript from making AJAX/Fetch requests to a different domain, port, or protocol unless the target server explicitly returns matching HTTP headers.
* **Preflight Request:** For non-simple requests (e.g., `PUT`, `DELETE`, or requests with custom `Authorization` headers), the browser sends an `OPTIONS` request.
* **Solution in TORQUE:**
  ```js
  import cors from "cors";
  app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173" }));
  ```
  The `cors` middleware automatically inspects the `Origin` header and appends `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, and `Access-Control-Allow-Headers` to the response.

### Q17: What is the difference between `app.use()` and `app.all()` in Express?
**Answer:**
* **`app.use(path, fn)`:** Mounts middleware for all HTTP methods (`GET`, `POST`, etc.) and matches **all sub-paths** starting with `path` (e.g., `app.use('/api', ...)` matches `/api`, `/api/users`, `/api/auth/login`).
* **`app.all(path, fn)`:** Mounts a route handler for all HTTP methods, but matches **only the exact specified path** (e.g., `app.all('/secret', ...)` matches `/secret`, but will NOT match `/secret/sub`).

### Q18: What is `express.Router()`, and why is modular routing essential in production?
**Answer:**
`express.Router()` creates isolated, mini-application route controllers. It encapsulates endpoints, route-specific middleware, and validation rules into separate files rather than cluttering `app.js`.
In our project:
* `backend/src/routes/auth.js` encapsulates registration, login, and profile fetching.
* `backend/src/routes/upload.js` encapsulates avatar and document uploading.
* `backend/src/routes/roadmap.js` encapsulates curriculum queries.
They are mounted cleanly in `app.js`:
```js
app.use("/api/auth", authRouter);
app.use("/api/upload", uploadRouter);
app.use("/api", roadmapRouter);
```

### Q19: How do you read URL parameters vs. Query parameters in Express?
**Answer:**
* **Route Parameters (`req.params`):** Named placeholders defined in the route path pattern with a colon:
  * Route: `/api/topics/:topicId`
  * URL: `/api/topics/aux-start-prep`
  * Access: `req.params.topicId` (yields `"aux-start-prep"`).
* **Query Parameters (`req.query`):** Key-value pairs appended after the `?` in the URL:
  * URL: `/api/topics?category=auxiliary-power&sort=asc`
  * Access: `req.query.category` (yields `"auxiliary-power"`).

### Q20: How does Express serve static assets, and how is it used in TORQUE?
**Answer:**
Express provides `express.static(rootPath, [options])`, which inspects incoming requests and streams matching static files (HTML, CSS, JS, images, audio) directly with appropriate MIME types.
In TORQUE:
```js
// 1. Serves uploaded avatars and PDFs
app.use("/uploads", express.static(uploadDirectory));

// 2. Serves production client build from /dist
app.use(express.static(distPath));
```

---

## MODULE 3: MULTER & BINARY FILE STREAM HANDLING

### Q21: What is Multer and why is it necessary in Node/Express applications?
**Answer:**
HTML forms and API clients transmitting files cannot use standard `application/json` or `application/x-www-form-urlencoded` because binary data cannot be efficiently represented as plain URL-encoded strings. Instead, they use `Content-Type: multipart/form-data`.
Standard Express `express.json()` body-parser **does not parse multipart bodies**. Multer is an Express middleware based on `busboy` that parses `multipart/form-data` streams, extracts text fields into `req.body`, and processes uploaded files into `req.file` or `req.files`.

### Q22: What is the difference between `multer.diskStorage()` and `multer.memoryStorage()`?
**Answer:**
* **`memoryStorage()`:** Stores uploaded files directly in memory as Node.js `Buffer` objects (`req.file.buffer`).
  * *Pros:* Fast; ideal for immediate encryption, direct S3 streaming, or image processing (e.g., using `sharp`).
  * *Cons:* Danger of RAM exhaustion if multiple users upload large files simultaneously.
* **`diskStorage()`:** Streams files directly to the server's hard drive/filesystem (`req.file.path`).
  * *Pros:* Constant, minimal RAM usage; suited for large files (videos, documents).
  * *Used in TORQUE:* [`backend/src/middleware/upload.js`](file:///d:/torque-main/backend/src/middleware/upload.js) uses `diskStorage()` to safely store cadet avatars and PDFs in `uploads/`.

### Q23: How do you prevent filename collisions and security vulnerabilities with uploaded files?
**Answer:**
If users upload files with their original filenames (e.g., `avatar.png`), subsequent uploads overwrite existing files, and malicious users could attempt Path Traversal attacks (e.g., `../../etc/passwd`).
In our project's `backend/src/middleware/upload.js`:
```js
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDirectory),
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const sanitizedOriginal = path.basename(file.originalname).replace(/[^a-zA-Z0-9.-]/g, "_");
    cb(null, `${file.fieldname}-${uniqueSuffix}-${sanitizedOriginal}`);
  }
});
```
We prepend timestamps, a cryptographically high random number, and sanitize the original filename using regex to ensure uniqueness and security.

### Q24: How does file type validation work in Multer? Why is checking file extension alone insecure?
**Answer:**
Checking only the file extension (e.g., checking if the name ends in `.png`) is dangerous because an attacker can rename an executable malicious script (`malware.exe` or `shell.php`) to `malware.png`.
In Multer, `fileFilter` inspects both the extension and the reported MIME type (`file.mimetype`):
```js
const fileFilter = (_req, file, cb) => {
  const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type. Only JPEG, PNG, WEBP, and PDF files are allowed."), false);
  }
};
```
*Advanced Production Note:* For mission-critical security, you should inspect the "magic bytes" (file header signatures) using packages like `file-type` to detect the actual binary structure.

### Q25: How do you enforce file size limits in Multer to protect against Denial of Service (DoS)?
**Answer:**
Through Multer's `limits` option. If an upload exceeds this limit, Multer immediately aborts the stream and passes a `LIMIT_FILE_SIZE` error to Express:
```js
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5 Megabytes limit
  }
});
```

### Q26: What is the difference between `upload.single()`, `upload.array()`, and `upload.fields()`?
**Answer:**
* **`upload.single(fieldName)`:** Accepts one file associated with `fieldName`. Attaches file info to `req.file`.
* **`upload.array(fieldName, [maxCount])`:** Accepts an array of files sharing the same `fieldName`. Attaches an array of files to `req.files`.
* **`upload.fields([{ name: 'avatar', maxCount: 1 }, { name: 'docs', maxCount: 4 }])`:** Accepts multiple fields with different names. Attaches an object of file arrays to `req.files`.

### Q27: How do you handle Multer-specific errors in an Express error handler?
**Answer:**
Multer errors are instances of `multer.MulterError`. You can detect them in your error handling middleware:
```js
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File exceeds 5MB size limit.' });
    }
    return res.status(400).json({ error: `Upload error: ${err.message}` });
  }
  next(err);
});
```

### Q28: How does the client send files to an Express endpoint using JavaScript Fetch/Axios?
**Answer:**
Using the native browser `FormData` API:
```js
const formData = new FormData();
formData.append("avatar", fileInputElement.files[0]);
formData.append("category", "marine-cadet");

const response = await fetch("/api/upload/avatar", {
  method: "POST",
  headers: {
    "Authorization": `Bearer ${cadetToken}`
    // NOTE: DO NOT set Content-Type manually!
    // The browser automatically sets multipart/form-data and includes the required boundary delimiter.
  },
  body: formData
});
```

### Q29: Where should uploaded files be stored in a horizontally scaled cloud architecture?
**Answer:**
Storing files on local disk (`multer.diskStorage`) works for a single server, but breaks in a cloud cluster (Kubernetes, AWS Auto Scaling, Render) because:
1. Servers are ephemeral (local files are lost on restart/redeploy).
2. If Request 1 uploads to Server A, Server B cannot access that file on subsequent requests.
*Production Solution:* Use cloud object storage (AWS S3, Google Cloud Storage, Cloudinary). Files are streamed directly to the cloud bucket using `multer-s3` or Google Cloud Storage client, and only the generated public URL is stored in MongoDB.

### Q30: What happens to partially uploaded files if an error occurs during upload?
**Answer:**
With standard `multer.diskStorage()`, if an error occurs after part of the file has already been written to disk (e.g., database validation fails after file write), the orphan file remains on disk.
To fix this, you add cleanup logic in your error handler or controller using `fs.unlink(req.file.path)` to delete the orphan file if the accompanying database transaction fails.

---

## MODULE 4: AUTHENTICATION, AUTHORIZATION & SECURITY

### Q31: What is the difference between Authentication and Authorization?
**Answer:**
* **Authentication (Who are you?):** Verifying the user's identity (e.g., verifying email and password during login, returning a JWT).
* **Authorization (What are you allowed to do?):** Verifying permissions or access levels (e.g., checking if the authenticated user has the `admin` or `officer` role before granting permission to upload curriculum documents or delete cadet records).

### Q32: What is JSON Web Token (JWT) and what are its three components?
**Answer:**
A JWT is a compact, URL-safe means of representing claims securely between two parties. It consists of three parts separated by dots (`.`): `Header.Payload.Signature`
1. **Header:** Contains token type (`JWT`) and the hashing algorithm used (`HS256`, `RS256`).
2. **Payload:** Contains the claims (e.g., user ID, role, expiration timestamp `exp`). *Important: The payload is Base64Url encoded, NOT encrypted; anyone can decode it.*
3. **Signature:** Generated by taking the encoded header, encoded payload, a secret key, and hashing them with the specified algorithm:
   $$\text{HMACSHA256}(\text{base64UrlEncode}(\text{header}) + "." + \text{base64UrlEncode}(\text{payload}), \text{secret})$$

### Q33: How does JWT authentication work step-by-step in our application?
**Answer:**
1. **Login:** Cadet submits email and password to `POST /api/auth/login`.
2. **Verification & Issue:** Backend verifies password with `bcrypt.compare()`. If valid, it signs a JWT using `jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' })` and returns it.
3. **Client Storage:** Cadet stores the token in `localStorage` or an HTTP-only cookie.
4. **Subsequent Requests:** Client includes the token in the HTTP `Authorization` header: `Bearer <token>`.
5. **Validation:** Express middleware [`backend/src/middleware/auth.js`](file:///d:/torque-main/backend/src/middleware/auth.js) intercepts the request, verifies the signature using `jwt.verify(token, JWT_SECRET)`, and attaches the decoded payload to `req.user`.

### Q34: What is `bcrypt` and why should you never store plain or MD5/SHA256 passwords?
**Answer:**
Fast algorithms like MD5 or plain SHA-256 are designed for speed and checksums. A modern GPU can compute billions of SHA-256 hashes per second, making them susceptible to **Rainbow Table attacks** and brute-force cracking.
`bcrypt` is an adaptive key-derivation function based on the Blowfish cipher:
1. **Built-in Salt:** Automatically generates a cryptographically random salt (preventing identical hashes for identical passwords and defeating rainbow tables).
2. **Cost Factor / Work Factor (`rounds`):** Determines how many iterations of hashing occur ($2^{\text{cost}}$). In our project:
   ```js
   userSchema.pre("save", async function(next) {
     if (!this.isModified("password")) return next();
     const salt = await bcrypt.genSalt(10);
     this.password = await bcrypt.hash(this.password, salt);
     next();
   });
   ```
   10 rounds mean $2^{10} = 1024$ iterations, making brute-force cracking computationally unfeasible.

### Q35: How does Role-Based Access Control (RBAC) work in Express? Show code from TORQUE.
**Answer:**
RBAC restricts system access based on user roles. In our project's `backend/src/middleware/auth.js`:
```js
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required." });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied. Role '${req.user.role}' is not authorized for this action.`
      });
    }
    next();
  };
};
```
Usage in routes (`backend/src/routes/upload.js`):
```js
router.post("/document", authenticate, authorize("officer", "admin"), upload.single("doc"), ...);
```
Only users with `officer` or `admin` roles can reach this handler.

### Q36: What is the difference between HTTP Status Code 401 and 403?
**Answer:**
* **`401 Unauthorized`:** Indicates lack of valid authentication credentials (e.g., no token provided, invalid token, or expired token). The user is unknown or unverified.
* **`403 Forbidden`:** The server knows the user's identity (authenticated), but the user lacks sufficient authorization/permissions to access the requested resource.

### Q37: Why are HTTP-only cookies safer than `localStorage` for storing JWTs?
**Answer:**
* **`localStorage`:** Accessible to any JavaScript executing on the page. If the application has a Cross-Site Scripting (XSS) vulnerability, an attacker can read `localStorage.getItem('token')` and steal the credentials.
* **`HttpOnly Cookies`:** Stored by the browser and automatically attached to outgoing HTTP requests, but **inaccessible to client-side JavaScript** (`document.cookie` cannot read it). This eliminates token theft via XSS.

### Q38: What is a Refresh Token and why is it used alongside an Access Token?
**Answer:**
If an Access Token has a long lifespan (e.g., 30 days) and gets compromised, the attacker has access for 30 days because JWTs are stateless and cannot be revoked without maintaining a centralized blocklist.
*Best Practice Architecture:*
1. **Access Token:** Very short lifespan (15 minutes). Used to access resources.
2. **Refresh Token:** Long lifespan (7–30 days). Stored securely in a database and sent in an HTTP-only cookie.
When the Access Token expires, the client calls `/api/auth/refresh`. The server checks if the refresh token is valid in the database, and issues a fresh 15-minute Access Token. If an account is breached, the admin revokes the Refresh Token in the database.

### Q39: What is Cross-Site Request Forgery (CSRF) and how do you prevent it?
**Answer:**
CSRF occurs when a malicious website tricks an authenticated user's browser into executing an unwanted action on a trusted site where the user is currently logged in (because the browser automatically sends cookies with cross-site requests).
*Prevention:*
1. **SameSite Cookie Attribute:** Set `SameSite=Strict` or `SameSite=Lax` on cookies so they are not sent on cross-site requests.
2. **Anti-CSRF Tokens:** The server generates a unique, unpredictable token per session; state-changing requests (`POST`, `PUT`) must include this token in headers.

### Q40: What is SQL / NoSQL Injection and how does Mongoose protect against it?
**Answer:**
Injection occurs when untrusted user input is concatenated directly into a database query, altering the query logic (e.g., entering `{"$gt": ""}` in place of a password).
Mongoose protects against injection by:
1. Enforcing strict **Schema Definitions** with explicit data types (strings, numbers).
2. Parameterized casting: Mongoose automatically casts input values according to the schema before executing MongoDB queries.

---

## MODULE 5: MONGODB & MONGOOSE OBJECT-DATA MODELING

### Q41: Why do we use MongoDB specifically in TORQUE rather than a traditional Relational Database (SQL)?
**Answer:**
We selected MongoDB as our primary persistence layer for five concrete architectural reasons:
1. **Document-Model Alignment with the MERN Stack:** Both our Express backend and React frontend communicate natively in JSON. MongoDB stores documents in BSON (Binary JSON). This eliminates the **Object-Relational Impedance Mismatch**—there is no need for complex SQL Object-Relational Mappings (ORMs) or converting rows and tables into nested JavaScript objects.
2. **Hierarchical & Rich Curriculum Structures:** Each maritime curriculum topic contains complex nested arrays (e.g., `learningObjectives`, `keyCommands`, `verificationSteps`, `exercises`, `commonMistakes`). In SQL, modeling this would require 4 to 6 separate normalized tables with foreign keys and multi-table `JOIN` queries. In MongoDB, an entire topic is retrieved in a single, fast document read.
3. **Embedded Sub-Documents for Cadet Portfolios:** In [`backend/src/models/User.js`](file:///d:/torque-main/backend/src/models/User.js), cadet document uploads (certificates, avatar paths, timestamps) are stored directly inside the user's document as an embedded array. This ensures atomic updates and immediate access without cross-table lookups.
4. **Agile Schema Evolution without Downtime:** Maritime engineering guidelines and assessment criteria evolve rapidly. Adding new fields (e.g., telemetry logs or new simulation metrics) requires zero SQL table locks or complex `ALTER TABLE` migrations.
5. **High Read Throughput for Concurrent Cadets:** In an academy simulator, multiple cadets simultaneously read curriculum data and submit test scores. MongoDB's memory-mapped storage engine (WiredTiger) and B-Tree indexing offer exceptional read throughput.

---

### Q42: Exactly what kind of information does MongoDB store in TORQUE? Detail all collections and their document schemas.
**Answer:**
TORQUE models two core business collections in MongoDB via Mongoose:

#### 1. `users` Collection ([`backend/src/models/User.js`](file:///d:/torque-main/backend/src/models/User.js))
Stores cadet, instructor, and administrative credentials, identity, and academic activity:
* **`name`** (`String`, Required, Trimmed): Full legal name of the cadet/officer.
* **`email`** (`String`, Required, Unique, Lowercase, Indexed): Unique login identifier.
* **`password`** (`String`, Required, Minlength 6): Salted and hashed password string (never plain text; hashed via `bcryptjs`).
* **`role`** (`String`, Enum: `["student", "instructor", "admin"]`, Default: `"student"`): Role-Based Access Control flag.
* **`profileImage`** (`String`, Default `""`): Relative file path or URL to the user's uploaded avatar image.
* **`documents`** (`Array of Subdocuments`): Tracks files uploaded via Multer:
  * `title` (`String`): Title of the certificate/record.
  * `fileName` (`String`): Stored disk filename generated with timestamp suffix.
  * `filePath` (`String`): Relative server path (`/uploads/...`).
  * `fileType` (`String`): MIME type (e.g., `application/pdf`, `image/png`).
  * `uploadedAt` (`Date`, Default `Date.now`): Upload timestamp.
* **`createdAt` & `updatedAt`** (`Date`): Automatically injected by Mongoose `{ timestamps: true }`.

#### 2. `topics` Collection ([`backend/src/models/Topic.js`](file:///d:/torque-main/backend/src/models/Topic.js))
Stores the comprehensive maritime engineering and navigation curriculum (50 topics):
* **`id`** (`String`, Unique, Required): Slug identifier (e.g., `"aux-generator-precheck"`, `"colregs-head-on"`).
* **`title`** (`String`, Required): Title of the maritime topic.
* **`category`** (`String`, Required, Enum): One of the 6 maritime assessment tracks:
  * `auxiliary-power`, `marine-propulsion`, `marine-navigation`, `marine-colregs`, `marine-safety`, `marine-regulations`.
* **`categoryTitle`** (`String`): Human-readable module name.
* **`description`** (`String`): In-depth operational maritime breakdown.
* **`why`** (`String`): Real-world safety rationale (e.g., why indicator cocks are opened to check for hydraulic lock).
* **`example`** (`String`): Standard operating procedure commands and console readings.
* **`expectedOutput`** (`String`): Expected vessel telemetry upon correct execution.
* **`commonMistakes`** (`[String]`): Traps, warnings, and hazard scenarios.
* **`prerequisites`** (`[String]`): Prior competencies required.
* **`related`** (`[String]`): Cross-linked module topics.
* **`exercises`** (`[String]`): Simulation drill instructions.
* **`order`** (`Number`, Required): Sequence order within the module.

---

### Q43: How does the TORQUE backend connect to MongoDB? Explain the connection lifecycle and configuration.
**Answer:**
Connection initialization is managed in [`backend/src/server.js`](file:///d:/torque-main/backend/src/server.js) using Mongoose:
```js
import mongoose from "mongoose";

if (process.env.MONGODB_URI) {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.info("MongoDB connected.");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exitCode = 1;
    throw error;
  }
}
```
**Key Technical Components of the Connection:**
1. **Connection String (`MONGODB_URI`):** Configured in the `.env` file, adhering to the standard URI scheme:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/torque?retryWrites=true&w=majority
   ```
   * `mongodb+srv://`: DNS seedlist protocol for automatic replica-set discovery.
   * `retryWrites=true`: Automatically retries write operations once if a network error occurs.
   * `w=majority`: Write Concern requiring acknowledgment from a majority of replica nodes.
2. **Connection Pooling:** Under the hood, `mongoose.connect()` establishes an internal connection pool (default max pool size: 100 sockets). Requests reuse existing sockets rather than opening a new TCP handshake on every query, maintaining high performance under load.
3. **Connection State Monitoring:** In [`backend/src/app.js`](file:///d:/torque-main/backend/src/app.js), the `/api/health` endpoint inspects the active connection state:
   ```js
   app.get("/api/health", (_req, res) => {
     res.json({
       status: "ok",
       database: mongoose.connection.readyState === 1 ? "connected" : "bundled-data"
     });
   });
   ```
   `readyState === 1` verifies an open, authenticated connection.

---

### Q44: How does TORQUE automatically seed and synchronize maritime curriculum data into MongoDB on startup?
**Answer:**
In [`backend/src/server.js`](file:///d:/torque-main/backend/src/server.js), upon successful database connection, the server performs a **Bulk Upsert** using `Topic.bulkWrite()`:
```js
await Topic.bulkWrite(roadmapTopics.map((topic) => ({
  updateOne: {
    filter: { id: topic.id },
    update: { $setOnInsert: topic },
    upsert: true
  }
})));
```
* **Why `bulkWrite`?** Instead of sending 50 individual HTTP/TCP queries, `bulkWrite` packages all 50 topic updates into a **single batched database round-trip**.
* **Why `$setOnInsert` with `upsert: true`?** If a topic already exists in the collection, MongoDB leaves it unchanged. If it does not exist, MongoDB inserts it automatically. This prevents data duplication and keeps the database synchronized without manual migrations.

---

### Q45: How does TORQUE achieve high availability and fault tolerance when MongoDB is offline?
**Answer:**
A major architectural feature of TORQUE is **graceful degradation**. In traditional applications, if the database connection drops or `MONGODB_URI` is unconfigured, the entire application crashes or throws 500 errors.
In TORQUE:
1. **Conditional Initialization:** If `MONGODB_URI` is absent in `.env`, the server logs a notice and continues booting without exiting:
   ```js
   console.info("MONGODB_URI is not set; the API will serve the bundled roadmap dataset.");
   ```
2. **Dual-Mode Route Handlers:** In [`backend/src/routes/roadmap.js`](file:///d:/torque-main/backend/src/routes/roadmap.js):
   ```js
   const getTopics = async () => {
     if (mongoose.connection.readyState === 1) {
       return Topic.find().sort({ category: 1, order: 1 });
     }
     return roadmapTopics; // Fallback to bundled dataset
   };
   ```
If MongoDB is down, the API transparently serves the validated dataset from `shared/roadmap-data.js`. The cadets can still practice startup sequences, view radar guides, and access simulator portals without disruption.

---

### Q46: How is password hashing automated in `User.js` using Mongoose pre-save hooks and bcrypt?
**Answer:**
In [`backend/src/models/User.js`](file:///d:/torque-main/backend/src/models/User.js):
```js
userSchema.pre("save", async function(next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});
```
* **`pre("save")`:** Middleware that runs automatically before any document is saved or updated via `.save()`.
* **`this.isModified("password")`:** Critical safeguard. If an existing cadet updates their email or avatar, the password field is NOT re-hashed. Without this check, the previously hashed password would be hashed a second time, locking the user out forever.
* **Instance Method:** A custom method `comparePassword` is attached to the schema:
  ```js
  userSchema.methods.comparePassword = async function(candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
  };
  ```

---

### Q47: What is an `ObjectId` in MongoDB and what is its internal 12-byte composition?
**Answer:**
In MongoDB, every document is automatically assigned a globally unique `_id` of type `ObjectId` (represented as a 24-character hexadecimal string). It is a 12-byte binary structure:
1. **4 bytes (Timestamp):** Unix epoch seconds when the document was created.
2. **5 bytes (Random):** Machine/process identifier unique to the server generating the ID.
3. **3 bytes (Counter):** Incrementing counter initialized to a random value.
*Practical Benefit:* You can extract creation time directly from `user._id.getTimestamp()` without storing an explicit creation date field.

---

### Q48: What compound indexes are used in TORQUE's Mongoose models and how do they optimize query speed?
**Answer:**
In [`backend/src/models/Topic.js`](file:///d:/torque-main/backend/src/models/Topic.js):
```js
topicSchema.index({ category: 1, order: 1 });
```
* **Single vs Compound Index:** A single index sorts on one field. A compound index sorts by `category` ascending (`1`), and within each category, by `order` ascending (`1`).
* **Why it matters:** When cadets filter topics by category (e.g., `Topic.find({ category: "auxiliary-power" }).sort({ order: 1 })`), MongoDB satisfies both the filter and the sort order directly from the B-Tree index memory buffer, achieving zero-cost in-memory sorting.
* In `User.js`, `{ email: 1 }` is uniquely indexed to enforce uniqueness at the database engine level and ensure $O(1)$ user lookup on login.

---

### Q49: What are Mongoose CRUD operations and how are `find()`, `findOne()`, and `updateOne()` used in our API?
**Answer:**
* **Create:** `const newUser = await User.create(req.body)` or `new User(data).save()`.
* **Read:**
  * `Topic.find({ category })` returns an array cursor of all matching topics.
  * `User.findOne({ email })` returns the single matching user record or `null`.
  * `User.findById(req.user.id).select("-password")` looks up by primary key and excludes the password hash from the response.
* **Update:**
  * `User.findByIdAndUpdate(id, { $set: updateData }, { new: true })` applies atomic changes and returns the modified document.
* **Delete:** `User.findByIdAndDelete(id)` removes the document.

---

### Q50: How does MongoDB handle document relationships and embedded sub-documents in TORQUE?
**Answer:**
MongoDB supports two relationship patterns: **Embedding** (denormalized) and **Referencing** (normalized).
* **Embedded Subdocuments in TORQUE:**
  In [`backend/src/models/User.js`](file:///d:/torque-main/backend/src/models/User.js), cadet document uploads are embedded directly:
  ```js
  documents: [{
    title: String,
    fileName: String,
    filePath: String,
    fileType: String,
    uploadedAt: { type: Date, default: Date.now }
  }]
  ```
  *Why Embedding here?* A cadet typically has between 1 and 10 uploaded credentials. Storing them inside the user document guarantees 1:1 atomicity (an upload is pushed with `user.documents.push(...)`), eliminates `JOIN` latency, and ensures all certificates are deleted automatically if the user account is purged.
* **Referencing (Normalized):** Used when the child dataset is large or unbounded (e.g., thousands of simulation telemetry logs referencing a cadet's `_id`). In that case, `cadet: { type: Schema.Types.ObjectId, ref: 'User' }` is used with Mongoose `populate()`.
If `MONGODB_URI` is not configured, the Express API switches seamlessly to the bundled maritime dataset in `shared/roadmap-data.js`, ensuring the simulator and cadet portal remain 100% operational without crashing.

---

## MODULE 6: REACT.JS, STATE MANAGEMENT & SYSTEM INTEGRATION

### Q51: What is React.js, and what is the difference between the Real DOM and the Virtual DOM?
**Answer:**
React is a declarative, component-based JavaScript library for building user interfaces.
* **Real DOM:** The browser's native tree of HTML nodes. Manipulating Real DOM nodes directly is computationally expensive because it causes layout recalculation and page reflow/repaint.
* **Virtual DOM:** A lightweight, in-memory JavaScript representation of the Real DOM.
* **Reconciliation Process (Diffing Algorithm):** When state changes:
  1. React creates a new Virtual DOM tree.
  2. Compares it with the previous snapshot using an $O(N)$ heuristic diffing algorithm.
  3. Calculates the minimal batch of mutations required.
  4. Updates only the affected nodes in the Real DOM.

### Q52: What are React Hooks, and what are the two core rules of hooks?
**Answer:**
Hooks are functions that allow functional components to use state and lifecycle features without writing ES6 classes.
* **The Two Rules of Hooks:**
  1. **Only call hooks at the top level:** Do not call hooks inside loops, conditions, or nested functions (guarantees hooks are called in the exact same order on every render).
  2. **Only call hooks from React function components** or custom hooks.

### Q53: Explain `useState`, `useEffect`, and `useMemo` as used in our project's `src/main.jsx`.
**Answer:**
In [`src/main.jsx`](file:///d:/torque-main/src/main.jsx):
1. **`useState`:** Manages dynamic component state:
   ```jsx
   const [topics, setTopics] = useState([]);
   const [completed, setCompleted] = useState(() => JSON.parse(localStorage.getItem(progressKey) || "[]"));
   ```
2. **`useEffect`:** Handles side effects (data fetching, subscriptions, local storage sync):
   ```jsx
   useEffect(() => {
     localStorage.setItem(progressKey, JSON.stringify(completed));
   }, [completed]); // Only executes when `completed` changes
   ```
3. **`useMemo`:** Memoizes expensive computations to prevent recalculation on every re-render:
   ```jsx
   const visibleTopics = useMemo(() => {
     return topics.filter(t => t.title.toLowerCase().includes(query.toLowerCase()));
   }, [topics, query]); // Recomputes only when topics or query change
   ```

### Q54: What is the purpose of the `key` prop in React lists, and why should you avoid using array index as a key?
**Answer:**
The `key` prop gives each list item a stable identity during reconciliation. It tells React which items were added, removed, or re-ordered.
* **Using Array Index as Key:** If items are inserted, deleted, or re-sorted, their indices change. React assumes the same component remains in place and only updates its props, leading to rendering bugs with form inputs, animations, and state inconsistency.
* *Best Practice:* Use unique, immutable IDs from your database or dataset (e.g., `<TopicCard key={topic.id} />`).

### Q55: How does Client-Side Routing work in React Router (`react-router-dom`)?
**Answer:**
In a traditional multi-page application (MPA), clicking an `<a>` tag makes an HTTP GET request to the server, reloading the entire page.
In a Single Page Application (SPA) using React Router:
1. `BrowserRouter` uses the HTML5 **History API** (`pushState`, `replaceState`, `popstate`).
2. Clicking a `<Link to="/roadmap/topic/1">` intercepts the click, prevents full browser reload, updates the URL in the address bar, and instructs React to unmount the current component and mount the target component without network latency.

### Q56: How do you handle fallback routing when deploying a Single Page Application (SPA) with Express?
**Answer:**
If a user bookmarks or refreshes `/roadmap/topic/aux-start-prep`, the browser sends an HTTP request directly to the Express server for that path. Because no physical file exists at that path, Express would return a `404 Not Found`.
To solve this in [`backend/src/app.js`](file:///d:/torque-main/backend/src/app.js):
```js
app.get("*", (request, response, next) => {
  if (request.path.startsWith("/api/")) return next();
  const entryPoint = request.path.startsWith("/roadmap") ? "roadmap.html" : "index.html";
  response.sendFile(path.join(distPath, entryPoint));
});
```
Express catches all non-API GET requests and returns the entry point HTML file, allowing React Router to take over client-side routing.

### Q57: What is Vite and why is it faster than Webpack for frontend development?
**Answer:**
* **Webpack:** Bundles the entire application and all dependencies into memory before starting the development server. As the codebase grows, start and reload times slow down significantly.
* **Vite:** Leverages native **ES Modules (ESM) in the browser**:
  1. **Instant Dev Server Start:** Serves source code over native ESM, compiling modules on-demand as requested by the browser.
  2. **Pre-bundling with Esbuild:** Pre-bundles third-party npm packages using `esbuild` (written in Go), which is 10–100× faster than JavaScript-based bundlers.
  3. **Hot Module Replacement (HMR):** Updates only the changed module in the browser without losing application state.

### Q58: What is State Lifting in React?
**Answer:**
When two or more sibling components need access to the same shared data, you "lift" the state up to their closest common ancestor component. The ancestor manages the state with `useState` and passes the data down via `props`, along with callback functions allowing child components to trigger state updates.

### Q59: How does the TORQUE simulator bridge vanilla JavaScript with the React Roadmap?
**Answer:**
The project uses a hybrid, multi-entry Vite architecture:
* **`index.html` & `script.js`:** Pure high-performance Vanilla JavaScript and Canvas/DOM for the 60 FPS maritime engine simulation, synchroscope breaker synchronization, gauge tension, and evaluation test engine.
* **`roadmap.html` & `src/main.jsx`:** A React 18 SPA utilizing React Router, managing curriculum state, category filters, and live search.
* **Shared Layer (`shared/roadmap-data.js`):** A single source of truth for maritime curriculum data shared between the Node/Express backend and the client frontend.

### Q60: Summarize the end-to-end data flow of a user taking an assessment in TORQUE.
**Answer:**
1. **Selection:** Cadet selects an assessment module (e.g., Module 01: Auxiliary Power) in `index.html`.
2. **State & Timer:** `script.js` loads the corresponding randomized questions from `evalTopicQuestions`, starts a 15-second countdown timer with dynamic SVG progress line animations.
3. **Evaluation:** Cadet answers via UI click or keyboard numbers (1–4). `handleAnswer()` records answers and increments score.
4. **Completion & Scoring:** When finished, `endEvaluation()` calculates percentage score and updates the local storage cadet ledger (`activeCadet.score`).
5. **Ledger Validation:** Typewriter effect displays competency rating, assigns Tier 1 Maritime Clearance (if score $\ge 85\%$) or mandates remedial training.
6. **Backend Sync:** If authenticated, the frontend posts results to the Express `/api/auth/me` or evaluation API, persisting the score to the cadet's MongoDB document.

