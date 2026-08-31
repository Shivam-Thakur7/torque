/**
 * PORT NAVIGATOR — Kinetic Dial, Reactive Atmosphere, Coastline SVGs & Glassmorphic Intel
 * Layered inside #landing-section over the ocean video background.
 */

const PORTS = [
    {
        id: "rotterdam",
        name: "Rotterdam",
        country: "Netherlands",
        image: "assets/netherlands.png",
        lat: 51.92,
        lon: 4.48,
        tz: "Europe/Amsterdam",
        coastline: "M 80 120 C 95 105, 115 98, 140 102 C 160 106, 172 95, 185 88 L 210 82 C 225 78, 240 84, 255 92 C 268 100, 275 96, 290 90 L 320 85 C 338 82, 350 90, 358 100 C 364 108, 375 112, 390 108 L 420 98 C 440 92, 455 100, 462 112 C 468 122, 480 126, 498 120",
        trafficDensity: "Very Heavy",
        hazards: "Vessel Traffic Service Active"
    },
    {
        id: "singapore",
        name: "Singapore",
        country: "Singapore",
        image: "assets/singapore.png",
        lat: 1.29,
        lon: 103.85,
        tz: "Asia/Singapore",
        coastline: "M 100 140 C 120 128, 145 118, 175 115 C 200 112, 218 120, 230 132 L 250 148 C 262 155, 278 152, 295 145 C 315 136, 330 140, 340 150 C 348 158, 360 160, 378 155 L 400 148 C 418 142, 430 148, 438 160 C 445 170, 458 172, 475 165 L 500 155",
        trafficDensity: "Extreme",
        hazards: "Strait Congestion Advisory"
    },
    {
        id: "mumbai",
        name: "Mumbai",
        country: "India",
        image: "assets/mumbai.jpg",
        lat: 18.92,
        lon: 72.83,
        tz: "Asia/Kolkata",
        coastline: "M 90 100 C 100 115, 108 135, 112 158 C 115 178, 120 192, 130 200 L 138 210 C 145 218, 142 232, 135 248 C 128 262, 132 275, 142 282 C 152 288, 155 300, 150 315 L 145 335 C 140 350, 148 360, 160 365 C 170 370, 175 382, 172 398",
        trafficDensity: "Heavy",
        hazards: "Monsoon Advisory Active"
    },
    {
        id: "dubai",
        name: "Dubai",
        country: "UAE",
        image: "assets/dubai.png",
        lat: 25.20,
        lon: 55.27,
        tz: "Asia/Dubai",
        coastline: "M 80 155 C 100 150, 125 148, 155 150 L 190 152 C 215 154, 235 148, 260 142 C 280 138, 300 140, 315 148 L 340 158 C 358 165, 375 160, 395 152 C 412 145, 430 148, 445 155 L 470 165 C 488 172, 500 168, 515 160",
        trafficDensity: "Moderate",
        hazards: "High Ambient Heat Warning"
    },
    {
        id: "shanghai",
        name: "Shanghai",
        country: "China",
        image: "assets/shanghai.png",
        lat: 31.23,
        lon: 121.47,
        tz: "Asia/Shanghai",
        coastline: "M 110 90 C 118 108, 122 130, 120 155 L 118 180 C 115 200, 120 218, 130 230 C 140 240, 138 258, 130 272 L 122 290 C 115 305, 120 318, 132 325 C 142 332, 145 345, 140 362 L 135 380 C 130 395, 138 405, 150 410",
        trafficDensity: "Very Heavy",
        hazards: "Yangtze Estuary Current"
    }
];

// ── State ──────────────────────────────────────────────────────────
let activePortIndex = 0;
let portWeatherCache = {};
let dialAnimating = false;

// ── DOM references (populated on init) ─────────────────────────────
let dialSvg, coastlineSvg, coastlinePath, portLabel, portCountry;
let intelCards = {};
let atmosphereOverlay;

// ── Arc geometry constants ─────────────────────────────────────────
const ARC_CENTER_X = -280;
const ARC_CENTER_Y_RATIO = 0.5;
const ARC_RADIUS = 520;
const STEP_ANGLE = 28; // Angle spacing between adjacent ports in degrees
const VISIBLE_ANGLE_MAX = 70; // Max angle beyond which nodes are hidden

