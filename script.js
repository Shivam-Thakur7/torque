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

const enterLandingSimulation = async () => {
    if (!landingSection || landingSection.style.display === "none") return;
    const user = await ensureAccountSession("academy");
    if (!user) return;

    showAcademyPortal();
};

const showAcademyPortal = () => {
    transitionOverlay.classList.add("active");

    setTimeout(() => {
        landingSection.style.display = "none";
        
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

[navCurriculumBtn, navAdmissionsBtn, navModulesBtn, navTelemetryBtn, navLogbookBtn].forEach(btn => {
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
const profileAuthPanel = document.getElementById("profile-auth");
const profileDashboard = document.getElementById("profile-dashboard");
const profileAuthForm = document.getElementById("profile-auth-form");
const profileAuthNameField = document.getElementById("profile-auth-name-field");
const profileAuthNameInput = document.getElementById("profile-auth-name");
const profileAuthEmailInput = document.getElementById("profile-auth-email");
const profileAuthPasswordInput = document.getElementById("profile-auth-password");
const profileAuthMessage = document.getElementById("profile-auth-message");
const profileAuthSubmit = document.getElementById("profile-auth-submit");
const profileAuthTitle = document.getElementById("profile-auth-title");
const profileAuthDescription = document.getElementById("profile-auth-description");
const profileAuthTabs = document.querySelectorAll("[data-auth-mode]");
const profileRoadmapMessage = document.getElementById("profile-roadmap-message");
const idCardPhoto = document.getElementById("id-card-photo");
const idCardName = document.getElementById("id-card-name");
const idCardTitle = document.getElementById("id-card-title");
const navProfileBtn = document.getElementById("nav-profile-btn");
const profileAuthBackBtn = document.getElementById("profile-auth-back");
const profileSignOutBtn = document.getElementById("profile-sign-out-btn");
const downloadIdBtn = document.getElementById("download-id-btn");

const AUTH_TOKEN_KEY = "torqueAuthToken";
const AUTH_USER_KEY = "torqueAuthUser";
const ROADMAP_PROGRESS_KEY = "torque-roadmap-completed";
let profileAuthMode = "login";
let authPurpose = "profile";

const setProfileAuthMessage = (message = "", type = "") => {
    if (!profileAuthMessage) return;
    profileAuthMessage.textContent = message;
    profileAuthMessage.classList.toggle("is-error", type === "error");
    profileAuthMessage.classList.toggle("is-success", type === "success");
};

const setProfileRoadmapMessage = (message = "", type = "") => {
    if (!profileRoadmapMessage) return;
    profileRoadmapMessage.textContent = message;
    profileRoadmapMessage.classList.toggle("hidden", !message);
    profileRoadmapMessage.classList.toggle("is-error", type === "error");
};

const setProfileAuthMode = (mode) => {
    profileAuthMode = mode === "register" ? "register" : "login";
    const isRegistering = profileAuthMode === "register";
    const purposeCopy = {
        profile: {
            loginTitle: "Sign in to your profile",
            loginDescription: "Access your account, saved test scores, and academy rank.",
            registerDescription: "Create an account to save your profile and test results."
        },
        academy: {
            loginTitle: "Sign in to enter the academy",
            loginDescription: "Sign in or create a student account to continue to the academy.",
            registerDescription: "Create a student account, then continue to the academy."
        },
        evaluation: {
            loginTitle: "Sign in to save your results",
            loginDescription: "Sign in or create a student account before starting an evaluation.",
            registerDescription: "Create an account to take evaluations and save your results."
        }
    }[authPurpose];

    if (profileAuthNameField) profileAuthNameField.classList.toggle("hidden", !isRegistering);
    if (profileAuthNameInput) {
        profileAuthNameInput.required = isRegistering;
        profileAuthNameInput.disabled = !isRegistering;
    }
    if (profileAuthPasswordInput) {
        profileAuthPasswordInput.autocomplete = isRegistering ? "new-password" : "current-password";
    }
    if (profileAuthTitle) profileAuthTitle.textContent = isRegistering ? "Create your account" : purposeCopy.loginTitle;
    if (profileAuthDescription) {
        profileAuthDescription.textContent = isRegistering
            ? purposeCopy.registerDescription
            : purposeCopy.loginDescription;
    }
    if (profileAuthSubmit) profileAuthSubmit.textContent = isRegistering ? "Create account" : "Sign in";

    profileAuthTabs.forEach((tab) => {
        const isActive = tab.dataset.authMode === profileAuthMode;
        tab.classList.toggle("active", isActive);
        tab.setAttribute("aria-pressed", String(isActive));
    });

    setProfileAuthMessage();
};

const showProfileAuth = (message = "", messageType = "") => {
    if (profileAuthPanel) profileAuthPanel.classList.remove("hidden");
    if (profileDashboard) profileDashboard.classList.add("hidden");
    setProfileRoadmapMessage();
    setProfileAuthMode("login");
    if (message) setProfileAuthMessage(message, messageType);
};

const showAuthFlow = (purpose, message = "", messageType = "error") => {
    authPurpose = purpose;
    landingSection.style.display = "none";
    simulatorWrapper.classList.add("visible");
    mainContainer.classList.add("reveal");
    profileSection.classList.remove("hidden");
    showProfileAuth(message, messageType);
};

const readAuthResponse = async (response) => {
    let result;
    try {
        result = await response.json();
    } catch {
        throw new Error("The server returned an unreadable response. Please try again.");
    }

    if (!result || typeof result !== "object" || Array.isArray(result)) {
        throw new Error("The server returned an invalid response. Please try again.");
    }

    if (!response.ok) {
        const error = new Error(result.error?.message || result.message || "Authentication failed.");
        error.status = response.status;
        throw error;
    }
    return result;
};

const syncLocalRoadmapProgress = async (user) => {
    const savedProgress = localStorage.getItem(ROADMAP_PROGRESS_KEY);
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!savedProgress || !token) return user;

    let localTopicIds;
    try {
        localTopicIds = JSON.parse(savedProgress);
    } catch {
        throw new Error("Saved roadmap progress could not be read.");
    }
    if (!Array.isArray(localTopicIds)) {
        throw new Error("Saved roadmap progress has an invalid format.");
    }
    localTopicIds = [...new Set(localTopicIds.filter((id) => typeof id === "string"))];
    if (!localTopicIds.length) return user;

    const topicsResponse = await fetch("/api/topics");
    const topicsResult = await readAuthResponse(topicsResponse);
    if (!Array.isArray(topicsResult.data)) {
        throw new Error("The server did not return roadmap topics.");
    }
    const validTopicIds = new Set(topicsResult.data.map((topic) => topic.id));
    const savedAccountIds = Array.isArray(user.completedTopics) ? user.completedTopics : [];
    const mergedTopicIds = [...new Set([
        ...savedAccountIds.filter((id) => validTopicIds.has(id)),
        ...localTopicIds.filter((id) => validTopicIds.has(id))
    ])];
    localStorage.setItem(ROADMAP_PROGRESS_KEY, JSON.stringify(mergedTopicIds));

    const isUnchanged = mergedTopicIds.length === savedAccountIds.length
        && mergedTopicIds.every((id, index) => id === savedAccountIds[index]);
    if (isUnchanged) return user;

    const progressResponse = await fetch("/api/auth/progress", {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ completedTopicIds: mergedTopicIds })
    });
    const result = await readAuthResponse(progressResponse);
    if (!result.user) throw new Error("The server did not return the updated profile.");
    return result.user;
};

const ensureAccountSession = async (purpose) => {
    authPurpose = purpose;
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) {
        showAuthFlow(purpose);
        return null;
    }

    try {
        const response = await fetch("/api/auth/me", {
            headers: { Authorization: `Bearer ${token}` }
        });
        const result = await readAuthResponse(response);
        if (!result.user) throw new Error("The server did not return a profile.");
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(result.user));
        return result.user;
    } catch (error) {
        if (error.status === 401 || error.status === 404) {
            localStorage.removeItem(AUTH_TOKEN_KEY);
            localStorage.removeItem(AUTH_USER_KEY);
            showAuthFlow(purpose, "Your session has expired. Please sign in again.");
        } else {
            showAuthFlow(purpose, error.message || "Unable to verify your session. Please try again.");
        }
        return null;
    }
};

