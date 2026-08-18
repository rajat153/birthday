/* ==========================================
   SHIVANI'S BIRTHDAY PAGE LOGIC (app.js)
   ========================================== */

// Config & Variables
const TARGET_DATE = new Date(2026, 7, 19, 0, 0, 0).getTime();
// For local testing: if you need to test the transition timer, change this date
let countdownInterval;
let ytPlayer = null;
let isCelebrationUnlocked = false;
let ytPlayerReady = false;
let useLocalAudio = true;

// Rajat's heartfelt letter content
const letterText = `Happy Birthday, meri jaan ❤️

I know I get angry at you sometimes… okay, maybe a little too much sometimes 😂.
But somehow, every single time, you come back, try to understand me, calm me down, and make everything normal again.

You have this special talent of handling me that honestly deserves an award. 😂❤️

I don't know how you manage to stay so patient with me and almost never get angry at me. But I want you to know that I notice it, and I really appreciate you for it.

I don't need a perfect relationship. I just want our relationship — our stupid fights, our random conversations, our laughter, our annoying moments, and all the little things that make us us. ❤️

And maybe one day, instead of just celebrating your birthday with you, I'll be lucky enough to celebrate many, many more birthdays by your side. ❤️

For now, just smile, enjoy your day, and remember...

You're stuck with this software engineer. No uninstall option available. 😂❤️

Happy Birthday, beautiful. 🎂❤️`;

// Initialize Page Elements
document.addEventListener("DOMContentLoaded", () => {
    initCountdown();
    setupEventListeners();
    generateDecorativeHearts();
});

/* ==========================================
   1. COUNTDOWN CONTROLLER
   ========================================== */
function initCountdown() {
    const daysEl = document.getElementById("days");
    const hoursEl = document.getElementById("hours");
    const minutesEl = document.getElementById("minutes");
    const secondsEl = document.getElementById("seconds");

    function updateCountdown() {
        const now = new Date().getTime();
        const difference = TARGET_DATE - now;

        // If the countdown is finished, unlock the page
        if (difference <= 0) {
            clearInterval(countdownInterval);
            unlockCelebration();
            return;
        }

        // Time calculations
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        // Render digits with leading zeros
        daysEl.textContent = String(days).padStart(2, "0");
        hoursEl.textContent = String(hours).padStart(2, "0");
        minutesEl.textContent = String(minutes).padStart(2, "0");
        secondsEl.textContent = String(seconds).padStart(2, "0");
    }

    // Run immediately and start interval
    updateCountdown();
    countdownInterval = setInterval(updateCountdown, 1000);
}

/* ==========================================
   2. UNLOCK CELEBRATION
   ========================================== */
function unlockCelebration() {
    if (isCelebrationUnlocked) return;
    isCelebrationUnlocked = true;

    // Clear countdown interval
    clearInterval(countdownInterval);

    // Update body theme class
    document.body.classList.remove("loading");
    document.body.classList.add("celebrating");

    // GSAP Screen Switch Animation
    const countdownSec = document.getElementById("countdown-section");
    const celebrationSec = document.getElementById("celebration-section");

    gsap.timeline()
        .to(countdownSec, {
            opacity: 0,
            y: -50,
            duration: 0.8,
            onComplete: () => {
                countdownSec.classList.remove("active");
                celebrationSec.classList.add("active");
            }
        })
        .fromTo(celebrationSec, 
            { opacity: 0, y: 50 }, 
            { opacity: 1, y: 0, duration: 1.2, ease: "power2.out" }
        )
        .then(() => {
            // Trigger introductory confetti bursts
            fireworkConfetti();
            // Start spawning floating balloons
            startBalloonsSpawning();
            // Play background music
            playMusic();
        });
}

/* ==========================================
   3. AUDIO PLAYER (YOUTUBE API)
   ========================================== */
// Callback when YouTube Iframe API is ready
window.onYouTubeIframeAPIReady = function() {
    ytPlayer = new YT.Player('youtube-player', {
        height: '200',
        width: '200',
        videoId: 'ETbFRFB3krE', // YouTube Video ID for "Tum Se Hi"
        playerVars: {
            'autoplay': 0,
            'controls': 0,
            'loop': 1,
            'playlist': 'ETbFRFB3krE' // Loops video
        },
        events: {
            'onReady': onPlayerReady
        }
    });
};

function onPlayerReady(event) {
    ytPlayerReady = true;
    // Unmute explicitly to prevent browser overrides
    ytPlayer.unMute();
    
    // In case celebration unlocked before YT Player was loaded
    if (isCelebrationUnlocked && !useLocalAudio) {
        playMusic();
    }
}

