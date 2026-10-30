# TORQUE — Maritime Training Academy & Simulator

![Torque Platform](assets/logo.png)

**TORQUE** is a full-stack maritime training simulator and educational platform developed for cadets, marine engineers, and navigation officers. It combines high-performance interactive physics simulations (60 FPS auxiliary generator startup sequence, synchroscope breaker synchronization, port navigation telemetry, and ITU-R GMDSS distress broadcast) with a modern **MERN-stack** (MongoDB, Express, React, Node.js) architecture featuring JWT authentication, Role-Based Access Control (RBAC), and Multer binary file uploads.

---

## ⚓ Technology Stack

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           TORQUE ACADEMY                                │
├────────────────────────────────┬────────────────────────────────────────┤
│ Frontend Layers                │ Backend & Persistence Layers           │
├────────────────────────────────┼────────────────────────────────────────┤
│ • React 18 & React Router 7    │ • Node.js 20+ (ES Modules)             │
│ • Vite 6 Bundler (Native ESM)  │ • Express.js 4 REST API                │
│ • HTML5 Canvas & 60 FPS Audio  │ • MongoDB & Mongoose 8 ODM             │
│ • Glassmorphic CSS3 & Video    │ • Multer Binary Upload Middleware      │
│ • JetBrains Mono & Outfit Fonts│ • JWT (JSON Web Tokens) & Bcryptjs     │
└────────────────────────────────┴────────────────────────────────────────┘
```

* **Node.js & Express.js:** Scalable event-driven backend server, RESTful API controllers, centralized error handling middleware pipeline.
* **Multer:** Multipart/form-data middleware handling cadet avatar uploads and marine certificate documents with MIME type and size validation.
* **Authentication & Authorization:** Secure user registration, password salting/hashing via `bcryptjs`, stateless JWT authentication, and Role-Based Access Control (`student`, `instructor`, `admin`).
* **MongoDB & Mongoose:** Document-oriented persistence with schemas, pre-save hashing hooks, compound indexes, and an automatic offline fallback to bundled datasets.
* **React 18 & Vite:** Single Page Application (SPA) managing maritime curriculum tracks, live search, module completion tracking, and practice portal links.
* **Vanilla Canvas & Web Audio Engine:** Precision generator startup sequence simulator, dial physics, breaker timing, and atmospheric port navigation.

---

## 🚀 Key Modules & Capabilities

### 1. Auxiliary Generator Startup Simulator (`index.html`)
* **Strict 4-Step Operational Procedure:**
  1. *Hydraulic Lock Pre-Check:* Open indicator cocks and rotate flywheel with turning gear before air admission.
  2. *Turning Gear Interlock:* Disengage and lock pin to prevent mechanical destruction during 30-bar air starting.
  3. *Lube Oil Priming Pressure:* Ensure hydrodynamic pressure reaches 2.5–4.5 bar before cranking.
  4. *Synchroscope 11:55 Rule:* Close generator breaker as the needle slowly approaches 12 o'clock in the clockwise direction.
* **Audio-Tactile Feedback:** Real-time tension timer, audible click feedback, and cadet credential verification.

### 2. Maritime Assessment & Evaluation System (`#evaluation`)
* **6 Dedicated Knowledge Tracks (36 Questions):**
  * `Module 01`: Auxiliary Power & Generators
  * `Module 02`: Marine Propulsion & Machinery
  * `Module 03`: Navigation, ECDIS & Radar
  * `Module 04`: COLREGs & Collision Avoidance
  * `Module 05`: Mayday, GMDSS & Emergency Protocols
  * `Module 06`: Maritime Law, ISM & MARPOL
* **Final Comprehensive Examination:** 10 randomized multi-disciplinary questions across all marine domains.
* **Scoring & Clearance Ledger:** Calculates competency percentage, issuing Tier 1 Maritime Clearance ($\ge 85\%$) or mandating remedial simulator drills.

### 3. Global Maritime Learning Roadmap (`roadmap.html`)
* **50 Marine Engineering & Nautical Topics:** Structured curriculum detailing real-world marine context, standard operating procedures, and common maritime hazards.
* **Live Practice Portals:** Direct access to recognized external maritime resources:
  * **IMO Knowledge Portal:** SOLAS, MARPOL, and STCW regulations.
  * **USCG Navigation Center:** Navigational warnings, light lists, and GPS almanacs.
  * **Marine Insight:** Practical engine room and bridge engineering procedures.
  * **NauticEd & e-GMDSS:** VHF Channel 16 distress protocols and radar plotting drills.
  * **Wärtsilä Marine Encyclopedia:** Two-stroke diesel mechanics, turbochargers, and OWS operation.

### 4. Global Port Telemetry & Atmosphere Navigator (`environment.html`)
* Live interactive port selector (Rotterdam, Singapore, Shanghai, Mumbai, Dubai).
* Displays sea surface temperature, wind vectors, traffic density advisories, and tidal flooding conditions against a reactive monochrome atmosphere.

### 5. GMDSS Distress & Mayday Protocol Console (`mayday/mayday.html`)
* Interactive maritime voice broadcast transcribing console adhering strictly to ITU-R M.541 guidelines.
* Features countdown timers, satellite uplink telemetry, MMSI input, and quick-fill standard distress broadcast buttons.

