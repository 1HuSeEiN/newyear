const canvas = document.getElementById('galaxy-canvas');
const ctx = canvas.getContext('2d');
let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
});

// 3D Starfield
const stars = Array.from({ length: 160 }, () => ({
    x: (Math.random() - 0.5) * width * 1.5,
    y: (Math.random() - 0.5) * height * 1.5,
    z: Math.random() * 900 + 100,
    size: Math.random() * 2 + 0.6
}));

let mouseX = 0, mouseY = 0;
const constellationLayer = document.getElementById('constellation-layer');

function updateParallax(clientX, clientY) {
    mouseX = (clientX / width - 0.5) * 30;
    mouseY = (clientY / height - 0.5) * 30;
    constellationLayer.style.transform = `translate(${-mouseX * 0.4}px, ${-mouseY * 0.4}px)`;
}

window.addEventListener('mousemove', e => updateParallax(e.clientX, e.clientY));
window.addEventListener('touchmove', e => {
    if (e.touches[0]) updateParallax(e.touches[0].clientX, e.touches[0].clientY);
}, { passive: true });

const particles = [];
const colors = ['#ff5c8a', '#f5d076', '#ffffff', '#38bdf8', '#a855f7'];

function launchFirework(x, y) {
    for (let i = 0; i < 42; i++) {
        const angle = (Math.PI * 2 * i) / 42;
        const speed = Math.random() * 4.5 + 1.5;
        particles.push({
            x, y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            color: colors[Math.floor(Math.random() * colors.length)],
            size: Math.random() * 2.5 + 1.2
        });
    }
}

function triggerFireworks() {
    for (let i = 0; i < 6; i++) {
        setTimeout(() => {
            launchFirework(
                Math.random() * width * 0.8 + width * 0.1,
                Math.random() * height * 0.45 + height * 0.1
            );
        }, i * 200);
    }
}

document.getElementById('fireworks-btn').addEventListener('click', triggerFireworks);