const showProfileDashboard = (user) => {
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    launchDashboard({
        ...user,
        id: user._id || user.id,
        designation: user.role || "student",
        isAuthenticatedAccount: true
    });
};

const showAuthenticatedProfile = async (user) => {
    let profileUser = user;
    let progressWarning = "";
    try {
        profileUser = await syncLocalRoadmapProgress(user);
    } catch (error) {
        console.error("Roadmap progress could not be synced to the account.", error);
        progressWarning = `Roadmap progress could not be synced to your account: ${error.message}`;
    }
    showProfileDashboard(profileUser);
    setProfileRoadmapMessage(progressWarning, progressWarning ? "error" : "");
};

const continueAfterAuthentication = async (user) => {
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    if (authPurpose === "academy") {
        profileSection.classList.add("hidden");
        simulatorWrapper.classList.remove("visible");
        mainContainer.classList.remove("reveal");
        showAcademyPortal();
    } else if (authPurpose === "evaluation") {
        profileSection.classList.add("hidden");
        openEvaluationScreen();
    } else {
        await showAuthenticatedProfile(user);
    }
};

const openProfile = async () => {
    authPurpose = "profile";
    landingSection.style.display = "none";
    simulatorWrapper.classList.add("visible");
    mainContainer.classList.add("reveal");
    profileSection.classList.remove("hidden");
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) {
        showAuthFlow("profile");
        return;
    }
    showProfileAuth("Verifying your saved session...");
    const user = await ensureAccountSession("profile");
    if (user) await showAuthenticatedProfile(user);
};

const returnToAcademy = () => {
    authPurpose = "profile";
    simulatorWrapper.classList.remove("visible");
    mainContainer.classList.remove("reveal");
    profileSection.classList.add("hidden");
    landingSection.style.display = "block";
};

profileAuthTabs.forEach((tab) => {
    tab.addEventListener("click", () => setProfileAuthMode(tab.dataset.authMode));
});

