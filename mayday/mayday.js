// ═══════════════════════════════════════════════════════════════
// TORQUE — Oceanic Mayday Protocol Script
// Interactive HUD Timer, GPS Radar Sync, & Voice Protocol Validator
// ═══════════════════════════════════════════════════════════════

let maydayTimerInterval;
let maydayTimeLeft = 60;
const TOTAL_TIME = 60;
const CIRCUMFERENCE = 276.46; // 2 * PI * 44

document.addEventListener("DOMContentLoaded", () => {
    // 1. Ensure Background Video Autoplays
    const bgVideo = document.getElementById("bg-video");
    if (bgVideo) {
        bgVideo.play().catch(err => {
            console.log("Background video autoplay prevented or muted required:", err);
        });
    }

    // 2. Start HUD Countdown Timer
    startMaydayCountdown();

    // 3. Initialize Input Listeners & Voice Analyzer
    setupInputValidation();
    setupGpsSync();
    setupVoiceTranscriptAnalyzer();
    setupFormSubmission();
    setupQuickFillAndReset();
});

function startMaydayCountdown() {
    const timerDisplay = document.getElementById("mayday-timer");
    const progressCircle = document.getElementById("timer-progress-circle");
    const ambientGlow = document.getElementById("ambient-glow");

    maydayTimerInterval = setInterval(() => {
        maydayTimeLeft--;
        
        // Update display text
        const secondsFormatted = maydayTimeLeft < 10 ? `0${maydayTimeLeft}` : maydayTimeLeft;
        if (timerDisplay) {
            timerDisplay.innerText = `00:${secondsFormatted}`;
        }

        // Update Circular SVG Stroke
        if (progressCircle) {
            const offset = CIRCUMFERENCE - (maydayTimeLeft / TOTAL_TIME) * CIRCUMFERENCE;
            progressCircle.style.strokeDashoffset = offset;
        }

        // Warning state when under 20 seconds
        if (maydayTimeLeft <= 20 && maydayTimeLeft > 0) {
            if (timerDisplay) {
                timerDisplay.style.color = "#ff3b30";
                timerDisplay.style.textShadow = "0 0 15px rgba(255, 59, 48, 0.8)";
            }
            if (progressCircle) {
                progressCircle.style.stroke = "#ff3b30";
            }
            if (ambientGlow) {
                ambientGlow.style.opacity = "0.9";
            }
        }

        // Timer Expired / Lockout
        if (maydayTimeLeft <= 0) {
            clearInterval(maydayTimerInterval);
            if (timerDisplay) timerDisplay.innerText = "00:00";
            
            const errorElement = document.getElementById("mayday-error");
            if (errorElement) {
                errorElement.innerText = "CRITICAL: Transmission window expired. Signal lost to atmospheric attenuation.";
            }

            const transmitBtn = document.getElementById("transmit-btn");
            if (transmitBtn) {
                transmitBtn.disabled = true;
                transmitBtn.innerHTML = `<span>GMDSS Transceiver Locked</span>`;
            }
        }
    }, 1000);
}

function setupGpsSync() {
    const fetchBtn = document.getElementById("fetch-gps-btn");
    const coordsInput = document.getElementById("distress-coords");
    const coordsStatus = document.getElementById("coords-status");

    if (!fetchBtn || !coordsInput) return;

    fetchBtn.addEventListener("click", () => {
        const btnText = fetchBtn.querySelector(".gps-btn-text");
        const btnIcon = fetchBtn.querySelector(".gps-btn-icon");

        if (btnText) btnText.innerText = "Acquiring Fix...";
        fetchBtn.style.color = "#ffffff";
        fetchBtn.style.borderColor = "#00d2ff";

        // Simulated High-Precision DGPS Acquisition
        setTimeout(() => {
            const simulatedCoordinates = "LAT: 18° 55' 16.2\" N, LNG: 72° 50' 05.8\" E";
            coordsInput.value = simulatedCoordinates;
            
            if (btnText) btnText.innerText = "DGPS Locked";
            if (btnIcon) btnIcon.innerText = "✓";
            fetchBtn.style.background = "rgba(0, 230, 118, 0.15)";
            fetchBtn.style.borderColor = "rgba(0, 230, 118, 0.5)";
            fetchBtn.style.color = "#00e676";
            fetchBtn.style.pointerEvents = "none";

            // Visual feedback flash on input
            coordsInput.style.borderColor = "#00e676";
            coordsInput.style.boxShadow = "0 0 16px rgba(0, 230, 118, 0.3)";
            
            if (coordsStatus) {
                coordsStatus.innerText = "✓";
                coordsStatus.style.color = "#00e676";
            }
        }, 900);
    });
}

