const landingSection = document.getElementById("landing-section");
const simulatorWrapper = document.getElementById("simulator-wrapper");
const mainContainer = document.getElementById("main-container");
const transitionOverlay = document.getElementById("transition-overlay");

// Hero action triggers
const cadetLoginBtn = document.getElementById("cadet-login-btn");
const engageProtocolBtn = document.getElementById("engage-protocol-btn");
const scrollInitBtn = document.getElementById("scroll-init-btn");
const enterSimBtn = document.getElementById("enter-sim-btn");

const apiWeatherData = document.getElementById("api-weather-data");

const navModulesBtn = document.getElementById("nav-modules-btn");
const navTelemetryBtn = document.getElementById("nav-telemetry-btn");
const navLogbookBtn = document.getElementById("nav-logbook-btn");

const enterLandingSimulation = () => {
    if (!landingSection || landingSection.style.display === "none") return;
    transitionOverlay.classList.add("active");

    setTimeout(() => {
        landingSection.style.display = "none";
        
        // Show Registry Portal instead of simulatorWrapper directly
        const registryPortal = document.getElementById("registry-portal");
        if (registryPortal) {
            registryPortal.classList.remove("hidden");
        }

        setTimeout(() => {
            transitionOverlay.classList.remove("active");
        }, 300);
    }, 650);
};

// Hook up entry buttons
[cadetLoginBtn, engageProtocolBtn, scrollInitBtn, enterSimBtn].forEach(btn => {
    if (btn) btn.addEventListener("click", enterLandingSimulation);
});





// Academic Nav links opening manual or duty portal
const navCurriculumBtn = document.getElementById("nav-curriculum-btn");
const navJournalBtn = document.getElementById("nav-journal-btn");
const navAdmissionsBtn = document.getElementById("nav-admissions-btn");

[navCurriculumBtn, navJournalBtn, navAdmissionsBtn, navModulesBtn, navTelemetryBtn, navLogbookBtn].forEach(btn => {
    if (btn) {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            if (manualModal) manualModal.classList.remove("hidden");
        });
    }
});

// ════════════════════════════════════════════════════════════════════
//  CURRICULUM MODULE CAROUSEL INTERACTION
// ════════════════════════════════════════════════════════════════════
const MODULES_DATA = [
    {
        subtitle: "MODULE 01",
        title: "Auxiliary Systems.",
        desc: "A comprehensive study of marine power generation. Master the principles of vessel energy distribution and engine synchronization within a high-fidelity, interactive environment."
    },
    {
        subtitle: "MODULE 02",
        title: "Vessel Stability.",
        desc: "Precision hydrodynamics and payload displacement analysis. Evaluate ballast distributions and dynamic equilibrium states during oceanic transit."
    },
    {
        subtitle: "MODULE 03",
        title: "Distress Comms.",
        desc: "GMDSS protocol mastery and maritime emergency relays. Execute urgent distress frequencies and emergency bridge synchronization under severe weather conditions."
    }
];

let activeModuleIndex = 0;
const heroSubtitle = document.getElementById("hero-subtitle");
const heroTitle = document.getElementById("hero-title");
const heroDesc = document.getElementById("hero-desc");
const modulePrevBtn = document.getElementById("module-prev-btn");
const moduleNextBtn = document.getElementById("module-next-btn");
const curriculumCards = document.querySelectorAll(".curriculum-card");

const switchModule = (index) => {
    activeModuleIndex = (index + MODULES_DATA.length) % MODULES_DATA.length;
    const data = MODULES_DATA[activeModuleIndex];

    if (heroTitle && heroSubtitle && heroDesc) {
        heroTitle.style.opacity = "0";
        heroTitle.style.transform = "translateY(8px)";
        heroSubtitle.style.opacity = "0";
        heroDesc.style.opacity = "0";

        setTimeout(() => {
            heroSubtitle.textContent = data.subtitle;
            heroTitle.textContent = data.title;
            heroDesc.textContent = data.desc;

            heroSubtitle.style.opacity = "1";
            heroTitle.style.opacity = "1";
            heroTitle.style.transform = "translateY(0)";
            heroDesc.style.opacity = "1";
        }, 180);
    }

    curriculumCards.forEach((card, idx) => {
        if (idx === activeModuleIndex) {
            card.classList.remove("card-inactive");
            card.classList.add("card-active");
        } else {
            card.classList.remove("card-active");
            card.classList.add("card-inactive");
        }
    });
};