function playMusic() {
    if (!isCelebrationUnlocked) return;
    
    const localAudio = document.getElementById("local-audio");
    
    // Try to play local MP3 first
    if (localAudio && (localAudio.src || localAudio.querySelector("source"))) {
        localAudio.play()
            .then(() => {
                console.log("Playing local MP3 audio");
                document.getElementById("music-controller").classList.remove("paused");
                useLocalAudio = true;
            })
            .catch((err) => {
                if (err.name === "NotAllowedError") {
                    console.log("Autoplay blocked by browser policy. Awaiting user interaction.");
                    useLocalAudio = true; // Keep local audio active so page clicks play it
                } else {
                    console.warn("Local MP3 play failed or file missing. Trying YouTube fallback...", err);
                    useLocalAudio = false;
                    playYouTubeMusic();
                }
            });
    } else {
        useLocalAudio = false;
        playYouTubeMusic();
    }
}

function playYouTubeMusic() {
    if (ytPlayerReady && ytPlayer) {
        try {
            ytPlayer.playVideo();
            document.getElementById("music-controller").classList.remove("paused");
            useLocalAudio = false;
        } catch (e) {
            console.error("YouTube play failed. Awaiting user interaction.", e);
        }
    }
}

function togglePlay() {
    const controller = document.getElementById("music-controller");
    const playBtnIcon = document.querySelector("#music-play-btn i");
    const statusText = document.querySelector(".song-status");

    if (useLocalAudio) {
        const localAudio = document.getElementById("local-audio");
        if (localAudio.paused) {
            localAudio.play();
            playBtnIcon.className = "fa-solid fa-pause";
            statusText.textContent = "Playing...";
            controller.classList.remove("paused");
        } else {
            localAudio.pause();
            playBtnIcon.className = "fa-solid fa-play";
            statusText.textContent = "Paused";
            controller.classList.add("paused");
        }
    } else {
        if (!ytPlayerReady || !ytPlayer) return;
        const playerState = ytPlayer.getPlayerState();
        if (playerState === YT.PlayerState.PLAYING) {
            ytPlayer.pauseVideo();
            playBtnIcon.className = "fa-solid fa-play";
            statusText.textContent = "Paused";
            controller.classList.add("paused");
        } else {
            ytPlayer.playVideo();
            playBtnIcon.className = "fa-solid fa-pause";
            statusText.textContent = "Playing...";
            controller.classList.remove("paused");
        }
    }
}

function toggleMute() {
    const muteBtnIcon = document.querySelector("#music-mute-btn i");

    if (useLocalAudio) {
        const localAudio = document.getElementById("local-audio");
        if (localAudio.muted) {
            localAudio.muted = false;
            muteBtnIcon.className = "fa-solid fa-volume-high";
        } else {
            localAudio.muted = true;
            muteBtnIcon.className = "fa-solid fa-volume-xmark";
        }
    } else {
        if (!ytPlayerReady || !ytPlayer) return;
        if (ytPlayer.isMuted()) {
            ytPlayer.unMute();
            muteBtnIcon.className = "fa-solid fa-volume-high";
        } else {
            ytPlayer.mute();
            muteBtnIcon.className = "fa-solid fa-volume-xmark";
        }
    }
}

/* ==========================================
   4. EVENT LISTENERS SETUP
   ========================================== */