function animateGalaxy() {
    ctx.fillStyle = 'rgba(3, 4, 11, 0.35)';
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;

    for (const s of stars) {
        s.z -= 1.2;
        if (s.z <= 1) s.z = 1000;

        const scale = 350 / s.z;
        const sx = cx + (s.x - mouseX * 4) * scale;
        const sy = cy + (s.y - mouseY * 4) * scale;

        if (sx >= 0 && sx <= width && sy >= 0 && sy <= height) {
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, scale * 0.8)})`;
            ctx.beginPath();
            ctx.arc(sx, sy, s.size * scale * 0.6, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.alpha -= 0.015;
        if (p.alpha <= 0) {
            particles.splice(i, 1);
            continue;
        }
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }

    requestAnimationFrame(animateGalaxy);
}
animateGalaxy();

// Intro Gate
function enterGalaxy() {
    document.getElementById('intro-gate').classList.add('hidden');
    music.play().catch(() => {});
    musicBtn.textContent = '⏸️ إيقاف الأغنية';
    playChime(740);
    setTimeout(drawConstellationPath, 100);
}

// Music
const music = document.getElementById('bg-music');
const musicBtn = document.getElementById('music-btn');
musicBtn.addEventListener('click', () => {
    if (music.paused) {
        music.play().catch(() => {});
        musicBtn.textContent = '⏸️ إيقاف الأغنية';
    } else {
        music.pause();
        musicBtn.textContent = '🎵 تشغيل الأغنية';
    }
});

function drawConstellationPath() {
    const path = document.getElementById('constellation-path');
    const orbs = Array.from(document.querySelectorAll('.star-node .orb-3d'));
    if (!path || orbs.length < 2) return;

    const pts = orbs.map(orb => {
        const r = orb.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });

    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
        const prev = pts[i - 1];
        const curr = pts[i];
        const midX = (prev.x + curr.x) / 2;
        const midY = (prev.y + curr.y) / 2;
        d += ` Q ${prev.x} ${midY}, ${midX} ${midY} T ${curr.x} ${curr.y}`;
    }
    path.setAttribute('d', d);
}

window.addEventListener('resize', drawConstellationPath);
setTimeout(drawConstellationPath, 50);

// 1. Soft Chime Sound (Web Audio)
let audioCtx = null;
function playChime(freq = 660) {
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.4, audioCtx.currentTime + 0.18);
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.26);
    } catch (e) {}
}

// 2. Typewriter Effect for Modals
let typeTimer = null;
function typeModalText(modal) {
    const p = modal.querySelector('p:not(.signature)');
    if (!p) return;
    if (!p.dataset.fullText) p.dataset.fullText = p.textContent.trim();
    const full = p.dataset.fullText;
    clearInterval(typeTimer);
    p.textContent = '';
    let i = 0;
    typeTimer = setInterval(() => {
        p.textContent += full[i] || '';
        i++;
        if (i >= full.length) clearInterval(typeTimer);
    }, 36);
}

// 3. Live 2027 Countdown
let celebrated2027 = false;
function updateCountdown2027() {
    const el = document.getElementById('countdown-2027');
    if (!el) return;
    const target = new Date('2027-01-01T00:00:00');
    const diff = target - new Date();
    if (diff <= 0) {
        el.textContent = '🎆 كل عام وإحنا مع بعض • 2027 🎆';
        if (!celebrated2027) {
            celebrated2027 = true;
            triggerFireworks();
        }
        return;
    }
    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);
    el.textContent = `باقي لـ 2027: ${d}ي ${h}س ${m}د ${s}ث ⏳`;
}
setInterval(updateCountdown2027, 1000);
updateCountdown2027();

// 4. Rotating Love Reasons Ticker
const reasons = [
    'أحب ضحكتكِ اللي تردّ الروح ✨',
    'أحب عيونكِ اللي فيها أماني 👁️',
    'أحب وجودكِ معي من 6 ديسمبر 2025 ❤️',
    'أحب أناقتكِ وتفاصيلكِ الحلوة 🌹',
    '2027 بتكون سنتنا الأحلى بإذن الله 🎆'
];
let reasonIdx = 0;
setInterval(() => {
    const ticker = document.getElementById('love-ticker');
    if (!ticker) return;
    ticker.style.opacity = '0';
    setTimeout(() => {
        reasonIdx = (reasonIdx + 1) % reasons.length;
        ticker.textContent = reasons[reasonIdx];
        ticker.style.opacity = '1';
    }, 350);
}, 3800);

const sigDataImg = new Image();
if (typeof SIGNATURE_DATA_URL !== 'undefined') sigDataImg.src = SIGNATURE_DATA_URL;
const batoolPhotoImg = new Image();
if (typeof BATOOL_PHOTO_URL !== 'undefined') batoolPhotoImg.src = BATOOL_PHOTO_URL;

// 5. Download Souvenir Card (Synchronous for mobile browsers)
function downloadSouvenir() {
    const c = document.createElement('canvas');
    c.width = 1080;
    c.height = 1350;
    const g = c.getContext('2d');

    const grad = g.createLinearGradient(0, 0, 0, 1350);
    grad.addColorStop(0, '#090d24');
    grad.addColorStop(1, '#1a0b1c');
    g.fillStyle = grad;
    g.fillRect(0, 0, 1080, 1350);

    for (let i = 0; i < 120; i++) {
        g.fillStyle = 'rgba(255,255,255,0.7)';
        g.beginPath();
        g.arc(Math.random() * 1080, Math.random() * 1350, Math.random() * 2.5, 0, Math.PI * 2);
        g.fill();
    }

    g.strokeStyle = '#f5d076';
    g.lineWidth = 6;
    g.strokeRect(50, 50, 980, 1250);

    const hasPhoto = batoolPhotoImg.complete && batoolPhotoImg.naturalWidth > 0;
    if (hasPhoto) {
        const iw = batoolPhotoImg.naturalWidth;
        const ih = batoolPhotoImg.naturalHeight;
        const sSize = Math.min(iw, ih);
        const sx = (iw - sSize) / 2;
        const sy = (ih - sSize) / 2;

        g.save();
        g.beginPath();
        g.arc(540, 310, 165, 0, Math.PI * 2);
        g.closePath();
        g.clip();
        g.drawImage(batoolPhotoImg, sx, sy, sSize, sSize, 375, 145, 330, 330);
        g.restore();

        g.strokeStyle = '#f5d076';
        g.lineWidth = 8;
        g.beginPath();
        g.arc(540, 310, 169, 0, Math.PI * 2);
        g.stroke();
    }

    g.textAlign = 'center';
    g.fillStyle = '#f5d076';
    g.font = 'bold 74px Cairo, sans-serif';
    g.fillText('حسين & بتول', 540, hasPhoto ? 590 : 480);

    g.fillStyle = '#ff5c8a';
    g.font = 'bold 46px Cairo, sans-serif';
    g.fillText('معاً منذ 6 ديسمبر 2025 ➔ 2027', 540, hasPhoto ? 685 : 590);

    g.fillStyle = '#f8fafc';
    g.font = '38px Cairo, sans-serif';
    g.fillText('كل عام وإحنا مع بعض يا أجمل ما في حياتي ❤️', 540, hasPhoto ? 790 : 720);

    if (sigDataImg.complete && sigDataImg.naturalWidth > 0) {
        g.drawImage(sigDataImg, 340, hasPhoto ? 860 : 860, 400, 180);
    } else {
        g.fillStyle = '#f5d076';
        g.font = '92px "Great Vibes", cursive';
        g.fillText('Hussein', 540, 960);
    }

    g.fillStyle = '#94a3b8';
    g.font = '30px Cairo, sans-serif';
    g.fillText('ذكرى ليلة رأس السنة 2027 ✨', 540, 1180);

    try {
        const url = c.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = 'Hussein-Batool-2027.png';
        link.href = url;
        document.body.appendChild(link);
        link.click();
        link.remove();
        playChime(880);
    } catch (err) {
        alert('تعذر الحفظ التلقائي، يمكنكِ أخذ لقطة شاشة للبطاقة ❤️');
    }
}

// 6. Sparkle Touch Anywhere
function spawnSparkles(x, y) {
    for (let i = 0; i < 8; i++) {
        particles.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 3,
            vy: (Math.random() - 0.5) * 3,
            alpha: 1,
            color: i % 2 === 0 ? '#f5d076' : '#ff5c8a',
            size: Math.random() * 2.2 + 1
        });
    }
}
window.addEventListener('pointerdown', e => {
    spawnSparkles(e.clientX, e.clientY);
});

// 7. Wish Upon a Star (Shooting Star)
function spawnShootingStar() {
    const star = document.createElement('div');
    star.textContent = '🌠';
    star.style.cssText = `
        position: fixed;
        top: ${Math.random() * 40 + 15}%;
        left: -40px;
        font-size: 1.8rem;
        z-index: 18;
        cursor: pointer;
        filter: drop-shadow(0 0 12px #f5d076);
        transition: transform 4.5s linear, left 4.5s linear, top 4.5s linear;
    `;
    document.body.appendChild(star);

    requestAnimationFrame(() => {
        star.style.left = '110%';
        star.style.top = `${Math.random() * 40 + 35}%`;
    });

    star.onclick = () => {
        playChime(920);
        spawnSparkles(star.getBoundingClientRect().left, star.getBoundingClientRect().top);
        const ticker = document.getElementById('love-ticker');
        if (ticker) ticker.textContent = 'تمنّي أمنية لـ 2027.. وإن شاء الله تتحقق لكِ ❤️✨';
        star.remove();
    };

    setTimeout(() => star.remove(), 4600);
}
setInterval(spawnShootingStar, 12000);
function updateLoveStats() {
    const start = new Date('2025-12-06T00:00:00');
    const now = new Date();
    const diffMs = Math.max(0, now - start);
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const daysEl = document.getElementById('days-count');
    const hoursEl = document.getElementById('hours-count');
    if (daysEl) daysEl.textContent = days.toLocaleString('en-US');
    if (hoursEl) hoursEl.textContent = hours.toLocaleString('en-US');
}
updateLoveStats();
const planetOrder = ['modal-start', 'modal-batool', 'modal-year', 'modal-details', 'modal-promises', 'modal-2027'];
let unlockedIndex = 0;

function updateLocks() {
    document.querySelectorAll('.star-node').forEach(node => {
        const idx = planetOrder.indexOf(node.dataset.modal);
        node.classList.remove('locked', 'current');
        if (idx > unlockedIndex) {
            node.classList.add('locked');
        } else if (idx === unlockedIndex) {
            node.classList.add('current');
        }
    });
}
updateLocks();

function unlockNext(currentModalId) {
    const idx = planetOrder.indexOf(currentModalId);
    if (idx >= unlockedIndex && idx + 1 < planetOrder.length) {
        unlockedIndex = idx + 1;
        updateLocks();
    }
}

// Modals with Warp Animation & Lock Check
document.querySelectorAll('.star-node').forEach(node => {
    node.addEventListener('click', () => {
        const idx = planetOrder.indexOf(node.dataset.modal);
        if (idx > unlockedIndex) {
            node.animate([
                { transform: 'translate(-50%, -50%) translateX(0)' },
                { transform: 'translate(-50%, -50%) translateX(-6px)' },
                { transform: 'translate(-50%, -50%) translateX(6px)' },
                { transform: 'translate(-50%, -50%) translateX(0)' }
            ], { duration: 280 });
            return;
        }

        node.classList.add('warping');
        playChime(620);
        const rect = node.getBoundingClientRect();
        launchFirework(rect.left + rect.width / 2, rect.top + rect.height / 2);

        setTimeout(() => {
            node.classList.remove('warping');
            closeModals();
            const modal = document.getElementById(node.dataset.modal);
            modal.classList.remove('hidden');
            typeModalText(modal);
        }, 320);
    });
});

function closeModals() {
    document.querySelectorAll('.space-modal').forEach(m => m.classList.add('hidden'));
}

function flyComet(fromEl, toEl, onDone) {
    if (!fromEl || !toEl) {
        if (onDone) onDone();
        return;
    }
    const r1 = fromEl.getBoundingClientRect();
    const r2 = toEl.getBoundingClientRect();
    const x1 = r1.left + r1.width / 2;
    const y1 = r1.top + r1.height / 2;
    const x2 = r2.left + r2.width / 2;
    const y2 = r2.top + r2.height / 2;

    const start = performance.now();
    const duration = 550;

    function step(now) {
        const t = Math.min(1, (now - start) / duration);
        const ease = 1 - Math.pow(1 - t, 3);
        const cx = x1 + (x2 - x1) * ease;
        const cy = y1 + (y2 - y1) * ease;

        // Spawn golden trail particle
        particles.push({
            x: cx,
            y: cy,
            vx: (Math.random() - 0.5) * 1.2,
            vy: (Math.random() - 0.5) * 1.2,
            alpha: 1,
            color: '#f5d076',
            size: Math.random() * 2.5 + 1.5
        });

        if (t < 1) {
            requestAnimationFrame(step);
        } else {
            launchFirework(x2, y2);
            if (onDone) onDone();
        }
    }
    requestAnimationFrame(step);
}

function nextPlanet(nextModalId) {
    const nextIdx = planetOrder.indexOf(nextModalId);
    const prevIdx = Math.max(0, nextIdx - 1);
    const fromOrb = document.querySelector(`.star-node[data-modal="${planetOrder[prevIdx]}"] .orb-3d`);
    const toOrb = document.querySelector(`.star-node[data-modal="${nextModalId}"] .orb-3d`);

    if (nextIdx > unlockedIndex) {
        unlockedIndex = nextIdx;
        updateLocks();
    }
    closeModals();

    flyComet(fromOrb, toOrb, () => {
        playChime(780);
        const modal = document.getElementById(nextModalId);
        modal.classList.remove('hidden');
        typeModalText(modal);
    });
}

// Catch Shooting Stars Game
const arena = document.getElementById('catch-arena');
const player = document.getElementById('catch-player');
const catchScoreEl = document.getElementById('catch-score');
const catchMsg = document.getElementById('catch-msg');
let catchActive = false;
let catchScore = 0;
let spawnTimer = null;

function movePlayer(clientX) {
    const rect = arena.getBoundingClientRect();
    let x = clientX - rect.left;
    x = Math.max(20, Math.min(rect.width - 20, x));
    player.style.left = `${x}px`;
}

arena.addEventListener('mousemove', e => { if (catchActive) movePlayer(e.clientX); });
arena.addEventListener('touchstart', e => {
    if (catchActive && e.touches[0]) movePlayer(e.touches[0].clientX);
}, { passive: true });
arena.addEventListener('touchmove', e => {
    if (catchActive && e.touches[0]) movePlayer(e.touches[0].clientX);
}, { passive: true });

function stopCatch() {
    catchActive = false;
    clearInterval(spawnTimer);
}

document.getElementById('start-catch-btn').addEventListener('click', () => {
    if (catchActive) return;
    catchScore = 0;
    catchActive = true;
    catchScoreEl.textContent = '0';
    catchMsg.textContent = '';

    spawnTimer = setInterval(() => {
        if (!catchActive) return;
        const item = document.createElement('div');
        item.className = 'catch-item';
        item.textContent = Math.random() > 0.4 ? '🌠' : '💖';
        item.style.left = `${Math.random() * (arena.clientWidth - 30) + 15}px`;
        arena.appendChild(item);

        let y = -20;
        const speed = Math.random() * 2.2 + 2.2;
        const fall = setInterval(() => {
            if (!catchActive) {
                clearInterval(fall);
                item.remove();
                return;
            }
            y += speed;
            item.style.top = `${y}px`;
            const pRect = player.getBoundingClientRect();
            const iRect = item.getBoundingClientRect();
            if (
                iRect.bottom >= pRect.top &&
                iRect.top <= pRect.bottom &&
                iRect.right >= pRect.left &&
                iRect.left <= pRect.right
            ) {
                catchScore++;
                catchScoreEl.textContent = catchScore;
                clearInterval(fall);
                item.remove();
                if (catchScore >= 10) {
                    stopCatch();
                    unlockNext('modal-catch');
                    catchMsg.textContent = '🎉 أحسنتِ يا نجمتي! انفتح كوكب تحدي الكواكب 🛸';
                    triggerFireworks();
                }
            } else if (y > arena.clientHeight) {
                clearInterval(fall);
                item.remove();
            }
        }, 16);
    }, 450);
});

// Memory Planets Game
const memIcons = ['🪐', '🌠', '💖', '🎆'];
function initMemory() {
    const grid = document.getElementById('memory-grid');
    const msg = document.getElementById('mem-msg');
    const pairsEl = document.getElementById('mem-pairs');
    grid.innerHTML = '';
    msg.textContent = '';
    pairsEl.textContent = '0';

    let flipped = [];
    let matched = 0;
    let lock = false;

    [...memIcons, ...memIcons].sort(() => Math.random() - 0.5).forEach(icon => {
        const card = document.createElement('div');
        card.className = 'mem-card';
        card.dataset.icon = icon;
        card.textContent = '🌌';
        card.onclick = () => {
            if (lock || card.classList.contains('flipped') || card.classList.contains('matched')) return;
            card.classList.add('flipped');
            card.textContent = icon;
            flipped.push(card);

            if (flipped.length === 2) {
                const [a, b] = flipped;
                if (a.dataset.icon === b.dataset.icon) {
                    a.classList.add('matched');
                    b.classList.add('matched');
                    matched++;
                    pairsEl.textContent = matched;
                    flipped = [];
                    if (matched === memIcons.length) {
                        unlockNext('modal-memory');
                        msg.textContent = '🎉 فزتِ! انفتحت بوابة 2027 🎆';
                        triggerFireworks();
                    }
                } else {
                    lock = true;
                    setTimeout(() => {
                        a.classList.remove('flipped');
                        b.classList.remove('flipped');
                        a.textContent = '🌌';
                        b.textContent = '🌌';
                        flipped = [];
                        lock = false;
                    }, 650);
                }
            }
        };
        grid.appendChild(card);
    });
}