if (profileAuthForm) {
    profileAuthForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const isRegistering = profileAuthMode === "register";
        const payload = {
            email: profileAuthEmailInput.value.trim().toLowerCase(),
            password: profileAuthPasswordInput.value
        };
        if (isRegistering) payload.name = profileAuthNameInput.value.trim();

        profileAuthSubmit.disabled = true;
        profileAuthSubmit.textContent = isRegistering ? "Creating account..." : "Signing in...";
        setProfileAuthMessage("Connecting to TORQUE account services...");

        try {
            const response = await fetch(`/api/auth/${isRegistering ? "register" : "login"}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            const result = await readAuthResponse(response);
            if (!result.token || !result.user) throw new Error("The server returned incomplete account details.");

            localStorage.setItem(AUTH_TOKEN_KEY, result.token);
            await continueAfterAuthentication(result.user);
        } catch (error) {
            setProfileAuthMessage(error.message || "Unable to connect to the account service. Please try again.", "error");
        } finally {
            profileAuthSubmit.disabled = false;
            profileAuthSubmit.textContent = profileAuthMode === "register" ? "Create account" : "Sign in";
        }
    });
}

if (profileAuthBackBtn) profileAuthBackBtn.addEventListener("click", returnToAcademy);

const navBackHomeBtn = document.getElementById("nav-back-home");
if (navBackHomeBtn) navBackHomeBtn.addEventListener("click", returnToAcademy);

if (profileSignOutBtn) {
    profileSignOutBtn.addEventListener("click", () => {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(AUTH_USER_KEY);
        showProfileAuth("You have been signed out.", "success");
    });
}

if (navProfileBtn) navProfileBtn.addEventListener("click", openProfile);

const launchDashboard = (cadetData) => {
    profileSection.classList.remove("hidden");
    if (profileAuthPanel) profileAuthPanel.classList.add("hidden");
    if (profileDashboard) profileDashboard.classList.remove("hidden");
    if (profileSignOutBtn) profileSignOutBtn.classList.toggle("hidden", !cadetData.isAuthenticatedAccount);
    
    const nameStr = cadetData.name || 'UNKNOWN';
    const titleStr = cadetData.designation || 'OPERATOR';
    const idStr = cadetData.id || '--';

    idCardPhoto.src = cadetData.photoUrl || cadetData.profileImage || "assets/logo.png";
    idCardName.innerText = nameStr;
    idCardTitle.innerText = titleStr;

    const dashName = document.getElementById("dash-name");
    const dashTitle = document.getElementById("dash-title");
    const dashId = document.getElementById("dash-id");
    const dashEvalScore = document.getElementById("dash-eval-score");
    const dashEmail = document.getElementById("dash-email");
    const dashRank = document.getElementById("dash-rank");
    const dashLatestScore = document.getElementById("dash-latest-score");
    const dashEvalCount = document.getElementById("dash-eval-count");
    const profileHistoryList = document.getElementById("profile-evaluation-history");
    const stats = cadetData.stats || {};
    const roadmapProgressLabel = document.getElementById("dash-roadmap-progress-label");
    const roadmapProgressBar = document.getElementById("dash-roadmap-progress-bar");
    let localCompletedTopics = [];
    if (!cadetData.isAuthenticatedAccount) {
        try {
            const savedTopics = JSON.parse(localStorage.getItem(ROADMAP_PROGRESS_KEY) || "[]");
            if (Array.isArray(savedTopics)) localCompletedTopics = savedTopics;
        } catch (error) {
            console.error("Saved roadmap progress could not be read.", error);
        }
    }
    const progressTotal = Number.isInteger(stats.totalTopics) ? stats.totalTopics : 50;
    const progressCompleted = cadetData.isAuthenticatedAccount
        ? Number.isInteger(stats.completedTopics)
            ? stats.completedTopics
            : Array.isArray(cadetData.completedTopics) ? cadetData.completedTopics.length : 0
        : localCompletedTopics.length;
    const progressPercent = progressTotal > 0
        ? Math.min(100, Math.round((progressCompleted / progressTotal) * 100))
        : 0;
    const bestScore = cadetData.isAuthenticatedAccount ? stats.bestScore : cadetData.score;
    
    if (dashName) dashName.innerText = nameStr;
    if (dashTitle) dashTitle.innerText = titleStr;
    if (dashId) dashId.innerText = idStr;
    if (dashEmail) {
        dashEmail.innerText = cadetData.email || "";
        dashEmail.classList.toggle("hidden", !cadetData.email);
    }
    if (dashEvalScore) {
        dashEvalScore.innerText = bestScore !== null && bestScore !== undefined ? `${bestScore}%` : "PENDING";
    }
    if (dashLatestScore) {
        const latestScore = cadetData.isAuthenticatedAccount ? stats.latestScore : cadetData.score;
        dashLatestScore.innerText = latestScore !== null && latestScore !== undefined ? `${latestScore}%` : "--";
    }
    if (dashRank) {
        dashRank.innerText = stats.ranking?.position
            ? `#${stats.ranking.position} / ${stats.ranking.total}`
            : "UNRANKED";
    }
    if (dashEvalCount) {
        dashEvalCount.innerText = cadetData.isAuthenticatedAccount
            ? String(stats.completedAssessments || 0)
            : cadetData.score !== undefined ? "1 (LOCAL)" : "0";
    }
    if (roadmapProgressLabel) {
        roadmapProgressLabel.innerText = `${progressCompleted} / ${progressTotal} topics · ${progressPercent}%`;
    }
    if (roadmapProgressBar) {
        roadmapProgressBar.setAttribute("aria-valuenow", String(progressCompleted));
        roadmapProgressBar.setAttribute("aria-valuemax", String(progressTotal));
        const fill = roadmapProgressBar.firstElementChild;
        if (fill) fill.style.width = `${progressPercent}%`;
    }
    if (profileHistoryList) {
        profileHistoryList.replaceChildren();
        const history = cadetData.isAuthenticatedAccount && Array.isArray(cadetData.evaluationHistory)
            ? cadetData.evaluationHistory.slice(0, 5)
            : [];
        if (!history.length) {
            const emptyMessage = document.createElement("li");
            emptyMessage.className = "profile-evaluation-empty";
            emptyMessage.textContent = cadetData.isAuthenticatedAccount
                ? "No saved tests yet. Complete an evaluation to build your record."
                : "Sign in to save test scores and view your academy rank.";
            profileHistoryList.appendChild(emptyMessage);
        } else {
            history.forEach((attempt) => {
                const item = document.createElement("li");
                item.className = "profile-evaluation-item";
                const title = document.createElement("strong");
                const details = document.createElement("span");
                title.textContent = attempt.assessmentTitle || "Maritime assessment";
                const completedAt = attempt.completedAt ? new Date(attempt.completedAt) : null;
                const date = completedAt && !Number.isNaN(completedAt.getTime())
                    ? completedAt.toLocaleDateString()
                    : "Date unavailable";
                details.textContent = `${attempt.score}% · ${attempt.correctAnswers}/${attempt.totalQuestions} · ${date}`;
                item.append(title, details);
                profileHistoryList.appendChild(item);
            });
        }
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

const evalTopicSelect = document.getElementById("eval-topic-select");
const evalProgress = document.getElementById("eval-progress");
const evalRetakeBtn = document.getElementById("eval-retake-btn");
const evalTopicsBtn = document.getElementById("eval-topics-btn");

const evalTopicQuestions = {
    aux: [
        {
            evidence: "ERR: PMP_V_FAIL 0x82",
            question: "Scenario 01: A sudden pressure drop is detected in the auxiliary turbine lube circuit before cranking. Which protocol must be initiated?",
            options: [
                "Override main breaker",
                "Engage secondary lube priming pump",
                "Vent manifold pressure",
                "Isolate thermal coupling"
            ],
            correct: 1
        },
        {
            evidence: "WARN: LCH_SYNC_4X",
            question: "Scenario 02: Generator phase synchronizer fails to lock on the 4th attempt with rapid frequency drift. Immediate required action?",
            options: [
                "Force manual breaker sync",
                "Dump load to battery banks",
                "Abort start sequence and purge",
                "Increase excitation voltage"
            ],
            correct: 2
        },
        {
            evidence: "CRIT: HYDR_LOCK_CYL3",
            question: "Scenario 03: Fluid droplets discharge from cylinder 3 indicator cock during turning gear cycle. What does this indicate?",
            options: [
                "Normal fuel priming condensation",
                "Dangerous hydraulic lock condition; keep cocks open and find leak origin",
                "Air starting manifold overpressure",
                "Governor speed hunting"
            ],
            correct: 1
        },
        {
            evidence: "STAT: SYNCHRO_ROT_CW",
            question: "Scenario 04: Synchroscope needle rotates slowly clockwise towards top center. At what position must the circuit breaker be closed?",
            options: [
                "Exactly at 6 o'clock bottom",
                "At 11 o'clock position (approx. 5° to 10° before 12 o'clock)",
                "When needle stops moving entirely",
                "When frequency reaches 65 Hz"
            ],
            correct: 1
        },
        {
            evidence: "ALRM: REV_POWER_TRIP",
            question: "Scenario 05: Generator Reverse Power Relay trips after paralleling with busbar. What is the fundamental cause?",
            options: [
                "Generator output voltage too high",
                "Prime mover lost speed/fuel and is motoring from the busbar",
                "Busbar voltage phase reversed",
                "Over-excitation of field coils"
            ],
            correct: 1
        },
        {
            evidence: "STAT: BUS_OVERLOAD_92%",
            question: "Scenario 06: Main switchboard load exceeds 90% on a single operating auxiliary generator. What automatic safety mechanism activates?",
            options: [
                "Emergency shutdown of the engine",
                "Preferential trip sheds non-essential loads in stages",
                "Emergency bilge suction valve opens",
                "Shore power breaker automatically engages"
            ],
            correct: 1
        }
    ],
    prop: [
        {
            evidence: "STAT: CORE_TEMP 92C",
            question: "Scenario 01: Cylinder jacket core temperature exceeds nominal 85°C during tropical full-ahead sea transit. Immediate adjustment?",
            options: [
                "Reduce engine load by 50% and inspect cooling loop",
                "Bypass fresh water heat exchanger",
                "Increase fuel oil pump rack index",
                "Engage emergency raw seawater direct injection"
            ],
            correct: 0
        },
        {
            evidence: "ALRM: OWS_15PPM_OVER",
            question: "Scenario 02: Oily Water Separator oil content monitor detects 16.8 ppm in overboard line. Automatic response?",
            options: [
                "Overboard discharge continues with logged warning",
                "3-way solenoid valve switches to recirculate back to bilge holding tank",
                "Chemical dispersant injected into sea chest",
                "Main propulsion engine automatically trips"
            ],
            correct: 1
        },
        {
            evidence: "WARN: SCAV_TEMP_HI 82C",
            question: "Scenario 03: Scavenge air manifold temperature rises rapidly with soot accumulation in cylinder under-piston spaces. Probable hazard?",
            options: [
                "Scavenge fire in progress; reduce speed, cut fuel to affected cylinder, engage fire smothering",
                "Turbocharger compressor surge caused by clean air",
                "Air cooler ice blockage",
                "Steam boiler priming into engine"
            ],
            correct: 0
        },
        {
            evidence: "STAT: HFO_VISC_HI 22cSt",
            question: "Scenario 04: Heavy Fuel Oil viscosity at injector rail reaches 22 cSt (nominal: 12-14 cSt). Immediate corrective action?",
            options: [
                "Increase fuel oil steam/electric heater temperature",
                "Reduce fuel booster pump pressure",
                "Dilute bunker tank with diesel oil",
                "Lower injector nozzle opening pressure"
            ],
            correct: 0
        },
        {
            evidence: "ALRM: PURIF_DESLUDGE_FAIL",
            question: "Scenario 05: HFO centrifugal purifier fails to discharge accumulated sludge during scheduled timer cycle. Primary operational danger?",
            options: [
                "Water seal breaks and unpurified fuel overflows to sludge tank or engine",
                "Main propeller shaft overspeed",
                "Turbocharger bearing failure",
                "Boiler flameout"
            ],
            correct: 0
        },
        {
            evidence: "STAT: STERN_SEAL_TEMP_65C",
            question: "Scenario 06: Aft stern tube bearing temperature is rising rapidly with drop in forward gravity header tank level.",
            options: [
                "Switch to standby gravity tank and inspect aft seal for oil discharge/seawater ingress",
                "Increase propeller shaft RPM to maximum",
                "Stop all stern tube lube oil pumps",
                "Drain the stern tube completely into the sea"
            ],
            correct: 0
        }
    ],
    nav: [
        {
            evidence: "WARN: CPA_BELOW_0.4NM",
            question: "Scenario 01: ARPA radar tracks a target on your starboard bow: CPA 0.3 NM, TCPA 8 mins. As the give-way vessel, what must you do?",
            options: [
                "Maintain course and speed; wait for other vessel to maneuver",
                "Take early and substantial action to alter course to starboard to pass astern",
                "Alter course 2 degrees to port",
                "Reverse engines to full astern immediately"
            ],
            correct: 1
        },
        {
            evidence: "STAT: ECDIS_SAFETY_CONTOUR",
            question: "Scenario 02: ECDIS triggers an anti-grounding audible alarm: current heading vector crosses the 10-meter safety contour in 3 minutes.",
            options: [
                "Silence alarm and maintain autopilot course",
                "Immediately alter course towards deep water and cross-verify depth on echo sounder",
                "Switch ECDIS to standard display mode",
                "Disable GPS antenna input"
            ],
            correct: 1
        },
        {
            evidence: "WARN: RADAR_SEA_CLUTTER",
            question: "Scenario 03: Severe 4-meter sea state obscures small wooden fishing vessel targets within 2 miles of your ship.",
            options: [
                "Increase Anti-Clutter Rain control to maximum",
                "Carefully tune Anti-Clutter Sea until wave speckles break up while small target blips remain visible",
                "Turn gain down to zero",
                "Switch radar antenna to standby"
            ],
            correct: 1
        },
        {
            evidence: "STAT: GYRO_REPEAT_ERR 3.5D",
            question: "Scenario 04: Starboard bridge wing gyro repeater differs by 3.5° from the master gyrocompass reading. Protocol?",
            options: [
                "Ignore difference as normal electronic drift",
                "Re-align repeater with master gyro and record gyro error via celestial or transit azimuth",
                "Steer exclusively with magnetic compass",
                "Turn off master gyrocompass"
            ],
            correct: 1
        },
        {
            evidence: "ALRM: XTE_EXCEEDED 0.8NM",
            question: "Scenario 05: Cross Track Error (XTE) exceeds safe navigation corridor limits during a congested strait transit.",
            options: [
                "Disengage autopilot, engage hand steering, and steer vessel smoothly back onto planned track line",
                "Increase vessel speed to double",
                "Call pilot station to take over",
                "Drop emergency anchor while at 18 knots"
            ],
            correct: 0
        },
        {
            evidence: "STAT: AIS_TARGET_LOST",
            question: "Scenario 06: AIS symbol vanishes from ECDIS screen, but radar echo remains sharp and steady at 2.1 NM range.",
            options: [
                "Assume target vessel has sunk or vanished",
                "Maintain target tracking on ARPA radar and establish visual contact with binoculars",
                "Delete radar target from tracking screen",
                "Broadcast Mayday immediately"
            ],
            correct: 1
        }
    ],
    colregs: [
        {
            evidence: "COLREG: RULE_14_HEAD_ON",
            question: "Scenario 01: Two power-driven vessels are meeting on reciprocal courses involving risk of collision. Rule 14 mandates:",
            options: [
                "Each vessel shall alter her course to starboard to pass on the port side of each other",
                "The vessel with greater draft maintains course while the other alters to port",
                "Both vessels alter course to port",
                "The faster vessel must give way"
            ],
            correct: 0
        },
        {
            evidence: "COLREG: RULE_05_LOOKOUT",
            question: "Scenario 02: Severe fog and rain reduce visibility to 0.5 NM on open waters. What does Rule 5 require?",
            options: [
                "Maintain continuous proper look-out by sight, hearing, radar, and all available means appropriate",
                "Solo officer on watch is sufficient if radar is switched on",
                "Stop vessel completely and wait for daylight",
                "Switch on deck working floodlights"
            ],
            correct: 0
        },
        {
            evidence: "COLREG: RULE_07_RISK",
            question: "Scenario 03: Compass bearing of an approaching vessel on your port bow remains steady at 285° as range decreases from 8 NM to 4 NM.",
            options: [
                "Risk of collision is deemed to exist; prepare for action",
                "No collision risk exists because the bearing is constant",
                "The other vessel is guaranteed to pass safely ahead",
                "Both vessels are on parallel courses"
            ],
            correct: 0
        },
        {
            evidence: "COLREG: RULE_13_OVERTAKING",
            question: "Scenario 04: Your vessel is coming up with another vessel from more than 22.5° abaft her beam. What is your legal duty?",
            options: [
                "You are the overtaking vessel and must keep out of the way of the vessel being overtaken",
                "You are the stand-on vessel because you have greater speed",
                "Sound 1 prolonged blast and force the other vessel to turn",
                "Alter course to cross directly ahead of the other vessel"
            ],
            correct: 0
        },
        {
            evidence: "COLREG: RULE_23_LIGHTS",
            question: "Scenario 05: At night, you observe directly ahead: one white masthead light, one green light, and one red light. What are you seeing?",
            options: [
                "A power-driven vessel meeting you head-on",
                "A sailing vessel seen from astern",
                "A vessel aground in fairway",
                "A pilot boat on station"
            ],
            correct: 0
        },
        {
            evidence: "COLREG: RULE_08_ACTION",
            question: "Scenario 06: Rule 8 dictates that any action taken to avoid collision must be:",
            options: [
                "Positive, made in ample time, and large enough to be readily apparent to another vessel visually or by radar",
                "A succession of small course alterations of 2° each",
                "Taken only after sounding the danger signal 10 times",
                "Full emergency astern engine reversal in all situations"
            ],
            correct: 0
        }
    ],
    safety: [
        {
            evidence: "GMDSS: DISTRESS_CH16",
            question: "Scenario 01: Severe hull breach below waterline; auxiliary bilge pumps flooded; vessel listing heavily and sinking. Protocol?",
            options: [
                "Broadcast a SECURITE safety bulletin on VHF Ch 06",
                "Transmit MAYDAY on VHF Ch 16 and activate GMDSS DSC Channel 70 distress button",
                "Send an email to shipowners requesting advice",
                "Sound three short blasts on ship whistle"
            ],
            correct: 1
        },
        {
            evidence: "EMERG: CO2_PRE_RELEASE",
            question: "Scenario 02: Engine room fire has breached lower plates and is declared uncontainable. Prior to pulling fixed CO2 release levers:",
            options: [
                "Sound CO2 alarm, verify 100% crew evacuation via muster roll, shut fire dampers/ventilation, trip fuel valves, obtain Master's order",
                "Release CO2 immediately to avoid delay, then count personnel",
                "Open all engine room skylights to exhaust smoke",
                "Start sea chest emergency fire pumps"
            ],
            correct: 0
        },
        {
            evidence: "GMDSS: PAN_PAN_CALL",
            question: "Scenario 03: Vessel suffers complete loss of steering gear 40 NM offshore in moderate seas; no immediate danger of sinking. Correct call?",
            options: [
                "Transmit MAYDAY distress call",
                "Transmit PAN-PAN urgency broadcast on VHF Ch 16 and notify coastguard/traffic",
                "Activate 406 MHz EPIRB",
                "Fire red parachute rocket flares"
            ],
            correct: 1
        },
        {
            evidence: "EMERG: ENCLOSED_SPACE",
            question: "Scenario 04: Multi-gas detector inside deep ballast tank reads: Oxygen 18.2%, Combustible LEL 1%. Safe for cadets to enter?",
            options: [
                "Safe because combustible gas LEL is below 5%",
                "NOT safe; Oxygen must be at least 20.9% and toxic gases 0 ppm; require continuous ventilation & signed permit",
                "Safe for up to 15 minutes wearing basic dust mask",
                "Safe if accompanied by deck cadet"
            ],
            correct: 1
        },
        {
            evidence: "EMERG: ABANDON_SHIP",
            question: "Scenario 05: Master sounds the General Emergency Alarm (7 short blasts followed by 1 prolonged blast on ship's whistle). Protocol?",
            options: [
                "Jump directly into sea from bridge wing",
                "Proceed immediately to assigned muster station wearing warm clothing, immersion suit, and lifejacket",
                "Head to engine control room to shut down switchboards",
                "Wait in cabin until personal phone call"
            ],
            correct: 1
        },
        {
            evidence: "GMDSS: EPIRB_TEST",
            question: "Scenario 06: What primary alert does a float-free 406 MHz EPIRB transmit when deployed into the sea?",
            options: [
                "Direct voice broadcast on FM commercial radio",
                "Digitally encoded distress message with MMSI and GPS coordinates to COSPAS-SARSAT satellites",
                "Acoustic underwater pinging for naval submarines only",
                "12 radar blips on 3cm marine radar"
            ],
            correct: 1
        }
    ],
    regs: [
        {
            evidence: "MARPOL: ANNEX_I_DISCHARGE",
            question: "Scenario 01: Under MARPOL Annex I, machinery space bilge discharge overboard outside Special Areas is strictly permitted ONLY when:",
            options: [
                "Vessel is en route, OWS is operational, oil content is strictly under 15 ppm, and 15ppm stopping device is active",
                "Vessel is anchored and oil content is under 100 ppm",
                "Any oil discharge conducted under cover of darkness",
                "Discharge pump is running at high speed"
            ],
            correct: 0
        },
        {
            evidence: "MARPOL: ANNEX_VI_SULFUR",
            question: "Scenario 02: Under MARPOL Annex VI, what is the maximum permissible sulfur content in marine fuel oil used globally outside ECAs?",
            options: [
                "3.50% m/m",
                "1.50% m/m",
                "0.50% m/m (0.10% m/m within Emission Control Areas)",
                "0.01% m/m"
            ],
            correct: 2
        },
        {
            evidence: "LAW: OIL_RECORD_BOOK",
            question: "Scenario 03: Who is legally required to sign each completed operation and page in the official Oil Record Book Part I?",
            options: [
                "Signed by the officer in charge of operation, and each completed page signed by the Master",
                "Signed exclusively by the cadet on watch",
                "Signed only by the harbor pilot during berthing",
                "Signed once per year by the classification surveyor"
            ],
            correct: 0
        },
        {
            evidence: "ISM: SAFETY_SMS",
            question: "Scenario 04: What is the primary statutory role of the Designated Person Ashore (DPA) under the ISM Code?",
            options: [
                "Handling commercial cargo booking rates",
                "Providing a direct link between company executive leadership and ship's crew, monitoring safety and pollution prevention",
                "Inspecting crew luggage for duty-free goods",
                "Purchasing ship food supplies"
            ],
            correct: 1
        },
        {
            evidence: "STCW: WATCHKEEPING_REST",
            question: "Scenario 05: What are the mandatory minimum rest hours for watchkeeping deck and engine cadets under the STCW Convention?",
            options: [
                "Not less than 10 hours in any 24-hour period, and 77 hours in any 7-day period",
                "At least 6 hours per day",
                "8 hours every weekend only",
                "No minimum rest required during port operations"
            ],
            correct: 0
        },
        {
            evidence: "STAB: METACENTRIC_GM",
            question: "Scenario 06: A cargo vessel has a very small positive metacentric height (GM = +0.08m). How will the ship behave in heavy seas?",
            options: [
                "Vessel will be 'stiff' with violent, jerky roll motions",
                "Vessel will be 'tender' with a sluggish, slow roll recovery and high risk of capsizing if cargo shifts",
                "Vessel will plane on top of the water",
                "Propeller will lift completely out of the water"
            ],
            correct: 1
        }
    ]
};

let activeTopicKey = "all";
let currentEvalQuestions = [];
let currentQuestionIndex = 0;
let evalScore = 0;
let evalTimerInterval = null;
let evalTimeLeft = 15;
let isEvaluating = false;

// Topic Selection Buttons
const evalTopicBtns = document.querySelectorAll(".eval-topic-btn");
evalTopicBtns.forEach(btn => {
    btn.addEventListener("click", () => {
        const topicKey = btn.getAttribute("data-topic");
        selectTopicAndStart(topicKey);
    });
});

function selectTopicAndStart(topicKey) {
    activeTopicKey = topicKey;
    if (topicKey === "all") {
        // Collect all questions and pick 10 random
        const allQuestions = [];
        Object.keys(evalTopicQuestions).forEach(k => {
            allQuestions.push(...evalTopicQuestions[k]);
        });
        currentEvalQuestions = allQuestions.sort(() => 0.5 - Math.random()).slice(0, 10);
    } else {
        currentEvalQuestions = evalTopicQuestions[topicKey] || evalTopicQuestions.aux;
    }

    if (evalTopicSelect) {
        evalTopicSelect.classList.add("hidden");
    }
    const qArea = document.getElementById("eval-question-area");
    if (qArea) qArea.classList.remove("hidden");
    if (evalOptionsStack) evalOptionsStack.classList.remove("hidden");

    currentQuestionIndex = 0;
    evalScore = 0;
    isEvaluating = true;
    loadQuestion(currentQuestionIndex);
}

function showTopicSelection() {
    isEvaluating = false;
    clearInterval(evalTimerInterval);
    if (tensionLine) {
        tensionLine.style.width = "0%";
        tensionLine.classList.remove("pulsing");
    }

    if (evalTopicSelect) evalTopicSelect.classList.remove("hidden");
    const qArea = document.getElementById("eval-question-area");
    if (qArea) qArea.classList.add("hidden");
    if (evalOptionsStack) evalOptionsStack.classList.add("hidden");
    if (evalFinalScreen) {
        evalFinalScreen.classList.add("hidden");
        evalFinalScreen.classList.remove("visible");
    }
}

const openEvaluationScreen = () => {
    if (landingSection) landingSection.style.display = "none";
    if (profileSection) profileSection.classList.add("hidden");
    if (simulatorWrapper) simulatorWrapper.classList.add("visible");
    if (mainContainer) mainContainer.classList.add("reveal");
    
    if (evalSection) evalSection.classList.remove("hidden");
    showTopicSelection();
};

async function openEvaluation() {
    const user = await ensureAccountSession("evaluation");
    if (user) openEvaluationScreen();
}

if (navEvalBtn) {
    navEvalBtn.addEventListener("click", (e) => {
        e.preventDefault();
        window.location.hash = "evaluation";
        openEvaluation();
    });
}

if (window.location.hash === "#evaluation") {
    setTimeout(openEvaluation, 300);
}
window.addEventListener("hashchange", () => {
    if (window.location.hash === "#evaluation") {
        openEvaluation();
    }
});

function loadQuestion(index) {
    if (index >= currentEvalQuestions.length) {
        endEvaluation();
        return;
    }
    
    const q = currentEvalQuestions[index];
    if (evalEvidence) evalEvidence.innerText = q.evidence;
    if (evalProgress) evalProgress.innerText = `QUESTION ${index + 1} OF ${currentEvalQuestions.length}`;
    if (evalQuestionText) evalQuestionText.innerText = q.question;
    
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
            handleAnswer(-1); // timeout
        }
    }, 1000);
}