function setupEventListeners() {


    // Music Player controls
    document.getElementById("music-play-btn").addEventListener("click", togglePlay);
    document.getElementById("music-mute-btn").addEventListener("click", toggleMute);

    // Make Music Controller Draggable
    const musicController = document.getElementById("music-controller");
    if (musicController) {
        makeElementDraggable(musicController);
    }

    // Interactive Cake Candles
    const candles = document.querySelectorAll(".interactive-candle");
    let blownOutCount = 0;

    candles.forEach((candle) => {
        candle.addEventListener("click", () => {
            if (!candle.classList.contains("blown-out")) {
                candle.classList.add("blown-out");
                blownOutCount++;

                // Light confetti burst for each blown candle
                confetti({
                    particleCount: 30,
                    angle: 90,
                    spread: 45,
                    origin: { y: 0.6 }
                });

                // Check if all candles are blown
                if (blownOutCount === candles.length) {
                    setTimeout(transitionFromCakeToLetter, 1200);
                }
            }
        });
    });

    // Envelope click (Reveal letter)
    const envelope = document.getElementById("envelope");
    const envelopeWrapper = document.getElementById("envelope-wrapper");
    envelope.addEventListener("click", () => {
        if (!envelope.classList.contains("open")) {
            envelope.classList.add("open");
            if (envelopeWrapper) {
                envelopeWrapper.classList.add("opened-state");
            }
            // Pull letter out & type Rajat's message
            setTimeout(() => {
                startLetterTypewriter();
            }, 600);
        }
    });

    // Love Compiler IDE "Run" Button
    const runBtn = document.getElementById("run-love-btn");
    runBtn.addEventListener("click", () => {
        const consoleOutput = document.getElementById("console-output");
        consoleOutput.classList.remove("hidden");
        
        // Disable run button once run to prevent spamming layout issues
        runBtn.disabled = true;
        runBtn.style.opacity = "0.6";
        runBtn.style.cursor = "default";

        // Massive love confetti (hearts & pinks)
        heartsConfettiExplosion();
    });

    // Global interaction fallback for audio play constraints
    const interactionHandler = () => {
        if (isCelebrationUnlocked) {
            if (useLocalAudio) {
                const localAudio = document.getElementById("local-audio");
                if (localAudio && localAudio.paused && !document.getElementById("music-controller").classList.contains("paused")) {
                    localAudio.play()
                        .then(() => {
                            console.log("Local audio played on user interaction");
                            document.body.removeEventListener("click", interactionHandler);
                            document.body.removeEventListener("touchstart", interactionHandler);
                        })
                        .catch((err) => {
                            console.warn("Local audio interaction play failed:", err);
                        });
                }
            } else if (ytPlayerReady && ytPlayer) {
                const playerState = ytPlayer.getPlayerState();
                if (playerState !== YT.PlayerState.PLAYING && !document.getElementById("music-controller").classList.contains("paused")) {
                    ytPlayer.playVideo();
                    document.body.removeEventListener("click", interactionHandler);
                    document.body.removeEventListener("touchstart", interactionHandler);
                }
            }
        }
    };
    document.body.addEventListener("click", interactionHandler);
    document.body.addEventListener("touchstart", interactionHandler);
}

/* ==========================================
   5. TRANSITIONS & TYPOGRAPHIC ANIMATIONS
   ========================================== */
function transitionFromCakeToLetter() {
    const cakeWrapper = document.getElementById("cake-wrapper");
    const envelopeWrapper = document.getElementById("envelope-wrapper");

    // Fade out cake and show envelope
    gsap.timeline()
        .to(cakeWrapper, {
            opacity: 0,
            scale: 0.8,
            duration: 0.6,
            onComplete: () => {
                cakeWrapper.classList.add("fade-out");
                envelopeWrapper.classList.remove("hidden");
            }
        })
        .fromTo(envelopeWrapper,
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 1.0, ease: "back.out(1.5)" }
        )
        .then(() => {
            // Sweet heart fireworks
            confetti({
                particleCount: 50,
                spread: 60,
                origin: { y: 0.8 }
            });
        });
}

function startLetterTypewriter() {
    const targetElement = document.getElementById("typewriter-text");
    let charIndex = 0;
    const speed = 40; // Speed of typewriter typing in milliseconds

    function typeWriter() {
        if (charIndex < letterText.length) {
            targetElement.textContent += letterText.charAt(charIndex);
            charIndex++;
            
            // Auto scroll inside the letter as it types (helpful on mobile)
            const letterEl = document.getElementById("letter");
            letterEl.scrollTop = letterEl.scrollHeight;

            setTimeout(typeWriter, speed);
        } else {
            // Typing complete! Reveal console
            revealLoveConsole();
        }
    }

    typeWriter();
}

