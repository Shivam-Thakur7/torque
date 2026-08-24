const landingSection = document.getElementById("landing-section");
const simulatorWrapper = document.getElementById("simulator-wrapper");
const mainContainer = document.getElementById("main-container");
const transitionOverlay = document.getElementById("transition-overlay");
const enterSimBtn = document.getElementById("enter-sim-btn");

enterSimBtn.addEventListener("click", () => {
    transitionOverlay.classList.add("active");

    setTimeout(() => {
        landingSection.style.display = "none";
        simulatorWrapper.classList.add("visible");

        setTimeout(() => {
            transitionOverlay.classList.remove("active");
            setTimeout(() => {
                mainContainer.classList.add("reveal");
            }, 150);
        }, 300);
    }, 650);
});

let engineParameters = [
    {
        id: "oil-pressure",
        name: "Oil Pressure",
        unit: "bar",
        min: 0,
        max: 100,
        step: 1,
        safeMin: 40,
        safeMax: 60,
        current: 12,
        status: "CRITICAL LOW",
        description: "Main bearing lubrication line pressure"
    },
    {
        id: "core-temp",
        name: "Core Temperature",
        unit: "°C",
        min: 20,
        max: 130,
        step: 1,
        safeMin: 70,
        safeMax: 85,
        current: 98,
        status: "OVERHEATING",
        description: "Cylinder jacket water cooling system"
    },
    {
        id: "voltage",
        name: "Generator Voltage",
        unit: "V",
        min: 0,
        max: 300,
        step: 1,
        safeMin: 220,
        safeMax: 220,
        current: 110,
        status: "UNDERVOLTAGE",
        description: "Aux alternator output voltage"
    }
];

const startupSteps = [
    { id: "pre-lube", label: "1. Pre-lube Pump" },
    { id: "cooling", label: "2. Cooling Water" },
    { id: "start-air", label: "3. Start Air Valve" },
    { id: "fuel", label: "4. Fuel Supply" },
    { id: "breaker", label: "5. Synchronize Breaker" }
];
const correctSequence = ["pre-lube", "cooling", "start-air", "fuel", "breaker"];
let currentStepIndex = 0;
let isSystemStabilized = false;

let sessionLogs = [];

const loginSection = document.getElementById("login-section");
const appSection = document.getElementById("app-section");
const cadetForm = document.getElementById("cadet-form");
const nameInput = document.getElementById("cadet-name");
const nameError = document.getElementById("name-error");
const cadetNameDisplay = document.getElementById("cadet-name-display");
const officerDisplay = document.getElementById("officer-display");

const weatherText = document.getElementById("weather-text");
const weatherRuleBadge = document.getElementById("weather-rule-badge");
const gaugesContainer = document.getElementById("gauges-container");
const verifySystemsBtn = document.getElementById("verify-systems-btn");
const scrambleParamsBtn = document.getElementById("scramble-params-btn");

const sequenceLockBanner = document.getElementById("sequence-lock-banner");
const sequenceButtonsContainer = document.getElementById("sequence-buttons-container");
const terminalLogs = document.getElementById("terminal-logs");
const logCount = document.getElementById("log-count");
const emergencyResetBtn = document.getElementById("emergency-reset-btn");
const switchCadetBtn = document.getElementById("switch-cadet-btn");

const addLog = (text, type = "info") => {
    const timestamp = new Date().toLocaleTimeString('en-GB', { hour12: false });
    sessionLogs.push({ timestamp, text, type });
    renderTerminalLogs();
};

const renderTerminalLogs = () => {
    terminalLogs.innerHTML = sessionLogs
        .map(({ timestamp, text, type }) => `
            <li class="log-item log-${type}">
                <span class="log-time">[${timestamp}]</span>
                <span class="log-msg">${text}</span>
            </li>
        `)
        .join("");

    logCount.innerText = `${sessionLogs.length} events`;
    terminalLogs.scrollTop = terminalLogs.scrollHeight;
};