function handleAnswer(selectedIndex) {
    if (!isEvaluating) return;
    clearInterval(evalTimerInterval);
    
    const correctIndex = currentEvalQuestions[currentQuestionIndex].correct;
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
        evalOptions[idx].classList.add("keyboard-focus");
        setTimeout(() => {
            evalOptions[idx].classList.remove("keyboard-focus");
            handleAnswer(idx);
        }, 150);
    }
});

const saveEvaluationAttempt = async (assessmentKey, assessmentTitle, correctAnswers, totalQuestions) => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) throw new Error("Your session has ended. Sign in again to save this result.");

    const response = await fetch("/api/auth/evaluations", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ assessmentKey, assessmentTitle, correctAnswers, totalQuestions })
    });
    const result = await readAuthResponse(response);
    if (!result.user) throw new Error("The server did not return your updated profile.");
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(result.user));
    return result.user;
};

function endEvaluation() {
    isEvaluating = false;
    clearInterval(evalTimerInterval);
    tensionLine.style.width = "0%";
    tensionLine.classList.remove("pulsing");
    
    const qArea = document.getElementById("eval-question-area");
    if (qArea) qArea.classList.add("hidden");
    if (evalOptionsStack) evalOptionsStack.classList.add("hidden");
    
    setTimeout(() => {
        evalFinalScreen.classList.remove("hidden");
        
        setTimeout(() => {
            evalFinalScreen.classList.add("visible");
            const evalFinalScoreDiv = document.getElementById("eval-final-score");
            const total = currentEvalQuestions.length;
            const percentage = Math.round((evalScore / total) * 100);
            
            const savedCadetJson = localStorage.getItem("activeCadet");
            if (savedCadetJson) {
                try {
                    const currentCadet = JSON.parse(savedCadetJson);
                    if (currentCadet.photoUrl) {
                        evalFinalPhoto.src = currentCadet.photoUrl;
                    }
                    currentCadet.score = percentage;
                    localStorage.setItem("activeCadet", JSON.stringify(currentCadet));
                } catch (error) {
                    console.error("Saved local cadet data could not be updated.", error);
                }
            }
            
            if (evalFinalScoreDiv) {
                evalFinalScoreDiv.innerText = `COMPETENCY RATING: ${percentage}% (${evalScore}/${total} CORRECT)`;
            }
            
            const assessmentButton = Array.from(evalTopicBtns)
                .find((button) => button.dataset.topic === activeTopicKey);
            const assessmentTitle = assessmentButton?.querySelector("strong")?.textContent.trim()
                || "Comprehensive Maritime Evaluation";
            const updateVerdict = () => {
                if (percentage >= 85) {
                    evalFinalVerdict.innerText = "STATUS: TIER 1 MARITIME CLEARANCE GRANTED";
                    evalFinalVerdict.className = "eval-final-verdict tier-1-clearance";
                    localStorage.setItem("perfectEvaluation", "true");
                } else {
                    evalFinalVerdict.innerText = "STATUS: REMEDIAL SIMULATION & TRAINING REQUIRED";
                    evalFinalVerdict.className = "eval-final-verdict remedial-action";
                }
            };
            const token = localStorage.getItem(AUTH_TOKEN_KEY);

            typewriterText(token ? "SAVING ASSESSMENT TO YOUR ACCOUNT..." : "SIGN IN AGAIN TO SAVE THIS RESULT TO YOUR PROFILE.", evalFinalLog, async () => {
                if (!token) {
                    updateVerdict();
                    return;
                }
                try {
                    await saveEvaluationAttempt(activeTopicKey, assessmentTitle, evalScore, total);
                    typewriterText("EVALUATION SAVED TO YOUR PROFILE.", evalFinalLog, updateVerdict);
                } catch (error) {
                    console.error("Evaluation result could not be saved.", error);
                    typewriterText(`RESULT NOT SAVED: ${error.message}`, evalFinalLog, updateVerdict);
                }
            });
        }, 600);
    }, 300);
}

