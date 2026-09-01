let maydayTimerInterval;
let maydayTimeLeft = 60;

window.onload = () => {
    const timerDisplay = document.getElementById("mayday-timer");

    maydayTimerInterval = setInterval(() => {
        maydayTimeLeft--;
        timerDisplay.innerText = `00:${maydayTimeLeft < 10 ? '0' : ''}${maydayTimeLeft}`;
        
        // Timer turn red/warning state when under 15 seconds
        if (maydayTimeLeft <= 15) {
            timerDisplay.style.color = "#ff9e9e";
        }

        if (maydayTimeLeft <= 0) {
            clearInterval(maydayTimerInterval);
            document.getElementById("mayday-error").innerText = "Transmission window closed.";
            const btn = document.querySelector(".primary-btn");
            btn.disabled = true;
            btn.innerText = "System Locked";
        }
    }, 1000);
};

// Fetch GPS Feature
document.getElementById("fetch-gps-btn").addEventListener("click", () => {
    const coordsInput = document.getElementById("distress-coords");
    const fetchBtn = document.getElementById("fetch-gps-btn");

    fetchBtn.innerText = "Syncing...";
    fetchBtn.style.color = "#ffffff";

    setTimeout(() => {
        coordsInput.value = "LAT: 18.921°N, LNG: 72.834°E";
        fetchBtn.innerText = "Synced";
        fetchBtn.style.pointerEvents = "none"; 
        
        // Soft white flash effect
        coordsInput.style.backgroundColor = "rgba(255, 255, 255, 0.5)";
        setTimeout(() => {
            coordsInput.style.backgroundColor = "rgba(255, 255, 255, 0.15)";
        }, 500);
    }, 1200);
});

// Form Validation
document.getElementById("mayday-form").addEventListener("submit", (e) => {
    e.preventDefault();

    const mmsi = document.getElementById("distress-mmsi").value;
    const coords = document.getElementById("distress-coords").value;
    const transcript = document.getElementById("distress-transcript").value;
    const errorMsg = document.getElementById("mayday-error");

    const transcriptUpper = transcript.toUpperCase();
    const maydayCount = (transcriptUpper.match(/MAYDAY/g) || []).length;

    if (mmsi.length !== 9) {
        errorMsg.innerText = "MMSI must be exactly 9 digits.";
        return;
    }

    if (maydayCount < 3) {
        errorMsg.innerText = `Protocol requires 'MAYDAY' x3 (Found: ${maydayCount}).`;
        return;
    }

    // Success State
    clearInterval(maydayTimerInterval);
    errorMsg.innerText = "";
    
    document.getElementById("mayday-section").innerHTML = `
        <div style="text-align: center; padding: 40px 10px;">
            <h2 style="font-weight: 600; font-size: 28px; margin-bottom: 10px; color: #f7dca4;">Broadcast Successful</h2>
            <p style="font-weight: 300; font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
                Coast Guard acknowledged.<br>
                Rescue dispatch en route to <br><strong>${coords}</strong>
            </p>
            <button onclick="window.location.reload()" class="primary-btn" style="width: auto; padding: 12px 30px;">Return to Dashboard</button>
        </div>
    `;
});