const fetchWeatherAndAdjustRules = async () => {
    try {
        weatherText.innerText = "Querying live meteorological satellite data...";

        const response = await fetch("https://api.open-meteo.com/v1/forecast?latitude=18.92&longitude=72.83&current_weather=true");

        if (!response.ok) {
            throw new Error(`HTTP error status: ${response.status}`);
        }

        const data = await response.json();
        const seaTemp = data.current_weather.temperature;
        const windSpeed = data.current_weather.windspeed;

        const coreTempGauge = engineParameters.find(param => param.id === "core-temp");

        if (coreTempGauge) {
            if (seaTemp >= 28) {
                coreTempGauge.safeMin = 65;
                coreTempGauge.safeMax = 78;
                weatherRuleBadge.innerText = "High Ambient Heat (65-78°C Safe Zone)";
                weatherRuleBadge.style.background = "rgba(255, 82, 82, 0.2)";
                weatherRuleBadge.style.color = "var(--accent-red)";

                weatherText.innerHTML = `Live Sea Temp: <strong>${seaTemp}°C</strong> (${windSpeed} km/h wind). <em>Warning: High ambient heat! Cooling threshold lowered to 65-78°C.</em>`;
                addLog(`METEOROLOGICAL ADVISORY: Sea temp ${seaTemp}°C exceeds tropical threshold. Core temp safe range adjusted to ${coreTempGauge.safeMin}-${coreTempGauge.safeMax}°C.`, "warning");
            } else {
                coreTempGauge.safeMin = 70;
                coreTempGauge.safeMax = 85;
                weatherRuleBadge.innerText = "Nominal Sea Conditions (70-85°C)";
                weatherText.innerHTML = `Live Sea Temp: <strong>${seaTemp}°C</strong> (${windSpeed} km/h wind). Nominal cooling envelope active.`;
                addLog(`METEOROLOGICAL TELEMETRY: Sea temp ${seaTemp}°C nominal. Cooling safe range standard (${coreTempGauge.safeMin}-${coreTempGauge.safeMax}°C).`, "info");
            }
        }

        renderGauges();
    } catch (error) {
        weatherText.innerText = "Telemetry offline. Operating under standard emergency naval protocols.";
        addLog(`TELEMETRY ADVISORY: Live weather API unavailable (${error.message}). Defaulting to standard safety margins.`, "warning");
        renderGauges();
    }
};

const randomizeParameters = () => {
    engineParameters.forEach(param => {
        if (param.id === "oil-pressure") {
            param.current = Math.floor(Math.random() * 20) + 10;
        } else if (param.id === "core-temp") {
            param.current = Math.floor(Math.random() * 24) + 92;
        } else if (param.id === "voltage") {
            param.current = Math.floor(Math.random() * 80) + 90;
        }
    });
    isSystemStabilized = false;
    updateStabilizationState();
};

