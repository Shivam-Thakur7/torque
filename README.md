# TORQUE — Maritime Training Academy & Simulator

![Torque Platform Logo](assets/logo.png)

[![Node.js](https://img.shields.io/badge/Node.js-v20+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-v4.21-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-v8.9-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![React](https://img.shields.io/badge/React-v18.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-v6.0-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**TORQUE** is a high-fidelity, browser-based maritime engineering simulator and educational platform engineered for naval cadets, marine engineers, and deck officers. The platform pairs a 60 FPS physics-driven engine room and navigation bridge simulation with a modern **MERN-stack** (MongoDB, Express, React, Node.js) web architecture. It features JWT authentication, Role-Based Access Control (RBAC), Multer binary file uploads, and a comprehensive 50-topic maritime curriculum.

---

## 📑 Table of Contents
1. [System Architecture](#-system-architecture)
2. [Core Platform Features](#-core-platform-features)
   * [1. Auxiliary Generator Startup Physics Simulator](#1-auxiliary-generator-startup-physics-simulator)
   * [2. Interactive Assessment & Evaluation System](#2-interactive-assessment--evaluation-system)
   * [3. Biometric Cadet Registry & Tactical ID Generator](#3-biometric-cadet-registry--tactical-id-generator)
   * [4. GMDSS Emergency Distress Protocol Console](#4-gmdss-emergency-distress-protocol-console)
   * [5. Global Port Telemetry & Atmosphere Navigator](#5-global-port-telemetry--atmosphere-navigator)
   * [6. Maritime Engineering & Nautical Roadmap](#6-maritime-engineering--nautical-roadmap)
3. [Technology Stack](#-technology-stack)
4. [Complete REST API Reference](#-complete-rest-api-reference)
   * [Health Endpoints](#health-endpoints)
   * [Authentication Endpoints (`/api/auth`)](#authentication-endpoints-apiauth)
   * [Upload Endpoints (`/api/upload`)](#upload-endpoints-apiupload)
   * [Curriculum & Resource Endpoints (`/api`)](#curriculum--resource-endpoints-api)
5. [Database Models & Schemas](#-database-models--schemas)
6. [Installation & Setup](#-installation--setup)
7. [Environment Configuration](#-environment-configuration)
8. [Testing & Build](#-testing--build)

---

## 🏛 System Architecture

TORQUE employs a hybrid multi-entry architecture combining high-performance native JavaScript DOM/Canvas animations with a modern React 18 Single Page Application (SPA), orchestrated through an Express.js API backend:

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                                CLIENT BROWSER                                   │
│  ┌───────────────────────────────┐        ┌──────────────────────────────────┐  │
│  │   Simulator Bridge & Audio    │        │      React 18 Roadmap SPA        │  │
│  │   Vanilla JS (60 FPS Canvas)  │        │   React Router 7, Vite Bundler   │  │
│  │   index.html / script.js      │        │   roadmap.html / src/main.jsx    │  │
│  └──────────────┬────────────────┘        └────────────────┬─────────────────┘  │
└─────────────────┼──────────────────────────────────────────┼────────────────────┘
                  │                                          │
                  │ Fetch / API Requests                     │ REST Queries
                  ▼                                          ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          EXPRESS.JS BACKEND (Node.js)                           │
│  ┌───────────────────────────────────────────────────────────────────────────┐  │
│  │ Middlewares: cors, express.json(32kb), express.static                     │  │
│  └─────────────────────┬───────────────────────────┬─────────────────────────┘  │
│                        │                           │                            │
│           ┌────────────┴──────────┐   ┌────────────┴─────────────┐              │
│           ▼                       ▼   ▼                          ▼              │
│    ┌──────────────┐       ┌───────────────┐              ┌───────────────┐      │
│    │ Auth (JWT)   │       │ Multer Stream │              │ Curriculum &  │      │
│    │ & Bcrypt RBAC│       │ (DiskStorage) │              │ Resource API  │      │
│    └──────┬───────┘       └───────┬───────┘              └───────┬───────┘      │
└───────────┼───────────────────────┼──────────────────────────────┼──────────────┘
            │                       │ Local Disk                   │
            ▼                       ▼ (uploads/)                   ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              PERSISTENCE TIER                                   │
│  ┌────────────────────────────────────────┐  ┌───────────────────────────────┐  │
│  │          MongoDB Database              │  │      Graceful Fallback        │  │
│  │   Mongoose ODM (users, topics)         │  │   Bundled In-Memory Dataset   │  │
│  │   Pre-save hooks, compound indexes     │  │   (shared/roadmap-data.js)    │  │
│  └────────────────────────────────────────┘  └───────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 🌟 Core Platform Features

### 1. Auxiliary Generator Startup Physics Simulator
* **Interactive Engine Sequence:** Accurately models the exact 4-step sequence mandated by marine engineering operating standards:
  1. **Hydraulic Lock Pre-Check:** Open engine indicator cocks and manually turn the flywheel through one full rotation using the turning gear to verify no lube oil or jacket water has leaked into the combustion chambers.
  2. **Turning Gear Interlock:** Disengage the turning gear mechanical interlock pin. The starter air line remains mechanically blocked until the interlock is fully disengaged, preventing engine catastrophic destruction.
  3. **Lube Oil Priming Pressure:** Run the auxiliary electric priming pump until hydrodynamic oil pressure rises above 2.5 bar, protecting crankshaft bearings prior to crank initiation.
  4. **Synchroscope 11:55 Breaker Closure:** Monitor the rotary synchroscope. The cadet must close the generator air circuit breaker (ACB) when the needle rotates slowly clockwise and reaches the 11:55 position (approximately 5 degrees before 12 o'clock) to account for breaker mechanical closing latency.
* **Audio-Tactile Feedback:** 60 FPS Web Audio API synthesis replicates real-world mechanical relay clicks, frequency hums, and pressure air release.

### 2. Interactive Assessment & Evaluation System
* **6 Specialized Maritime Assessment Tracks:**
  * **Module 01: Auxiliary Power & Generators:** Air start systems, reverse power relays, excitation, and governor droop.
  * **Module 02: Marine Propulsion & Machinery:** Two-stroke crosshead diesels, scavenge fires, turbocharger surge, and 15 ppm bilge oil water separators (OWS).
  * **Module 03: Navigation, ECDIS & Radar:** Target tracking vectors, ARPA CPA/TCPA limits, gyrocompass error calculations, and electronic nautical chart (ENC) updates.
  * **Module 04: COLREGs & Collision Avoidance:** Rules 5–8 (Lookout, Safe Speed, Risk of Collision), Rule 14 (Head-on), Rule 15 (Crossing), and vessel navigation day/night light configurations.
  * **Module 05: Mayday, GMDSS & Emergency:** VHF Channel 16 guard channel voice procedures, EPIRB 406 MHz beacons, SART transponders, and fixed engine room CO2 release protocols.
  * **Module 06: Maritime Law & MARPOL:** Annexes I through VI, International Safety Management (ISM) Code, and Port State Control (PSC) detention criteria.
* **Comprehensive Final Exam:** A 10-question mixed assessment drawing questions dynamically across all 6 marine categories.
* **Tension Countdown Timer & Quick Controls:** 15-second dynamic tension countdown bar with SVG pulse alerts and keyboard shortcuts (`1`, `2`, `3`, `4`) for rapid option selection.
* **Automated Clearance Ledger:** Computes percentage scores, saves signed-in cadets' evaluation history to MongoDB, and grants **Tier 1 Maritime Clearance** ($\ge 85\%$) or mandates remedial training. Unsigned local simulator scores remain browser-only.

### 3. Biometric Cadet Registry & Tactical ID Generator
* **Webcam Integration & Viewfinder:** Real-time camera feed utilizing `navigator.mediaDevices.getUserMedia()` overlaid with a custom Leica-style circular optical viewfinder.
* **Cryptographic Canvas Stamp:** Watermarks captures with high-contrast security stamps (`TRQ // AUTHENTICATED`), UTC timestamps, and unique cadet service IDs.
* **Tactical Operator ID Card:** Renders high-resolution military/maritime identification credentials featuring biometric photo, service ID, operational clearance level, barcode, and one-click PNG export via `html2canvas`.

### 4. GMDSS Emergency Distress Protocol Console
* **ITU-R M.541 Voice Call Standard:** Interactive transmission pad for transcribing standard marine voice calls (`MAYDAY MAYDAY MAYDAY - THIS IS MV TORQUE - CALLSIGN ABCD - MMSI 412890123...`).
* **Live Distress Telemetry:** Real-time status indicators for VHF Guard Channel 16 (156.800 MHz), INMARSAT-C Satellite Uplink, EPIRB 406 MHz Armed status, and Class A DSC Encoders.
* **Emergency Aids:** Includes **⚡ Quick-Fill ITU Call** for rapid distress broadcast drafting and a **⟳ Reset 60s Timer** button for drill repetition.

### 5. Global Port Telemetry & Atmosphere Navigator
* **Rotary Kinetic Dial:** Smooth interactive port dial navigating across global maritime hubs: Rotterdam, Singapore, Shanghai, Mumbai, and Dubai.
* **Live Environmental Telemetry:** Real-time data readouts for sea surface temperature (°C), wind velocity and compass bearing, traffic density warnings, and tidal flood states.
* **Atmospheric Shaders:** Reactive monochrome scanline overlays that adapt dynamically to weather turbulence and day/night cycles.

### 6. Maritime Engineering & Nautical Roadmap
* **50 Full-Stack Topics:** Curated curriculum detailing technical background, standard operating checklists, expected telemetry, common hazards, and simulation drills.
* **Live Filter & Instant Search:** Filter by category or search instantly across titles, descriptions, and learning goals.
* **Practice Portals:** Direct access to recognized external maritime resources (IMO, USCG NAVCEN, Marine Insight, NauticEd, e-GMDSS, and Wärtsilä).

---

## 💻 Technology Stack

| Domain | Technology | Description |
| :--- | :--- | :--- |
| **Runtime** | Node.js (v20+) | High-performance, non-blocking asynchronous event-driven JavaScript runtime |
| **Framework** | Express.js (v4.21) | RESTful API framework handling routing, static file streaming, and middleware |
| **Database** | MongoDB & Mongoose (v8.9) | Document database with schema enforcement, pre-save hooks, and compound indexing |
| **File Uploads** | Multer (v2.5) | Streaming multipart/form-data middleware with diskStorage and MIME-type validation |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`) | Stateless token-based authentication and payload claim verification |
| **Cryptography** | `bcryptjs` (v3.0) | 10-round adaptive salted key derivation for secure password storage |
| **Frontend Framework** | React.js (v18.3) | Component-driven UI library utilizing `useState`, `useEffect`, and `useMemo` |
| **Routing** | React Router (v7.18) | HTML5 History API client-side routing for Single Page Applications |
| **Build Tooling** | Vite (v6.0) | Lightning-fast native ES Modules (ESM) frontend bundler and dev server |
| **Styling** | Vanilla CSS3 | Glassmorphic design, backdrop filters, CSS Grid, and responsive viewports |

---

## 📡 Complete REST API Reference

All API routes are prefixed with `/api`. Protected routes require the following HTTP header:
```http
Authorization: Bearer <your_jwt_token>
```

### Health Endpoints

#### `GET /api/health`
Verifies server health and database connectivity.
* **Authentication:** None
* **Sample Response (`200 OK`):**
  ```json
  {
    "status": "ok",
    "database": "connected"
  }
  ```
  *(Note: If MongoDB is offline, `"database"` returns `"bundled-data"`).*

---

### Authentication Endpoints (`/api/auth`)

#### `POST /api/auth/register`
Creates a new student account. Privileged roles cannot be selected through public registration.
* **Authentication:** None
* **Request Body:**
  ```json
  {
    "name": "Alex Mercer",
    "email": "alex.mercer@torque.academy",
    "password": "Password123!"
  }
  ```
* **Sample Response (`201 Created`):**
  ```json
  {
    "message": "Registration successful.",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "67232e01b1e8432a1049bc81",
      "name": "Alex Mercer",
      "email": "alex.mercer@torque.academy",
      "role": "student",
      "profileImage": "",
      "documents": [],
      "createdAt": "2026-10-31T01:50:00.000Z",
      "updatedAt": "2026-10-31T01:50:00.000Z"
    }
  }
  ```

#### `POST /api/auth/login`
Authenticates user credentials and returns a signed JWT token valid for 7 days.
* **Authentication:** None
* **Request Body:**
  ```json
  {
    "email": "alex.mercer@torque.academy",
    "password": "Password123!"
  }
  ```
* **Sample Response (`200 OK`):**
  ```json
  {
    "message": "Login successful.",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "67232e01b1e8432a1049bc81",
      "name": "Alex Mercer",
      "email": "alex.mercer@torque.academy",
      "role": "student"
    }
  }
  ```

#### `GET /api/auth/me`
Retrieves the profile, completed roadmap topics, recent evaluation history, best/latest scores, and best-score rank for the currently logged-in user.
* **Authentication:** Bearer JWT required
* **Sample Response (`200 OK`):**
  ```json
  {
    "user": {
      "_id": "67232e01b1e8432a1049bc81",
      "name": "Alex Mercer",
      "email": "alex.mercer@torque.academy",
      "role": "student",
      "profileImage": "/uploads/avatar-1793392000-alex.jpg",
      "documents": [],
      "completedTopics": [],
      "evaluationHistory": [],
      "stats": {
        "bestScore": null,
        "latestScore": null,
        "completedAssessments": 0,
        "ranking": null,
        "completedTopics": 0,
        "totalTopics": 50,
        "progressPercent": 0
      }
    }
  }
  ```

#### `PUT /api/auth/progress`
Saves the authenticated cadet's completed roadmap topic IDs to MongoDB.
* **Authentication:** Bearer JWT required
* **Request Body:** `{"completedTopicIds":["marine-navigation-gyrocompass-repeater-alignment-errors"]}`
* The response includes the updated profile and roadmap completion percentage.

#### `POST /api/auth/evaluations`
Saves a completed evaluation for the authenticated cadet. The API calculates the percentage from the correct and total answer counts.
* **Authentication:** Bearer JWT required
* **Request Body:**
  ```json
  {
    "assessmentKey": "all",
    "assessmentTitle": "Comprehensive Cadet Evaluation",
    "correctAnswers": 8,
    "totalQuestions": 10
  }
  ```
* The response includes the updated profile and ranking. Rank is based on each student's best saved assessment score; ties share a rank.

---

### Upload Endpoints (`/api/upload`)

#### `POST /api/upload/avatar`
Uploads a user avatar image using Multer disk storage.
* **Authentication:** Bearer JWT required
* **Content-Type:** `multipart/form-data`
* **Form Field:** `avatar` (File: JPEG, PNG, WEBP, max 5MB)
* **Sample Response (`200 OK`):**
  ```json
  {
    "message": "Avatar uploaded successfully.",
    "profileImage": "/uploads/avatar-1793392000000-photo.png",
    "user": {
      "_id": "67232e01b1e8432a1049bc81",
      "profileImage": "/uploads/avatar-1793392000000-photo.png"
    }
  }
  ```

#### `POST /api/upload/document`
Uploads a cadet maritime certificate, CDC, or PDF document.
* **Authentication:** Bearer JWT required
* **Content-Type:** `multipart/form-data`
* **Form Fields:**
  * `document` (File: PDF, PNG, JPEG, max 5MB)
  * `title` (String, optional: e.g., "STCW Basic Safety Certificate")
* **Sample Response (`201 Created`):**
  ```json
  {
    "message": "Document uploaded successfully.",
    "document": {
      "title": "STCW Basic Safety Certificate",
      "fileName": "document-1793392100000-stcw_cert.pdf",
      "filePath": "/uploads/document-1793392100000-stcw_cert.pdf",
      "fileType": "application/pdf",
      "uploadedAt": "2026-10-31T01:52:00.000Z"
    }
  }
  ```

#### `GET /api/upload/admin/all-documents`
Administrative route listing all cadets and their uploaded documents.
* **Authentication:** Bearer JWT required (Role must be `"admin"`)
* **Sample Response (`200 OK`):**
  ```json
  {
    "count": 1,
    "data": [
      {
        "_id": "67232e01b1e8432a1049bc81",
        "name": "Alex Mercer",
        "email": "alex.mercer@torque.academy",
        "role": "student",
        "documents": [
          {
            "title": "STCW Basic Safety Certificate",
            "fileName": "document-1793392100000-stcw_cert.pdf",
            "filePath": "/uploads/document-1793392100000-stcw_cert.pdf",
            "fileType": "application/pdf",
            "uploadedAt": "2026-10-31T01:52:00.000Z"
          }
        ]
      }
    ]
  }
  ```

---

### Curriculum & Resource Endpoints (`/api`)

Both topic endpoints include per-topic `resources` arrays (title, HTTPS URL, and source). The API supplies canonical links even for older MongoDB topic records that predate them.

#### `GET /api/categories`
Returns all 6 maritime modules with metadata.
* **Authentication:** None
* **Sample Response (`200 OK`):**
  ```json
  {
    "data": [
      {
        "id": "auxiliary-power",
        "title": "Auxiliary Power & Generators",
        "count": 9,
        "description": "Pre-start inspection, turning gear, lube oil priming, starting air, and synchroscope paralleling."
      },
      {
        "id": "marine-propulsion",
        "title": "Marine Propulsion & Engine Room Machinery",
        "count": 9,
        "description": "Two-stroke marine diesels, turbochargers, purifiers, separators, and exhaust valves."
      }
    ]
  }
  ```

#### `GET /api/topics`
Retrieves curriculum topics with optional filtering and search.
* **Query Parameters:**
  * `category` *(optional)*: Filter by category ID (e.g. `auxiliary-power`)
  * `q` *(optional)*: Search keyword in title or description (e.g. `synchroscope`)
* **Sample Request:** `GET /api/topics?category=auxiliary-power&q=synchroscope`
* **Sample Response (`200 OK`):**
  ```json
  {
    "data": [
      {
        "id": "aux-synchroscope-paralleling",
        "title": "Synchroscope Paralleling & Breaker Closure",
        "category": "auxiliary-power",
        "categoryTitle": "Auxiliary Power & Generators",
        "description": "Mastering the synchroscope 11:55 rule: closing ACB when rotating slowly clockwise towards 12 o'clock.",
        "order": 4
      }
    ]
  }
  ```

#### `GET /api/topics/:id`
Retrieves the comprehensive payload for an individual topic.
* **Sample Request:** `GET /api/topics/aux-synchroscope-paralleling`
* **Sample Response (`200 OK`):**
  ```json
  {
    "data": {
      "id": "aux-synchroscope-paralleling",
      "title": "Synchroscope Paralleling & Breaker Closure",
      "category": "auxiliary-power",
      "categoryTitle": "Auxiliary Power & Generators",
      "description": "Paralleling incoming generator to live main switchboard busbars.",
      "why": "Closing out of phase causes massive electromagnetic torque shocks and breaker trips.",
      "example": "1. Match voltage and frequency. 2. Observe synchroscope moving clockwise. 3. Breaker ON at 11:55.",
      "expectedOutput": "Needle hits 12 o'clock exactly as contacts mate; kW load shares equally.",
      "commonMistakes": [
        "Closing breaker when needle rotates counter-clockwise (motorizing risk)",
        "Closing breaker when rotation speed is too high"
      ],
      "prerequisites": ["Voltage & frequency matching"],
      "exercises": ["Perform virtual paralleling on Simulator"],
      "order": 4
    }
  }
  ```

#### `GET /api/resources`
Returns the verified external maritime practice portals.
* **Authentication:** None
* **Sample Response (`200 OK`):**
  ```json
  {
    "data": [
      {
        "title": "IMO Official Knowledge Portal",
        "url": "https://www.imo.org/",
        "tag": "REGULATORY & SAFETY",
        "desc": "International Maritime Organization treaties, SOLAS conventions, and MARPOL guidelines."
      },
      {
        "title": "USCG Navigation Center",
        "url": "https://www.navcen.uscg.gov/",
        "tag": "ECDIS & NAVIGATION",
        "desc": "Official navigation warnings, light lists, radio beacon directories, and GPS status."
      }
    ]
  }
  ```

---

## 🗄 Database Models & Schemas

### 1. User Model (`backend/src/models/User.js`)
```javascript
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  role: { 
    type: String, 
    enum: ["student", "instructor", "admin"], 
    default: "student" 
  },
  profileImage: { type: String, default: "" },
  documents: [{
    title: String,
    fileName: String,
    filePath: String,
    fileType: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  evaluationHistory: [{
    assessmentKey: String,
    assessmentTitle: String,
    score: Number,
    correctAnswers: Number,
    totalQuestions: Number,
    completedAt: Date
  }]
}, { timestamps: true });

// Pre-save hook for Bcrypt password hashing
userSchema.pre("save", async function(next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Instance method for password verification
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};
```

### 2. Topic Model (`backend/src/models/Topic.js`)
```javascript
const topicSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, trim: true },
  title: { type: String, required: true, trim: true },
  category: {
    type: String,
    required: true,
    enum: [
      "auxiliary-power",
      "marine-propulsion",
      "marine-navigation",
      "marine-colregs",
      "marine-safety",
      "marine-regulations"
    ]
  },
  categoryTitle: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  why: { type: String, required: true },
  example: { type: String, required: true },
  expectedOutput: { type: String, required: true },
  commonMistakes: { type: [String], default: [] },
  prerequisites: { type: [String], default: [] },
  related: { type: [String], default: [] },
  exercises: { type: [String], default: [] },
  order: { type: Number, required: true, min: 0 }
}, { timestamps: true, versionKey: false });

// Compound index for instant category filtering and ordered pagination
topicSchema.index({ category: 1, order: 1 });
```

---

## ⚡ Installation & Setup

### 1. Clone & Install
```bash
git clone https://github.com/Shivam-Thakur7/torque.git
cd torque
npm install
```

### 2. Environment Setup
Create a `.env` file in the project root:
```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/torque
JWT_SECRET=maritime_academy_super_secure_jwt_secret_2026_xyz
FRONTEND_ORIGIN=http://localhost:5173
```
*(Note: If MongoDB is not installed locally, omit `MONGODB_URI` to run in automatic bundled fallback mode).*

### 3. Launch Development Mode
Open two separate terminal windows:

**Terminal 1 — Express Backend API:**
```bash
npm run dev:api
```
*(Runs at `http://localhost:3001` with auto-seeding enabled).*

**Terminal 2 — Vite Frontend Server:**
```bash
npm run dev
```
*(Runs at `http://localhost:5173` with Hot Module Replacement and API proxying).*

---

## ⚙️ Environment Configuration

| Variable | Type | Default | Description |
| :--- | :---: | :---: | :--- |
| `PORT` | Number | `3001` | HTTP port on which the Express application listens |
| `MONGODB_URI` | String | *Optional* | MongoDB Atlas or local connection string |
| `JWT_SECRET` | String | `fallback-secret` | Secret key used to sign and verify JSON Web Tokens |
| `FRONTEND_ORIGIN` | String | `http://localhost:5173` | Allowed origin header for CORS policy validation |

---

## 🧪 Testing & Build

### Running Automated Test Suite
TORQUE utilizes Node.js's native test runner (`node:test`):
```bash
npm test
```
**Tests Verified:**
* Integrity of all 50 unique topic IDs and 6 category groupings.
* Payload completeness for each topic (ensures title, why, example, and description are non-empty).

### Building for Production
```bash
npm run build
```
Vite generates production-ready assets inside the `dist/` folder.

### Running Full-Stack Production Server
```bash
npm start
```
Starts the Node.js server, serves the compiled frontend assets directly from `dist/`, and exposes all `/api` endpoints simultaneously on port `3001`.

---

## 📄 License
This project is licensed under the MIT License — educational and simulator training use for maritime cadets worldwide.