if (modulePrevBtn) {
    modulePrevBtn.addEventListener("click", () => switchModule(activeModuleIndex - 1));
}
if (moduleNextBtn) {
    moduleNextBtn.addEventListener("click", () => switchModule(activeModuleIndex + 1));
}

curriculumCards.forEach((card, idx) => {
    card.addEventListener("click", () => switchModule(idx));
});

// Live Weather API fetch for bottom hero data bar
const fetchHeroWeatherTelemetry = async () => {
    if (!apiWeatherData) return;
    try {
        const response = await fetch("https://api.open-meteo.com/v1/forecast?latitude=18.92&longitude=72.83&current_weather=true");
        if (response.ok) {
            const data = await response.json();
            const temp = data.current_weather.temperature;
            const wind = data.current_weather.windspeed;
            apiWeatherData.innerText = `${temp}°C / ${wind}km/h Wind`;
        } else {
            apiWeatherData.innerText = "28°C / 14km/h Wind";
        }
    } catch (err) {
        apiWeatherData.innerText = "28°C / 14km/h Wind";
    }
};

fetchHeroWeatherTelemetry();

// Biometric Capture & Registry Logic
const registryPortal = document.getElementById("registry-portal");
const registryPanel = document.getElementById("registry-panel");
const regNameInput = document.getElementById("reg-name");
const regDesignationSelect = document.getElementById("reg-designation");

const initOpticsBtn = document.getElementById("init-optics-btn");
const ambientShield = document.getElementById("ambient-shield");
const cameraFeed = document.getElementById("camera-feed");
const cameraCanvas = document.getElementById("camera-canvas");
const capturedPhoto = document.getElementById("captured-photo");
const captureBtn = document.getElementById("capture-btn");
const cameraFlash = document.getElementById("camera-flash");
const authWatermark = document.getElementById("auth-watermark");
const wmTime = document.getElementById("wm-time");
const wmId = document.getElementById("wm-id");
const leicaViewfinder = document.getElementById("leica-viewfinder");

let cameraStream = null;

if (initOpticsBtn) {
    initOpticsBtn.addEventListener("click", async () => {
        try {
            cameraStream = await navigator.mediaDevices.getUserMedia({ video: true });
            cameraFeed.srcObject = cameraStream;
            ambientShield.style.opacity = '0';
            setTimeout(() => {
                ambientShield.style.display = 'none';
            }, 2000);
        } catch (err) {
            alert("Camera access is required for academy authorization.");
            console.error("Camera access denied or failed.", err);
        }
    });
}

if (captureBtn) {
    captureBtn.addEventListener("click", () => {
        const name = regNameInput.value.trim();
        const designation = regDesignationSelect.value;
        
        if (!name || !designation) {
            alert("Please provide both your Legal Name and Maritime Designation.");
            return;
        }

        // Trigger flash
        cameraFlash.classList.add("flash-anim");
        
        // Capture photo
        cameraCanvas.width = cameraFeed.videoWidth;
        cameraCanvas.height = cameraFeed.videoHeight;
        const ctx = cameraCanvas.getContext('2d');
        ctx.drawImage(cameraFeed, 0, 0, cameraCanvas.width, cameraCanvas.height);
        
        const photoUrl = cameraCanvas.toDataURL('image/png');
        capturedPhoto.src = photoUrl;
        capturedPhoto.classList.remove("hidden");
        
        // Setup watermark
        const now = new Date();
        const timestamp = `${now.toISOString().slice(0, 10)} ${now.toLocaleTimeString('en-US', {hour12: false})} UTC`;
        wmTime.innerText = timestamp;
        
        const generatedId = "TRQ-" + Math.floor(1000 + Math.random() * 9000);
        wmId.innerText = `${designation.toUpperCase()} // ${name.toUpperCase()} // ${generatedId}`;
        authWatermark.classList.remove("hidden");
        
        // Stop camera tracks
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
        }

        // Trigger "Antigravity" Physical Print transition
        registryPanel.classList.add("auth-success");
        
        // Wait briefly then make it step 2 of animation (expanding to full card on right side)
        setTimeout(() => {
            registryPanel.classList.add("step-2");
        }, 100);

        // Wait for user to admire ID, then enter simulator
        setTimeout(() => {
            transitionOverlay.classList.add("active");
            setTimeout(() => {
                registryPortal.classList.add("hidden");
                
                // Launch simulator / Profile
                const cadetData = { name, id: generatedId, designation, photoUrl };
                localStorage.setItem("activeCadet", JSON.stringify(cadetData));
                simulatorWrapper.classList.add("visible");
                mainContainer.classList.add("reveal");
                launchDashboard(cadetData);
                
                setTimeout(() => {
                    transitionOverlay.classList.remove("active");
                    // reset registry for future
                    registryPanel.classList.remove("auth-success", "step-2");
                    capturedPhoto.classList.add("hidden");
                    authWatermark.classList.add("hidden");
                    ambientShield.style.display = 'flex';
                    ambientShield.style.opacity = '1';
                    cameraFlash.classList.remove("flash-anim");
                    regNameInput.value = '';
                    regDesignationSelect.value = '';
                }, 300);
            }, 650);
        }, 1500);
    });
}