---

## 🛠️ Installation & Setup

### Prerequisites
* **Node.js:** v20.0.0 or higher
* **npm:** v10.0.0 or higher
* **MongoDB:** (Optional) Local MongoDB instance or MongoDB Atlas connection string. *If unconfigured, TORQUE transparently runs in offline fallback mode.*

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/Shivam-Thakur7/torque.git
cd torque
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the project root (or copy `.env.example`):
```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/torque
JWT_SECRET=your_super_secret_maritime_jwt_key_at_least_32_characters_long
FRONTEND_ORIGIN=http://localhost:5173
```

### 3. Run Development Servers

**Start Backend API (Express & Node.js):**
```bash
npm run dev:api
```
*API runs at `http://localhost:3001`.*

**Start Frontend Development Server (Vite):**
```bash
npm run dev
```
*Vite serves at `http://localhost:5173` with automatic API proxying.*

### 4. Production Build & Execution
```bash
# Build the production bundle
npm run build

# Run tests
npm test

# Start the full-stack production server
npm start
```

---

## 📡 REST API Reference

### Health & Status
* `GET /api/health` — Verifies server health and database connection status (`connected` or `bundled-data`).

### Authentication & Cadet Management
* `POST /api/auth/register` — Registers a new user (`name`, `email`, `password`, `role`).
* `POST /api/auth/login` — Authenticates credentials and returns a signed JWT token.
* `GET /api/auth/me` — Protected endpoint returning active user profile and document records.

### Multer File Uploads
* `POST /api/upload/avatar` — Uploads cadet profile picture (JPEG, PNG, WEBP, max 5MB).
* `POST /api/upload/document` — Uploads cadet certifications or PDFs (Requires `instructor` or `admin` role).

### Maritime Curriculum & Resources
* `GET /api/topics` — Retrieves full maritime curriculum (Supports filtering: `?category=auxiliary-power&q=generator`).
* `GET /api/topics/:topicId` — Retrieves detailed breakdown for a specific topic.
* `GET /api/categories` — Lists all 6 maritime modules.
* `GET /api/resources` — Returns external practice portals (IMO, USCG, Marine Insight, etc.).

---

## 📂 Project Structure

```text
torque/
├── assets/                  # Media assets, ocean videos, ship schemas, logos
├── backend/
│   └── src/
│       ├── middleware/
│       │   ├── auth.js      # JWT authentication & RBAC authorization
│       │   └── upload.js    # Multer diskStorage, filters, and limits
│       ├── models/
│       │   ├── Topic.js     # Mongoose schema for maritime topics
│       │   └── User.js      # Mongoose schema for cadets, roles, bcrypt hashing
│       ├── routes/
│       │   ├── auth.js      # Register, login, profile routes
│       │   ├── roadmap.js   # Maritime topics and resource endpoints
│       │   └── upload.js    # Multer avatar & document upload controllers
│       ├── app.js           # Express app instance, middleware & error handler
│       └── server.js        # Server listener & MongoDB connection lifecycle
├── docs/
│   └── VIVA_PREPARATION_60_QUESTIONS.md  # 60 examiner questions & detailed answers
├── mayday/                  # GMDSS distress voice broadcast console
├── shared/
│   └── roadmap-data.js      # Single source of truth for 50 marine topics & portals
├── src/
│   ├── main.jsx             # React 18 SPA entry for Learning Roadmap
│   └── roadmap.css          # Glassmorphic nautical styling
├── tests/
│   └── roadmap-data.test.js # Node.js native test suite
├── environment.html         # Port navigator & atmosphere telemetry view
├── index.html               # Main Bridge simulator & evaluation portal
├── package.json             # NPM dependencies and project scripts
├── script.js                # Physics engine, synchroscope breaker & assessment logic
├── style.css                # Global aesthetic, glassmorphic UI, animations
└── vite.config.js           # Multi-page Vite configuration
```

---

## 🎓 Academic & Viva Voce Preparation

For students, instructors, and examiners preparing for project defense and technical viva voce:

👉 **[Read the 60 Comprehensive Viva Voce Questions & Answers (`docs/VIVA_PREPARATION_60_QUESTIONS.md`)](./docs/VIVA_PREPARATION_60_QUESTIONS.md)**

Covers 10 in-depth questions for each core topic:
1. **Node.js Core Architecture:** Event Loop phases, `libuv` thread pool, microtasks, Streams/Buffers.
2. **Express.js Framework:** Middleware pipelines, error handlers, CORS, and routing.
3. **Multer Binary Uploads:** Multipart streaming, storage engines, MIME validation, and DoS limits.
4. **Authentication & Authorization:** JWT structure, `bcrypt` salt rounds, and Role-Based Access Control.
5. **MongoDB & Mongoose:** Schema design, pre-save hooks, compound indexing, bulk upserting, and offline fallback.
6. **React.js & Architecture:** Virtual DOM diffing, hooks (`useState`, `useEffect`, `useMemo`), React Router, and hybrid SPA design.

---

## 📄 License
Educational & Simulator Training License. Developed for maritime cadets and marine engineering competency evaluation.