function typewriterText(text, element, callback) {
    element.innerText = "";
    let i = 0;
    const speed = 35;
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

if (evalRetakeBtn) {
    evalRetakeBtn.addEventListener("click", () => {
        evalFinalScreen.classList.add("hidden");
        evalFinalScreen.classList.remove("visible");
        selectTopicAndStart(activeTopicKey);
    });
}

if (evalTopicsBtn) {
    evalTopicsBtn.addEventListener("click", () => {
        showTopicSelection();
    });
}

async function closeEvaluation() {
    if (evalSection) evalSection.classList.add("hidden");
    showTopicSelection();
    window.location.hash = "";
    if (simulatorWrapper) simulatorWrapper.classList.remove("visible");
    if (mainContainer) mainContainer.classList.remove("reveal");
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
        try {
            const response = await fetch("/api/auth/me", {
                headers: { Authorization: `Bearer ${token}` }
            });
            const result = await readAuthResponse(response);
            if (!result.user) throw new Error("The server did not return a profile.");
            showProfileDashboard(result.user);
            return;
        } catch (error) {
            if (error.status === 401 || error.status === 404) {
                localStorage.removeItem(AUTH_TOKEN_KEY);
                localStorage.removeItem(AUTH_USER_KEY);
            }
            showAuthFlow("profile", error.message || "Unable to load your saved profile.");
            return;
        }
    }

    const savedCadetJson = localStorage.getItem("activeCadet");
    if (savedCadetJson) {
        try {
            launchDashboard(JSON.parse(savedCadetJson));
        } catch (error) {
            console.error("Saved local cadet data could not be loaded.", error);
            if (landingSection) landingSection.style.display = "";
        }
    } else {
        if (landingSection) landingSection.style.display = "";
    }
}

if (evalReturnBtn) {
    evalReturnBtn.addEventListener("click", closeEvaluation);
}

const evalNavBridgeBtn = document.getElementById("eval-nav-bridge-btn");
if (evalNavBridgeBtn) {
    evalNavBridgeBtn.addEventListener("click", closeEvaluation);
}

const evalNavBrand = document.getElementById("eval-nav-brand");
if (evalNavBrand) {
    evalNavBrand.addEventListener("click", closeEvaluation);
}