function setupVoiceTranscriptAnalyzer() {
    const transcriptInput = document.getElementById("distress-transcript");
    const badgeCounter = document.getElementById("mayday-badge-counter");
    const countLabel = document.getElementById("mayday-count-label");
    const audioStrip = document.getElementById("audio-wave-strip");

    if (!transcriptInput || !badgeCounter || !countLabel) return;

    let typingTimeout;

    transcriptInput.addEventListener("input", () => {
        const text = transcriptInput.value.toUpperCase();
        const matches = text.match(/\bMAYDAY\b/g) || [];
        const count = matches.length;

        // Activate audio visualizer simulation while typing
        if (audioStrip) {
            audioStrip.classList.add("active");
            clearTimeout(typingTimeout);
            typingTimeout = setTimeout(() => {
                audioStrip.classList.remove("active");
            }, 800);
        }

        // Update badge count
        if (count >= 3) {
            countLabel.innerText = `MAYDAY: ${count}/3 (VALID)`;
            badgeCounter.classList.add("ready");
        } else {
            countLabel.innerText = `MAYDAY: ${count}/3`;
            badgeCounter.classList.remove("ready");
        }
    });
}

function setupInputValidation() {
    const mmsiInput = document.getElementById("distress-mmsi");
    const mmsiStatus = document.getElementById("mmsi-status");

    if (!mmsiInput) return;

    mmsiInput.addEventListener("input", (e) => {
        // Strip non-numeric characters
        mmsiInput.value = mmsiInput.value.replace(/\D/g, "");

        if (mmsiInput.value.length === 9) {
            mmsiInput.style.borderColor = "#00e676";
            if (mmsiStatus) {
                mmsiStatus.innerText = "✓";
                mmsiStatus.style.color = "#00e676";
            }
        } else {
            mmsiInput.style.borderColor = "";
            if (mmsiStatus) {
                mmsiStatus.innerText = "";
            }
        }
    });
}

function setupFormSubmission() {
    const form = document.getElementById("mayday-form");
    if (!form) return;

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const mmsi = document.getElementById("distress-mmsi").value.trim();
        const coords = document.getElementById("distress-coords").value.trim();
        const natureSelect = document.getElementById("distress-nature");
        const natureText = natureSelect.options[natureSelect.selectedIndex].text;
        const transcript = document.getElementById("distress-transcript").value;
        const errorMsg = document.getElementById("mayday-error");

        // 1. MMSI Validation
        if (mmsi.length !== 9 || !/^\d{9}$/.test(mmsi)) {
            errorMsg.innerText = "Protocol Error: Maritime Mobile Service Identity (MMSI) must be exactly 9 numeric digits.";
            document.getElementById("distress-mmsi").focus();
            return;
        }

        // 2. Mayday 3x Requirement Validation
        const matches = (transcript.toUpperCase().match(/\bMAYDAY\b/g) || []);
        if (matches.length < 3) {
            errorMsg.innerText = `ITU Radio Protocol Violation: Distress message must repeat 'MAYDAY' 3 times. Found: ${matches.length}.`;
            document.getElementById("distress-transcript").focus();
            return;
        }

        // 3. Clear Error & Stop Countdown
        errorMsg.innerText = "";
        clearInterval(maydayTimerInterval);

        // 4. Update Telemetry Card Values
        const satCard = document.getElementById("intel-sat");
        if (satCard) {
            satCard.querySelector(".intel-value").innerText = "PACKET TRANSMITTED (ACK)";
            satCard.querySelector(".intel-dot").className = "intel-dot nominal";
        }

        const epirbCard = document.getElementById("intel-epirb");
        if (epirbCard) {
            epirbCard.querySelector(".intel-value").innerText = "BEACON ACTIVATED // 406.025 MHz";
            epirbCard.querySelector(".intel-value").className = "intel-value highlight-cyan";
            epirbCard.querySelector(".intel-dot").className = "intel-dot active-pulse";
        }

        // 5. Render Cinematic Broadcast Success Screen
        const now = new Date();
        const timestampUTC = now.toISOString().replace("T", " ").substring(0, 19) + " UTC";
        const randomAckToken = `ACK-${Math.floor(100000 + Math.random() * 900000)}-MRCC`;

        const maydaySection = document.getElementById("mayday-section");
        maydaySection.innerHTML = `
            <div class="broadcast-success-card">
                <!-- Expanding Radar Wave Animation -->
                <div class="radar-ping-container">
                    <div class="radar-circle"></div>
                    <div class="radar-circle"></div>
                    <div class="radar-circle"></div>
                    <div class="radar-center-beacon">✓</div>
                </div>

                <h2 class="success-title">Broadcast Acknowledged</h2>
                <div class="success-subtitle">Coast Guard Maritime Rescue Coordination Centre En Route</div>

                <div class="dispatch-log-box">
                    <div class="dispatch-item">
                        <span class="dispatch-item-label">DSC Acknowledgment Token</span>
                        <span class="dispatch-item-value highlight-cyan">${randomAckToken}</span>
                    </div>
                    <div class="dispatch-item">
                        <span class="dispatch-item-label">Broadcast Timestamp</span>
                        <span class="dispatch-item-value">${timestampUTC}</span>
                    </div>
                    <div class="dispatch-item">
                        <span class="dispatch-item-label">Vessel MMSI Identity</span>
                        <span class="dispatch-item-value">${mmsi}</span>
                    </div>
                    <div class="dispatch-item">
                        <span class="dispatch-item-label">Reported Nature of Crisis</span>
                        <span class="dispatch-item-value highlight-red">${natureText}</span>
                    </div>
                    <div class="dispatch-item" style="grid-column: 1 / -1;">
                        <span class="dispatch-item-label">Vessel Lock Coordinates</span>
                        <span class="dispatch-item-value highlight-cyan">${coords}</span>
                    </div>
                </div>

                <div class="success-btn-row">
                    <a href="../index.html" class="primary-btn reset-btn" style="text-decoration: none; display: inline-flex;">
                        <span>Return to Bridge</span>
                        <span class="btn-arrow">↗</span>
                    </a>
                    <button onclick="window.location.reload()" class="cadet-back-btn" style="padding: 14px 28px; font-size: 0.95rem;">
                        <span>New Distress Drill</span>
                    </button>
                </div>
            </div>
        `;
    });
}