// Live Zulu Clock updater
const zuluClockDisplay = document.getElementById("zulu-clock-display");
const updateZuluClock = () => {
    if (!zuluClockDisplay) return;
    const now = new Date();
    const utcHours = String(now.getUTCHours()).padStart(2, "0");
    const utcMins = String(now.getUTCMinutes()).padStart(2, "0");
    const utcSecs = String(now.getUTCSeconds()).padStart(2, "0");
    zuluClockDisplay.innerText = `${utcHours}:${utcMins}:${utcSecs} UTC`;
};
setInterval(updateZuluClock, 1000);
updateZuluClock();

// Allow double-clicking or pressing Enter / Space to enter simulation
if (landingSection) {
    landingSection.addEventListener("dblclick", enterLandingSimulation);
}

window.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.code === "Space") && landingSection && landingSection.style.display !== "none" && (!manualModal || manualModal.classList.contains("hidden"))) {
        enterLandingSimulation();
    }
});



const profileSection = document.getElementById("profile-section");
const idCardPhoto = document.getElementById("id-card-photo");
const idCardName = document.getElementById("id-card-name");
const idCardTitle = document.getElementById("id-card-title");
const navProfileBtn = document.getElementById("nav-profile-btn");
const downloadIdBtn = document.getElementById("download-id-btn");

if (navProfileBtn) {
    const navBackHomeBtn = document.getElementById("nav-back-home");
    if (navBackHomeBtn) {
        navBackHomeBtn.addEventListener("click", () => {
            simulatorWrapper.classList.remove("visible");
            mainContainer.classList.remove("reveal");
            profileSection.classList.add("hidden");
            landingSection.style.display = "block";
        });
    }

    navProfileBtn.addEventListener("click", () => {
        landingSection.style.display = "none";
        simulatorWrapper.classList.add("visible");
        mainContainer.classList.add("reveal");
        
        const savedCadetJson = localStorage.getItem("activeCadet");
        if (savedCadetJson) {
            try {
                const savedCadet = JSON.parse(savedCadetJson);
                launchDashboard(savedCadet);
            } catch (err) {
                // Ignore
            }
        } else {
            // Show profile without data
            profileSection.classList.remove("hidden");
            idCardName.innerText = "UNAUTHORIZED";
            idCardTitle.innerText = "NO CREDENTIALS FOUND";
            const dashName = document.getElementById("dash-name");
            const dashTitle = document.getElementById("dash-title");
            if (dashName) dashName.innerText = "UNAUTHORIZED";
            if (dashTitle) dashTitle.innerText = "NO CREDENTIALS FOUND";
        }
    });
}

const launchDashboard = (cadetData) => {
    profileSection.classList.remove("hidden");
    
    const nameStr = cadetData.name || 'UNKNOWN';
    const titleStr = cadetData.designation || 'OPERATOR';
    const idStr = cadetData.id || '--';

    if (cadetData.photoUrl) {
        idCardPhoto.src = cadetData.photoUrl;
    }
    idCardName.innerText = nameStr;
    idCardTitle.innerText = titleStr;

    const dashName = document.getElementById("dash-name");
    const dashTitle = document.getElementById("dash-title");
    const dashId = document.getElementById("dash-id");
    const dashEvalScore = document.getElementById("dash-eval-score");
    
    if (dashName) dashName.innerText = nameStr;
    if (dashTitle) dashTitle.innerText = titleStr;
    if (dashId) dashId.innerText = idStr;
    if (dashEvalScore) {
        dashEvalScore.innerText = cadetData.score !== undefined ? `${cadetData.score}%` : 'PENDING';
    }
    
    // Check for perfect score badge
    const hasPerfectScore = localStorage.getItem("perfectEvaluation");
    if (hasPerfectScore && dashName) {
        if (!dashName.querySelector('.badge-perfect')) {
            dashName.innerHTML += '<span class="badge-perfect"></span>';
        }
    }
};