function revealLoveConsole() {
    const loveConsole = document.getElementById("love-console-section");
    loveConsole.classList.add("show");

    // Scroll down to display the new IDE console
    setTimeout(() => {
        loveConsole.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 400);
}

/* ==========================================
   6. SPECIAL DECORATIONS & EFFECTS
   ========================================== */
// Generate twinkling star dots and pulsing hearts in background
function generateDecorativeHearts() {
    const card = document.querySelector(".floating-hearts-bg");
    if (!card) return;

    for (let i = 0; i < 15; i++) {
        const star = document.createElement("div");
        star.classList.add("pulsing-star");
        
        const size = Math.random() * 6 + 3;
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${Math.random() * 100}%`;
        star.style.animationDelay = `${Math.random() * 3}s`;
        
        card.appendChild(star);
    }
}

// Spawns floating balloons programmatically
function startBalloonsSpawning() {
    const container = document.getElementById("balloons-container");
    const colors = ["pink", "gold", "red", "lavender"];

    function createBalloon() {
        const balloon = document.createElement("div");
        const color = colors[Math.floor(Math.random() * colors.length)];
        balloon.className = `balloon ${color}`;
        
        // Randomize dimensions & positions
        const scale = Math.random() * 0.4 + 0.8; // between 0.8 and 1.2
        balloon.style.transform = `scale(${scale})`;
        balloon.style.left = `${Math.random() * 90}%`;
        
        // Randomize animation speed
        const duration = Math.random() * 6 + 8; // between 8s and 14s
        balloon.style.animationDuration = `${duration}s`;

        // Create balloon string
        const string = document.createElement("div");
        string.className = "balloon-string";
        balloon.appendChild(string);

        container.appendChild(balloon);

        // Remove balloon after animation completes to avoid memory leak
        setTimeout(() => {
            balloon.remove();
        }, duration * 1000);
    }

    // Spawn 8 balloons initially
    for(let i=0; i<8; i++) {
        setTimeout(createBalloon, Math.random() * 3000);
    }

    // Spawn balloons recurringly
    setInterval(createBalloon, 1800);
}

/* ==========================================
   7. CANVAS CONFETTI EXPLOSIONS
   ========================================== */
function fireworkConfetti() {
    const duration = 5 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 1000 };

    function randomInRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
            return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        // since particles fall down, start a bit higher than random
        confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
        confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
    }, 250);
}

function heartsConfettiExplosion() {
    // Hearts custom shape particle burst
    const end = Date.now() + (3 * 1000);
    const colors = ['#ff4d6d', '#ff758f', '#ffd700', '#ffffff'];

    (function frame() {
        confetti({
            particleCount: 5,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: colors
        });
        confetti({
            particleCount: 5,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: colors
        });

        if (Date.now() < end) {
            requestAnimationFrame(frame);
        }
    }());
}

/* ==========================================
   8. DRAGGABLE ELEMENT UTILITY
   ========================================== */
function makeElementDraggable(element) {
    let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
    let isDragging = false;
    let dragThreshold = 5; // Pixels of movement required to count as dragging
    let startX = 0, startY = 0;

    element.addEventListener("mousedown", dragStart);
    element.addEventListener("touchstart", dragStart, { passive: false });

    function dragStart(e) {
        // Prevent default browser behavior except on buttons inside the element
        if (e.target.tagName === 'BUTTON' || e.target.closest('button')) {
            return;
        }

        // Get coordinates depending on touch or mouse
        const clientX = e.type === "touchstart" ? e.touches[0].clientX : e.clientX;
        const clientY = e.type === "touchstart" ? e.touches[0].clientY : e.clientY;

        startX = clientX;
        startY = clientY;
        isDragging = false;

        // Bounding rect to switch from bottom/right positioning to top/left
        const rect = element.getBoundingClientRect();
        element.style.bottom = "auto";
        element.style.right = "auto";
        element.style.left = rect.left + "px";
        element.style.top = rect.top + "px";

        pos3 = clientX;
        pos4 = clientY;

        if (e.type === "touchstart") {
            document.addEventListener("touchmove", dragMove, { passive: false });
            document.addEventListener("touchend", dragEnd);
        } else {
            document.addEventListener("mousemove", dragMove);
            document.addEventListener("mouseup", dragEnd);
        }
    }

    function dragMove(e) {
        const clientX = e.type === "touchmove" ? e.touches[0].clientX : e.clientX;
        const clientY = e.type === "touchmove" ? e.touches[0].clientY : e.clientY;

        // Check if movement exceeds threshold
        if (!isDragging) {
            const distance = Math.hypot(clientX - startX, clientY - startY);
            if (distance > dragThreshold) {
                isDragging = true;
                element.classList.add("dragging");
            }
        }

        if (isDragging) {
            e.preventDefault(); // Prevent scrolling on touchmove

            pos1 = pos3 - clientX;
            pos2 = pos4 - clientY;
            pos3 = clientX;
            pos4 = clientY;

            // Calculate new position
            let newTop = element.offsetTop - pos2;
            let newLeft = element.offsetLeft - pos1;

            // Constrain inside viewport (with 10px padding)
            const rect = element.getBoundingClientRect();
            const maxLeft = window.innerWidth - rect.width;
            const maxTop = window.innerHeight - rect.height;

            newLeft = Math.max(10, Math.min(newLeft, maxLeft - 10));
            newTop = Math.max(10, Math.min(newTop, maxTop - 10));

            element.style.top = newTop + "px";
            element.style.left = newLeft + "px";
        }
    }

    function dragEnd(e) {
        element.classList.remove("dragging");

        // Remove listeners
        document.removeEventListener("mousemove", dragMove);
        document.removeEventListener("mouseup", dragEnd);
        document.removeEventListener("touchmove", dragMove);
        document.removeEventListener("touchend", dragEnd);
    }
}