const renderGauges = () => {
    gaugesContainer.innerHTML = "";

    engineParameters.forEach((param) => {
        const { id, name, unit, min, max, step, safeMin, safeMax, current, description } = param;

        const isSafe = (current >= safeMin && current <= safeMax);
        const percent = Math.min(100, Math.max(0, ((current - min) / (max - min)) * 100));

        let badgeClass = "badge-danger";
        let statusText = "UNSTABLE";
        let fillColor = "var(--accent-red)";

        if (isSafe) {
            badgeClass = "badge-safe";
            statusText = "STABILIZED";
            fillColor = "var(--accent-green)";
        } else if (current < safeMin) {
            badgeClass = "badge-warning";
            statusText = "TOO LOW";
            fillColor = "var(--accent-yellow)";
        } else {
            badgeClass = "badge-danger";
            statusText = "EXCESSIVE";
            fillColor = "var(--accent-red)";
        }

        const safeRangeText = (safeMin === safeMax) ? `${safeMin} ${unit}` : `${safeMin}-${safeMax} ${unit}`;

        const card = document.createElement("div");
        card.className = `gauge-card ${isSafe ? 'stabilized' : 'unstable'}`;
        card.id = `card-${id}`;

        card.innerHTML = `
            <div class="gauge-top">
                <div class="gauge-meta">
                    <h4>${name}</h4>
                    <p>${description}</p>
                </div>
                <span class="gauge-badge ${badgeClass}" id="badge-${id}">${statusText}</span>
            </div>
            
            <div class="gauge-value-display">
                <span class="current-value" id="val-${id}">${current}</span>
                <span class="unit-label">${unit}</span>
                <span class="safe-target-text">Safe: <span>${safeRangeText}</span></span>
            </div>

            <div class="meter-track">
                <div class="meter-fill" id="meter-${id}" style="width: ${percent}%; background-color: ${fillColor};"></div>
            </div>

            <div class="slider-wrapper">
                <input type="range" id="slider-${id}" min="${min}" max="${max}" step="${step}" value="${current}">
                <div class="slider-labels">
                    <span>${min}${unit}</span>
                    <span>ADJUST VALVE</span>
                    <span>${max}${unit}</span>
                </div>
            </div>
        `;

        const slider = card.querySelector(`#slider-${id}`);
        slider.addEventListener("input", (e) => {
            const updatedValue = Number(e.target.value);
            param.current = updatedValue;

            document.getElementById(`val-${id}`).innerText = updatedValue;

            const updatedPercent = Math.min(100, Math.max(0, ((updatedValue - min) / (max - min)) * 100));
            const updatedSafe = (updatedValue >= param.safeMin && updatedValue <= param.safeMax);
            const meter = document.getElementById(`meter-${id}`);
            const badge = document.getElementById(`badge-${id}`);

            meter.style.width = `${updatedPercent}%`;

            if (updatedSafe) {
                meter.style.backgroundColor = "var(--accent-green)";
                badge.className = "gauge-badge badge-safe";
                badge.innerText = "STABILIZED";
                card.className = "gauge-card stabilized";
            } else if (updatedValue < param.safeMin) {
                meter.style.backgroundColor = "var(--accent-yellow)";
                badge.className = "gauge-badge badge-warning";
                badge.innerText = "TOO LOW";
                card.className = "gauge-card unstable";
            } else {
                meter.style.backgroundColor = "var(--accent-red)";
                badge.className = "gauge-badge badge-danger";
                badge.innerText = "EXCESSIVE";
                card.className = "gauge-card unstable";
            }

            if (isSystemStabilized) {
                isSystemStabilized = false;
                updateStabilizationState();
                addLog(`Telemetry changed on [${name}] to ${updatedValue}${unit}. System re-stabilization required.`, "warning");
            }
        });

        gaugesContainer.appendChild(card);
    });
};

const verifyEngineSystems = () => {
    const unstableGauges = engineParameters.filter(({ current, safeMin, safeMax }) => {
        return current < safeMin || current > safeMax;
    });

    const allSystemsBalanced = engineParameters.every(({ current, safeMin, safeMax }) => {
        return current >= safeMin && current <= safeMax;
    });

    if (allSystemsBalanced) {
        isSystemStabilized = true;
        updateStabilizationState();
        addLog(`VERIFICATION SUCCESS: All ${engineParameters.length} systems verified within optimal safe tolerance. Generator synchronization unlocked!`, "success");
    } else {
        isSystemStabilized = false;
        updateStabilizationState();

        const failureReport = unstableGauges
            .map(g => `${g.name} (${g.current}${g.unit} vs Safe: ${g.safeMin === g.safeMax ? g.safeMin : g.safeMin + '-' + g.safeMax}${g.unit})`)
            .join(", ");

        addLog(`VERIFICATION FAILED: ${unstableGauges.length} parameter(s) out of tolerance: ${failureReport}`, "danger");
    }
};

const updateStabilizationState = () => {
    if (isSystemStabilized) {
        sequenceLockBanner.className = "sequence-status-lock unlocked";
        sequenceLockBanner.innerHTML = "<span>UNLOCKED // System parameters synchronized. Proceed with sequential startup below.</span>";
        renderSequenceButtons();
    } else {
        sequenceLockBanner.className = "sequence-status-lock";
        sequenceLockBanner.innerHTML = "<span>LOCKED // System parameters must be stabilized and verified before synchronization.</span>";
        renderSequenceButtons();
    }
};

const renderSequenceButtons = () => {
    sequenceButtonsContainer.innerHTML = "";

    startupSteps.forEach((step, index) => {
        const btn = document.createElement("button");
        btn.className = "sequence-btn";
        btn.id = `btn-${step.id}`;
        btn.innerText = step.label;

        if (!isSystemStabilized) {
            btn.disabled = true;
        } else if (index < currentStepIndex) {
            btn.classList.add("completed");
            btn.disabled = true;
        }

        btn.addEventListener("click", () => handleSequenceAction(step.id));
        sequenceButtonsContainer.appendChild(btn);
    });
};