if (downloadIdBtn) {
    downloadIdBtn.addEventListener("click", () => {
        const idCard = document.getElementById("operator-id-card");
        if (idCard && window.html2canvas) {
            html2canvas(idCard, { 
                backgroundColor: null,
                scale: 2 // High quality
            }).then(canvas => {
                const link = document.createElement("a");
                const safeName = idCardName.innerText.replace(/[^a-z0-9]/gi, '_').toLowerCase();
                link.download = `TRQ_ID_${safeName}.png`;
                link.href = canvas.toDataURL("image/png");
                link.click();
            });
        } else if (!window.html2canvas) {
            alert("Error: html2canvas library is not loaded.");
        }
    });
}

/* ==========================================================================
   COMPETENCY ASSESSMENT / EVALUATION LOGIC
   ========================================================================== */

const navEvalBtn = document.getElementById("nav-evaluation-btn");
const evalSection = document.getElementById("evaluation-section");
const evalCard = document.getElementById("eval-card");
const tensionLine = document.getElementById("tension-line");
const evalEvidence = document.getElementById("eval-evidence");
const evalQuestionText = document.getElementById("eval-question-text");
const evalOptionsStack = document.getElementById("eval-options-stack");
const evalOptions = document.querySelectorAll(".eval-option");
const evalFinalScreen = document.getElementById("eval-final-screen");
const evalFinalPhoto = document.getElementById("eval-final-photo");
const evalFinalLog = document.getElementById("eval-final-log");
const evalFinalVerdict = document.getElementById("eval-final-verdict");
const evalReturnBtn = document.getElementById("eval-return-btn");

const evalQuestions = [
    {
        evidence: "ERR: PMP_V_FAIL 0x82",
        question: "Scenario 01: A sudden pressure drop is detected in the port-side auxiliary turbine. Which protocol must be initiated?",
        options: [
            "Override main breaker",
            "Engage secondary lube pump",
            "Vent manifold pressure",
            "Isolate thermal coupling"
        ],
        correct: 1 // index 1 is "Engage secondary lube pump"
    },
    {
        evidence: "WARN: LCH_SYNC_4X",
        question: "Scenario 02: Generator phase synchronizer fails to lock on the 4th attempt. What is the immediate required action?",
        options: [
            "Force manual breaker sync",
            "Dump load to battery banks",
            "Abort start sequence and purge",
            "Increase excitation voltage"
        ],
        correct: 2
    },
    {
        evidence: "STAT: CORE_TEMP 92C",
        question: "Scenario 03: Core temperature exceeds nominal 85°C during tropical operation. Dynamic adjustment fails.",
        options: [
            "Reduce active load by 50%",
            "Bypass heat exchanger",
            "Increase fuel density flow",
            "Engage emergency saltwater cooling"
        ],
        correct: 0
    }
];

let currentQuestionIndex = 0;
let evalScore = 0;
let evalTimerInterval = null;
let evalTimeLeft = 15; // 15 seconds per question
let isEvaluating = false;

if (navEvalBtn) {
    navEvalBtn.addEventListener("click", () => {
        landingSection.style.display = "none";
        profileSection.classList.add("hidden");
        simulatorWrapper.classList.add("visible");
        mainContainer.classList.add("reveal");
        
        evalSection.classList.remove("hidden");
        evalFinalScreen.classList.add("hidden");
        evalFinalScreen.classList.remove("visible");
        evalOptionsStack.style.opacity = "1";
        document.getElementById("eval-question-area").style.opacity = "1";
        evalCard.classList.remove("shrink");
        
        startEvaluation();
    });
}

function startEvaluation() {
    currentQuestionIndex = 0;
    evalScore = 0;
    isEvaluating = true;
    loadQuestion(currentQuestionIndex);
}

function loadQuestion(index) {
    if (index >= evalQuestions.length) {
        endEvaluation();
        return;
    }
    
    const q = evalQuestions[index];
    evalEvidence.innerText = q.evidence;
    evalQuestionText.innerText = q.question;
    
    evalOptions.forEach((btn, i) => {
        btn.querySelector(".opt-text").innerText = q.options[i];
        btn.classList.remove("keyboard-focus");
    });
    
    startTensionTimer();
}