function setupQuickFillAndReset() {
    const autoFillBtn = document.getElementById("auto-fill-mayday-btn");
    const resetTimerBtn = document.getElementById("reset-timer-btn");
    const mmsiInput = document.getElementById("distress-mmsi");
    const coordsInput = document.getElementById("distress-coords");
    const natureSelect = document.getElementById("distress-nature");
    const transcriptInput = document.getElementById("distress-transcript");
    const badgeCounter = document.getElementById("mayday-badge-counter");
    const countLabel = document.getElementById("mayday-count-label");
    const mmsiStatus = document.getElementById("mmsi-status");
    const coordsStatus = document.getElementById("coords-status");

    if (autoFillBtn) {
        autoFillBtn.addEventListener("click", () => {
            if (mmsiInput) {
                mmsiInput.value = "412890123";
                mmsiInput.style.borderColor = "#00e676";
                if (mmsiStatus) {
                    mmsiStatus.innerText = "✓";
                    mmsiStatus.style.color = "#00e676";
                }
            }
            if (coordsInput) {
                coordsInput.value = "LAT: 18° 55' 16.2\" N, LNG: 72° 50' 05.8\" E";
                coordsInput.style.borderColor = "#00e676";
                if (coordsStatus) {
                    coordsStatus.innerText = "✓";
                    coordsStatus.style.color = "#00e676";
                }
            }
            if (natureSelect) {
                natureSelect.value = "FIRE";
            }
            if (transcriptInput) {
                transcriptInput.value = "MAYDAY MAYDAY MAYDAY THIS IS M/V TORQUE EXPLORER, CALL SIGN WDE4562, MMSI 412890123. POSITION 18 55 NORTH 072 50 EAST. UNCONTAINED AUXILIARY GENERATOR THERMAL FIRE PROGRESSING INTO CASING, SINKING RISK, REQUIRE IMMEDIATE RESCUE ASSISTANCE. 22 SOULS ON BOARD, ABANDONING INTO LIFEBOATS. OVER.";
                
                if (countLabel) countLabel.innerText = "MAYDAY: 3/3 (VALID)";
                if (badgeCounter) badgeCounter.classList.add("ready");
            }

            const errorElement = document.getElementById("mayday-error");
            if (errorElement) errorElement.innerText = "";
        });
    }

    if (resetTimerBtn) {
        resetTimerBtn.addEventListener("click", () => {
            resetMaydayTimer();
        });
    }
}

function resetMaydayTimer() {
    clearInterval(maydayTimerInterval);
    maydayTimeLeft = 60;
    
    const timerDisplay = document.getElementById("mayday-timer");
    const progressCircle = document.getElementById("timer-progress-circle");
    const ambientGlow = document.getElementById("ambient-glow");
    const errorElement = document.getElementById("mayday-error");
    const transmitBtn = document.getElementById("transmit-btn");

    if (timerDisplay) {
        timerDisplay.innerText = "00:60";
        timerDisplay.style.color = "";
        timerDisplay.style.textShadow = "";
    }
    if (progressCircle) {
        progressCircle.style.strokeDashoffset = 0;
        progressCircle.style.stroke = "";
    }
    if (ambientGlow) {
        ambientGlow.style.opacity = "";
    }
    if (errorElement) {
        errorElement.innerText = "";
    }
    if (transmitBtn) {
        transmitBtn.disabled = false;
        transmitBtn.innerHTML = `
            <span class="btn-glow-pulse"></span>
            <span class="btn-text">Transmit Emergency Broadcast</span>
            <span class="btn-icon">⚡</span>
        `;
    }

    startMaydayCountdown();
}