let currentVisualIndex = 0; // Float index for smooth interpolation
let targetIndex = 0;
let animationFrameId = null;

function getPortAngle(portIndex, visualIndex) {
    return (portIndex - visualIndex) * STEP_ANGLE;
}

function getPositionForAngle(angleDeg, containerHeight) {
    const angleRad = (angleDeg * Math.PI) / 180;
    const cx = ARC_CENTER_X + ARC_RADIUS * Math.cos(angleRad);
    const cy = containerHeight * ARC_CENTER_Y_RATIO + ARC_RADIUS * Math.sin(angleRad);
    return { x: cx, y: cy, angle: angleDeg };
}

// ════════════════════════════════════════════════════════════════════
//  INITIALIZATION
// ════════════════════════════════════════════════════════════════════

function initPortNavigator() {
    const landing = document.getElementById("landing-section");
    if (!landing) return;

    // ── Atmosphere overlay ──────────────────────────────────────
    atmosphereOverlay = document.getElementById("atmosphere-overlay");

    // ── Dial ────────────────────────────────────────────────────
    const dialContainer = document.getElementById("port-dial");
    if (!dialContainer) return;

    const h = window.innerHeight;
    dialSvg = dialContainer.querySelector("svg");
    if (!dialSvg) return;

    dialSvg.setAttribute("viewBox", `0 0 360 ${h}`);
    dialSvg.setAttribute("width", "360");
    dialSvg.setAttribute("height", h);

    createDialStructure(h);
    updateDialPositions(h);

    // ── Coastline ──────────────────────────────────────────────
    coastlineSvg = document.getElementById("coastline-svg");
    coastlinePath = document.getElementById("coastline-path");

    // ── Port identity ──────────────────────────────────────────
    portLabel = document.getElementById("port-label");
    portCountry = document.getElementById("port-country");

    // ── Intel panes ────────────────────────────────────
    intelCards.temp = document.getElementById("intel-temp");
    intelCards.wind = document.getElementById("intel-wind");
    intelCards.traffic = document.getElementById("intel-traffic");
    intelCards.tide = document.getElementById("intel-tide");
    intelCards.hazards = document.getElementById("intel-hazards");
    intelCards.visibility = document.getElementById("intel-visibility");

    // ── Select default port ────────────────────────────────────
    selectPort(0, true);

    // ── Arrow navigation buttons ───────────────────────────────
    const prevBtn = document.getElementById("dial-prev");
    const nextBtn = document.getElementById("dial-next");

    if (prevBtn) {
        prevBtn.addEventListener("click", () => {
            navigateRelative(-1);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener("click", () => {
            navigateRelative(1);
        });
    }

    // ── Mouse Wheel kinetic scroll rotation ────────────────────
    let wheelCooldown = false;
    landing.addEventListener("wheel", (e) => {
        e.preventDefault();
        if (wheelCooldown) return;
        if (Math.abs(e.deltaY) > 20) {
            wheelCooldown = true;
            if (e.deltaY > 0) {
                navigateRelative(1);
            } else {
                navigateRelative(-1);
            }
            setTimeout(() => { wheelCooldown = false; }, 380);
        }
    }, { passive: false });

    // ── Keyboard arrow support ─────────────────────────────────
    window.addEventListener("keydown", (e) => {
        if (e.key === "ArrowUp") {
            e.preventDefault();
            navigateRelative(-1);
        } else if (e.key === "ArrowDown") {
            e.preventDefault();
            navigateRelative(1);
        }
    });

    // ── Handle resize ──────────────────────────────────────────
    window.addEventListener("resize", () => {
        const newH = window.innerHeight;
        dialSvg.setAttribute("viewBox", `0 0 360 ${newH}`);
        dialSvg.setAttribute("height", newH);
        createDialStructure(newH);
        updateDialPositions(newH);
    });
}

function navigateRelative(direction) {
    const newIndex = (activePortIndex + direction + PORTS.length) % PORTS.length;
    selectPort(newIndex);
}

// ════════════════════════════════════════════════════════════════════
//  DIAL ARC & FIXED POINTER RENDERING
// ════════════════════════════════════════════════════════════════════

function createDialStructure(containerHeight) {
    dialSvg.innerHTML = "";

    // 1. Static Arc Path
    const arcGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    arcGroup.classList.add("dial-arc-group");

    const segments = 80;
    let arcD = "";
    const arcSpan = 140; // -70deg to +70deg
    for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const angleDeg = -70 + arcSpan * t;
        const angleRad = (angleDeg * Math.PI) / 180;
        const px = ARC_CENTER_X + ARC_RADIUS * Math.cos(angleRad);
        const py = containerHeight * ARC_CENTER_Y_RATIO + ARC_RADIUS * Math.sin(angleRad);
        arcD += (i === 0 ? "M" : "L") + ` ${px.toFixed(1)} ${py.toFixed(1)} `;
    }

    const arcPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
    arcPath.setAttribute("d", arcD);
    arcPath.setAttribute("fill", "none");
    arcPath.setAttribute("stroke", "rgba(255,255,255,0.18)");
    arcPath.setAttribute("stroke-width", "1.2");
    arcGroup.appendChild(arcPath);

    // Directional arrows
    const topPos = getPositionForAngle(-55, containerHeight);
    const botPos = getPositionForAngle(55, containerHeight);

    const arrowUp = document.createElementNS("http://www.w3.org/2000/svg", "text");
    arrowUp.setAttribute("x", topPos.x - 4);
    arrowUp.setAttribute("y", topPos.y - 18);
    arrowUp.setAttribute("fill", "rgba(255,255,255,0.35)");
    arrowUp.setAttribute("font-size", "14");
    arrowUp.textContent = "↑";
    arcGroup.appendChild(arrowUp);

    const arrowDown = document.createElementNS("http://www.w3.org/2000/svg", "text");
    arrowDown.setAttribute("x", botPos.x - 4);
    arrowDown.setAttribute("y", botPos.y + 26);
    arrowDown.setAttribute("fill", "rgba(255,255,255,0.35)");
    arrowDown.setAttribute("font-size", "14");
    arrowDown.textContent = "↓";
    arcGroup.appendChild(arrowDown);

    dialSvg.appendChild(arcGroup);

    // 2. Rotating Wheel Group containing all port nodes
    const wheelGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    wheelGroup.id = "dial-nodes-container";

    PORTS.forEach((port, i) => {
        const nodeGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
        nodeGroup.classList.add("port-node-group");
        nodeGroup.id = `port-node-${i}`;
        nodeGroup.setAttribute("data-index", i);
        nodeGroup.style.cursor = "pointer";

        // Dot
        const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        dot.classList.add("port-dot");
        dot.setAttribute("r", "4");
        dot.setAttribute("fill", "#ffffff");
        nodeGroup.appendChild(dot);

        // Island silhouette image above name
        if (port.image) {
            const img = document.createElementNS("http://www.w3.org/2000/svg", "image");
            img.classList.add("port-thumb-img");
            img.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", port.image);
            img.setAttribute("href", port.image);
            img.setAttribute("preserveAspectRatio", "xMidYMid meet");
            nodeGroup.appendChild(img);
        }

        // Port Name Label
        const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
        label.classList.add("port-name-label");
        label.setAttribute("font-family", "'Outfit', sans-serif");
        label.setAttribute("letter-spacing", "0.5");
        label.textContent = port.name;
        nodeGroup.appendChild(label);

        // Country Sublabel
        const sub = document.createElementNS("http://www.w3.org/2000/svg", "text");
        sub.classList.add("port-country-label");
        sub.setAttribute("font-family", "'Outfit', sans-serif");
        sub.setAttribute("letter-spacing", "1");
        sub.textContent = `◉ ${port.country}`;
        nodeGroup.appendChild(sub);

        nodeGroup.addEventListener("click", () => {
            selectPort(i);
        });

        wheelGroup.appendChild(nodeGroup);
    });

    dialSvg.appendChild(wheelGroup);

    // 3. FIXED POINTER / TARGET RETICLE (Stationary at exact center 0 degrees)
    const fixedReticle = document.createElementNS("http://www.w3.org/2000/svg", "g");
    fixedReticle.id = "fixed-center-reticle";
    const centerPos = getPositionForAngle(0, containerHeight);

    // Outer Target Ring
    const targetOuter = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    targetOuter.setAttribute("cx", centerPos.x);
    targetOuter.setAttribute("cy", centerPos.y);
    targetOuter.setAttribute("r", "13");
    targetOuter.setAttribute("fill", "none");
    targetOuter.setAttribute("stroke", "rgba(255,255,255,0.75)");
    targetOuter.setAttribute("stroke-width", "1.5");
    targetOuter.classList.add("reticle-outer-ring");
    fixedReticle.appendChild(targetOuter);

    // Center Fixed Dot
    const targetInner = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    targetInner.setAttribute("cx", centerPos.x);
    targetInner.setAttribute("cy", centerPos.y);
    targetInner.setAttribute("r", "2");
    targetInner.setAttribute("fill", "#ffffff");
    fixedReticle.appendChild(targetInner);

    // Left Pointer notch
    const leftNotch = document.createElementNS("http://www.w3.org/2000/svg", "line");
    leftNotch.setAttribute("x1", centerPos.x - 20);
    leftNotch.setAttribute("y1", centerPos.y);
    leftNotch.setAttribute("x2", centerPos.x - 15);
    leftNotch.setAttribute("y2", centerPos.y);
    leftNotch.setAttribute("stroke", "rgba(255,255,255,0.45)");
    leftNotch.setAttribute("stroke-width", "1.5");
    fixedReticle.appendChild(leftNotch);

    dialSvg.appendChild(fixedReticle);
}

function updateDialPositions(containerHeight) {
    PORTS.forEach((port, i) => {
        const nodeGroup = document.getElementById(`port-node-${i}`);
        if (!nodeGroup) return;

        const angle = getPortAngle(i, currentVisualIndex);
        const absAngle = Math.abs(angle);

        // Hide nodes that are rotated far away
        if (absAngle > VISIBLE_ANGLE_MAX) {
            nodeGroup.style.display = "none";
            return;
        }
        nodeGroup.style.display = "";

        const pos = getPositionForAngle(angle, containerHeight);

        // Smooth distance factor: 1.0 at center (0deg), dropping to 0.2 at edges
        const proximity = Math.max(0, 1 - (absAngle / VISIBLE_ANGLE_MAX));
        const opacity = proximity * proximity * 0.9 + 0.1;
        const isCenter = absAngle < 4.0;

        nodeGroup.setAttribute("opacity", opacity.toFixed(3));

        // Position dot
        const dot = nodeGroup.querySelector(".port-dot");
        if (dot) {
            dot.setAttribute("cx", pos.x);
            dot.setAttribute("cy", pos.y);
            dot.setAttribute("r", isCenter ? "5.5" : "3.5");
            dot.setAttribute("fill", isCenter ? "#ffffff" : "rgba(255,255,255,0.6)");
        }

        // Position Island silhouette image
        const img = nodeGroup.querySelector(".port-thumb-img");
        if (img) {
            const imgW = isCenter ? 46 : 32;
            const imgH = isCenter ? 32 : 22;
            img.setAttribute("width", imgW);
            img.setAttribute("height", imgH);
            img.setAttribute("x", pos.x + (isCenter ? 26 : 20));
            img.setAttribute("y", pos.y - (isCenter ? 44 : 32));
        }

        // Position Name Label
        const label = nodeGroup.querySelector(".port-name-label");
        if (label) {
            label.setAttribute("x", pos.x + (isCenter ? 26 : 20));
            label.setAttribute("y", pos.y + (isCenter ? 3 : 0));
            label.setAttribute("font-size", isCenter ? "14.5" : "11.5");
            label.setAttribute("font-weight", isCenter ? "600" : "400");
            label.setAttribute("fill", isCenter ? "#ffffff" : "rgba(255,255,255,0.6)");
        }

        // Position Country Sublabel
        const sub = nodeGroup.querySelector(".port-country-label");
        if (sub) {
            sub.setAttribute("x", pos.x + (isCenter ? 26 : 20));
            sub.setAttribute("y", pos.y + (isCenter ? 18 : 14));
            sub.setAttribute("font-size", isCenter ? "9.5" : "8.5");
            sub.setAttribute("fill", isCenter ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.25)");
        }
    });
}

function animateDialRotation() {
    const diff = targetIndex - currentVisualIndex;
    const containerHeight = window.innerHeight;

    // Smooth spring-like convergence
    if (Math.abs(diff) > 0.002) {
        currentVisualIndex += diff * 0.14;
        updateDialPositions(containerHeight);
        animationFrameId = requestAnimationFrame(animateDialRotation);
    } else {
        currentVisualIndex = targetIndex;
        updateDialPositions(containerHeight);
        animationFrameId = null;

        // Pulse the fixed center reticle on lock
        const reticle = document.querySelector(".reticle-outer-ring");
        if (reticle) {
            reticle.classList.remove("lock-pulse");
            void reticle.getBoundingClientRect();
            reticle.classList.add("lock-pulse");
        }
    }
}

// ════════════════════════════════════════════════════════════════════
//  PORT SELECTION
// ════════════════════════════════════════════════════════════════════

async function selectPort(index, isInitial = false) {
    if (index === activePortIndex && !isInitial) return;

    activePortIndex = index;
    targetIndex = index;

    const port = PORTS[index];

    // ── Start smooth physical rotation to align with fixed reticle ──
    if (isInitial) {
        currentVisualIndex = index;
        updateDialPositions(window.innerHeight);
    } else {
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
        animateDialRotation();
    }

    // ── Flash effect ───────────────────────────────────────────
    if (!isInitial) {
        const flash = document.getElementById("dial-flash");
        if (flash) {
            flash.classList.add("active");
            setTimeout(() => flash.classList.remove("active"), 350);
        }
    }

    // ── Update center hero island image ────────────────────────
    const heroImg = document.getElementById("port-hero-island-img");
    if (heroImg && port.image) {
        heroImg.style.opacity = "0";
        heroImg.style.transform = "translateY(8px) scale(0.92)";
        setTimeout(() => {
            heroImg.src = port.image;
            heroImg.style.opacity = "1";
            heroImg.style.transform = "translateY(0) scale(1)";
        }, isInitial ? 50 : 200);
    }

    // ── Update port identity text ──────────────────────────────
    if (portLabel) {
        portLabel.style.opacity = "0";
        portLabel.style.transform = "translateY(12px)";
        setTimeout(() => {
            portLabel.textContent = port.name;
            portLabel.style.opacity = "1";
            portLabel.style.transform = "translateY(0)";
        }, isInitial ? 50 : 220);
    }
    if (portCountry) {
        portCountry.style.opacity = "0";
        setTimeout(() => {
            portCountry.textContent = `◉  ${port.country}`;
            portCountry.style.opacity = "1";
        }, isInitial ? 100 : 280);
    }

    // ── Draw coastline ─────────────────────────────────────────
    drawCoastline(port);

    // ── Fetch weather & update intel ───────────────────────────
    const weather = await fetchPortWeather(port.lat, port.lon);
    updateIntelPanes(weather, port);
    updateAtmosphere(weather, port);
}

// ════════════════════════════════════════════════════════════════════
//  COASTLINE SVG DRAW ANIMATION
// ════════════════════════════════════════════════════════════════════

function drawCoastline(port) {
    if (!coastlinePath || !coastlineSvg) return;

    // Fade out existing
    coastlineSvg.classList.remove("drawn");
    coastlineSvg.classList.add("fading");

    setTimeout(() => {
        coastlinePath.setAttribute("d", port.coastline);

        // Measure and set dash
        const length = coastlinePath.getTotalLength();
        coastlinePath.style.strokeDasharray = length;
        coastlinePath.style.strokeDashoffset = length;

        coastlineSvg.classList.remove("fading");

        // Force reflow before starting animation
        void coastlinePath.getBoundingClientRect();

        // Trigger draw
        requestAnimationFrame(() => {
            coastlinePath.style.transition = "stroke-dashoffset 1.8s cubic-bezier(0.4, 0, 0.2, 1)";
            coastlinePath.style.strokeDashoffset = "0";
            coastlineSvg.classList.add("drawn");
        });
    }, 300);
}

// ════════════════════════════════════════════════════════════════════
//  WEATHER API
// ════════════════════════════════════════════════════════════════════

async function fetchPortWeather(lat, lon) {
    const cacheKey = `${lat},${lon}`;
    if (portWeatherCache[cacheKey]) return portWeatherCache[cacheKey];

    try {
        const res = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=auto`
        );
        if (!res.ok) throw new Error("API error");
        const data = await res.json();
        const w = data.current_weather;

        const result = {
            temperature: w.temperature,
            windspeed: w.windspeed,
            winddirection: w.winddirection,
            weathercode: w.weathercode,
            isDay: w.is_day === 1,
            time: w.time
        };

        portWeatherCache[cacheKey] = result;
        return result;
    } catch (err) {
        return {
            temperature: "--",
            windspeed: "--",
            winddirection: 0,
            weathercode: 0,
            isDay: true,
            time: ""
        };
    }
}

// ════════════════════════════════════════════════════════════════════
//  REACTIVE ATMOSPHERE
// ════════════════════════════════════════════════════════════════════

function updateAtmosphere(weather, port) {
    const landing = document.getElementById("landing-section");
    if (!landing) return;

    // Reset
    landing.classList.remove("atmosphere-turbulent", "atmosphere-night");
    if (atmosphereOverlay) atmosphereOverlay.className = "atmosphere-overlay";

    if (!weather || weather.temperature === "--") return;

    // High wind → turbulent
    if (weather.windspeed > 30) {
        landing.classList.add("atmosphere-turbulent");
        if (atmosphereOverlay) atmosphereOverlay.classList.add("turbulent");
    }

    // Nighttime → monochrome
    if (!weather.isDay) {
        landing.classList.add("atmosphere-night");
        if (atmosphereOverlay) atmosphereOverlay.classList.add("night");
    }
}

// ════════════════════════════════════════════════════════════════════
//  GLASSMORPHIC INTELLIGENCE PANES
// ════════════════════════════════════════════════════════════════════

function updateIntelPanes(weather, port) {
    if (!weather) return;

    // Temperature
    setIntelCard(intelCards.temp, "Sea Surface Temp",
        weather.temperature !== "--" ? `${weather.temperature}°C` : "—",
        weather.temperature !== "--" && weather.temperature >= 28 ? "warm" : "cool"
    );

    // Wind
    const windDir = degToCompass(weather.winddirection);
    setIntelCard(intelCards.wind, "Wind Conditions",
        weather.windspeed !== "--" ? `${weather.windspeed} km/h ${windDir}` : "—",
        weather.windspeed !== "--" && weather.windspeed > 30 ? "danger" : "nominal"
    );

    // Traffic
    setIntelCard(intelCards.traffic, "Traffic Density",
        port.trafficDensity,
        port.trafficDensity === "Extreme" || port.trafficDensity === "Very Heavy" ? "danger" : "nominal"
    );

    // Tide (simulated)
    const tides = ["Flooding", "Ebbing", "Slack — High", "Slack — Low"];
    const tideIndex = Math.floor((Date.now() / 1000 / 3600) + port.lat) % 4;
    setIntelCard(intelCards.tide, "Tidal State", tides[tideIndex], "nominal");

    // Hazards
    setIntelCard(intelCards.hazards, "Nav Hazards",
        port.hazards,
        port.hazards.includes("Advisory") || port.hazards.includes("Warning") || port.hazards.includes("Storms") ? "danger" : "nominal"
    );

    // Visibility (simulated from weather code)
    const vis = getVisibilityFromCode(weather.weathercode);
    setIntelCard(intelCards.visibility, "Visibility",
        vis,
        vis === "Poor" || vis === "Very Poor" ? "danger" : "nominal"
    );
}

function setIntelCard(el, label, value, status) {
    if (!el) return;
    const labelEl = el.querySelector(".intel-label");
    const valueEl = el.querySelector(".intel-value");
    const dotEl = el.querySelector(".intel-dot");

    if (labelEl) labelEl.textContent = label;
    if (valueEl) {
        valueEl.textContent = value;
        valueEl.classList.remove("warm", "cool", "danger", "nominal");
        valueEl.classList.add(status);
    }
    if (dotEl) {
        dotEl.classList.remove("warm", "cool", "danger", "nominal");
        dotEl.classList.add(status);
    }
}

function degToCompass(deg) {
    const dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
    return dirs[Math.round(deg / 22.5) % 16] || "—";
}

function getVisibilityFromCode(code) {
    if (code >= 45 && code <= 48) return "Very Poor";
    if (code >= 51 && code <= 67) return "Poor";
    if (code >= 71 && code <= 77) return "Moderate";
    if (code >= 80 && code <= 99) return "Poor";
    return "Good";
}

// ════════════════════════════════════════════════════════════════════
//  BOOTSTRAP
// ════════════════════════════════════════════════════════════════════

document.addEventListener("DOMContentLoaded", initPortNavigator);