function startTensionTimer() {
    clearInterval(evalTimerInterval);
    evalTimeLeft = 15;
    tensionLine.style.transition = "none";
    tensionLine.style.width = "100%";
    tensionLine.classList.remove("pulsing");
    
    // force reflow
    void tensionLine.offsetWidth;
    
    tensionLine.style.transition = "width 15s linear";
    tensionLine.style.width = "0%";
    
    evalTimerInterval = setInterval(() => {
        evalTimeLeft--;
        if (evalTimeLeft === 3) {
            tensionLine.classList.add("pulsing");
        }
        if (evalTimeLeft <= 0) {
            clearInterval(evalTimerInterval);
            handleAnswer(-1); // -1 means timeout/incorrect
        }
    }, 1000);
}

function handleAnswer(selectedIndex) {
    if (!isEvaluating) return;
    clearInterval(evalTimerInterval);
    
    const correctIndex = evalQuestions[currentQuestionIndex].correct;
    if (selectedIndex === correctIndex) {
        evalScore++;
    }
    
    currentQuestionIndex++;
    loadQuestion(currentQuestionIndex);
}

// Click handling
evalOptions.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
        handleAnswer(idx);
    });
});

// Keyboard handling
document.addEventListener("keydown", (e) => {
    if (!isEvaluating) return;
    const key = e.key;
    if (["1", "2", "3", "4"].includes(key)) {
        const idx = parseInt(key) - 1;
        
        // Add visual flair for a split second
        evalOptions[idx].classList.add("keyboard-focus");
        setTimeout(() => {
            evalOptions[idx].classList.remove("keyboard-focus");
            handleAnswer(idx);
        }, 150);
    }
});

function endEvaluation() {
    isEvaluating = false;
    clearInterval(evalTimerInterval);
    tensionLine.style.width = "0%";
    tensionLine.classList.remove("pulsing");
    
    // Cinematic Finish
    document.getElementById("eval-question-area").style.opacity = "0";
    evalOptionsStack.style.opacity = "0";
    
    setTimeout(() => {
        evalCard.classList.add("shrink");
        evalFinalScreen.classList.remove("hidden");
        
        // Typewriter effect
        setTimeout(() => {
            evalFinalScreen.classList.add("visible");
            const evalFinalScoreDiv = document.getElementById("eval-final-score");
            const percentage = Math.round((evalScore / evalQuestions.length) * 100);
            
            let currentCadet = null;
            const savedCadetJson = localStorage.getItem("activeCadet");
            if (savedCadetJson) {
                try {
                    currentCadet = JSON.parse(savedCadetJson);
                    if (currentCadet.photoUrl) {
                        evalFinalPhoto.src = currentCadet.photoUrl;
                    }
                    // Save score to cadet data
                    currentCadet.score = percentage;
                    localStorage.setItem("activeCadet", JSON.stringify(currentCadet));
                } catch (e) {}
            }
            
            if (evalFinalScoreDiv) {
                evalFinalScoreDiv.innerText = `COMPETENCY RATING: ${percentage}%`;
            }
            
            typewriterText("UPDATING LEDGER... EVALUATION 01 VALIDATED.", evalFinalLog, () => {
                if (percentage >= 90) {
                    evalFinalVerdict.innerText = "STATUS: TIER 1 CLEARANCE GRANTED";
                    evalFinalVerdict.className = "eval-final-verdict tier-1-clearance";
                    localStorage.setItem("perfectEvaluation", "true");
                } else {
                    evalFinalVerdict.innerText = "STATUS: REMEDIAL ACTION REQUIRED";
                    evalFinalVerdict.className = "eval-final-verdict remedial-action";
                }
            });
        }, 800);
    }, 400);
}

function typewriterText(text, element, callback) {
    element.innerText = "";
    let i = 0;
    const speed = 40;
    function type() {
        if (i < text.length) {
            element.innerText += text.charAt(i);
            i++;
            setTimeout(type, speed);
        } else if (callback) {
            setTimeout(callback, 500);
        }
    }
    type();
}

if (evalReturnBtn) {
    evalReturnBtn.addEventListener("click", () => {
        evalSection.classList.add("hidden");
        // Launch dashboard
        const savedCadetJson = localStorage.getItem("activeCadet");
        if (savedCadetJson) {
            try {
                launchDashboard(JSON.parse(savedCadetJson));
            } catch (e) {}
        }
    });
}