const handleSequenceAction = (actionId) => {
    if (!isSystemStabilized) {
        addLog("INTERLOCK REJECT: Cannot engage startup controls while engine parameters are unstabilized!", "danger");
        return;
    }

    const expectedAction = correctSequence[currentStepIndex];

    if (actionId === expectedAction) {
        const stepName = startupSteps.find(s => s.id === actionId)?.label || actionId;
        addLog(`CHECKLIST ENGAGED: [${stepName}] successfully initialized.`, "info");

        currentStepIndex++;
        renderSequenceButtons();

        if (currentStepIndex === correctSequence.length) {
            addLog("CRITICAL SUCCESS: Generator breaker closed and synchronized with ship power grid! Mission Complete.", "success");
            alert("ALL SYSTEMS NOMINAL!\nGenerator synchronized successfully to the ship power grid.");
        }
    } else {
        addLog(`SEQUENCE VIOLATION! Expected step #${currentStepIndex + 1}. Safety interlock tripped! Sequence reset to step 1.`, "danger");
        currentStepIndex = 0;
        renderSequenceButtons();
    }
};

cadetForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const nameValue = nameInput.value.trim();

    if (nameValue.length < 3) {
        nameError.style.display = "block";
        nameInput.focus();
        return;
    }

    nameError.style.display = "none";

    const cadetData = {
        name: nameValue,
        shiftStarted: new Date().toLocaleTimeString(),
        id: "CADET-" + Math.floor(1000 + Math.random() * 9000)
    };

    localStorage.setItem("activeCadet", JSON.stringify(cadetData));
    launchDashboard(cadetData);
});

const launchDashboard = (cadetData) => {
    loginSection.classList.add("hidden");
    appSection.classList.remove("hidden");
    officerDisplay.classList.remove("hidden");

    cadetNameDisplay.innerText = `${cadetData.name} (${cadetData.id})`;

    randomizeParameters();
    renderGauges();
    renderSequenceButtons();
    fetchWeatherAndAdjustRules();

    addLog(`Watch initialized for ${cadetData.name}. Telemetry monitoring online.`, "system");
    addLog(`INITIAL STATUS: Engine parameters are unstabilized. Adjust sliders and execute 'Verify & Lock'.`, "warning");
};

emergencyResetBtn.addEventListener("click", () => {
    currentStepIndex = 0;
    randomizeParameters();
    renderGauges();
    renderSequenceButtons();
    addLog("EMERGENCY TRIP INITIATED: All sequence breakers opened. Parameter drift randomized.", "danger");
});

scrambleParamsBtn.addEventListener("click", () => {
    randomizeParameters();
    renderGauges();
    addLog("TURBULENCE ALERT: Sea conditions caused sudden hydraulic & thermal parameter drift!", "warning");
});

verifySystemsBtn.addEventListener("click", verifyEngineSystems);

switchCadetBtn.addEventListener("click", () => {
    localStorage.removeItem("activeCadet");
    loginSection.classList.remove("hidden");
    appSection.classList.add("hidden");
    officerDisplay.classList.add("hidden");
    nameInput.value = "";
    sessionLogs = [];
    currentStepIndex = 0;
    isSystemStabilized = false;

    transitionOverlay.classList.add("active");
    setTimeout(() => {
        simulatorWrapper.classList.remove("visible");
        mainContainer.classList.remove("reveal");
        landingSection.style.display = "";
        setTimeout(() => {
            transitionOverlay.classList.remove("active");
        }, 300);
    }, 650);
});

window.onload = () => {
    const savedCadetJson = localStorage.getItem("activeCadet");
    if (savedCadetJson) {
        try {
            const savedCadet = JSON.parse(savedCadetJson);
            landingSection.style.display = "none";
            simulatorWrapper.classList.add("visible");
            mainContainer.classList.add("reveal");
            launchDashboard(savedCadet);
        } catch (err) {
            localStorage.removeItem("activeCadet");
        }
    }
};
