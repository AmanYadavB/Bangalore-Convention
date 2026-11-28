// Shared helpers for all pages.

// ---- Theme ----
// Keep the chosen theme for the life of the current tab (survives page
// navigation within the tab), and reset to the white default ("daylight")
// when the tab is closed and reopened.
let activeTheme = sessionStorage.getItem("bc_tab_theme") || "daylight";

function currentTheme() {
  return activeTheme;
}

// Mirrors the --bg values in style.css for each theme. Kept in sync manually
// since the browser chrome color can't read CSS custom properties itself.
const THEME_COLORS = {
  daylight: "#f5f7fc",
  midnight: "#0b0f1a",
  christmas: "#0e1d15",
  "christmas-day": "#fffaf3",
  doomsday: "#080d0a",
  "doomsday-day": "#f3f6f4",
};
const THEME_ORDER = ["daylight", "midnight", "christmas", "christmas-day", "doomsday", "doomsday-day"];
const THEME_HINTS = {
  daylight: "\uD83C\uDF19",
  midnight: "\u2600\uFE0F",
  christmas: "\u2600\uFE0F",
  "christmas-day": "\uD83C\uDF19",
  doomsday: "\u2600\uFE0F",
  "doomsday-day": "\uD83C\uDF19",
};

function isChristmasTheme(name) {
  return name === "christmas" || name === "christmas-day";
}

function isDoomsdayTheme(name) {
  return name === "doomsday" || name === "doomsday-day";
}

function isDoomsdaySeason() {
  const host = window.location.hostname || "";
  const isStagingOrLocal =
    host === "bangalore-convention-staging.amankumaryadavasasmd.workers.dev" ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    window.location.protocol === "file:";
  if (isStagingOrLocal) return true;
  // Production window: Nov 20 through Jan 2 (after Dec 10, shown only if user declines Christmas)
  const now = new Date();
  const m = now.getMonth();
  const d = now.getDate();
  return (m === 10 && d >= 20) || m === 11 || (m === 0 && d <= 2);
}

function isChristmasSeason() {
  const host = window.location.hostname || "";
  const isStagingOrLocal =
    host === "bangalore-convention-staging.amankumaryadavasasmd.workers.dev" ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    window.location.protocol === "file:";
  if (isStagingOrLocal) return true;
  // Production window: Dec 10 through Jan 2 (inclusive)
  const now = new Date();
  const m = now.getMonth();
  const d = now.getDate();
  return (m === 11 && d >= 10) || (m === 0 && d <= 2);
}

function syncChristmasEffects(name) {
  if (!document.body) return;
  let canvas = document.getElementById("xmasSnow");
  if (isChristmasTheme(name)) {
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "xmasSnow";
      canvas.className = "xmas-snow";
      canvas.setAttribute("aria-hidden", "true");
      document.body.prepend(canvas);
      const ctx = canvas.getContext("2d");
      const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
      resize();
      addEventListener("resize", resize);
      const objects = ["\u2744", "\uD83C\uDF84", "\uD83C\uDF81", "\u2B50", "\uD83D\uDD14"];
      const flakes = Array.from({ length: 36 }, (_, i) => ({
        x: Math.random() * canvas.width, y: Math.random() * canvas.height,
        r: Math.random() * 1.3 + 0.9, vy: Math.random() * 0.5 + 0.35,
        vx: Math.random() * 0.35 - 0.175, o: Math.random() * 0.23 + 0.22,
        obj: i % 3 === 0 ? objects[i % objects.length] : null,
      }));
      const bigGlyphs = ["\uD83C\uDF84", "\uD83C\uDF81", "\u26C4", "\uD83D\uDD14"];
      const pickOuterX = (side) => {
        const w = canvas.width;
        return side === 0 ? w * (0.04 + Math.random() * 0.11) : w * (0.85 + Math.random() * 0.11);
      };
      // Big foreground-vivid objects fall occasionally through the outer left/right
      // space (behind cards, buttons, and hero foreground)
      const bigObjects = bigGlyphs.map((glyph, idx) => ({
        glyph,
        side: idx % 2,
        x: pickOuterX(idx % 2),
        y: -140 - idx * 360,
        size: 38 + (idx % 2) * 8,
        vy: 0.58 + (idx % 3) * 0.1,
        o: 1,
      }));
      const tick = () => {
        const activeTheme = document.documentElement.getAttribute("data-theme");
        if (isChristmasTheme(activeTheme) && !document.hidden) {
          const snowRgb = activeTheme === "christmas-day" ? "148,163,184" : "255,255,255";
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          for (const b of bigObjects) {
            if (b.y > -60) {
              ctx.save();
              ctx.globalAlpha = b.o;
              ctx.font = `${b.size}px sans-serif`;
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillText(b.glyph, b.x, b.y);
              ctx.restore();
            }
            b.y += b.vy;
            b.x += Math.sin(b.y * 0.006) * 0.22;
            if (b.y > canvas.height + 80) {
              b.y = -240 - Math.random() * 260;
              b.side = Math.random() < 0.5 ? 0 : 1;
              b.x = pickOuterX(b.side);
            }
          }
          for (const f of flakes) {
            if (f.obj) {
              ctx.save();
              ctx.globalAlpha = f.o;
              ctx.font = `${Math.round(f.r * 3.6)}px sans-serif`;
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillStyle = `rgb(${snowRgb})`;
              ctx.fillText(f.obj, f.x, f.y);
              ctx.restore();
            } else {
              ctx.beginPath();
              ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(${snowRgb},${f.o})`;
              ctx.fill();
            }
            f.y += f.vy;
            f.x += f.vx + Math.sin(f.y * 0.008) * 0.25;
            if (f.y > canvas.height + 5) { f.y = -5; f.x = Math.random() * canvas.width; }
            if (f.x > canvas.width) f.x = 0;
            if (f.x < 0) f.x = canvas.width;
          }
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }
}

function syncDoomsdayEffects(name) {
  if (!document.body) return;
  let hud = document.getElementById("doomHud");
  let canvas = document.getElementById("doomEmbers");
  if (isDoomsdayTheme(name)) {
    // Top HUD telemetry bar
    if (!hud) {
      hud = document.createElement("div");
      hud.id = "doomHud";
      hud.className = "doom-hud-bar";
      hud.setAttribute("aria-hidden", "true");
      hud.innerHTML =
        '<span>⬡ VARIANT DETECTED</span>' +
        '<span>EARTH-616 INCURSION ACTIVE</span>' +
        '<span>LATVERIAN PROTOCOL ⚡</span>';
      document.body.prepend(hud);
    }
    // Avengers Tower HQ at bottom-left (launch pad for Iron Man, Cap & Thor)
    if (!document.getElementById("avengersTower")) {
      const tower = document.createElement("div");
      tower.id = "avengersTower";
      tower.className = "avengers-tower";
      tower.setAttribute("aria-hidden", "true");
      tower.innerHTML =
        '<div class="tower-bubble" id="towerBubble"></div>' +
        '<svg width="72" height="124" viewBox="0 0 72 124">' +
        '<polygon points="24,6 48,14 54,124 14,124" fill="#1e293b" stroke="#38bdf8" stroke-width="1"/>' +
        '<polygon points="10,64 24,58 24,124 10,124" fill="#0f172a"/>' +
        '<polygon points="54,48 64,54 64,124 54,124" fill="#0f172a"/>' +
        '<polygon points="24,16 49,24 49,40 24,36" fill="#0284c7" opacity="0.75"/>' +
        '<rect x="44" y="34" width="22" height="4" rx="1.5" fill="#38bdf8"/>' +
        '<text x="35" y="72" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="22" fill="#38bdf8">A</text>' +
        '<circle cx="35" cy="64" r="13" fill="none" stroke="#38bdf8" stroke-width="1.8" opacity="0.85"/>' +
        '<rect x="24" y="88" width="20" height="4" rx="1" fill="#38bdf8" opacity="0.35"/>' +
        '<rect x="24" y="98" width="20" height="4" rx="1" fill="#38bdf8" opacity="0.25"/>' +
        '<rect x="28" y="110" width="12" height="14" rx="2" fill="#38bdf8" opacity="0.5"/>' +
        '</svg>';
      document.body.appendChild(tower);
    }
    // Full-screen particle canvas — energy arcs, hex grid, arcane sparks
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "doomEmbers";
      canvas.className = "doom-embers";
      canvas.setAttribute("aria-hidden", "true");
      document.body.prepend(canvas);
      const ctx = canvas.getContext("2d");
      const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
      resize();
      addEventListener("resize", resize);

      // Energy arc lines that crawl across the screen
      const arcs = Array.from({ length: 8 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        angle: Math.random() * Math.PI * 2,
        speed: 0.3 + Math.random() * 0.5,
        length: 40 + Math.random() * 80,
        hue: Math.random() < 0.6 ? "74,222,128" : Math.random() < 0.5 ? "239,68,68" : "250,204,21",
        life: 0,
        maxLife: 180 + Math.random() * 240,
      }));

      // Floating hexagons drifting upward
      const hexes = Array.from({ length: 14 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: 6 + Math.random() * 14,
        vy: -(0.12 + Math.random() * 0.22),
        vx: (Math.random() - 0.5) * 0.15,
        rot: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.008,
        o: 0.08 + Math.random() * 0.14,
        hue: Math.random() < 0.7 ? "74,222,128" : "239,68,68",
      }));

      // Tiny arcane sparks that drift and fade
      const sparks = Array.from({ length: 22 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 0.6 + Math.random() * 1.2,
        vy: -(0.15 + Math.random() * 0.3),
        vx: (Math.random() - 0.5) * 0.2,
        o: Math.random() * 0.3 + 0.15,
        pulse: Math.random() * Math.PI * 2,
        c: Math.random() < 0.5 ? "74,222,128" : Math.random() < 0.5 ? "250,204,21" : "239,68,68",
      }));

      const drawHex = (x, y, size, rot) => {
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = rot + (Math.PI / 3) * i;
          const px = x + size * Math.cos(a);
          const py = y + size * Math.sin(a);
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.closePath();
      };

      const tick = () => {
        const active = document.documentElement.getAttribute("data-theme");
        if (isDoomsdayTheme(active) && !document.hidden) {
          const W = canvas.width, H = canvas.height;
          ctx.clearRect(0, 0, W, H);

          // Draw energy arcs
          for (const a of arcs) {
            a.life++;
            if (a.life > a.maxLife) {
              a.x = Math.random() * W;
              a.y = Math.random() * H;
              a.angle = Math.random() * Math.PI * 2;
              a.life = 0;
              a.maxLife = 180 + Math.random() * 240;
            }
            const fade = a.life < 30 ? a.life / 30 : a.life > a.maxLife - 30 ? (a.maxLife - a.life) / 30 : 1;
            a.angle += (Math.random() - 0.5) * 0.08;
            const ex = a.x + Math.cos(a.angle) * a.length;
            const ey = a.y + Math.sin(a.angle) * a.length;
            ctx.save();
            ctx.globalAlpha = 0.18 * fade;
            ctx.strokeStyle = `rgb(${a.hue})`;
            ctx.lineWidth = 1.2;
            ctx.shadowColor = `rgba(${a.hue},0.6)`;
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            // Jagged lightning-style path
            const segs = 5;
            for (let s = 1; s <= segs; s++) {
              const t = s / segs;
              const mx = a.x + (ex - a.x) * t + (Math.random() - 0.5) * 16;
              const my = a.y + (ey - a.y) * t + (Math.random() - 0.5) * 16;
              ctx.lineTo(mx, my);
            }
            ctx.stroke();
            ctx.restore();
            a.x += Math.cos(a.angle) * a.speed;
            a.y += Math.sin(a.angle) * a.speed;
            if (a.x < -60) a.x = W + 40;
            if (a.x > W + 60) a.x = -40;
            if (a.y < -60) a.y = H + 40;
            if (a.y > H + 60) a.y = -40;
          }

          // Draw floating hexagons
          for (const h of hexes) {
            ctx.save();
            ctx.globalAlpha = h.o;
            ctx.strokeStyle = `rgba(${h.hue},0.6)`;
            ctx.lineWidth = 0.8;
            drawHex(h.x, h.y, h.size, h.rot);
            ctx.stroke();
            ctx.restore();
            h.y += h.vy;
            h.x += h.vx + Math.sin(h.y * 0.005) * 0.1;
            h.rot += h.rotSpeed;
            if (h.y < -h.size * 2) {
              h.y = H + h.size * 2;
              h.x = Math.random() * W;
            }
          }

          // Draw arcane sparks
          for (const s of sparks) {
            s.pulse += 0.04;
            const glow = s.o * (0.7 + 0.3 * Math.sin(s.pulse));
            ctx.save();
            ctx.globalAlpha = glow;
            ctx.shadowColor = `rgba(${s.c},0.8)`;
            ctx.shadowBlur = 6;
            ctx.fillStyle = `rgb(${s.c})`;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            s.y += s.vy;
            s.x += s.vx;
            if (s.y < -5) { s.y = H + 5; s.x = Math.random() * W; }
            if (s.x > W) s.x = 0;
            if (s.x < 0) s.x = W;
          }
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }
}

function applyTheme(name) {
  if (isChristmasTheme(name) && !isChristmasSeason()) {
    name = "daylight";
  }
  if (isDoomsdayTheme(name) && !isDoomsdaySeason()) {
    name = "daylight";
  }
  activeTheme = name;
  sessionStorage.setItem("bc_tab_theme", name);
  document.documentElement.setAttribute("data-theme", name);
  if (name === "daylight" || name === "midnight") {
    localStorage.setItem("theme", name);
  }
  // Tint the browser's own UI (address bar, and the status bar when
  // installed/opened as an app) to match the page instead of staying a
  // fixed color the theme toggle then clashes with.
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", THEME_COLORS[name] || THEME_COLORS.daylight);
  // The theme control is the brand logo itself; the small corner badge on it
  // shows the theme a tap would switch TO.
  const hint = document.querySelector("#themeToggle .theme-hint");
  if (hint) hint.textContent = THEME_HINTS[name] || THEME_HINTS.daylight;
  const chatTitle = document.querySelector("#chatPanel .chat-head-main strong");
  if (chatTitle) {
    chatTitle.textContent = isChristmasTheme(name)
      ? "Convention Santa \uD83C\uDF85"
      : isDoomsdayTheme(name)
      ? "Doctor Doom \u26A1"
      : "Convention Helper";
  }
  syncChristmasEffects(name);
  syncDoomsdayEffects(name);
}

function toggleTheme() {
  sessionStorage.setItem("bc_xmas_prompt_seen", "1");
  sessionStorage.setItem("bc_doom_prompt_seen", "1");
  const cur = currentTheme();
  if (isChristmasTheme(cur)) {
    applyTheme(cur === "christmas" ? "christmas-day" : "christmas");
  } else if (isDoomsdayTheme(cur)) {
    applyTheme(cur === "doomsday" ? "doomsday-day" : "doomsday");
  } else {
    applyTheme(cur === "daylight" ? "midnight" : "daylight");
  }
}

// Apply the saved theme as early as possible.
applyTheme(currentTheme());

const money = (n) =>
  "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

// Read a cookie by name. Used only for the CSRF token, which is deliberately
// NOT HttpOnly so it can be echoed back in a header. The session cookie is
// HttpOnly and is never visible here.
function readCookie(name) {
  const match = document.cookie.match(
    new RegExp("(?:^|; )" + name.replace(/([.*+?^${}()|[\]\\])/g, "\\$1") + "=([^;]*)")
  );
  return match ? decodeURIComponent(match[1]) : "";
}

function csrfToken() {
  // __Host- prefixed in production; plain over http on localhost, where
  // browsers reject Secure cookies.
  return readCookie("__Host-bc_csrf") || readCookie("bc_csrf");
}

async function api(path, options) {
  const opts = { credentials: "same-origin", ...options };
  const headers = { "Content-Type": "application/json", ...(opts.headers || {}) };

  // Mutations carry the session-bound CSRF token. The server compares it
  // against the session row, not against the cookie, so it cannot be forged.
  const method = String(opts.method || "GET").toUpperCase();
  if (method !== "GET" && method !== "HEAD") {
    const token = csrfToken();
    if (token) headers["X-CSRF-Token"] = token;
  }
  opts.headers = headers;

  const res = await fetch(path, opts);
  const data = await res.json().catch(() => ({}));

  if (res.status === 401) {
    // Session expired or absent — bounce to login, remembering where we were.
    clearUserHint();
    const here = location.pathname + location.search;
    if (!location.pathname.endsWith("/login.html") && !location.pathname.endsWith("/login")) {
      location.href = "/login.html?e=session&next=" + encodeURIComponent(here);
    }
    throw new Error(data.error || "Please sign in.");
  }
  if (!res.ok)
    throw new Error(
      data.error || "something broke and even the mascot doesn't know what — try that again in a sec"
    );
  return data;
}

// ---- The mascot, in any of its moods --------------------------------------
// The FULL chat-button robot (antenna, blinking eyes, gradient body, arms,
// dangling legs). Moods: happy, dance, sad, worried, wave; scene-jump for
// victory moments. Used by toasts, confirm dialogs, the celebration card and
// the auth pages so the same character reacts to everything on the site.
function mascotHTML(mood) {
  return (
    '<span class="ebot ' + (mood || "happy") + '" aria-hidden="true">' +
    '<span class="eb-antenna"></span>' +
    '<span class="eb-head"><i class="eb-eye"></i><i class="eb-eye"></i>' +
    '<i class="eb-tear l"></i><i class="eb-tear r"></i><i class="eb-sweat"></i>' +
    '<span class="eb-mouth"></span></span>' +
    '<span class="eb-body"></span>' +
    '<span class="eb-arm l"></span><span class="eb-arm r"></span>' +
    '<span class="eb-legs"><i></i><i></i></span>' +
    "</span>"
  );
}

// The big centred version for dialogs and full pages (confetti when dancing).
function mascotStage(mood) {
  return (
    '<span class="mascot-stage' + (mood === "dance" ? " party" : "") + '">' +
    '<span class="mascot-scale">' + mascotHTML(mood) + "</span></span>"
  );
}

// Toast — the spotlight card. The page dims, the corner mascot leaves its
// button and rides the announcement in at eye level. Outcome-coloured:
// green (success/party), red (error), amber (info). Same signature as ever:
// toast(message, type) with type success (default) / error / info / party.
//
// The "always completes, never waits" rule: an announcement always finishes
// gracefully — if a new message arrives mid-show, the current one
// fast-forwards to its finished state (full text, quick exit) and the next
// starts immediately. Clicking the card counts as "read". The dim never
// blocks the page underneath.
let __toast = null; // { my, finishFast(next) }
let __toastSeq = 0;

// onDone fires once the card has left the screen, however it left — timed out,
// clicked away, or fast-forwarded by the next toast. The check-in door uses it
// to re-arm the scanner, so the volunteer cannot scan over their own verdict.
function toast(message, type = "success", onDone) {
  const begin = () => __toastShow(String(message || ""), type, onDone);
  if (__toast) return __toast.finishFast(begin);
  begin();
}

function __toastShow(text, type, onDone) {
  const my = ++__toastSeq;
  const T =
    type === "error"
      ? { cls: "bad", chip: "✕", mood: "sad", title: "that didn't work" }
      : type === "info"
      ? { cls: "warn", chip: "!", mood: "worried", title: "heads up" }
      : type === "party"
      ? { cls: "good", chip: "✓", mood: "dance", title: "LET'S GOOOO!! 🎉" }
      : { cls: "good", chip: "✓", mood: "happy", title: "" };

  const fab = document.getElementById("chatFab");
  const chatOpen = document.body.classList.contains("chat-open");
  // ONE mascot rule: the rider is the corner mascot, moved onto the card. If
  // it's visibly busy elsewhere (flying a loop, grown huge) or the chat panel
  // is open, the card goes out plain — never two robots on screen.
  const mascotBusy = fab && (fab.classList.contains("flying") || fab.classList.contains("huge"));
  const rider = !chatOpen && !mascotBusy;
  const dimmed = !chatOpen;

  // Park the corner button and hold the mascot's scene loop while it's away.
  if (rider && fab) {
    fab.classList.remove("waving", "rolling", "jumping");
    fab.classList.add("away");
    window.__mascotSayUntil = Date.now() + 1200 + text.length * 17 + 4600 + 800;
  }

  let dim = null;
  if (dimmed) {
    dim = document.createElement("div");
    dim.className = "toast-dim";
    document.body.appendChild(dim);
    requestAnimationFrame(() => dim.classList.add("on"));
  }

  // Snappy: fast type, short hold — the card is a moment, not a billboard.
  const typeSpeed = 10;
  const holdMs = 1500 + Math.min(900, text.length * 5) + (type === "party" ? 500 : 0);

  const card = document.createElement("div");
  card.className = "toastcard " + T.cls + (chatOpen ? " quiet" : "");

  // Mobile keyboard open: the bottom of the screen doesn't exist — pin the
  // card to the top of the VISIBLE viewport instead (tracked while it moves).
  const vv = window.visualViewport;
  const kbOpen = vv && vv.height < window.innerHeight - 120;
  let placeTop = null;
  if (kbOpen) {
    card.classList.remove("quiet");
    card.classList.add("top");
    placeTop = () => {
      card.style.top = (vv.offsetTop + 58) + "px";
    };
    placeTop();
    vv.addEventListener("resize", placeTop);
    vv.addEventListener("scroll", placeTop);
  }
  card.innerHTML =
    (rider ? '<span class="rider">' + mascotHTML(T.mood) + "</span>" : "") +
    (T.title ? '<b class="ct-title"></b>' : "") +
    '<div class="amsg"><span class="chip">' + T.chip + "</span>" +
    '<div><span class="ct-msg"></span><span class="type-caret"></span>' +
    (type === "party" ? '<span class="burst"></span>' : "") +
    "</div></div>" +
    '<div class="life"></div>';
  if (T.title) card.querySelector(".ct-title").textContent = T.title;
  // The life-bar drains over the card's ACTUAL time on screen.
  card.querySelector(".life").style.animationDuration =
    text.length * typeSpeed + holdMs + 250 + "ms";
  document.body.appendChild(card);
  setTimeout(() => card.classList.add("in"), 30);

  // Party: one-shot confetti burst out of the card.
  if (type === "party") {
    const burst = card.querySelector(".burst");
    const colors = ["#10b981", "#5b5bf0", "#7c3aed", "#0ea5e9", "#f59e0b", "#ef4444"];
    for (let i = 0; i < 10; i++) {
      const p = document.createElement("i");
      const ang = (i / 10) * Math.PI * 2;
      p.style.setProperty("--bx", Math.round(Math.cos(ang) * (60 + Math.random() * 40)) + "px");
      p.style.setProperty("--by", Math.round(Math.sin(ang) * (40 + Math.random() * 30) - 20) + "px");
      p.style.setProperty("--br", Math.round(Math.random() * 500 - 250) + "deg");
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = 0.15 + Math.random() * 0.15 + "s";
      burst.appendChild(p);
    }
  }

  const msgEl = card.querySelector(".ct-msg");
  const timers = [];
  let typeTimer = 0;
  let closed = false;

  const cleanup = () => {
    card.remove();
    if (placeTop && vv) {
      vv.removeEventListener("resize", placeTop);
      vv.removeEventListener("scroll", placeTop);
    }
    if (dim) {
      dim.classList.remove("on");
      setTimeout(() => dim.remove(), 350);
    }
    if (rider && fab) fab.classList.remove("away");
    if (my === __toastSeq) window.__mascotSayUntil = 0;
    if (__toast && __toast.my === my) __toast = null;
    if (onDone) {
      const cb = onDone;
      onDone = null; // never twice, whichever way the card left
      try { cb(); } catch (e) { console.log("toast onDone failed:", e && e.message); }
    }
  };

  const exit = (fast, next) => {
    if (closed) return;
    closed = true;
    timers.forEach(clearTimeout);
    clearInterval(typeTimer);
    card.classList.add("out");
    card.classList.remove("in");
    setTimeout(() => {
      cleanup();
      next && next();
    }, fast ? 240 : 380);
  };

  // The message types itself out, exactly like the chatbot writing.
  let i = 0;
  typeTimer = setInterval(() => {
    msgEl.textContent = text.slice(0, ++i);
    if (i >= text.length) {
      clearInterval(typeTimer);
      const c = card.querySelector(".type-caret");
      if (c) c.remove();
      timers.push(setTimeout(() => exit(false), holdMs));
    }
  }, typeSpeed);

  __toast = {
    my,
    // Graceful fast-forward: full text NOW, complete quick exit, then next.
    finishFast(next) {
      clearInterval(typeTimer);
      msgEl.textContent = text;
      const c = card.querySelector(".type-caret");
      if (c) c.remove();
      exit(true, next);
    },
  };

  // Clicking the card counts as "read" — it completes and leaves at once.
  card.addEventListener("click", () => {
    if (__toast && __toast.my === my) __toast.finishFast();
  });
}

// Mascot-fronted replacement for window.confirm(). Returns Promise<boolean>.
//   mascotConfirm({ title, message, mood, confirmText, cancelText, danger })
// The mascot sets the emotional stakes: "worried" for risky things, "sad"
// for deletions it will genuinely miss.
function mascotConfirm(opts) {
  opts = opts || {};
  return new Promise((resolve) => {
    const wrap = document.createElement("div");
    wrap.className = "mconfirm-backdrop";
    wrap.innerHTML =
      '<div class="mconfirm" role="dialog" aria-modal="true">' +
      mascotStage(opts.mood || "worried") +
      "<h3></h3><p></p>" +
      '<div class="mconfirm-actions">' +
      '<button type="button" class="btn ghost" data-act="no"></button>' +
      '<button type="button" class="btn ' +
      (opts.danger ? "danger" : "primary") +
      '" data-act="yes"></button>' +
      "</div></div>";
    wrap.querySelector("h3").textContent = opts.title || "Are you sure?";
    wrap.querySelector("p").textContent = opts.message || "";
    const noBtn = wrap.querySelector('[data-act="no"]');
    const yesBtn = wrap.querySelector('[data-act="yes"]');
    noBtn.textContent = opts.cancelText || "Cancel";
    yesBtn.textContent = opts.confirmText || "Yes, go ahead";
    // notice: there is nothing to decide, only something to be told. Same
    // dialog, same mascot, one button — rather than a second component that
    // would drift from this one.
    if (opts.notice) noBtn.remove();
    document.body.appendChild(wrap);
    requestAnimationFrame(() => wrap.classList.add("show"));
    let settled = false;
    // Once "yes" is clicked the outcome is locked in — the goodbye animation
    // plays, and Escape/backdrop can no longer downgrade it to a cancel.
    let confirming = false;
    const done = (ok) => {
      if (settled) return;
      settled = true;
      document.removeEventListener("keydown", onKey);
      wrap.classList.remove("show");
      setTimeout(() => wrap.remove(), 220);
      resolve(ok);
    };
    const onKey = (e) => {
      if (e.key === "Escape" && !confirming) done(false);
    };
    document.addEventListener("keydown", onKey);
    wrap.addEventListener("click", (e) => {
      if (e.target === wrap && !confirming) done(false);
    });
    noBtn.addEventListener("click", () => {
      if (!confirming) done(false);
    });
    yesBtn.addEventListener("click", () => {
      if (confirming) return;
      if (opts.danger && !settled) {
        confirming = true;
        // The robot takes the news personally: it turns sad and walks off
        // before the dialog closes.
        noBtn.disabled = yesBtn.disabled = true;
        const stage = wrap.querySelector(".mascot-stage");
        if (stage) {
          stage.innerHTML =
            '<span class="mascot-scale bye">' + mascotHTML("sad") + "</span>";
        }
        setTimeout(() => done(true), 800);
      } else {
        done(true);
      }
    });
    // Risky actions start focus on the safe way out.
    (opts.danger ? noBtn : yesBtn).focus();
  });
}

function escapeHtml(str) {
  return String(str || "").replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[c])
  );
}

function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ---- Roles / auth --------------------------------------------------------
//
// Authentication is entirely server-side: an HttpOnly session cookie, verified
// against the database on every request. NOTHING here is a credential and
// nothing here is trusted — access is enforced by the Worker, on both /api/*
// and the protected HTML pages. The values below only decide which nav links
// to draw.
//
// The old model (localStorage.role = "admin", set by a button with no
// password, plus the raw DEV_KEY in localStorage) is gone. Do not reintroduce
// any auth state in localStorage: it is readable by any script on the origin.

// Display-only cache so the nav can render on first paint instead of flashing
// the signed-out menu. sessionStorage, not localStorage, and reconciled
// against the server immediately on every page load.
const USER_HINT_KEY = "bc_user_hint";

let CURRENT_USER = null;

function readUserHint() {
  try {
    const raw = sessionStorage.getItem(USER_HINT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeUserHint(user) {
  try {
    if (user) sessionStorage.setItem(USER_HINT_KEY, JSON.stringify(user));
    else sessionStorage.removeItem(USER_HINT_KEY);
  } catch {
    /* private mode — the nav just re-renders after /api/auth/me */
  }
}

function clearUserHint() {
  CURRENT_USER = null;
  writeUserHint(null);
}

function currentUser() {
  return CURRENT_USER;
}

function isSignedIn() {
  return Boolean(CURRENT_USER);
}

function hasRole(needed) {
  return Boolean(CURRENT_USER && CURRENT_USER.role === needed);
}

// Admin pages require the staff role; being signed in alone grants no role.
function isStaff() {
  return hasRole("staff");
}

// Ask the server who we are. The only source of truth on the client.
async function refreshUser() {
  try {
    const res = await fetch("/api/auth/me", {
      credentials: "same-origin",
      headers: { Accept: "application/json" },
    });
    const data = await res.json().catch(() => ({}));
    // sessionMethod rides along so the password-setup guard can tell an
    // email-link session (no other way back in) from Google or password ones.
    CURRENT_USER =
      data && data.authenticated
        ? { ...data.user, sessionMethod: data.sessionMethod || "" }
        : null;
    writeUserHint(CURRENT_USER);
  } catch {
    // Network failure: keep whatever we had rather than flapping the nav.
  }
  return CURRENT_USER;
}

async function logout() {
  try {
    await api("/api/auth/logout", { method: "POST" });
  } catch {
    /* log out locally even if the request fails */
  }
  clearUserHint();
  location.href = "/index.html";
}

function goToLogin() {
  location.href = "/login.html?next=" + encodeURIComponent(location.pathname + location.search);
}

// Render the shared navigation bar.
//
// The `need` field mirrors the server's PROTECTED_PAGES table in
// shared/auth-core.mjs. Hiding a link is a convenience, not a boundary: the
// Worker refuses the page itself if the role is insufficient.
// The icon only shows in the mobile overlay menu; desktop links stay text.
const NAV_LINKS = [
  { href: "index.html", label: "Home", key: "home", icon: "🏠" },
  // One public information page — what the convention is, how to reach it, and
  // the FAQ, as three sections. Someone deciding whether to register needs it
  // one click away; the policy pages below do not belong in a visitor's nav.
  { href: "about.html", label: "About", key: "about", icon: "🕊️" },
  { href: "venue.html", label: "Venue", key: "venue", icon: "🏨" },
  // Opens in the shared in-page viewer; the PDF is also downloadable there.
  { href: "docs/BIAAC_2027_All_Page_Final.pdf", label: "Brochure", key: "brochure", icon: "📄" },
  // Registration is public, but the developer workbench should not present it
  // as one of that role's pages. Signed-out visitors and admins still see it.
  { href: "register.html", label: "Register", key: "register", icon: "📝" },
  { href: "reflections.html", label: "Reflections", key: "reflections", need: "developer", icon: "📖" },
  { href: "registrations.html", label: "Registrations", key: "registrations", need: "staff", icon: "🧾" },
  { href: "checkin.html", label: "Check-in", key: "checkin", need: "staff", icon: "🎫" },
  { href: "dashboard.html", label: "Dashboard", key: "dashboard", need: "staff", icon: "📊" },
  { href: "expenses.html", label: "Expenses", key: "expenses", need: "staff", icon: "💸" },
  { href: "ops.html", label: "Ops", key: "ops", need: "developer", icon: "🛠️" },
  { href: "pages.html", label: "Feed AI", key: "pages", need: "developer", icon: "🤖" },
];

// Multi-language brochure catalog available in public/docs.
// One entry per language — no duplicates.
const BROCHURE_LANGUAGES = [
  {
    key: "en",
    label: "English",
    native: "English",
    file: "docs/BIAAC_2027_All_Page_Final.pdf",
    downloadName: "BIAAC_2027_Convention_Brochure_English.pdf",
    pages: [
      { src: "img/brochure/page-1.jpg", alt: "BIAAC 2027 convention brochure, page 1" },
      { src: "img/brochure/page-2.jpg", alt: "BIAAC 2027 convention brochure, page 2" },
      { src: "img/brochure/page-3.jpg", alt: "BIAAC 2027 convention brochure, page 3" },
      { src: "img/brochure/page-4.jpg", alt: "BIAAC 2027 convention brochure, page 4" },
    ],
  },
  {
    key: "kn",
    label: "Kannada",
    native: "ಕನ್ನಡ",
    file: "docs/BIAAC_2027_A4_Kannada.pdf",
    downloadName: "BIAAC_2027_Brochure_Kannada.pdf",
    pages: [
      { src: "img/brochure/a4-kannada.jpg", alt: "BIAAC 2027 brochure — Kannada" },
    ],
  },
  {
    key: "hi",
    label: "Hindi",
    native: "हिन्दी",
    file: "docs/BIAAC_2027_A4_Hindi.pdf",
    downloadName: "BIAAC_2027_Brochure_Hindi.pdf",
    pages: [
      { src: "img/brochure/a4-hindi.jpg", alt: "BIAAC 2027 brochure — Hindi" },
    ],
  },
  {
    key: "ta",
    label: "Tamil",
    native: "தமிழ்",
    file: "docs/BIAAC_2027_A4_Tamil.pdf",
    downloadName: "BIAAC_2027_Brochure_Tamil.pdf",
    pages: [
      { src: "img/brochure/a4-tamil.jpg", alt: "BIAAC 2027 brochure — Tamil" },
    ],
  },
  {
    key: "te",
    label: "Telugu",
    native: "తెలుగు",
    file: "docs/BIAAC_2027_A4_Telugu.pdf",
    downloadName: "BIAAC_2027_Brochure_Telugu.pdf",
    pages: [
      { src: "img/brochure/a4-telugu.jpg", alt: "BIAAC 2027 brochure — Telugu" },
    ],
  },
  {
    key: "ml",
    label: "Malayalam",
    native: "മലയാളം",
    file: "docs/BIAAC_2027_A4_Malayalam.pdf",
    downloadName: "BIAAC_2027_Brochure_Malayalam.pdf",
    pages: [
      { src: "img/brochure/a4-malayalam.jpg", alt: "BIAAC 2027 brochure — Malayalam" },
    ],
  },
];

function renderNav(active, opts) {
  // opts.links === false renders the shell only (brand, theme, profile).
  // Used by the forced password-setup screen: offering links the setup guard
  // would instantly bounce back is worse than offering none.
  const bare = opts && opts.links === false;
  const links = bare
    ? []
    : NAV_LINKS.filter(
        (l) => (!l.need || hasRole(l.need)) && !(l.key === "register" && hasRole("developer"))
      );
  const user = currentUser();

  // There is no Sign in entry point in the nav, on purpose. The public pages
  // are for visitors; a committee member who needs the sign-in screen goes to
  // /login directly, or is sent there by the server when they open one of the
  // protected pages. Signed in, the usual corner profile chip — an avatar
  // opening a small menu (account, sign out).
  const profile = isSignedIn()
    ? `<div class="nav-profile">
      <button class="avatar-btn" id="profileBtn" type="button" aria-haspopup="menu"
              aria-expanded="false" title="${escapeHtml(user.email)}">${escapeHtml(
        (user.email || "?").charAt(0).toUpperCase()
      )}</button>
      <div class="profile-menu" id="profileMenu" role="menu">
        <div class="profile-band" aria-hidden="true"></div>
        <span class="profile-ava" aria-hidden="true">${escapeHtml(
          (user.email || "?").charAt(0).toUpperCase()
        )}</span>
        <b class="profile-email">${escapeHtml(user.email)}</b>
        <span class="profile-role">${user.role === "developer" ? "Developer" : "Admin"}</span>
        <button class="profile-item danger" role="menuitem" id="logoutBtn" type="button"><span aria-hidden="true">🚪</span>Sign out</button>
      </div>
    </div>`
    : "";

  // The same links render twice: as plain text in the bar (desktop) and as
  // circular icons on the frosted overlay (mobile). CSS shows exactly one.
  const linkItems = (withIcons) =>
    links
      .map(
        (l, i) =>
          `<a class="link ${l.key === active ? "active" : ""}"${
            withIcons ? ` style="--i:${i}"` : ""
          } href="${l.href}">${
            withIcons
              ? `<span class="link-ico" aria-hidden="true">${l.icon}</span><span class="link-label">${l.label}</span>`
              : l.label
          }</a>`
      )
      .join("");

  // Contact Us is the last item on both surfaces. Not a page — it
  // opens the help-desk ticket overlay (see openContact).
  // Desktop shows just the postbox emoji — the label lives in the tooltip
  // and the accessible name.
  // A drawn envelope, not the emoji — the ✉️ glyph renders as a faint
  // monochrome character on desktop browsers; an SVG stays crisp, sized
  // right, and follows the theme colours.
  const contactText = bare
    ? ""
    : `<a class="link contact-link" data-contact="1" href="#contact" aria-label="Contact Us" title="Contact Us">` +
      `<svg width="25" height="25" viewBox="0 0 24 24" fill="none" aria-hidden="true">` +
      `<rect x="2.5" y="5" width="19" height="14" rx="3.2" stroke="currentColor" stroke-width="1.9"/>` +
      `<path d="M4 7.5l8 5.8 8-5.8" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>` +
      `</svg></a>`;
  const contactIcon = bare
    ? ""
    : `<a class="link" style="--i:${links.length}" data-contact="1" href="#contact"><span class="link-ico" aria-hidden="true">✉️</span><span class="link-label">Contact Us</span></a>`;

  const brochureViewer = bare
    ? ""
    : `<div class="lang-picker" id="langPicker" role="dialog" aria-modal="true" aria-labelledby="langPickerTitle" aria-hidden="true">
        <div class="lang-picker-card" id="langPickerCard">
          <span class="lang-picker-kicker" aria-hidden="true">📄 BIAAC 2027</span>
          <h3 class="lang-picker-heading" id="langPickerTitle">Choose language</h3>
          <p class="lang-picker-sub">Select the language you want to view the brochure in</p>
          <div class="lang-picker-grid" id="langPickerGrid">
            ${BROCHURE_LANGUAGES.map(
              (b, i) => `
              <button class="lang-pick-btn" type="button" data-brochure-lang="${b.key}" style="--i:${i}">
                <span class="lpb-native">${escapeHtml(b.native)}</span>
                <span class="lpb-en">${escapeHtml(b.label)}</span>
              </button>`
            ).join("")}
          </div>
          <button class="lang-picker-close" type="button" aria-label="Close">×</button>
        </div>
      </div>
      <div class="brochure-dialog" id="brochureDialog" role="dialog" aria-modal="true" aria-labelledby="brochureTitle" aria-hidden="true">
        <section class="brochure-sheet" id="brochureSheet" tabindex="-1">
          <header class="brochure-bar">
            <div>
              <span class="brochure-kicker">BIAAC 2027 · BROCHURE</span>
              <h2 id="brochureTitle">Convention Brochure</h2>
            </div>
            <div class="brochure-actions">
              <button class="brochure-lang-switch" type="button" id="brochureLangSwitchBtn" title="Switch language">
                🌐 <span id="brochureCurrentLang">English</span>
              </button>
              <a class="brochure-open-tab" id="brochureOpenTabBtn" href="${BROCHURE_LANGUAGES[0].file}" target="_blank" rel="noopener" title="Open PDF in new tab" aria-label="Open PDF in new tab">
                <span aria-hidden="true">↗</span>
              </a>
              <a class="brochure-download" id="brochureDownloadBtn" href="${BROCHURE_LANGUAGES[0].file}" download="${BROCHURE_LANGUAGES[0].downloadName}">
                Download <span aria-hidden="true">↓</span>
              </a>
              <button class="brochure-close" type="button" aria-label="Close brochure">×</button>
            </div>
          </header>
          <div class="brochure-reader">
            <iframe id="brochureIframe" src="${BROCHURE_LANGUAGES[0].file}" title="BIAAC 2027 convention brochure"></iframe>
            <div class="brochure-mobile-pages" id="brochureMobilePages" aria-label="BIAAC 2027 convention brochure pages">
              ${BROCHURE_LANGUAGES[0].pages
                .map(
                  (p, idx) =>
                    `<img src="${p.src}" alt="${escapeHtml(p.alt)}" ${
                      idx === 0 ? 'fetchpriority="high"' : 'loading="lazy"'
                    }>`
                )
                .join("")}
            </div>
          </div>
          <div class="brochure-mobile-footer" id="brochureMobileFooter">
            <a class="brochure-mobile-dl" id="brochureMobileDl" href="${BROCHURE_LANGUAGES[0].file}" download="${BROCHURE_LANGUAGES[0].downloadName}">
              Download ${escapeHtml(BROCHURE_LANGUAGES[0].native)} PDF ↓
            </a>
          </div>
        </section>
      </div>`;

  return `
  <nav class="nav">
    <span class="brand">
      <button class="logo" id="themeToggle" type="button" title="Tap to switch theme" aria-label="Switch between light and dark theme">
        <img class="logo-img" src="img/biaac-logo-square.png" alt="" aria-hidden="true" />
        <span class="theme-hint" aria-hidden="true"></span>
      </button>
      <a class="brand-name" href="index.html" aria-label="BIAAC — home"><b class="wordmark">B<i>·</i>I<i>·</i>A<i>·</i>A<i>·</i>C</b></a>
    </span>
    <span class="xmas-nav-lights" aria-hidden="true">
      <svg viewBox="0 0 300 28" preserveAspectRatio="none">
        <path d="M0,6 Q37.5,20 75,6 T150,6 T225,6 T300,6" fill="none" stroke="rgba(250,204,21,0.55)" stroke-width="1.5"/>
        <circle class="xmas-bulb" cx="25" cy="12" r="3.4" fill="#ef4444" style="--glow:#ef4444"/>
        <circle class="xmas-bulb" cx="62" cy="10" r="3.4" fill="#fde047" style="--glow:#fde047;animation-delay:.3s"/>
        <circle class="xmas-bulb" cx="100" cy="11" r="3.4" fill="#4ade80" style="--glow:#4ade80;animation-delay:.6s"/>
        <circle class="xmas-bulb" cx="138" cy="10" r="3.4" fill="#ef4444" style="--glow:#ef4444;animation-delay:.9s"/>
        <circle class="xmas-bulb" cx="175" cy="12" r="3.4" fill="#fde047" style="--glow:#fde047;animation-delay:.2s"/>
        <circle class="xmas-bulb" cx="212" cy="10" r="3.4" fill="#4ade80" style="--glow:#4ade80;animation-delay:.5s"/>
        <circle class="xmas-bulb" cx="250" cy="11" r="3.4" fill="#ef4444" style="--glow:#ef4444;animation-delay:.8s"/>
        <circle class="xmas-bulb" cx="282" cy="9" r="3.4" fill="#fde047" style="--glow:#fde047;animation-delay:1.1s"/>
      </svg>
    </span>
    ${profile}${bare ? "" : `
    <button class="nav-toggle" id="navToggle" type="button" title="Menu" aria-label="Menu" aria-expanded="false">
      <span></span><span></span><span></span>
    </button>
    <div class="nav-links" id="navLinks">
      ${linkItems(false)}
      ${contactText}
    </div>`}
  </nav>${bare ? "" : `
  <div class="nav-overlay" id="navOverlay">
    ${linkItems(true)}
    ${contactIcon}
  </div>${brochureViewer}`}`;
}

// Draw the nav and wire its controls. Safe to call twice — refreshUser()
// re-renders once the server has confirmed who we are.
function paintNav(active, opts) {
  document.documentElement.setAttribute("data-role", isSignedIn() ? CURRENT_USER.role : "guest");
  const holder = document.getElementById("nav");
  if (!holder) return;
  holder.innerHTML = renderNav(active, opts);
  applyTheme(currentTheme());

  const themeBtn = document.getElementById("themeToggle");
  if (themeBtn)
    themeBtn.addEventListener("click", () => {
      toggleTheme();
      themeBtn.classList.remove("theme-flip");
      void themeBtn.offsetWidth; // restart the spin on quick repeat taps
      themeBtn.classList.add("theme-flip");
    });

  // Profile menu: avatar toggles it, any click elsewhere (or Escape) closes
  // it. The document-level closers are replaced on each repaint so they never
  // stack up.
  const profileBtn = document.getElementById("profileBtn");
  const profileMenu = document.getElementById("profileMenu");
  if (profileBtn && profileMenu) {
    profileBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = profileMenu.classList.toggle("open");
      profileBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    profileMenu.addEventListener("click", (e) => e.stopPropagation());
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) logoutBtn.addEventListener("click", logout);
  }
  const closeProfileMenu = () => {
    const m = document.getElementById("profileMenu");
    const b = document.getElementById("profileBtn");
    if (m) m.classList.remove("open");
    if (b) b.setAttribute("aria-expanded", "false");
  };
  if (document.__profileCloser) document.removeEventListener("click", document.__profileCloser);
  document.__profileCloser = closeProfileMenu;
  document.addEventListener("click", document.__profileCloser);
  if (document.__profileEsc) document.removeEventListener("keydown", document.__profileEsc);
  document.__profileEsc = (e) => {
    if (e.key !== "Escape") return;
    closeProfileMenu();
    const brochure = document.getElementById("brochureDialog");
    if (brochure && brochure.classList.contains("open")) {
      brochure.classList.remove("open");
      brochure.setAttribute("aria-hidden", "true");
      document.body.classList.remove("brochure-open");
      if (document.__brochureTrigger) document.__brochureTrigger.focus();
      return;
    }
    const ov = document.getElementById("navOverlay");
    const nt = document.getElementById("navToggle");
    if (ov) ov.classList.remove("open");
    if (nt) {
      nt.classList.remove("open");
      nt.setAttribute("aria-expanded", "false");
    }
  };
  document.addEventListener("keydown", document.__profileEsc);

  // Mobile menu = the frosted "corner burst" overlay. The inline .nav-links
  // list is desktop-only now; it no longer opens or closes at all (the old
  // in-flow version grew the sticky nav and shoved the whole page down).
  const navToggle = document.getElementById("navToggle");
  const navOverlay = document.getElementById("navOverlay");
  if (navToggle && navOverlay) {
    // Aim every icon's flight at the hamburger corner. offsetLeft/offsetTop
    // ignore CSS transforms, and the hidden overlay is still laid out
    // (visibility, not display), so this measures the true resting spots.
    const aimAtCorner = () => {
      const cornerX = navOverlay.clientWidth - 38;
      const cornerY = 34; // hamburger centre; the overlay covers the viewport
      navOverlay.querySelectorAll("a").forEach((a) => {
        a.style.setProperty("--fx", cornerX - (a.offsetLeft + a.offsetWidth / 2) + "px");
        a.style.setProperty("--fy", cornerY - (a.offsetTop + a.offsetHeight / 2) + "px");
      });
    };
    const setMenu = (open) => {
      if (open) aimAtCorner();
      navOverlay.classList.toggle("open", open);
      navToggle.classList.toggle("open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    };
    navToggle.addEventListener("click", () => setMenu(!navOverlay.classList.contains("open")));
    // A tap on the frost itself (not on a link) closes; picking a link also
    // closes so the menu isn't still open when you navigate back. EXCEPT
    // Contact Us: it opens an overlay on top, and closing that overlay
    // should land you back on the still-open menu.
    navOverlay.addEventListener("click", (e) => {
      const a = e.target.closest("a");
      if (a && a.hasAttribute("data-contact")) return;
      if (e.target === navOverlay || a) setMenu(false);
    });
  }

  // "Contact" opens the help-desk ticket overlay instead of navigating —
  // wired on both the desktop link and the burst-menu icon.
  holder.querySelectorAll("[data-contact]").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      openContact();
    })
  );

  // Mobile melting capsule: past the top of the page the B·I·A·A·C wordmark
  // melts away leaving logo + menu; back at the top it breathes back in.
  // The lang picker pops up first so the user chooses a language, then the
  // brochure viewer opens for that language. The picker mirrors the nav-overlay
  // burst animation for visual consistency.
  const langPicker = document.getElementById("langPicker");
  const brochureDialog = document.getElementById("brochureDialog");

  if (langPicker && brochureDialog) {
    const brochureSheet = document.getElementById("brochureSheet");
    const brochureReader = brochureSheet && brochureSheet.querySelector(".brochure-reader");

    // Track whether brochure is open (picker overlaying viewer counts as open)
    let brochureIsOpen = false;

    // ── Lang Picker ──────────────────────────────────────────────────────────
    const closeLangPicker = () => {
      langPicker.classList.remove("open");
      langPicker.setAttribute("aria-hidden", "true");
      // Only return focus to trigger when brochure is also closed
      if (!brochureIsOpen && document.__langPickerTrigger) {
        document.__langPickerTrigger.focus();
      }
    };

    // mode: "standalone" (brochure closed) | "overlay" (picker on top of open viewer)
    const openLangPicker = (trigger, mode) => {
      document.__langPickerMode = mode || "standalone";
      document.__langPickerTrigger = trigger || null;
      langPicker.setAttribute("aria-hidden", "false");
      langPicker.classList.add("open");
      if (mode !== "overlay") {
        // Close mobile overlay if open
        const ov = document.getElementById("navOverlay");
        const nt = document.getElementById("navToggle");
        if (ov) ov.classList.remove("open");
        if (nt) { nt.classList.remove("open"); nt.setAttribute("aria-expanded", "false"); }
      }
      const firstBtn = langPicker.querySelector(".lang-pick-btn");
      if (firstBtn) setTimeout(() => firstBtn.focus(), 50);
    };

    langPicker.querySelector(".lang-picker-close").addEventListener("click", () => {
      closeLangPicker();
      // If picker was overlaying the viewer, return focus to the switch button
      if (document.__langPickerMode === "overlay") {
        const sb = document.getElementById("brochureLangSwitchBtn");
        if (sb) sb.focus();
      }
    });
    langPicker.addEventListener("click", (e) => {
      if (e.target === langPicker) {
        closeLangPicker();
        if (document.__langPickerMode === "overlay") {
          const sb = document.getElementById("brochureLangSwitchBtn");
          if (sb) sb.focus();
        }
      }
    });

    // ── Brochure Viewer ───────────────────────────────────────────────────────
    const closeBrochure = () => {
      brochureIsOpen = false;
      brochureDialog.classList.remove("open");
      brochureDialog.setAttribute("aria-hidden", "true");
      document.body.classList.remove("brochure-open");
      if (document.__brochureTrigger) document.__brochureTrigger.focus();
    };

    const switchBrochureLanguage = (langKey, animate) => {
      const item = BROCHURE_LANGUAGES.find((b) => b.key === langKey) || BROCHURE_LANGUAGES[0];

      const doSwitch = () => {
        // Update lang-switch button label
        const currentLangEl = document.getElementById("brochureCurrentLang");
        if (currentLangEl) currentLangEl.textContent = item.native;

        // Update Download & open-tab buttons
        const dlBtn = document.getElementById("brochureDownloadBtn");
        if (dlBtn) { dlBtn.href = item.file; dlBtn.setAttribute("download", item.downloadName); }
        const openTabBtn = document.getElementById("brochureOpenTabBtn");
        if (openTabBtn) { openTabBtn.href = item.file; openTabBtn.setAttribute("title", `Open ${item.label} PDF in new tab`); }
        const mobDl = document.getElementById("brochureMobileDl");
        if (mobDl) { mobDl.href = item.file; mobDl.setAttribute("download", item.downloadName); mobDl.textContent = `Download ${item.native} PDF ↓`; }

        // Update iframe
        const iframe = document.getElementById("brochureIframe");
        if (iframe && iframe.getAttribute("src") !== item.file) {
          iframe.src = item.file;
          iframe.title = `BIAAC 2027 convention brochure — ${item.label}`;
        }

        // Update mobile images
        const mobilePages = document.getElementById("brochureMobilePages");
        if (mobilePages) {
          mobilePages.innerHTML = item.pages.map(
            (p, idx) => `<img src="${p.src}" alt="${escapeHtml(p.alt)}" ${idx === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>`
          ).join("");
          mobilePages.scrollTop = 0;
        }

        try { localStorage.setItem("biaac_brochure_lang", item.key); } catch (e) {}
      };

      // Cross-fade reader content when switching while viewer is visible
      if (animate && brochureReader) {
        brochureReader.classList.add("lang-switching");
        const t = parseFloat(getComputedStyle(brochureReader).transitionDuration) * 1000 || 180;
        setTimeout(() => {
          doSwitch();
          brochureReader.classList.remove("lang-switching");
        }, t);
      } else {
        doSwitch();
      }
    };

    const openBrochure = (trigger, langKey) => {
      document.__brochureTrigger = trigger || null;
      brochureIsOpen = true;
      brochureDialog.classList.add("open");
      brochureDialog.setAttribute("aria-hidden", "false");
      document.body.classList.add("brochure-open");
      let targetLang = langKey;
      if (!targetLang) {
        try { targetLang = localStorage.getItem("biaac_brochure_lang"); } catch (e) {}
      }
      // No cross-fade on first open — content loads fresh
      switchBrochureLanguage(targetLang || "en", false);
      brochureSheet.focus({ preventScroll: true });
    };

    // Lang-pick buttons
    langPicker.querySelectorAll(".lang-pick-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-brochure-lang");
        const wasOverlay = document.__langPickerMode === "overlay";
        closeLangPicker();
        if (wasOverlay) {
          // Viewer already open — just cross-fade the content in place
          switchBrochureLanguage(key, true);
          const sb = document.getElementById("brochureLangSwitchBtn");
          if (sb) sb.focus();
        } else {
          openBrochure(document.__langPickerTrigger, key);
        }
      });
    });

    // "Switch language" button inside viewer → overlay picker on top of open viewer
    const langSwitchBtn = document.getElementById("brochureLangSwitchBtn");
    if (langSwitchBtn) {
      langSwitchBtn.addEventListener("click", () => {
        openLangPicker(langSwitchBtn, "overlay");
      });
    }

    // Any brochure trigger → open picker first (or directly if lang specified)
    document.querySelectorAll(
      '.nav a[href*="docs/BIAAC_2027"], #navOverlay a[href*="docs/BIAAC_2027"], [data-brochure], a[href="#brochure"]'
    ).forEach((a) =>
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const specificLang = a.getAttribute("data-brochure-lang");
        if (specificLang) {
          openBrochure(a, specificLang);
        } else {
          openLangPicker(a, "standalone");
        }
      })
    );

    brochureDialog.querySelector(".brochure-close").addEventListener("click", closeBrochure);
    brochureDialog.addEventListener("click", (e) => { if (e.target === brochureDialog) closeBrochure(); });

    // Escape: close picker overlay first (keeping viewer), then close viewer
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (langPicker.classList.contains("open")) {
        closeLangPicker();
        if (document.__langPickerMode === "overlay") {
          const sb = document.getElementById("brochureLangSwitchBtn");
          if (sb) sb.focus();
        }
        return;
      }
      if (brochureDialog.classList.contains("open")) closeBrochure();
    });

    window.openBrochure = openBrochure;
    window.openLangPicker = openLangPicker;
    window.switchBrochureLanguage = switchBrochureLanguage;
  }

  const navBar = holder.querySelector(".nav");
  const meltNav = () => {
    if (navBar) navBar.classList.toggle("shrunk", window.scrollY > 90);
  };
  meltNav();
  if (document.__navMelt) window.removeEventListener("scroll", document.__navMelt);
  document.__navMelt = meltNav;
  window.addEventListener("scroll", document.__navMelt, { passive: true });

  applyTheme(currentTheme());
}

// A session minted from an emailed link belongs to someone with no password
// yet — the email was their only way in. Until they set one, every page
// funnels them to the account page. ("code" is the retired type-a-code flow;
// sessions minted by it may still be alive.)
function needsPasswordSetup(user) {
  return Boolean(
    user && !user.hasPassword && (user.sessionMethod === "magic" || user.sessionMethod === "code")
  );
}

function enforcePasswordSetup(user) {
  if (!needsPasswordSetup(user)) return false;
  // Mirror the server's canonicalPage(): the assets host serves pages
  // EXTENSIONLESS (/account.html 307s to /account), so comparing against
  // "account.html" alone would fail there and redirect in a loop forever.
  let page = (location.pathname.replace(/\/+$/, "").split("/").pop() || "").toLowerCase();
  if (!page) page = "index.html";
  else if (!/\.[a-z0-9]+$/.test(page)) page += ".html";
  if (page === "account.html" || page === "login.html") return false;
  location.replace("account.html?setup=1");
  return true;
}

// ---- Entrance reveals ----------------------------------------------------
// The mobile menu's corner-burst spring is the site's motion language; page
// content shares it: blocks tumble in from the top-right with a small
// rotation, staggered, as they enter the viewport. The classes are applied
// ONLY here — with scripts off they never exist, so nothing stays hidden.
function mountReveals() {
  if (mountReveals.__on) return;
  mountReveals.__on = true;
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Hero children and grid cards stagger within their parent; each top-level
  // container block reveals on its own as it scrolls in (no stagger, the
  // scroll position provides the rhythm).
  const GROUPS = [
    { sel: ".hero > *:not(.hero-grid)", stagger: true },
    { sel: ".grid > *", stagger: true },
    { sel: ".reg-layout > *", stagger: true },
    // .mem-wall runs its own per-tile pop (index.html) and .auth-card its
    // own cascade (login.html), so both opt out here.
    // .pg-layout is the whole body of a content page, rail included. Revealing
    // it as one unit meant the entire page sat at opacity 0 — and .rv's 46px
    // translate made it overflow sideways — until the observer happened to
    // fire. Its cards reveal individually instead, one group down.
    { sel: ".sec-block > *", stagger: false },
    { sel: ".container > *:not(.grid):not(.reg-layout):not(.mem-wall):not(.auth-card):not(.pg-layout):not(script):not(style)", stagger: false },
  ];

  // Strip the classes once the entrance ends so the card :hover lifts (and
  // anything else that transitions transform) work again afterwards.
  const finish = (el) => {
    el.classList.remove("rv", "rv-in");
    el.style.removeProperty("--rvi");
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const el = en.target;
        io.unobserve(el);
        const idx = parseInt(el.style.getPropertyValue("--rvi"), 10) || 0;
        el.classList.add("rv-in");
        // A timeout instead of transitionend: it still fires if the element
        // is display:none'd mid-flight, so nothing gets stuck invisible.
        setTimeout(() => finish(el), 700 + idx * 60);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
  );

  // Safety floor. `rv` is opacity:0, so anything the observer never reports on
  // stays invisible for good — and that is not hypothetical: landing on a deep
  // link like terms.html#payment scrolls the page before the observer is wired
  // up, and every card below the fold can sit hidden indefinitely. An entrance
  // animation must never be the reason a page has no content, so after a short
  // grace period anything still waiting is simply shown.
  const revealStragglers = () => {
    document.querySelectorAll(".rv:not(.rv-in)").forEach((el) => {
      io.unobserve(el);
      finish(el);
    });
  };

  const scan = () => {
    for (const g of GROUPS) {
      const counts = g.stagger ? new Map() : null;
      document.querySelectorAll(g.sel).forEach((el) => {
        if (el.__rv) return;
        el.__rv = true;
        let idx = 0;
        if (counts) {
          idx = counts.get(el.parentElement) || 0;
          counts.set(el.parentElement, idx + 1);
        }
        el.style.setProperty("--rvi", Math.min(idx, 8));
        el.classList.add("rv");
        io.observe(el);
      });
    }
    clearTimeout(scan.__floor);
    scan.__floor = setTimeout(revealStragglers, 1600);
  };
  const begin = () => {
    scan();

    // Pages draw cards/tables after their API calls — catch those too. One
    // rAF-debounced scan per DOM burst (the per-second countdown rebuild lands
    // here as a no-op: its boxes belong to no group and #countdown stays tagged).
    const mo = new MutationObserver(() => {
      if (mountReveals.__raf) return;
      mountReveals.__raf = requestAnimationFrame(() => {
        mountReveals.__raf = 0;
        scan();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });
  };

  // Under the cover (veil or data-wait) nothing may spend its entrance out
  // of sight — the final uncover ("bc:veil-up") is the cue for every reveal.
  const de = document.documentElement;
  if (de.classList.contains("veiling") || de.classList.contains("data-wait") || window.__bcDataWait) {
    document.addEventListener("bc:veil-up", begin, { once: true });
  } else {
    begin();
  }
}

// ---- The ONE page-loading cover ------------------------------------------
// Every data page brackets its fetches with pageLoading(true/false). The
// cover is the SAME full-screen monogram as the L2 veil — same mark, same
// size, same centre — so loading looks identical on every page. Fast
// fetches (<180ms) never show it at all; once shown it stays ≥350ms so it
// can never blink. The fade-out dispatches "bc:veil-up", which is what
// releases the tilt-tumble entrances.
let __dwShowTimer = null;
let __dwMinUntil = 0;

function pageLoading(on) {
  const d = document.documentElement;
  if (on) {
    if (window.__bcDataWait) return;
    window.__bcDataWait = true;
    if (d.classList.contains("veiling")) {
      // The veil is already up — continue it seamlessly, no grace delay.
      d.classList.add("data-wait");
      __dwMinUntil = 0;
      return;
    }
    __dwShowTimer = setTimeout(() => {
      __dwShowTimer = null;
      __dwMinUntil = Date.now() + 350;
      d.classList.add("data-wait");
    }, 180);
    return;
  }

  if (!window.__bcDataWait) return;
  window.__bcDataWait = false;
  if (__dwShowTimer) {
    clearTimeout(__dwShowTimer);
    __dwShowTimer = null;
  }
  // The veil is still holding (fonts/bar not ready): just stand down and
  // let the veil's own lift do the fade + dispatch.
  if (d.classList.contains("veiling")) {
    d.classList.remove("data-wait");
    return;
  }
  const finish = () => {
    if (!d.classList.contains("data-wait")) {
      // Never shown (fast fetch) — still release any gated reveals.
      document.dispatchEvent(new CustomEvent("bc:veil-up"));
      return;
    }
    d.classList.add("veil-up");
    document.dispatchEvent(new CustomEvent("bc:veil-up"));
    setTimeout(() => d.classList.remove("data-wait", "veil-up"), 460);
  };
  const hold = __dwMinUntil - Date.now();
  if (hold > 0) setTimeout(finish, hold);
  else finish();
}

// ---- Animated dropdowns --------------------------------------------------
// Native <select> menus can't be animated, so every select (outside the chat
// widget) gets a styled twin that opens with the nav's tumble and staggers
// its rows. The native control STAYS in the DOM holding its name/value —
// FormData, .value reads and existing change listeners all keep working.
function mountDropdowns() {
  if (mountDropdowns.__on) return;
  mountDropdowns.__on = true;

  const closeAllDD = (except) => {
    document.querySelectorAll(".dd.open").forEach((d) => {
      if (d === except) return;
      d.classList.remove("open");
      const b = d.querySelector(".dd-btn");
      if (b) b.setAttribute("aria-expanded", "false");
    });
  };
  document.addEventListener("click", () => closeAllDD(null));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllDD(null);
  });

  function enhance(sel) {
    if (sel.__dd || sel.closest("#chatWidget") || sel.hasAttribute("data-no-dd")) return;
    sel.__dd = true;

    const dd = document.createElement("div");
    dd.className = "dd";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dd-btn";
    btn.setAttribute("aria-haspopup", "listbox");
    btn.setAttribute("aria-expanded", "false");
    const menu = document.createElement("div");
    menu.className = "dd-menu";
    menu.setAttribute("role", "listbox");
    dd.appendChild(btn);
    dd.appendChild(menu);
    sel.classList.add("dd-native");
    sel.tabIndex = -1;
    sel.insertAdjacentElement("afterend", dd);

    let hi = -1; // keyboard highlight, index into menu rows

    const syncBtn = () => {
      const o = sel.options[sel.selectedIndex];
      btn.innerHTML =
        `<span class="dd-val${o && o.disabled ? " ph" : ""}">${escapeHtml(
          o ? o.textContent : ""
        )}</span><span class="dd-chev" aria-hidden="true">▾</span>`;
    };

    const rebuild = () => {
      menu.innerHTML = "";
      Array.from(sel.options).forEach((o, idx) => {
        if (o.disabled) return; // placeholder rows never appear in the list
        const row = document.createElement("div");
        row.className = "dd-opt" + (idx === sel.selectedIndex ? " sel" : "");
        row.setAttribute("role", "option");
        row.setAttribute("aria-selected", idx === sel.selectedIndex ? "true" : "false");
        row.style.setProperty("--i", menu.children.length);
        row.textContent = o.textContent;
        row.addEventListener("click", (e) => {
          e.stopPropagation();
          sel.value = o.value;
          sel.dispatchEvent(new Event("change", { bubbles: true }));
          close();
        });
        menu.appendChild(row);
      });
      syncBtn();
    };

    const open = () => {
      closeAllDD(dd);
      rebuild(); // re-sync with whatever the page did to the native select
      dd.classList.add("open");
      btn.setAttribute("aria-expanded", "true");
      hi = -1;
    };
    const close = () => {
      dd.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    };

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (dd.classList.contains("open")) close();
      else open();
    });

    btn.addEventListener("keydown", (e) => {
      const rows = menu.querySelectorAll(".dd-opt");
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!dd.classList.contains("open")) return open();
        if (!rows.length) return;
        hi = e.key === "ArrowDown" ? Math.min(hi + 1, rows.length - 1) : Math.max(hi - 1, 0);
        rows.forEach((r, j) => r.classList.toggle("hi", j === hi));
        rows[hi].scrollIntoView({ block: "nearest" });
      } else if ((e.key === "Enter" || e.key === " ") && dd.classList.contains("open")) {
        e.preventDefault();
        if (hi >= 0 && rows[hi]) rows[hi].click();
        else close();
      } else if (e.key === "Escape") {
        close();
      }
    });

    // The page may rewrite the options (register.html fills categories after
    // its pricing fetch, then preselects from ?category=) — follow along.
    new MutationObserver(() => {
      syncBtn();
      if (dd.classList.contains("open")) rebuild();
    }).observe(sel, { childList: true });
    sel.addEventListener("change", syncBtn);

    rebuild();
  }

  const scan = () => document.querySelectorAll("select").forEach(enhance);
  scan();

  // Catch selects that pages render later, one rAF-debounced scan per burst.
  const mo = new MutationObserver(() => {
    if (mountDropdowns.__raf) return;
    mountDropdowns.__raf = requestAnimationFrame(() => {
      mountDropdowns.__raf = 0;
      scan();
    });
  });
  mo.observe(document.body, { childList: true, subtree: true });
}

// ---- Contact the committee: the help-desk ticket -------------------------
// One overlay, three entrances: the nav "Contact" link, the footer human bar
// and the chat's contact_organiser action. The form is styled as a ticket;
// on success the stub's reference stays with the visitor while the mascot
// flies the envelope off-screen. Delivery is the existing /api/contact
// (the configured admin list, reply-to the sender).
const CONTACT_TOPICS = ["Registration", "Payment", "Stay", "Travel", "Something else"];

function contactRef() {
  // No lookalike characters — people read this over the phone.
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return "BC-" + s;
}

function mountContactOverlay() {
  if (document.getElementById("contactOv")) return;
  const ov = document.createElement("div");
  ov.className = "contact-ov";
  ov.id = "contactOv";
  ov.innerHTML =
    '<button type="button" class="contact-x" aria-label="Close">✕</button>' +
    '<div class="cticket" role="dialog" aria-modal="true" aria-label="Write to the committee">' +
      '<form class="ct-main" id="ctForm">' +
        '<span class="ct-kick">BIAAC HELP DESK · 09–11 JULY 2027</span>' +
        "<h3>What can we help with?</h3>" +
        '<div class="ct-chips" id="ctChips">' +
        CONTACT_TOPICS.map(
          (t, i) =>
            '<button type="button" class="ct-chip' + (i === 0 ? " on" : "") + '" data-topic="' +
            escapeHtml(t) + '">' + escapeHtml(t) + "</button>"
        ).join("") +
        "</div>" +
        '<textarea class="ct-inp" id="ctMsg" rows="4" required placeholder="Your message — a real person reads this"></textarea>' +
        '<div class="ct-two">' +
          '<input class="ct-inp" id="ctName" required placeholder="Your name" autocomplete="name" />' +
          '<input class="ct-inp" id="ctEmail" type="email" required placeholder="you@email.com" autocomplete="email" />' +
        "</div>" +
        '<div class="ct-foot">' +
          '<button class="btn primary" type="submit" id="ctSend">Send it ➤</button>' +
          '<span class="ct-err" id="ctErr" hidden></span>' +
        "</div>" +
      "</form>" +
      '<div class="ct-stub" aria-hidden="true">' +
        '<b class="ct-ref" id="ctRef"></b>' +
        '<span class="ct-bars"><i style="height:7px"></i><i style="height:13px"></i><i style="height:9px"></i><i style="height:15px"></i><i style="height:8px"></i><i style="height:12px"></i><i style="height:10px"></i></span>' +
        "<small>your stub —<br>we reply in 48h</small>" +
      "</div>" +
    "</div>" +
    '<div class="ct-scene">' +
      '<div class="ct-fly" aria-hidden="true">' +
        '<div class="ct-carry">' +
          '<span class="ct-heli"><span class="fm-rotor"></span>' + mascotHTML("happy") + "</span>" +
          '<span class="ct-env">✉️</span>' +
        "</div>" +
      "</div>" +
      '<div class="ct-done" role="status">' +
        "<b>On its way ✓</b>" +
        '<span id="ctDoneTxt"></span>' +
        '<button type="button" class="btn ghost small" id="ctDoneBtn">Done</button>' +
      "</div>" +
    "</div>";
  document.body.appendChild(ov);

  const close = () => ov.classList.remove("open", "sent");
  ov.querySelector(".contact-x").addEventListener("click", close);
  ov.querySelector("#ctDoneBtn").addEventListener("click", close);
  ov.addEventListener("click", (e) => {
    if (e.target === ov) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && ov.classList.contains("open")) close();
  });

  ov.querySelector("#ctChips").addEventListener("click", (e) => {
    const b = e.target.closest(".ct-chip");
    if (!b) return;
    ov.querySelectorAll(".ct-chip").forEach((c) => c.classList.toggle("on", c === b));
  });

  ov.querySelector("#ctForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    if (!form.reportValidity()) return;
    const name = ov.querySelector("#ctName").value.trim();
    const email = ov.querySelector("#ctEmail").value.trim();
    const msg = ov.querySelector("#ctMsg").value.trim();
    const onChip = ov.querySelector(".ct-chip.on");
    const topic = onChip ? onChip.getAttribute("data-topic") : "General";
    const ref = ov.querySelector("#ctRef").textContent;
    const err = ov.querySelector("#ctErr");
    const btn = ov.querySelector("#ctSend");
    btn.disabled = true;
    btn.textContent = "Sending…";
    err.hidden = true;
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          category: topic,
          subject: msg.slice(0, 64) + (msg.length > 64 ? "…" : ""),
          description: msg,
          reference: ref,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Couldn't send — please try again.");
      ov.querySelector("#ctDoneTxt").innerHTML =
        "Reference <b>" + escapeHtml(ref) + "</b> — a real person replies to <b>" +
        escapeHtml(email) + "</b> within 48 hours.<br>A copy of the reference is on its way to your inbox.";
      ov.classList.add("sent");
    } catch (ex) {
      err.hidden = false;
      err.textContent = ex.message;
    } finally {
      btn.disabled = false;
      btn.textContent = "Send it ➤";
    }
  });
}

function openContact(prefill) {
  mountContactOverlay();
  const ov = document.getElementById("contactOv");
  ov.classList.remove("sent");
  ov.querySelector("#ctForm").reset();
  ov.querySelectorAll(".ct-chip").forEach((c, i) => c.classList.toggle("on", i === 0));
  ov.querySelector("#ctErr").hidden = true;
  ov.querySelector("#ctRef").textContent = contactRef();
  if (prefill && prefill.message) ov.querySelector("#ctMsg").value = prefill.message;
  // Commit the closed state first, or the very first open skips the
  // corner-burst flight entirely (class lands before the initial paint).
  void ov.offsetWidth;
  ov.classList.add("open");
  // Focus only where focusing does not also summon an on-screen keyboard. On
  // a phone the keyboard covers half the dialog before the person has decided
  // what to write; they can tap the field themselves when they are ready.
  const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  if (!coarse) setTimeout(() => ov.querySelector("#ctMsg").focus(), 500);
}

// The policy pages have to be reachable from anywhere on the site: Razorpay's
// live-mode review looks for them, and someone about to pay should be one click
// from any of them. Injected into whatever .footer the page already has, so a
// new policy page is added here and appears everywhere at once.
// Refund and Privacy keep their own URLs on purpose: Razorpay's activation
// form asks for each as a separate link, and an anchor into a combined page is
// the kind of thing that turns a review into a query. Payment terms sit inside
// Terms, where they conventionally belong.
const LEGAL_LINKS = [
  { href: "terms.html", label: "Terms & Payment" },
  { href: "refund.html", label: "Refund & Cancellation" },
  { href: "privacy.html", label: "Privacy" },
];

function mountLegalStrip() {
  const foot = document.querySelector(".footer");
  if (!foot || document.getElementById("legalStrip")) return;
  const strip = document.createElement("div");
  strip.className = "legal-strip";
  strip.id = "legalStrip";
  strip.innerHTML = LEGAL_LINKS.map(
    (l) => `<a href="${l.href}">${escapeHtml(l.label)}</a>`
  ).join('<span class="legal-dot" aria-hidden="true">·</span>');
  foot.appendChild(strip);
}

// Content pages (about, terms): keep the section rail in step with the scroll,
// and open a FAQ row when someone arrives on its direct link.
function mountContentPage() {
  const rail = document.getElementById("pgRail");
  if (rail) {
    const pairs = [];
    rail.querySelectorAll("a").forEach((a) => {
      const el = document.getElementById(a.hash.slice(1));
      if (el) pairs.push({ a, el });
    });
    if (pairs.length) {
      // Deliberately a scroll pass rather than an IntersectionObserver: these
      // sections are taller than the viewport, so a scroll that starts and
      // ends inside one crosses no boundary and never fires an observer.
      let queued = false;
      const sync = () => {
        let current = pairs[0].a;
        for (const p of pairs) {
          if (p.el.getBoundingClientRect().top <= 140) current = p.a;
        }
        pairs.forEach((p) => p.a.classList.toggle("on", p.a === current));
      };
      const onScroll = () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          sync();
        });
      };
      sync();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
    }
  }

  // A link straight to one answer should arrive with that answer open.
  const openFromHash = () => {
    if (!location.hash || location.hash.length < 2) return;
    let el = null;
    try {
      el = document.querySelector(location.hash);
    } catch (e) {
      return; // a hash that is not a valid selector is not ours to handle
    }
    if (el && el.tagName === "DETAILS" && !el.open) {
      el.open = true;
      el.scrollIntoView({ block: "center" });
    }
  };
  openFromHash();
  window.addEventListener("hashchange", openFromHash);
}

// The quiet baseline on every page: a strip above the footer line.
function mountHumanBar() {
  const foot = document.querySelector(".footer");
  if (!foot || document.getElementById("humanBar")) return;
  const bar = document.createElement("div");
  bar.className = "human-bar";
  bar.id = "humanBar";
  bar.innerHTML =
    "<b>Need a human?</b>" +
    '<button type="button" class="human-btn" id="humanBtn">✉️ Write to the committee</button>' +
    "<small>a real person replies within 48 hours</small>";
  foot.parentNode.insertBefore(bar, foot);
  bar.querySelector("#humanBtn").addEventListener("click", () => openContact());
}

// opts.chat === false suppresses the chat widget. The login page passes it:
// a floating mascot that overlaps the password field is not what you want on
// a sign-in screen.
function mountNav(active, opts) {
  const options = opts || {};

  // Paint immediately from the session-scoped hint so the nav does not flash
  // the signed-out menu, then reconcile with the server.
  CURRENT_USER = readUserHint();
  paintNav(active, options);
  if (options.chat !== false) mountChat();
  mountReveals();
  mountDropdowns();
  mountHumanBar();
  mountLegalStrip();
  mountContentPage();
  mountRegisterCtas();

  // Compare against what was just painted. (This used to compare against the
  // hint AFTER refreshUser had overwritten it — fresh against fresh, always
  // equal — so the nav kept showing the signed-out bar until the next page
  // load.)
  const painted = JSON.stringify(CURRENT_USER);
  refreshUser().then((user) => {
    if (enforcePasswordSetup(user)) return;
    // Signed in, the corner control is #profileBtn. Signed out there is no
    // control to look for — the nav carries no Sign in button.
    const controlOk = user ? Boolean(document.getElementById("profileBtn")) : true;
    if (JSON.stringify(user) !== painted || !controlOk) {
      paintNav(active, options);
    }
    document.dispatchEvent(new CustomEvent("bc:user", { detail: user }));
  });

  // L2 veil: the head snippet covers the first paint with the monogram; lift
  // it once the bar is painted and the fonts are in. The snippet's own 900ms
  // hard cap races this, so a slow font can never hold the page hostage.
  if (window.__liftVeil) {
    const lift = () => window.__liftVeil();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(lift, lift);
    else setTimeout(lift, 0);
  }
}

// Pages that need the real role before rendering await this instead of
// racing mountNav's background refresh.
async function requireUser() {
  if (CURRENT_USER) return CURRENT_USER;
  return refreshUser();
}

// ---- Attention mascot: ONE little robot that lives on the chat button. It
// rests in the corner as the chat bubble, morphs into the robot, waves, rolls,
// jumps, sometimes swells up to a friendly giant, then takes off (helicopter
// rotor) and flies a loop around the screen before landing back home. Clicking
// it always opens the assistant. Speech bubbles pop up only now and then with
// short lines. It makes no sound at all, and it stops entirely while the page
// is not on screen.
function mountMascot() {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return;

  const isChatOpen = () => document.body.classList.contains("chat-open");

  // Every timer this show schedules is registered here so that leaving the
  // page can cancel all of them at once. Without that, the scene chain keeps
  // running in a hidden tab: browsers throttle background timers but still run
  // the callbacks, so the classes keep toggling, and coming back mid-flight
  // shows a mascot frozen halfway across the screen.
  const timers = new Set();
  let running = false;

  function later(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  }
  function clearTimers() {
    for (const id of timers) clearTimeout(id);
    timers.clear();
  }

  // The mascot is silent. It used to synthesise boops, whooshes and a rising
  // "pueeee" through the Web Audio API on every scene — which meant a page
  // that made noise at someone who had not asked for any, and opened an
  // AudioContext on their first tap to do it. A speech bubble says the same
  // thing without taking over the room. Nothing here plays audio now, and the
  // AudioContext is never created.
  //
  // Chat voice mode is untouched: that one is asked for, and it can be
  // switched off in the chat panel.

  // ---------------- ONE mascot, living on the chat button ----------------
  const fab = document.getElementById("chatFab");
  if (!fab || fab.__mascotLive) return;
  fab.__mascotLive = true;
  const bubble = document.getElementById("fabBubble");

  // A stationary, waving chat button that stays in the corner while the mascot
  // is off flying, so you can always tap to open the chat.
  const ghost = document.createElement("button");
  ghost.type = "button";
  ghost.className = "fab-ghost";
  ghost.setAttribute("aria-label", "Open chat");
  ghost.setAttribute("title", "Open chat");
  ghost.innerHTML = '<span class="fg-icon">💬</span><span class="fg-hand">👋</span>';
  (fab.parentElement || document.body).appendChild(ghost);
  ghost.tabIndex = -1;
  ghost.setAttribute("aria-hidden", "true");
  if ("inert" in ghost) ghost.inert = true;
  ghost.addEventListener("click", () => {
    const panel = document.getElementById("chatPanel");
    if (panel && panel.hidden) fab.click();
  });
  // opacity:0 hides a button from eyes only. It stays in the tab order and in
  // the accessibility tree, so without this the page carries a permanent
  // invisible tab stop — one that still activates on Enter and opens the chat
  // out of nowhere — and screen readers announce two "Open chat" buttons on
  // every page. inert removes it from both at once where it is supported;
  // tabindex plus aria-hidden covers the browsers where it is not.
  function showGhost(on) {
    const visible = !!on && !isChatOpen();
    ghost.classList.toggle("show", visible);
    if ("inert" in ghost) ghost.inert = !visible;
    ghost.tabIndex = visible ? 0 : -1;
    ghost.setAttribute("aria-hidden", visible ? "false" : "true");
    // Never leave focus parked on something nobody can see.
    if (!visible && document.activeElement === ghost) fab.focus();
  }

  const SAYS = [
    "hi there! \uD83D\uDC4B",
    "psst\u2026 need help?",
    "ask me anything!",
    "beep boop \uD83E\uDD16",
    "tap me to chat!",
    "I know the schedule!",
    "wheee!",
    "hello! \uD83D\uDE04",
  ];
  const SAYS_SANTA = [
    "ho ho ho! \uD83C\uDF85",
    "merry Christmas! \uD83C\uDF84",
    "like my Santa suit? \uD83C\uDF85",
    "beep boop\u2026 ho ho! \uD83C\uDF84",
    "tap Santa to chat! \uD83C\uDF81",
    "Santa knows the schedule!",
  ];
  const SAYS_DOOM = [
    "KNEEL BEFORE DOOM! (and grab a tea break) \u26A1",
    "REED RICHARDS TRAPPED ME IN THIS BUTTON!! \uD83D\uDFE2",
    "SILK BOARD TRAFFIC FEARS DOOM. \uD83D\uDE97\uD83D\uDCA5",
    "I CONQUERED EARTH-616 FOR\u2026 FREE LUNCH?! \uD83C\uDF7D\uFE0F",
    "TONY STARK WISHES HIS SUIT HAD THIS CSS. \uD83D\uDEE1\uFE0F",
    "AUTO ANNA REFUSED MY LATVERIAN GOLD. \u26A1",
    "ONE DAY AT A TIME\u2026 BY DECREE OF DOOM! \u23F3",
    "DOOM DOES NOT DO SMALL TALK. TAP ME. \uD83D\uDFE2",
  ];
  function say(txt, ms) {
    if (!bubble || isChatOpen()) return;
    bubble.classList.remove("xmas-ask");
    const pool = isDoomsdayTheme(currentTheme())
      ? SAYS_DOOM
      : isChristmasTheme(currentTheme())
      ? SAYS_SANTA
      : SAYS;
    bubble.textContent = txt || pool[Math.floor(Math.random() * pool.length)];
    bubble.classList.add("show");
    clearTimeout(bubble.__hideTimer);
    bubble.__hideTimer = later(() => bubble.classList.remove("show"), ms || 2400);
  }
  // Force any lingering speech bubble away immediately (used right before
  // scenes that shouldn't have a message floating over them).
  function hideBubble() {
    if (!bubble) return;
    clearTimeout(bubble.__hideTimer);
    bubble.classList.remove("show", "xmas-ask");
  }
  function setForm(form) {
    fab.classList.toggle("as-box", form === "box");
    fab.classList.toggle("as-bot", form === "bot");
  }
  function clearMoves() {
    // The six mf-* classes that used to be listed here belonged to the
    // commented-out "minute flip" scene and are defined nowhere in the
    // stylesheet, so removing them was pure work on every animation frame.
    fab.classList.remove("waving", "rolling", "jumping", "huge", "demonic", "flying", "santa-twirling", "santa-caroling", "santa-heavy-dance");
  }

  // Each "scene" performs an action and returns how long it lasts (ms).
  function toMascot() {
    setForm("bot");
    if (Math.random() < 0.35) say(null, 1800);
    return isChristmasTheme(currentTheme()) ? 650 : 1000;
  }
  function toBox() {
    clearMoves();
    setForm("box");
    return isChristmasTheme(currentTheme()) ? 650 : 1000;
  }
  function idleBox() {
    // Brisk rests in Christmas so Santa stays lively; original pacing for Doom & normal mascot.
    if (isChristmasTheme(currentTheme())) return 2200 + Math.random() * 1400;
    if (isDoomsdayTheme(currentTheme())) return 3200 + Math.random() * 2400;
    return 6000 + Math.random() * 5000;
  }

  function getDoomOrigin() {
    const r = fab.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      return {
        x: ((r.left + r.width / 2) / innerWidth) * 100,
        y: ((r.top + r.height * 0.42) / innerHeight) * 100,
        px: r.left + r.width / 2,
        py: r.top + r.height * 0.42,
        bottom: r.bottom,
      };
    }
    return { x: 92, y: 90, px: innerWidth * 0.92, py: innerHeight * 0.9, bottom: innerHeight - 24 };
  }

  function fireDoomBeams(beamCount) {
    const o = getDoomOrigin();
    const el = document.createElement("div");
    el.className = "doom-lightning-flash";
    el.setAttribute("aria-hidden", "true");
    const targets = Array.from(document.querySelectorAll(".biaac-tiles, .count-box, .card, .doom-hud-bar"))
      .map((node) => node.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.top >= 0 && r.top < innerHeight);
    let paths = `<circle cx="${o.x}" cy="${o.y}" r="2.2" fill="#ffffff" opacity="0.95"/>`;
    paths += `<circle cx="${o.x}" cy="${o.y}" r="4.5" fill="#4ade80" opacity="0.45"/>`;
    for (let i = 0; i < (beamCount || 3); i++) {
      const tr = targets.length ? targets[Math.floor(Math.random() * targets.length)] : null;
      const tx = tr ? ((tr.left + tr.width * (0.2 + Math.random() * 0.6)) / innerWidth) * 100 : 15 + Math.random() * 65;
      const ty = tr ? ((tr.top + tr.height * 0.5) / innerHeight) * 100 : 12 + Math.random() * 55;
      const pts = [`${o.x.toFixed(1)},${o.y.toFixed(1)}`];
      const segs = 5;
      for (let s = 1; s < segs; s++) {
        const t = s / segs;
        const jx = o.x + (tx - o.x) * t + (Math.random() - 0.5) * 9;
        const jy = o.y + (ty - o.y) * t + (Math.random() - 0.5) * 9;
        pts.push(`${jx.toFixed(1)},${jy.toFixed(1)}`);
      }
      pts.push(`${tx.toFixed(1)},${ty.toFixed(1)}`);
      const color = i % 2 === 0 ? "#4ade80" : "#fde047";
      paths += `<polyline points="${pts.join(" ")}" fill="none" stroke="${color}" stroke-width="${i === 0 ? 0.95 : 0.65}" stroke-linecap="round" stroke-linejoin="round"/>`;
      paths += `<circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="1.8" fill="${color}" opacity="0.9"/>`;
    }
    el.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${paths}</svg>`;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add("on"));
    later(() => {
      el.classList.remove("on");
      later(() => el.remove(), 220);
    }, 340);
  }

  function spawnGroundImpact() {
    const o = getDoomOrigin();
    const ring = document.createElement("div");
    ring.className = "doom-impact-ring";
    ring.setAttribute("aria-hidden", "true");
    ring.style.left = o.px + "px";
    ring.style.top = o.bottom + "px";
    document.body.appendChild(ring);
    requestAnimationFrame(() => ring.classList.add("boom"));
    later(() => ring.remove(), 800);
  }

  const DOOM_DECREES = [
    ["\u26A0\uFE0F DECREE #407", "REED RICHARDS BANNED FROM RG ROYAL HOTEL", "DOOM APPROVED \u26A1"],
    ["\uD83D\uDEA8 BREAKING", "THOR LOST IN KORAMANGALA TRAFFIC", "LATVERIA WINS \uD83D\uDFE2"],
    ["\u26A1 STARK AI", "STOP MELTING THE WEBPAGE, VICTOR", "DOOM: MAKE ME \uD83D\uDE0E"],
    ["\uD83E\uDEE0 ALERT", "SILK BOARD FLYOVER DEFEATED BY DOOM", "TEA BREAK AT 4PM \u2615"],
    ["\uD83D\uDEE1\uFE0F INCURSION", "CAPTAIN AMERICA ASKED FOR WIFI PASSWORD", "ACCESS DENIED \u26A1"],
  ];

  function flashDoomHud() {
    const hud = document.getElementById("doomHud");
    if (!hud) return;
    const [a, b, c] = DOOM_DECREES[Math.floor(Math.random() * DOOM_DECREES.length)];
    hud.innerHTML = `<span>${a}</span><span>${b}</span><span>${c}</span>`;
  }

  function spawnChaosSwarm() {
    const glyphs = ["\u26A1", "\uD83D\uDEE1\uFE0F", "\uD83D\uDD28", "\uD83D\uDFE2", "\uD83D\uDC8E", "\uD83D\uDD76\uFE0F"];
    for (let i = 0; i < 8; i++) {
      later(() => {
        if (!isDoomsdayTheme(currentTheme()) || isChatOpen()) return;
        const el = document.createElement("div");
        el.className = "doom-rogue-glyph";
        el.setAttribute("aria-hidden", "true");
        el.textContent = glyphs[i % glyphs.length];
        el.style.top = (10 + Math.random() * 75) + "vh";
        el.style.setProperty("--doom-dir", i % 2 === 0 ? "1" : "-1");
        document.body.appendChild(el);
        later(() => el.remove(), 2200);
      }, i * 380);
    }
  }

  function runLiquidMelt() {
    // 0. Temporarily split visible heading & tile letters into .doom-melt-char spans
    // so every individual letter stretches, liquefies, and falls like water!
    const meltTargets = Array.from(
      document.querySelectorAll(".biaac-tiles i b, .biaac-name, .section-head h2, .feature-card h3")
    );
    const savedHtml = meltTargets.map((el) => [el, el.innerHTML]);
    for (const el of meltTargets) {
      const wrapTextNodes = (node) => {
        if (node.nodeType === 3) {
          const text = node.nodeValue;
          if (!text || !text.trim()) return;
          const frag = document.createDocumentFragment();
          for (const ch of text) {
            if (ch === " " || ch === "\n" || ch === "\t") {
              frag.appendChild(document.createTextNode(ch));
            } else {
              const sp = document.createElement("span");
              sp.className = "doom-melt-char";
              sp.textContent = ch;
              sp.style.setProperty("--melt-delay", (Math.random() * 0.45).toFixed(2) + "s");
              sp.style.setProperty("--melt-x", ((Math.random() - 0.5) * 18).toFixed(0) + "px");
              sp.style.setProperty("--melt-dist", (90 + Math.random() * 170).toFixed(0) + "px");
              frag.appendChild(sp);
            }
          }
          node.parentNode.replaceChild(frag, node);
        } else if (node.nodeType === 1) {
          Array.from(node.childNodes).forEach(wrapTextNodes);
        }
      };
      wrapTextNodes(el);
    }

    // 1. Inject/animate SVG liquid displacement filter so real DOM text & cards liquefy
    let svg = document.getElementById("doomMeltSvg");
    if (!svg) {
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.id = "doomMeltSvg";
      svg.setAttribute("width", "0");
      svg.setAttribute("height", "0");
      svg.style.position = "absolute";
      svg.innerHTML =
        '<defs><filter id="doomMeltFilter" x="-10%" y="-10%" width="120%" height="140%">' +
        '<feTurbulence id="doomMeltTurb" type="fractalNoise" baseFrequency="0.015 0.045" numOctaves="2" seed="7" result="noise"/>' +
        '<feDisplacementMap id="doomMeltDisp" in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G"/>' +
        "</filter></defs>";
      document.body.appendChild(svg);
    }
    const disp = document.getElementById("doomMeltDisp");
    const turb = document.getElementById("doomMeltTurb");

    // 2. Liquid drip curtain + falling water droplets from cards/tiles
    const cvs = document.createElement("canvas");
    cvs.className = "doom-melt-canvas";
    cvs.setAttribute("aria-hidden", "true");
    cvs.width = innerWidth;
    cvs.height = innerHeight;
    document.body.appendChild(cvs);
    const ctx = cvs.getContext("2d");

    const anchors = Array.from(document.querySelectorAll(".biaac-tiles i, .count-box, .card"))
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.bottom > 0 && r.top < innerHeight);

    const drips = Array.from({ length: 34 }, (_, i) => {
      const a = anchors.length && i % 2 === 0 ? anchors[i % anchors.length] : null;
      const x = a ? a.left + Math.random() * a.width : Math.random() * cvs.width;
      const startY = a ? a.bottom - 4 : 0;
      return {
        x,
        startY,
        y: startY,
        vy: 3.5 + Math.random() * 6.5,
        w: 6 + Math.random() * 14,
        color: i % 4 === 0 ? "rgba(74,222,128,0.55)" : i % 4 === 1 ? "rgba(21,128,61,0.6)" : "rgba(148,163,184,0.45)",
      };
    });

    const drops = Array.from({ length: 42 }, () => ({
      x: Math.random() * cvs.width,
      y: Math.random() * (cvs.height * 0.45),
      vy: 4 + Math.random() * 8,
      r: 2.5 + Math.random() * 4.5,
      a: 0.7 + Math.random() * 0.3,
    }));

    const duration = 4750;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      // Bell curve for liquid displacement: 0 -> 45 -> 0
      const bell = Math.sin(p * Math.PI);
      if (disp) disp.setAttribute("scale", (bell * 45).toFixed(1));
      if (turb) turb.setAttribute("baseFrequency", `${(0.012 + bell * 0.012).toFixed(4)} ${(0.035 + bell * 0.045).toFixed(4)}`);

      ctx.clearRect(0, 0, cvs.width, cvs.height);
      const fade = p > 0.78 ? (1 - p) / 0.22 : 1;
      ctx.globalAlpha = fade;

      for (const d of drips) {
        d.y += d.vy;
        d.vy += 0.22; // gravity acceleration
        const len = Math.min(d.y - d.startY, cvs.height * 0.75);
        if (len > 2) {
          ctx.fillStyle = d.color;
          ctx.beginPath();
          ctx.roundRect(d.x - d.w / 2, d.startY, d.w, len, d.w / 2);
          ctx.fill();
          // Glossy liquid highlight
          ctx.fillStyle = "rgba(255,255,255,0.28)";
          ctx.beginPath();
          ctx.arc(d.x - d.w * 0.18, d.startY + len - d.w * 0.45, d.w * 0.18, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (const dr of drops) {
        dr.y += dr.vy;
        dr.vy += 0.28;
        ctx.fillStyle = "rgba(74,222,128,0.65)";
        ctx.beginPath();
        ctx.ellipse(dr.x, dr.y, dr.r * 0.7, dr.r * 1.45, 0, 0, Math.PI * 2);
        ctx.fill();
        if (dr.y > cvs.height + 20) {
          dr.y = -10;
          dr.vy = 4 + Math.random() * 5;
          dr.x = Math.random() * cvs.width;
        }
      }

      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        if (disp) disp.setAttribute("scale", "0");
        cvs.remove();
        for (const [el, html] of savedHtml) {
          if (el.isConnected) el.innerHTML = html;
        }
      }
    };
    requestAnimationFrame(tick);
  }

  function towerSay(text, ms) {
    const tb = document.getElementById("towerBubble");
    if (!tb || !isDoomsdayTheme(currentTheme()) || isChatOpen()) return;
    tb.textContent = text;
    tb.classList.add("show");
    clearTimeout(tb.__hideT);
    tb.__hideT = later(() => tb.classList.remove("show"), ms || 2400);
  }

  function spawnAvenger(hero, xPct, yPct, line1, line2, beamColor) {
    if (!isDoomsdayTheme(currentTheme()) || isChatOpen()) return;
    const tower = document.getElementById("avengersTower");
    const tr = tower ? tower.getBoundingClientRect() : null;
    const startX = tr && tr.width ? tr.left + tr.width * 0.55 : 52;
    const startY = tr && tr.height ? (hero === "cap" ? tr.bottom - 20 : tr.top + 38) : innerHeight - 86;
    const targetX = (xPct / 100) * innerWidth;
    const targetY = (yPct / 100) * innerHeight;

    // Curved Bezier control points so outbound and return paths arc naturally
    const outCtrlX = startX + (targetX - startX) * 0.35;
    const outCtrlY = Math.min(startY, targetY) - (hero === "cap" ? 40 : 110);
    const retCtrlX = startX + (targetX - startX) * 0.65;
    const retCtrlY = Math.min(startY, targetY) - (hero === "cap" ? 20 : 70);

    const bot = document.createElement("div");
    const isWalker = hero === "cap";
    bot.className = `avenger-bot is-${hero}`;
    bot.setAttribute("aria-hidden", "true");
    const propHtml =
      hero === "cap"
        ? '<svg class="avenger-prop shield" width="22" height="22" viewBox="0 0 24 24">' +
          '<circle cx="12" cy="12" r="11" fill="#dc2626"/>' +
          '<circle cx="12" cy="12" r="8.2" fill="#f8fafc"/>' +
          '<circle cx="12" cy="12" r="5.5" fill="#dc2626"/>' +
          '<circle cx="12" cy="12" r="3" fill="#1d4ed8"/>' +
          '<polygon points="12,9 13,11.2 15.2,11.3 13.5,12.8 14,15 12,13.5 10,15 10.5,12.8 8.8,11.3 11,11.2" fill="#ffffff"/>' +
          "</svg>"
        : hero === "thor"
        ? '<svg class="avenger-prop mjolnir" width="22" height="22" viewBox="0 0 24 24">' +
          '<rect x="10.5" y="10" width="3" height="12" rx="1" fill="#78350f"/>' +
          '<rect x="3" y="2" width="18" height="10" rx="2.5" fill="#cbd5e1" stroke="#475569" stroke-width="1.2"/>' +
          '<line x1="6" y1="5" x2="18" y2="5" stroke="#60a5fa" stroke-width="1.5"/>' +
          '<line x1="6" y1="8" x2="18" y2="8" stroke="#60a5fa" stroke-width="0.8" opacity="0.6"/>' +
          "</svg>"
        : "";
    bot.innerHTML = (isWalker ? "" : '<span class="fm-rotor"></span>') + mascotHTML("worried") + propHtml;
    document.body.appendChild(bot);

    if (line1) towerSay(line1, 3200);

    const spawnImpactSparks = (px, py, colors, count = 12) => {
      for (let i = 0; i < count; i++) {
        const sp = document.createElement("div");
        sp.className = "avenger-spark";
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const dist = 24 + Math.random() * 44;
        const col = colors[i % colors.length];
        sp.style.left = px + "px";
        sp.style.top = py + "px";
        sp.style.background = col;
        sp.style.boxShadow = `0 0 8px ${col}, 0 0 3px #ffffff`;
        sp.style.setProperty("--sx", (Math.cos(ang) * dist).toFixed(1) + "px");
        sp.style.setProperty("--sy", (Math.sin(ang) * dist).toFixed(1) + "px");
        sp.setAttribute("aria-hidden", "true");
        document.body.appendChild(sp);
        later(() => sp.remove(), 580);
      }
    };

    const fireWeld = (bx, by) => {
      if (!bot.isConnected) return;
      const W = innerWidth;
      const H = innerHeight;
      const txPx = W * (0.32 + Math.random() * 0.36);
      const tyPx = H * (0.28 + Math.random() * 0.30);

      if (hero === "thor") {
        // Real Sky-to-Mjolnir-to-Target Jagged Thunder Strike in true pixel space
        const flash = document.createElement("div");
        flash.className = "thor-thunder-flash";
        flash.style.setProperty("--tx", ((txPx / W) * 100).toFixed(1) + "%");
        flash.style.setProperty("--ty", ((tyPx / H) * 100).toFixed(1) + "%");
        flash.setAttribute("aria-hidden", "true");
        document.body.appendChild(flash);
        later(() => flash.remove(), 580);

        const ring = document.createElement("div");
        ring.className = "thor-thunder-ring";
        ring.style.left = txPx + "px";
        ring.style.top = tyPx + "px";
        ring.setAttribute("aria-hidden", "true");
        document.body.appendChild(ring);
        later(() => ring.remove(), 680);

        const buildBolt = (x1, y1, x2, y2, steps, jitter) => {
          const pts = [[x1, y1]];
          for (let i = 1; i < steps; i++) {
            const t = i / steps;
            pts.push([
              x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter,
              y1 + (y2 - y1) * t + (Math.random() - 0.5) * (jitter * 0.35),
            ]);
          }
          pts.push([x2, y2]);
          return pts;
        };
        const skyToThor = buildBolt(bx + (Math.random() - 0.5) * 60, 0, bx, by - 8, 6, 34);
        const thorToTarget = buildBolt(bx, by - 4, txPx, tyPx, 8, 42);
        const mainPts = skyToThor.concat(thorToTarget.slice(1));
        const toStr = (arr) => arr.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

        let branchesSvg = "";
        for (let i = 2; i < mainPts.length - 2; i += 2) {
          const [sx, sy] = mainPts[i];
          const side = i % 4 === 0 ? 1 : -1;
          const bPts = buildBolt(sx, sy, sx + side * (35 + Math.random() * 55), sy + 35 + Math.random() * 55, 4, 22);
          branchesSvg += `<polyline points="${toStr(bPts)}" fill="none" stroke="#93c5fd" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/>`;
        }

        const bolt = document.createElement("div");
        bolt.className = "avenger-fx-layer";
        bolt.setAttribute("aria-hidden", "true");
        bolt.innerHTML =
          `<svg viewBox="0 0 ${W} ${H}">` +
          `<defs><filter id="thorGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` +
          `<g filter="url(#thorGlow)">` +
          `<polyline points="${toStr(mainPts)}" fill="none" stroke="#3b82f6" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.65"/>` +
          `<polyline points="${toStr(mainPts)}" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
          branchesSvg +
          `<circle cx="${txPx.toFixed(1)}" cy="${tyPx.toFixed(1)}" r="12" fill="#93c5fd" opacity="0.9"/>` +
          `<circle cx="${txPx.toFixed(1)}" cy="${tyPx.toFixed(1)}" r="5" fill="#ffffff"/>` +
          `</g></svg>`;
        document.body.appendChild(bolt);
        spawnImpactSparks(txPx, tyPx, ["#ffffff", "#60a5fa", "#93c5fd"], 14);
        later(() => bolt.remove(), 480);
        return;
      }

      if (hero === "spiderman") {
        // Twin silk web-shooters + detailed 8-spoke geometric Spider-Web in true pixel space
        const web = document.createElement("div");
        web.className = "spidey-web-fx";
        web.setAttribute("aria-hidden", "true");
        const R = 52;
        const spokes = 8;
        let webSvg = "";
        // Twin curved silk strands from Spider-Man to the web center
        const cx1 = (bx + txPx) / 2 - 18;
        const cy1 = (by + tyPx) / 2 - 22;
        const cx2 = (bx + txPx) / 2 + 18;
        const cy2 = (by + tyPx) / 2 + 16;
        webSvg += `<path d="M ${(bx - 6).toFixed(1)} ${by.toFixed(1)} Q ${cx1.toFixed(1)} ${cy1.toFixed(1)} ${txPx.toFixed(1)} ${tyPx.toFixed(1)}" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.95"/>`;
        webSvg += `<path d="M ${(bx + 6).toFixed(1)} ${by.toFixed(1)} Q ${cx2.toFixed(1)} ${cy2.toFixed(1)} ${txPx.toFixed(1)} ${tyPx.toFixed(1)}" fill="none" stroke="#e2e8f0" stroke-width="1.4" opacity="0.85"/>`;

        const outerPts = [];
        for (let i = 0; i < spokes; i++) {
          const a = (Math.PI * 2 * i) / spokes + 0.2;
          const ex = txPx + Math.cos(a) * R;
          const ey = tyPx + Math.sin(a) * R;
          outerPts.push([ex, ey, a]);
          webSvg += `<line x1="${txPx.toFixed(1)}" y1="${tyPx.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="#ffffff" stroke-width="1.35" opacity="0.9"/>`;
        }
        // 3 concentric catenary silk rings
        [0.32, 0.60, 0.88].forEach((scaleR) => {
          for (let i = 0; i < spokes; i++) {
            const p1 = outerPts[i];
            const p2 = outerPts[(i + 1) % spokes];
            const x1 = txPx + (p1[0] - txPx) * scaleR;
            const y1 = tyPx + (p1[1] - tyPx) * scaleR;
            const x2 = txPx + (p2[0] - txPx) * scaleR;
            const y2 = tyPx + (p2[1] - tyPx) * scaleR;
            const midA = (p1[2] + (i + 1 === spokes ? Math.PI * 2 + 0.2 : p2[2])) / 2;
            const pull = scaleR * 0.82 * R;
            const qx = txPx + Math.cos(midA) * pull;
            const qy = tyPx + Math.sin(midA) * pull;
            webSvg += `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${qx.toFixed(1)} ${qy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="#ffffff" stroke-width="1.15" opacity="0.85"/>`;
          }
        });

        web.innerHTML =
          `<svg viewBox="0 0 ${W} ${H}">` +
          `<defs><filter id="webShadow" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="1" stdDeviation="1.5" flood-color="#0f172a" flood-opacity="0.55"/></filter></defs>` +
          `<g filter="url(#webShadow)">${webSvg}</g></svg>`;
        document.body.appendChild(web);
        spawnImpactSparks(txPx, tyPx, ["#ffffff", "#e2e8f0"], 8);
        later(() => web.remove(), 1150);
        return;
      }

      if (hero === "cap") {
        // Captain America throws his actual spinning Vibranium Shield to the target & it ricochets back!
        const shield = document.createElement("div");
        shield.className = "cap-thrown-shield";
        shield.setAttribute("aria-hidden", "true");
        shield.innerHTML =
          '<svg width="26" height="26" viewBox="0 0 24 24">' +
          '<circle cx="12" cy="12" r="11" fill="#dc2626"/>' +
          '<circle cx="12" cy="12" r="8.2" fill="#f8fafc"/>' +
          '<circle cx="12" cy="12" r="5.5" fill="#dc2626"/>' +
          '<circle cx="12" cy="12" r="3" fill="#1d4ed8"/>' +
          '<polygon points="12,9 13,11.2 15.2,11.3 13.5,12.8 14,15 12,13.5 10,15 10.5,12.8 8.8,11.3 11,11.2" fill="#ffffff"/>' +
          "</svg>";
        document.body.appendChild(shield);
        const st0 = performance.now();
        const stDur = 680;
        let hitDone = false;
        const stTick = (now) => {
          const sp = Math.min(1, (now - st0) / stDur);
          const arc = sp < 0.5 ? sp * 2 : (1 - sp) * 2;
          const ease = 1 - Math.pow(1 - arc, 2);
          const sx = bx + (txPx - bx) * ease;
          const sy = by + (tyPx - by) * ease - Math.sin(sp * Math.PI) * 28;
          if (sp >= 0.48 && !hitDone) {
            hitDone = true;
            spawnImpactSparks(txPx, tyPx, ["#ef4444", "#ffffff", "#3b82f6"], 12);
          }
          shield.style.left = sx.toFixed(1) + "px";
          shield.style.top = sy.toFixed(1) + "px";
          shield.style.transform = `translate(-50%, -50%) rotate(${(sp * 900).toFixed(0)}deg)`;
          if (sp < 1) requestAnimationFrame(stTick);
          else shield.remove();
        };
        requestAnimationFrame(stTick);
        return;
      }

      // Iron Man: Layered Plasma Repulsor Beam + Welding Sparks in true pixel space
      const el = document.createElement("div");
      el.className = "avenger-fx-layer";
      el.setAttribute("aria-hidden", "true");
      el.innerHTML =
        `<svg viewBox="0 0 ${W} ${H}">` +
        `<defs><filter id="ironGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` +
        `<g filter="url(#ironGlow)">` +
        `<line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${txPx.toFixed(1)}" y2="${tyPx.toFixed(1)}" stroke="#0284c7" stroke-width="10" stroke-linecap="round" opacity="0.5"/>` +
        `<line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${txPx.toFixed(1)}" y2="${tyPx.toFixed(1)}" stroke="#38bdf8" stroke-width="4.5" stroke-linecap="round"/>` +
        `<line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${txPx.toFixed(1)}" y2="${tyPx.toFixed(1)}" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>` +
        `<circle cx="${txPx.toFixed(1)}" cy="${tyPx.toFixed(1)}" r="11" fill="#38bdf8" opacity="0.75"/>` +
        `<circle cx="${txPx.toFixed(1)}" cy="${tyPx.toFixed(1)}" r="5" fill="#ffffff"/>` +
        `</g></svg>`;
      document.body.appendChild(el);
      spawnImpactSparks(txPx, tyPx, ["#38bdf8", "#facc15", "#ffffff"], 12);
      later(() => el.remove(), 380);
    };

    const qBez = (p0, p1, p2, t) => (1 - t) * (1 - t) * p0 + 2 * (1 - t) * t * p1 + t * t * p2;
    const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

    const totalMs = 7400;
    const t0 = performance.now();
    let fired1 = false;
    let fired2 = false;
    let said2 = false;
    let curX = startX;
    let curY = startY;
    let lastTrail = 0;

    // Drop character-specific trail particles
    const dropTrail = (px, py, now) => {
      if (now - lastTrail < 90) return; // throttle
      lastTrail = now;
      const dot = document.createElement("div");
      const cls = hero === "ironman" ? "iron" : hero === "cap" ? "cap" : hero === "spiderman" ? "spidey" : "thor";
      dot.className = "avenger-trail " + cls;
      dot.style.left = px + "px";
      dot.style.top = py + "px";
      dot.setAttribute("aria-hidden", "true");
      document.body.appendChild(dot);
      later(() => dot.remove(), 620);
    };

    const tick = (now) => {
      if (!bot.isConnected || isChatOpen() || !isDoomsdayTheme(currentTheme())) {
        bot.remove();
        return;
      }
      const p = Math.min(1, (now - t0) / totalMs);
      let x, y, scale = 0.95, alpha = 1, tilt = 0;

      if (p < 0.28) {
        // Phase 1: Slowly emerge from Avengers Tower and arc smoothly to target
        const u = easeInOut(p / 0.28);
        x = qBez(startX, outCtrlX, targetX, u);
        y = qBez(startY, outCtrlY, targetY, u);
        if (isWalker) y += Math.abs(Math.sin(u * Math.PI * 6)) * -7;
        scale = 0.4 + 0.55 * Math.min(1, u * 1.4);
        alpha = Math.min(1, u * 2.2);
        tilt = isWalker ? Math.sin(u * Math.PI * 6) * 5 : 10 * (1 - u);
      } else if (p < 0.72) {
        // Phase 2: Slow, organic figure-8 repair patrol around the damaged spot
        const u = (p - 0.28) / 0.44;
        const swayX = Math.sin(u * Math.PI * 2) * 18;
        const swayY = Math.sin(u * Math.PI * 4) * 9;
        x = targetX + swayX;
        y = targetY + swayY;
        tilt = Math.cos(u * Math.PI * 2) * 6;
        if (u > 0.12 && !fired1) { fired1 = true; fireWeld(x, y); }
        if (u > 0.45 && !said2) { said2 = true; if (line2) towerSay(line2, 3000); }
        if (u > 0.62 && !fired2) { fired2 = true; fireWeld(x, y); }
      } else {
        // Phase 3: Slowly arc back into Avengers Tower and fade inside
        const u = easeInOut((p - 0.72) / 0.28);
        x = qBez(targetX, retCtrlX, startX, u);
        y = qBez(targetY, retCtrlY, startY, u);
        if (isWalker) y += Math.abs(Math.sin(u * Math.PI * 6)) * -7;
        scale = 0.95 - 0.55 * Math.max(0, (u - 0.35) / 0.65);
        alpha = u > 0.65 ? Math.max(0, (1 - u) / 0.35) : 1;
        tilt = isWalker ? Math.sin(u * Math.PI * 6) * 5 : -10 * u;
      }

      curX = x;
      curY = y;
      bot.style.left = curX.toFixed(1) + "px";
      bot.style.top = curY.toFixed(1) + "px";
      bot.style.opacity = alpha.toFixed(2);
      bot.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(2)}) rotate(${tilt.toFixed(1)}deg)`;
      if (alpha > 0.35) dropTrail(curX, curY, now);

      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        bot.remove();
      }
    };
    requestAnimationFrame(tick);
  }

  function dispatchAvengersRepair(kind) {
    if (!isDoomsdayTheme(currentTheme()) || isChatOpen()) return;
    if (kind === "lightning") {
      later(() => {
        spawnAvenger("ironman", 24, 34, "STARK TECH: PATCHING CSS... \uD83D\uDD27", "JARVIS, HE BROKE THE DIVS AGAIN!!", "#38bdf8");
        spawnAvenger("spiderman", 68, 30, "THWIP! WEBBING THE GLITCHED DIVS!! \uD83D\uDD78\uFE0F", "MR. STARK, THE HEADER IS STICKY NOW!", "#ffffff");
      }, 650);
    } else if (kind === "fall") {
      later(() => {
        spawnAvenger("cap", 46, 32, "HOLDING THE LETTERS UP! \uD83D\uDEE1\uFE0F", "WHY IS 'B-I-A-A-C' SO HEAVY?!", "#ef4444");
        spawnAvenger("spiderman", 66, 26, "THWIP!! WEBBING THE CARDS BACK UP! \uD83D\uDD78\uFE0F", "GOT 'EM! NOBODY DROP THE SCHEDULE!", "#ffffff");
      }, 650);
    } else if (kind === "melt") {
      later(() => {
        spawnAvenger("thor", 72, 34, "BRINGING THE THUNDER!! \u26A1\uD83D\uDD28", "BY ODIN, BEHOLD MY LIGHTNING!!", "#60a5fa");
        spawnAvenger("spiderman", 34, 32, "WEBBING THE PUDDLE TOGETHER!! \uD83D\uDD78\uFE0F", "I NEED A BIGGER MOP, THOR!!", "#ffffff");
      }, 750);
    } else if (kind === "shockwave") {
      later(() => {
        spawnAvenger("ironman", 20, 42, "HOLD THE LEFT BORDER!! \uD83D\uDD27", "MY SUIT IS HUE-SHIFTING!!", "#38bdf8");
        spawnAvenger("cap", 78, 42, "HOLDING THE RIGHT!! \uD83D\uDEE1\uFE0F", "STARK, THAT'S A CARD!!", "#ef4444");
      }, 750);
    } else if (kind === "storm") {
      later(() => spawnAvenger("ironman", 22, 30, "AVENGERS\u2026 CLEAN UP!! \uD83D\uDEE0\uFE0F", "STOP FLYING AROUND, VICTOR!!", "#38bdf8"), 550);
      later(() => spawnAvenger("spiderman", 42, 24, "THWIP! WEBBING EVERYTHING DOWN!! \uD83D\uDD78\uFE0F", "STOP FLOATING, RG ROYAL HOTEL!!", "#ffffff"), 1100);
      later(() => spawnAvenger("cap", 56, 58, "CATCHING FALLING CARDS! \uD83D\uDEE1\uFE0F", "WHO BOOKED THIS GRAVITY?!", "#ef4444"), 1650);
      later(() => spawnAvenger("thor", 78, 28, "THUNDER FOR ASGARD & WIFI!! \u26A1", "MY HAMMER HIT A FOOTER!!", "#60a5fa"), 2150);
    }
  }

  function doomChaos(kind) {
    if (!isDoomsdayTheme(currentTheme()) || isChatOpen()) return;
    flashDoomHud();
    fab.classList.add("doom-casting");
    dispatchAvengersRepair(kind);
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      later(() => fab.classList.remove("doom-casting"), 1200);
      return;
    }
    if (kind === "lightning") {
      later(() => fireDoomBeams(4), 180);
      later(() => fireDoomBeams(3), 520);
      later(() => {
        document.body.classList.add("doom-shaking", "doom-glitching");
        later(() => document.body.classList.remove("doom-shaking"), 1500);
        // Keep page glitching until Iron Man & Spider-Man arrive and repair it (~4.3s)
        later(() => document.body.classList.remove("doom-glitching"), 4300);
      }, 220);
      later(() => fab.classList.remove("doom-casting"), 2200);
    } else if (kind === "fall") {
      // Doom leaps up, then slams down at ~420ms -> stays broken until Cap & Spidey repair it!
      later(() => {
        spawnGroundImpact();
        fireDoomBeams(2);
        document.body.classList.add("doom-falling", "doom-shaking");
        later(() => document.body.classList.remove("doom-shaking"), 1400);
        later(() => document.body.classList.remove("doom-falling"), 4450);
      }, 420);
      later(() => fab.classList.remove("doom-casting"), 2200);
    } else if (kind === "melt") {
      fireDoomBeams(3);
      later(() => fireDoomBeams(2), 450);
      runLiquidMelt();
      document.body.classList.add("doom-melting");
      // Stays melted until Thor's thunder & Spider-Man's web restore it!
      later(() => document.body.classList.remove("doom-melting"), 4750);
      later(() => fab.classList.remove("doom-casting"), 2800);
    } else if (kind === "shockwave") {
      later(() => {
        const o = getDoomOrigin();
        const ring = document.createElement("div");
        ring.className = "doom-shockwave-ring";
        ring.setAttribute("aria-hidden", "true");
        ring.style.right = (innerWidth - o.px) + "px";
        ring.style.bottom = (innerHeight - o.py) + "px";
        document.body.appendChild(ring);
        requestAnimationFrame(() => ring.classList.add("expand"));
        document.body.classList.add("doom-warping", "doom-shaking");
        later(() => ring.remove(), 1450);
        later(() => document.body.classList.remove("doom-shaking"), 1500);
        later(() => document.body.classList.remove("doom-warping"), 4450);
      }, 450);
      later(() => fab.classList.remove("doom-casting"), 3000);
    } else if (kind === "storm") {
      document.body.classList.add("doom-storm", "doom-warping");
      spawnChaosSwarm();
      const beamTimes = [250, 1100, 2100, 3200, 4400];
      beamTimes.forEach((ms) => later(() => {
        if (isDoomsdayTheme(currentTheme()) && !isChatOpen()) fireDoomBeams(2);
      }, ms));
      later(flashDoomHud, 2200);
      later(() => {
        document.body.classList.remove("doom-storm", "doom-warping");
        fab.classList.remove("doom-casting");
      }, 6100);
    }
  }

  function wave() {
    fab.classList.add("waving");
    if (isDoomsdayTheme(currentTheme())) {
      say("KNEEL BEFORE DOOM! (and hydrate) \uD83D\uDC4B\u26A1", 2400);
      doomChaos("lightning");
    } else if (Math.random() < 0.45) {
      say(isChristmasTheme(currentTheme()) ? "ho ho ho! \uD83C\uDF85" : "hello there! \uD83D\uDC4B", 2200);
    }
    later(() => fab.classList.remove("waving"), 2600);
    return 2900;
  }
  function roll() {
    hideBubble(); // no floating message while it's rolling
    fab.classList.add("rolling");
    if (isDoomsdayTheme(currentTheme())) {
      say("I SNEEZED IN LATVERIAN!! \uD83E\uDEE0\u26A1", 2100);
      doomChaos("melt");
    }
    later(() => fab.classList.remove("rolling"), 1200);
    return isDoomsdayTheme(currentTheme()) ? 2300 : 1500;
  }
  function jump() {
    fab.classList.add("jumping");
    if (isDoomsdayTheme(currentTheme())) {
      say("OOPS. GRAVITY WAS ON THE WRONG SETTING. \u2604\uFE0F", 2100);
      doomChaos("fall");
    }
    later(() => fab.classList.remove("jumping"), 700);
    return isDoomsdayTheme(currentTheme()) ? 1750 : 950;
  }
  function grow() {
    hideBubble(); // no floating message while it's growing huge
    setForm("bot");
    fab.classList.add("huge"); // slowly swells up in the same friendly colours
    if (isDoomsdayTheme(currentTheme())) {
      say("LOOK AT MY GIGANTIC PIXELS, MORTAL! \uD83C\uDF00", 2400);
      doomChaos("shockwave");
    }
    later(() => fab.classList.remove("huge"), 5000);
    return 5600;
  }
  function takeOff() {
    clearMoves();
    setForm("bot");
    showGhost(true); // leave a waving chat button behind so you can still tap
    fab.classList.add("flying");
    if (isDoomsdayTheme(currentTheme())) {
      say("STARK CAN'T CATCH ME!! \u26A1\uD83D\uDEF8", 2200);
      doomChaos("storm");
    } else if (Math.random() < 0.6) {
      say("wheee! \uD83D\uDEF8", 1800);
    }
    later(() => {
      fab.classList.remove("flying");
      showGhost(false);
      if (Math.random() < 0.6) {
        say(isDoomsdayTheme(currentTheme()) ? "DOOM HAS RETURNED. DID YOU MISS ME?" : "I\u2019m back!", 2000);
      }
    }, 13000);
    return 13700;
  }
  
  // (Toast announcements are handled by toast() itself now — it parks the
  // button with .away and holds this scene loop via __mascotSayUntil.)


  // Run the scenes one after another, forever. Pause while the chat is open.
  // minuteFlipBusy is set while the minute-flip overlay scene is running so that
  // chain() doesn't stomp over it.
  // let minuteFlipBusy = false;

  function chain(steps, done) {
    let i = 0;
    (function step() {
      // Checked on every hop, not just at the start: the page can be hidden
      // in the middle of a scene, and the next hop is where the show stops.
      if (!running || document.hidden) return;
      if (i >= steps.length) return done();
      // Mid-announcement (toast): hold the show until the mascot finishes.
      if (window.__mascotSayUntil && Date.now() < window.__mascotSayUntil) {
        return later(step, 800);
      }
      if (isChatOpen()) {
        clearMoves();
        setForm("box");
        return later(step, 900);
      }
      const dur = steps[i++]() || 600;
      later(step, dur);
    })();
  }
  // ---- Cute, gentle, flowing Santa Acts (Christmas-only, distinct from regular mascot & Doom) ----
  function spawnSantaParticles(symbols, count, spreadX, baseDurMs) {
    if (isChatOpen() || !isChristmasTheme(currentTheme())) return;
    const r = fab.getBoundingClientRect();
    const ox = r.left + r.width / 2;
    const oy = r.top + r.height * 0.35;
    for (let i = 0; i < count; i++) {
      later(() => {
        if (isChatOpen() || !isChristmasTheme(currentTheme())) return;
        const p = document.createElement("div");
        p.className = "santa-float-particle";
        p.textContent = symbols[i % symbols.length];
        p.style.left = (ox + (Math.random() - 0.5) * spreadX).toFixed(1) + "px";
        p.style.top = (oy + (Math.random() - 0.5) * 16).toFixed(1) + "px";
        p.style.setProperty("--dx1", ((Math.random() - 0.5) * 32).toFixed(0) + "px");
        p.style.setProperty("--dx2", ((Math.random() - 0.5) * 46).toFixed(0) + "px");
        p.style.setProperty("--dx3", ((Math.random() - 0.5) * 38).toFixed(0) + "px");
        p.style.setProperty("--r1", ((Math.random() - 0.5) * 26).toFixed(0) + "deg");
        p.style.setProperty("--r2", ((Math.random() - 0.5) * 30).toFixed(0) + "deg");
        const dur = baseDurMs + Math.random() * 700;
        p.style.setProperty("--dur", (dur / 1000).toFixed(2) + "s");
        p.setAttribute("aria-hidden", "true");
        document.body.appendChild(p);
        later(() => p.remove(), dur + 100);
      }, i * 180);
    }
  }

  // 1. Santa flies sitting on top of a striped North-Pole magic stick
  function santaStickFlight() {
    if (isChatOpen() || !isChristmasTheme(currentTheme())) return 1200;
    clearMoves();
    setForm("bot");
    showGhost(true);
    fab.style.opacity = "0";
    fab.style.pointerEvents = "none";
    say("wheee! riding my candy stick! \uD83C\uDF85\u2728", 2400);

    const r = fab.getBoundingClientRect();
    const sx = r.left + r.width / 2;
    const sy = r.top + r.height / 2;
    const W = innerWidth;
    const H = innerHeight;
    const pts = [
      { x: sx, y: sy },
      { x: W * 0.82, y: H * 0.56 },
      { x: W * 0.62, y: H * 0.28 },
      { x: W * 0.34, y: H * 0.25 },
      { x: W * 0.24, y: H * 0.48 },
      { x: W * 0.58, y: H * 0.62 },
      { x: sx, y: sy },
    ];

    const roamer = document.createElement("div");
    roamer.className = "santa-roam-bot is-santa has-stick";
    roamer.setAttribute("aria-hidden", "true");
    const stickSvg =
      '<svg class="santa-magic-stick" viewBox="0 0 80 18">' +
      '<defs><pattern id="caneStripe" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">' +
      '<rect width="5" height="10" fill="#dc2626"/><rect x="5" width="5" height="10" fill="#ffffff"/>' +
      '</pattern></defs>' +
      '<rect x="6" y="6.5" width="64" height="5.5" rx="2.7" fill="url(#caneStripe)" stroke="#991b1b" stroke-width="0.8"/>' +
      '<polygon points="6,9 1,4 4,9 1,14" fill="#fde047"/>' +
      '<polygon points="73,2 75,7 80,9 75,11 73,16 71,11 66,9 71,7" fill="#fde047" stroke="#f59e0b" stroke-width="0.6"/>' +
      '</svg>';
    roamer.innerHTML = mascotHTML("happy") + stickSvg;
    document.body.appendChild(roamer);

    const totalMs = 6800;
    const t0 = performance.now();
    let lastDust = 0;
    let prevX = sx;
    const catmull = (p0, p1, p2, p3, t) => {
      const t2 = t * t, t3 = t2 * t;
      return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
    };

    const tick = (now) => {
      if (!roamer.isConnected || isChatOpen() || !isChristmasTheme(currentTheme())) {
        roamer.remove();
        fab.style.opacity = "";
        fab.style.pointerEvents = "";
        showGhost(false);
        return;
      }
      const p = Math.min(1, (now - t0) / totalMs);
      const segs = pts.length - 1;
      const scaled = p * segs;
      const idx = Math.min(segs - 1, Math.floor(scaled));
      const lt = scaled - idx;
      const x = catmull(pts[Math.max(0, idx - 1)].x, pts[idx].x, pts[Math.min(segs, idx + 1)].x, pts[Math.min(segs, idx + 2)].x, lt);
      const y = catmull(pts[Math.max(0, idx - 1)].y, pts[idx].y, pts[Math.min(segs, idx + 1)].y, pts[Math.min(segs, idx + 2)].y, lt) + Math.sin(p * Math.PI * 6) * 5;
      const dir = x < prevX ? -1 : 1;
      prevX = x;
      const tilt = Math.sin(p * Math.PI * 5) * 6;

      roamer.style.left = x.toFixed(1) + "px";
      roamer.style.top = y.toFixed(1) + "px";
      roamer.style.transform = `translate(-50%, -50%) scaleX(${dir}) rotate(${tilt.toFixed(1)}deg)`;

      if (now - lastDust > 85) {
        lastDust = now;
        const d = document.createElement("div");
        d.className = "santa-stardust";
        d.style.left = (x - dir * 24).toFixed(1) + "px";
        d.style.top = (y + 18).toFixed(1) + "px";
        d.setAttribute("aria-hidden", "true");
        document.body.appendChild(d);
        later(() => d.remove(), 860);
      }

      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        roamer.remove();
        fab.style.opacity = "";
        fab.style.pointerEvents = "";
        showGhost(false);
        say("smooth landing! \uD83C\uDF85\u2728", 1800);
      }
    };
    requestAnimationFrame(tick);
    return 7300;
  }

  // 2. Santa slowly walks up the right wall for ~3.6s, pauses, then jumps down!
  function santaWallWalk() {
    if (isChatOpen() || !isChristmasTheme(currentTheme())) return 1200;
    clearMoves();
    setForm("bot");
    showGhost(true);
    fab.style.opacity = "0";
    fab.style.pointerEvents = "none";
    say("climbing the wall to check the lights! \uD83C\uDF85", 2400);

    const r = fab.getBoundingClientRect();
    const sx = r.left + r.width / 2;
    const sy = r.top + r.height / 2;
    const wallX = innerWidth - 26;
    const topY = Math.max(78, innerHeight * 0.16);

    const roamer = document.createElement("div");
    roamer.className = "santa-roam-bot is-santa wall-walking";
    roamer.setAttribute("aria-hidden", "true");
    roamer.innerHTML = mascotHTML("happy");
    document.body.appendChild(roamer);

    const totalMs = 6400;
    const t0 = performance.now();
    let saidTop = false;
    let saidJump = false;

    const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

    const tick = (now) => {
      if (!roamer.isConnected || isChatOpen() || !isChristmasTheme(currentTheme())) {
        roamer.remove();
        fab.style.opacity = "";
        fab.style.pointerEvents = "";
        showGhost(false);
        return;
      }
      const p = Math.min(1, (now - t0) / totalMs);
      let x = sx, y = sy, rot = 0, scaleY = 1;

      if (p < 0.10) {
        // Step onto the right wall and rotate sideways (-90deg so feet touch right edge)
        const u = easeInOut(p / 0.10);
        x = sx + (wallX - sx) * u;
        y = sy;
        rot = -90 * u;
      } else if (p < 0.66) {
        // Slowly walk up the right wall (~3.6s!)
        const u = (p - 0.10) / 0.56;
        x = wallX + Math.sin(u * Math.PI * 14) * 1.5;
        y = sy + (topY - sy) * easeInOut(u);
        rot = -90 + Math.sin(u * Math.PI * 14) * 4;
      } else if (p < 0.76) {
        // Pause at the top, look down!
        roamer.classList.remove("wall-walking");
        const u = (p - 0.66) / 0.10;
        x = wallX - 10 * u;
        y = topY;
        rot = -90 + 90 * easeInOut(u);
        if (!saidTop) {
          saidTop = true;
          say("whew, nice view! jumping down! \uD83C\uDF85\u2728", 2000);
        }
      } else {
        // Jump off the wall in a graceful arc back down to his corner!
        const u = (p - 0.76) / 0.24;
        if (!saidJump) {
          saidJump = true;
          spawnSantaParticles(["\u2744\uFE0F", "\u2728"], 4, 24, 1500);
        }
        const jumpX = wallX - 10;
        x = jumpX + (sx - jumpX) * easeInOut(u) - Math.sin(u * Math.PI) * 34;
        y = topY + (sy - topY) * (u * u);
        rot = Math.sin(u * Math.PI) * -14;
        if (u > 0.88) scaleY = 0.86 + 0.14 * ((u - 0.88) / 0.12);
      }

      roamer.style.left = x.toFixed(1) + "px";
      roamer.style.top = y.toFixed(1) + "px";
      roamer.style.transform = `translate(-50%, -50%) rotate(${rot.toFixed(1)}deg) scaleY(${scaleY.toFixed(2)})`;

      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        roamer.remove();
        fab.style.opacity = "";
        fab.style.pointerEvents = "";
        showGhost(false);
      }
    };
    requestAnimationFrame(tick);
    return 6800;
  }

  // 3. Santa dances VERY heavily!
  function santaHeavyDance() {
    setForm("bot");
    fab.classList.add("santa-heavy-dance");
    say("jingle bell rock!! \uD83C\uDFB6\uD83D\uDD7A\uD83C\uDF85", 2800);
    spawnSantaParticles(["\uD83C\uDFB5", "\uD83C\uDFB6", "\u2728", "\uD83D\uDD14", "\u2B50"], 12, 54, 2600);
    later(() => fab.classList.remove("santa-heavy-dance"), 3600);
    return 4000;
  }

  // 4. Santa throws candies all over the screen!
  function santaCandyShower() {
    setForm("bot");
    fab.classList.add("santa-caroling");
    say("candies for everyone!! \uD83C\uDF6C\uD83C\uDF6D\uD83C\uDF85", 2800);

    const r = fab.getBoundingClientRect();
    const ox = r.left + r.width / 2;
    const oy = r.top + r.height * 0.4;
    const treats = ["\uD83C\uDF6C", "\uD83C\uDF6D", "\uD83C\uDF6B", "\uD83C\uDF6A", "\uD83E\uDDC1"];
    const totalCandies = 16;

    for (let i = 0; i < totalCandies; i++) {
      later(() => {
        if (isChatOpen() || !isChristmasTheme(currentTheme())) return;
        const c = document.createElement("div");
        c.className = "santa-candy";
        c.textContent = treats[i % treats.length];
        c.setAttribute("aria-hidden", "true");
        document.body.appendChild(c);

        const tx = innerWidth * (0.08 + Math.random() * 0.84);
        const ty = innerHeight * (0.20 + Math.random() * 0.68);
        const arcPeak = 80 + Math.random() * 140;
        const spin = (Math.random() - 0.5) * 540;
        const flyMs = 1050 + Math.random() * 450;
        const stayMs = 1500;
        const t0 = performance.now();

        const cTick = (now) => {
          if (!c.isConnected || isChatOpen() || !isChristmasTheme(currentTheme())) {
            c.remove();
            return;
          }
          const elapsed = now - t0;
          if (elapsed < flyMs) {
            const u = elapsed / flyMs;
            const ease = 1 - Math.pow(1 - u, 2);
            const cx = ox + (tx - ox) * ease;
            const cy = oy + (ty - oy) * ease - Math.sin(u * Math.PI) * arcPeak;
            c.style.left = cx.toFixed(1) + "px";
            c.style.top = cy.toFixed(1) + "px";
            c.style.opacity = "1";
            c.style.transform = `translate(-50%, -50%) rotate(${(spin * u).toFixed(0)}deg) scale(${(0.7 + 0.4 * Math.sin(u * Math.PI)).toFixed(2)})`;
            requestAnimationFrame(cTick);
          } else if (elapsed < flyMs + stayMs) {
            const settleU = Math.min(1, (elapsed - flyMs) / 260);
            const bounce = Math.abs(Math.sin(settleU * Math.PI * 2)) * -8 * (1 - settleU);
            const fade = elapsed > flyMs + stayMs - 450 ? (flyMs + stayMs - elapsed) / 450 : 1;
            c.style.left = tx.toFixed(1) + "px";
            c.style.top = (ty + bounce).toFixed(1) + "px";
            c.style.opacity = Math.max(0, fade).toFixed(2);
            c.style.transform = `translate(-50%, -50%) rotate(${spin.toFixed(0)}deg) scale(1)`;
            requestAnimationFrame(cTick);
          } else {
            c.remove();
          }
        };
        requestAnimationFrame(cTick);
      }, i * 110);
    }

    later(() => fab.classList.remove("santa-caroling"), 2600);
    return 4400;
  }

  // Every scene stays in the show — grow and the flight included — but each
  // appearance is ONE act: morph, a single move, morph back, then a long rest.
  // Acts play in a fixed, escalating order — the calm ones first, the big
  // spectacles (grow, flight) only after the smaller ones have had their turn.
  const ACTS = [wave, jump, roll, grow, takeOff];
  const SANTA_ACTS = [santaHeavyDance, santaCandyShower, santaWallWalk, santaStickFlight];
  let actIdx = 0;
  function cycle() {
    if (!running || document.hidden) return;
    const pool = isChristmasTheme(currentTheme()) ? SANTA_ACTS : ACTS;
    chain(
      [
        toMascot,
        () => pool[actIdx++ % pool.length](),
        toBox,
        idleBox,
      ],
      cycle
    );
  }

  // ---- Clap to flip the theme (dark <-> light). Best-effort: uses the mic to
  // hear a sharp clap; if the browser blocks the mic, it simply does nothing.
  // let clapStarted = false;
  // function onClap() {
  //   toggleTheme();
  //   say("wooooh seriously?! \uD83D\uDE32", 2400);
  //   if (canPlay()) boops();
  // }
  // async function initClap() {
  //   if (clapStarted) return;
  //   clapStarted = true;
  //   if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
  //   try {
  //     const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  //     const ac = actx || new (window.AudioContext || window.webkitAudioContext)();
  //     actx = ac;
  //     const src = ac.createMediaStreamSource(stream);
  //     const analyser = ac.createAnalyser();
  //     analyser.fftSize = 1024;
  //     analyser.smoothingTimeConstant = 0;
  //     src.connect(analyser);
  //     const time = new Uint8Array(analyser.fftSize);
  //     const freq = new Uint8Array(analyser.frequencyBinCount);
  //     const hzPerBin = ac.sampleRate / 2 / analyser.frequencyBinCount;
  //     let prevPeak = 0;
  //     let lastClap = 0;
  //     // A hand-clap is special: a very short, LOUD spike (fast attack from near
  //     // silence) whose energy is spread BROADBAND and BRIGHT (lots of treble).
  //     // Voices, music and the mascot's own beeps are tonal / low-pitched, so we
  //     // reject anything that isn't both wide-band and bright \u2014 that way ONLY a
  //     // real clap flips the theme, not other sounds.
  //     (function listen() {
  //       analyser.getByteTimeDomainData(time);
  //       analyser.getByteFrequencyData(freq);
  //       let peak = 0;
  //       for (let i = 0; i < time.length; i++) {
  //         const v = Math.abs(time[i] - 128);
  //         if (v > peak) peak = v;
  //       }
  //       let total = 0;
  //       let high = 0;
  //       let loudBins = 0;
  //       for (let i = 0; i < freq.length; i++) {
  //         const v = freq[i];
  //         total += v;
  //         if (i * hzPerBin > 2500) high += v; // treble energy
  //         if (v > 96) loudBins++; // how many bands lit up
  //       }
  //       const highRatio = total > 0 ? high / total : 0; // brightness
  //       const spread = loudBins / freq.length; // broadband-ness
  //       const now = performance.now();
  //       const sharp = peak > 80 && prevPeak < 22; // sudden loud from quiet
  //       const clapLike = spread > 0.28 && highRatio > 0.3;
  //       if (sharp && clapLike && now - lastClap > 1200) {
  //         lastClap = now;
  //         onClap();
  //       }
  //       prevPeak = peak;
  //       requestAnimationFrame(listen);
  //     })();
  //   } catch (e) {
  //     /* mic blocked or unavailable \u2014 clap-to-theme just stays off */
  //   }
  // }

  // ---- Minute-flip scene --------------------------------------------------
  // At second :50 THE ACTUAL mascot (chat-widget wrapper translated via CSS
  // transform) flies to the countdown Mins box.  Sequence:
  //   :50  → wind-up wobble (0.52s)
  //   :50  → pop-up launch phase (0.28s) then arc to counter (1.1s)
  //   :52  → spring-arrival bounce, start gentle hover-bob
  //   :52  → overlay clone of Mins box appears; violent grab-shake
  //   :53  → tear: old number spins 3× into dustbin
  //   :00  → overlay removed, new number slaps in, victory dance
  //   :01  → fly home, minuteFlipBusy = false
  //
  // DOM note: tick() in index.html calls el.innerHTML=… every second, so all
  // .count-box refs go stale.  The overlay absorbs this.  We re-query at :00.
  // -------------------------------------------------------------------------
  // setInterval(() => {
  //   if (isChatOpen() || minuteFlipBusy) return;
  //   if (new Date().getSeconds() !== 50) return;

  //   const countdownEl = document.getElementById("countdown");
  //   if (!countdownEl) return;

  //   const minsBox = Array.from(countdownEl.querySelectorAll(".count-box")).find(
  //     (b) => /min/i.test((b.querySelector(".cap") || {}).textContent || "")
  //   );
  //   if (!minsBox) return;

  //   minuteFlipBusy = true;
  //   clearMoves();       // stop any current fab CSS animation cleanly
  //   setForm("bot");     // show mascot face

  //   const widget = fab.parentElement; // .chat-widget (position:fixed wrapper)
  //   widget.style.transition = "";
  //   widget.style.transform  = "";    // reset any leftover transform

  //   const _t0 = new Date();
  //   const msToFlip = (60 - _t0.getSeconds()) * 1000 - _t0.getMilliseconds();
  //   // Total elapsed by the time the innermost tear callback runs: ~3530ms
  //   const ELAPSED_AT_TEAR = 500 + 280 + 1100 + 620 + 1030;

  //   // ── Stage 1: Wind-up wobble (0 → 520ms) ───────────────────────────────
  //   fab.classList.add("mf-windup");
  //   setTimeout(() => fab.classList.remove("mf-windup"), 520);

  //   // ── Stage 2: Launch (at 500ms) ─────────────────────────────────────────
  //   setTimeout(() => {
  //     if (canPlay()) takeoffSound();

  //     const wR = widget.getBoundingClientRect();
  //     const mR = minsBox.getBoundingClientRect();
  //     const dx = (mR.left + mR.width  / 2) - (wR.left + wR.width  / 2);
  //     const dy = (mR.top  - 40) - wR.top;

  //     // Phase A: pop upward first (like a rocket ignition)
  //     widget.style.transition = "transform 0.28s cubic-bezier(0.4,0,1,1)";
  //     widget.style.transform  = "translate(0,-32px) scale(1.24) rotate(-8deg)";

  //     // Phase B: arc across to the counter
  //     setTimeout(() => {
  //       widget.style.transition = "transform 1.1s cubic-bezier(0.4,0,0.2,1)";
  //       widget.style.transform  = `translate(${dx}px,${dy}px) scale(1) rotate(0deg)`;
  //     }, 280);
  //   }, 500);

  //   // ── Stage 3: Arrive at counter (500+280+1100 = 1880ms) ─────────────────
  //   setTimeout(() => {
  //     if (canPlay()) landSound();
  //     fab.classList.add("mf-arrive");
  //     setTimeout(() => fab.classList.remove("mf-arrive"), 680);

  //     // ── Stage 4: Idle hover + create overlay + grab (at arrive+620ms) ───
  //     setTimeout(() => {
  //       if (canPlay()) boops();
  //       fab.classList.add("mf-idle-wait");

  //       // Clone Mins box into fixed overlay so tick() DOM rebuilds don't hurt.
  //       const mR = minsBox.getBoundingClientRect();
  //       const overlay = document.createElement("div");
  //       overlay.className = "min-flip-overlay";
  //       overlay.style.left   = mR.left   + "px";
  //       overlay.style.top    = mR.top    + "px";
  //       overlay.style.width  = mR.width  + "px";
  //       overlay.style.height = mR.height + "px";
  //       overlay.innerHTML    = minsBox.innerHTML;
  //       document.body.appendChild(overlay);

  //       const oNum = overlay.querySelector(".num");
  //       if (oNum) oNum.classList.add("mf-grab");

  //       // ── Stage 5: Tear it off (at +1030ms) ───────────────────────────────
  //       setTimeout(() => {
  //         // Switch overlay .num from grab to tear (3 full spins into bin)
  //         if (oNum) {
  //           oNum.classList.remove("mf-grab");
  //           oNum.classList.add("mf-tear");
  //         }

  //         // Fab stops hovering, does a dramatic throw twitch
  //         fab.classList.remove("mf-idle-wait");
  //         fab.classList.add("mf-throw");
  //         setTimeout(() => {
  //           fab.classList.remove("mf-throw");
  //           fab.classList.add("mf-idle-wait"); // hover again while waiting
  //         }, 400);

  //         // Dustbin pops below the Mins box
  //         const bin = document.createElement("div");
  //         bin.className = "min-dustbin-el";
  //         bin.textContent = "🗑️";
  //         bin.style.left = mR.left + mR.width  / 2 - 18 + "px";
  //         bin.style.top  = mR.bottom + 12 + "px";
  //         document.body.appendChild(bin);
  //         setTimeout(() => bin.remove(), 2000);

  //         // ── Stage 6: New number slaps in at :00 + 80ms grace ────────────
  //         const msUntilSlap = msToFlip - ELAPSED_AT_TEAR + 80;

  //         setTimeout(() => {
  //           fab.classList.remove("mf-idle-wait");
  //           overlay.remove(); // reveal freshly-updated live counter

  //           // Triumphant 4-note arpeggio
  //           if (canPlay()) {
  //             tone(440, 0,    0.07, "square", 0.055);
  //             tone(554, 0.07, 0.07, "square", 0.055);
  //             tone(659, 0.14, 0.07, "square", 0.055);
  //             tone(880, 0.21, 0.2,  "square", 0.07);
  //           }

  //           // Re-query — tick() has rebuilt all .count-box elements.
  //           const newMinsBox = Array.from(
  //             countdownEl.querySelectorAll(".count-box")
  //           ).find(
  //             (b) => /min/i.test((b.querySelector(".cap") || {}).textContent || "")
  //           );
  //           if (newMinsBox) {
  //             newMinsBox.classList.add("min-num-slapin");
  //             setTimeout(() => newMinsBox.classList.remove("min-num-slapin"), 800);
  //           }

  //           // Victory dance on the fab
  //           fab.classList.add("mf-victory");
  //           setTimeout(() => fab.classList.remove("mf-victory"), 730);

  //           // ── Stage 7: Fly home after victory (at +730ms) ─────────────────
  //           setTimeout(() => {
  //             if (canPlay()) takeoffSound();
  //             widget.style.transition =
  //               "transform 0.92s cubic-bezier(0.34,1.56,0.64,1)";
  //             widget.style.transform = "";

  //             setTimeout(() => {
  //               widget.style.transition = "";
  //               if (canPlay()) landSound();
  //               // Brief landing bounce reusing mf-arrive
  //               fab.classList.add("mf-arrive");
  //               setTimeout(() => fab.classList.remove("mf-arrive"), 680);
  //               clearMoves();
  //               setForm("box");
  //               minuteFlipBusy = false;
  //             }, 960);
  //           }, 730);
  //         }, Math.max(msUntilSlap, 600));
  //       }, 1030);
  //     }, 620);
  //   }, 1880);
  // }, 500);

  // Start life as the chat bubble in the corner, then begin the loop after a
  // short settle-in — first act about 5–6s after page load.
  setForm("box");

  function startShow(delay) {
    if (running || document.hidden) return;
    running = true;
    later(cycle, delay || 0);
  }

  // Leaving the page ends the performance rather than pausing it mid-gesture:
  // timers cancelled, every animation class dropped, back to a plain chat
  // button. Returning starts a fresh act after a short beat, so the mascot is
  // not already flailing the instant the tab is switched back.
  function stopShow() {
    running = false;
    clearTimers();
    clearMoves();
    setForm("box");
    hideBubble();
    showGhost(false);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopShow();
    else startShow(1200);
  });

  startShow(isChristmasTheme(currentTheme()) ? 1200 : 5000 + Math.random() * 1000);

  // --- Santa Scratch Reveal (Christmas-only: flying Santa scratches away the old theme) ---
  const santaScratchReveal = (targetTheme) => {
    const finishMsg = "merry Christmas! \uD83C\uDF85\uD83C\uDF84";
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      applyTheme(targetTheme);
      fab.classList.remove("away");
      say(finishMsg, 2600);
      window.__mascotSayUntil = 0;
      return;
    }
    const oldBg = THEME_COLORS[currentTheme()] || THEME_COLORS.daylight;
    const overlay = document.createElement("div");
    overlay.className = "xmas-scratch-overlay";
    const cvs = document.createElement("canvas");
    cvs.width = innerWidth;
    cvs.height = innerHeight;
    overlay.appendChild(cvs);

    const santa = document.createElement("div");
    santa.className = "xmas-scratch-santa is-santa";
    santa.setAttribute("aria-hidden", "true");
    santa.innerHTML = '<span class="fm-rotor"></span>' + mascotHTML("dance");
    overlay.appendChild(santa);
    document.body.appendChild(overlay);

    const ctx = cvs.getContext("2d");
    ctx.fillStyle = oldBg;
    ctx.fillRect(0, 0, cvs.width, cvs.height);

    applyTheme(targetTheme);
    fab.classList.add("away");
    window.__mascotSayUntil = Date.now() + 5200;

    const duration = 4200;
    const start = performance.now();
    const brushR = Math.max(cvs.width, cvs.height) * 0.14;
    let prevX = null;
    let prevY = null;

    const eraseAt = (x, y) => {
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = brushR * 2;
      ctx.beginPath();
      if (prevX !== null) {
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(x, y);
        ctx.stroke();
      } else {
        ctx.arc(x, y, brushR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      prevX = x;
      prevY = y;
    };

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const x = (0.5 + 0.48 * Math.sin(t * Math.PI * 5 - Math.PI / 2)) * cvs.width;
      const y = (0.06 + 0.88 * t) * cvs.height;
      const tilt = Math.cos(t * Math.PI * 5 - Math.PI / 2) * 14;
      santa.style.left = x + "px";
      santa.style.top = y + "px";
      santa.style.transform = `translate(-50%, -50%) scale(2.1) rotate(${tilt.toFixed(1)}deg)`;
      eraseAt(x, y);
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        overlay.style.opacity = "0";
        setTimeout(() => {
          overlay.remove();
          fab.classList.remove("away");
          say(finishMsg, 2600);
          window.__mascotSayUntil = Date.now() + 2600;
        }, 380);
      }
    };
    requestAnimationFrame(step);
  };

  // --- Doom Incursion Reveal (Doom-only: multiverse portal burns open from the center) ---
  const doomIncursionReveal = (targetTheme) => {
    const finishMsg = "DOOM reigns supreme! \u26A1\uD83D\uDFE2";
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      applyTheme(targetTheme);
      fab.classList.remove("away");
      say(finishMsg, 2600);
      window.__mascotSayUntil = 0;
      return;
    }
    const oldBg = THEME_COLORS[currentTheme()] || THEME_COLORS.daylight;
    const overlay = document.createElement("div");
    overlay.className = "doom-incursion-overlay";
    const cvs = document.createElement("canvas");
    cvs.width = innerWidth;
    cvs.height = innerHeight;
    overlay.appendChild(cvs);

    // Doctor Doom hovers dead-center, portal opens around him
    const bot = document.createElement("div");
    bot.className = "doom-portal-bot is-doom";
    bot.setAttribute("aria-hidden", "true");
    bot.innerHTML = '<span class="fm-rotor"></span>' + mascotHTML("dance");
    overlay.appendChild(bot);
    document.body.appendChild(overlay);

    const ctx = cvs.getContext("2d");
    ctx.fillStyle = oldBg;
    ctx.fillRect(0, 0, cvs.width, cvs.height);

    applyTheme(targetTheme);
    fab.classList.add("away");
    window.__mascotSayUntil = Date.now() + 4800;
    document.body.classList.add("doom-shaking");
    setTimeout(() => document.body.classList.remove("doom-shaking"), 760);

    const W = cvs.width, H = cvs.height;
    const cx = W / 2, cy = H / 2;
    const maxR = Math.sqrt(cx * cx + cy * cy) + 40;
    const duration = 3200;
    const start = performance.now();
    let rotAngle = 0;

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      // Eased t for a satisfying acceleration feel
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const radius = eased * maxR;
      rotAngle += 0.04;

      // Burn away the old theme in an expanding circle from center
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Draw glowing green portal ring on the edge
      if (t < 0.95) {
        ctx.save();
        ctx.globalAlpha = 0.7 * (1 - t);
        ctx.strokeStyle = "#4ade80";
        ctx.lineWidth = 4 + 8 * (1 - t);
        ctx.shadowColor = "#4ade80";
        ctx.shadowBlur = 20 + 30 * (1 - t);
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();

        // Inner red ring
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#ef4444";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 0.92, 0, Math.PI * 2);
        ctx.stroke();

        // Spinning hex runes on the ring edge
        ctx.globalAlpha = 0.5 * (1 - t);
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 1.5;
        ctx.shadowColor = "#fde047";
        ctx.shadowBlur = 8;
        for (let i = 0; i < 6; i++) {
          const a = rotAngle + (Math.PI / 3) * i;
          const hx = cx + radius * Math.cos(a);
          const hy = cy + radius * Math.sin(a);
          ctx.beginPath();
          for (let j = 0; j < 6; j++) {
            const ha = a + (Math.PI / 3) * j;
            const px = hx + 8 * Math.cos(ha);
            const py = hy + 8 * Math.sin(ha);
            j === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
        }
        ctx.restore();
      }

      // Doctor Doom pulses with the portal
      const scale = 2.4 + 0.15 * Math.sin(t * Math.PI * 8);
      const glow = Math.round(22 + 20 * (1 - t));
      bot.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(2)})`;
      bot.style.filter = `drop-shadow(0 0 ${glow}px rgba(74,222,128,0.85))`;

      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        overlay.style.opacity = "0";
        setTimeout(() => {
          overlay.remove();
          fab.classList.remove("away");
          say(finishMsg, 2600);
          window.__mascotSayUntil = Date.now() + 2600;
        }, 450);
      }
    };
    requestAnimationFrame(step);
  };

  // Dispatcher: pick the right reveal for each mode
  const themeReveal = (targetTheme, mode) => {
    if (mode === "doom") doomIncursionReveal(targetTheme);
    else santaScratchReveal(targetTheme);
  };

  const showThemeInvite = (opts, delay) => {
    const waitMs = delay != null ? delay : 1800;
    const tryPresent = () => {
      if (isChristmasTheme(currentTheme()) || isDoomsdayTheme(currentTheme())) return;
      if (sessionStorage.getItem(opts.seenKey)) return;
      if (document.querySelector(".xmas-santa-backdrop, .doom-modal-backdrop")) return;
      // If the user switched tabs or has chat open when the timer lands, wait
      // until they return / close chat instead of dropping the invite.
      if (document.hidden || isChatOpen()) {
        const onVisible = () => {
          if (!document.hidden && !isChatOpen()) {
            document.removeEventListener("visibilitychange", onVisible);
            setTimeout(tryPresent, 250);
          }
        };
        if (document.hidden) {
          document.addEventListener("visibilitychange", onVisible);
        } else {
          setTimeout(tryPresent, 800);
        }
        return;
      }
      sessionStorage.setItem(opts.seenKey, "1");
      window.__mascotSayUntil = Date.now() + 60000;
      clearMoves();
      hideBubble();
      fab.classList.add("away");

      const backdrop = document.createElement("div");
      backdrop.className = opts.backdropCls;
      backdrop.setAttribute("role", "dialog");
      backdrop.setAttribute("aria-modal", "true");
      backdrop.setAttribute("aria-label", opts.ariaLabel);
      backdrop.innerHTML =
        `<div class="${opts.modalCls}">` +
        `<div class="${opts.stageCls} ${opts.outfitCls}">${mascotHTML("dance")}</div>` +
        `<h3>${opts.title}</h3>` +
        `<p>${opts.body}</p>` +
        `<div class="${opts.actionsCls}">` +
        `<button type="button" class="btn primary ${opts.yesCls}">${opts.yesLabel}</button>` +
        `<button type="button" class="btn ghost ${opts.noCls}">${opts.noLabel}</button>` +
        `</div></div>`;
      document.body.appendChild(backdrop);
      requestAnimationFrame(() => backdrop.classList.add("show"));

      const closeModal = (accepted) => {
        backdrop.classList.remove("show");
        setTimeout(() => backdrop.remove(), 260);
        fab.classList.remove("away");
        setForm("box");
        window.__mascotSayUntil = 0;
        if (!accepted && typeof opts.onReject === "function") {
          opts.onReject();
        }
      };

      backdrop.querySelector("." + opts.yesCls).addEventListener("click", () => {
        const targetTheme = opts.pickTheme(currentTheme());
        // Don't restore fab — scratchReveal takes over
        backdrop.classList.remove("show");
        setTimeout(() => backdrop.remove(), 260);
        themeReveal(targetTheme, opts.mode);
      });
      backdrop.querySelector("." + opts.noCls).addEventListener("click", () => closeModal(false));
    };
    setTimeout(tryPresent, waitMs);
  };

  // ---- Sequential theme invite flow -----------------------------------------
  // 1) Christmas popup first (if Christmas season & not yet seen).
  // 2) If the user rejects it (or Christmas season is off), and Doomsday season
  //    is active & not yet seen, show Doom popup after a 7s cooldown.
  //
  // showThemeInvite() now accepts an optional `onReject` callback so we can
  // chain them without duplicating the timeout logic.

  const doomOpts = {
    seenKey: "bc_doom_prompt_seen",
    backdropCls: "doom-modal-backdrop",
    modalCls: "doom-modal",
    stageCls: "doom-modal-stage",
    outfitCls: "is-doom",
    actionsCls: "doom-modal-actions",
    yesCls: "doom-modal-yes",
    noCls: "doom-modal-no",
    ariaLabel: "Doomsday and Marvel theme invitation",
    title: "DOOM DEMANDS ATTENTION! \u26A1",
    body: 'MORTAL! I have seized control of this Bangalore Convention site (mostly for the free breakfast). Care to <span class="doom-hl">unleash Doomsday</span>? \uD83D\uDFE2',
    yesLabel: "\u26A1 Kneel & Unleash Doom!",
    noLabel: "Call the Avengers (Keep Normal)",
    mode: "doom",
    pickTheme: (cur) => (cur === "daylight" ? "doomsday-day" : "doomsday"),
  };

  const maybeShowDoom = () => {
    if (isDoomsdaySeason() && !isDoomsdayTheme(currentTheme()) && !isChristmasTheme(currentTheme()) && !sessionStorage.getItem("bc_doom_prompt_seen")) {
      showThemeInvite(doomOpts, 7000);
    }
  };

  if (isChristmasSeason() && !isChristmasTheme(currentTheme()) && !isDoomsdayTheme(currentTheme()) && !sessionStorage.getItem("bc_xmas_prompt_seen")) {
    // Christmas goes first; if rejected, queue Doom 7s later.
    showThemeInvite({
      seenKey: "bc_xmas_prompt_seen",
      backdropCls: "xmas-santa-backdrop",
      modalCls: "xmas-santa-modal",
      stageCls: "xmas-santa-stage",
      outfitCls: "is-santa",
      actionsCls: "xmas-santa-actions",
      yesCls: "xmas-modal-yes",
      noCls: "xmas-modal-no",
      ariaLabel: "Christmas theme invitation",
      title: "festivals are here! \uD83C\uDF85",
      body: 'yo! I even put on my Santa suit for this \u2014 wanna <span class="xmas-hl">change theme</span> and try the Christmas look? \u2728',
      yesLabel: "\uD83C\uDF84 Yes, change theme!",
      noLabel: "Nah, keep normal",
      mode: "santa",
      pickTheme: (cur) => (cur === "daylight" ? "christmas-day" : "christmas"),
      onReject: maybeShowDoom,
    }, 1800);
  } else {
    // No Christmas popup — go straight to Doom if applicable.
    maybeShowDoom();
  }

  // When the chat opens, calm down and stay a plain chat button.
  const obs = new MutationObserver(() => {
    if (isChatOpen()) {
      clearMoves();
      showGhost(false);
      setForm("box");
    }
  });
  obs.observe(document.body, { attributes: true, attributeFilter: ["class"] });
}

// ---- Is the site taking bookings? -----------------------------------------
// GET /api/site is the single place the browser learns this; the Worker
// decides it from REGISTRATIONS_OPEN and refuses the POST on its own account,
// so what follows is courtesy rather than security. Fetched once per page and
// remembered, because several buttons may ask.
let __siteState = null;
function siteState() {
  if (!__siteState) {
    __siteState = api("/api/site").catch(() => ({
      // Fail OPEN, not closed: if this one request hiccups, the click should
      // reach the server, which knows the real answer and says so. Failing
      // closed would invent a shutdown out of a dropped packet.
      registrationsOpen: true,
      registrationsMessage: "",
    }));
  }
  return __siteState;
}

const REGISTRATIONS_CLOSED_FALLBACK =
  "Registrations aren't live yet. Bookings for 9–11 July 2027 open shortly, " +
  "and the site will say so the moment they do.";

// The popup every "register" route shows while bookings are shut. Returns
// true when the caller may carry on.
async function ensureRegistrationsOpen() {
  const st = await siteState();
  if (st && st.registrationsOpen) return true;
  await mascotConfirm({
    notice: true,
    mood: "worried",
    title: "Registrations aren't live yet",
    message: (st && st.registrationsMessage) || REGISTRATIONS_CLOSED_FALLBACK,
    confirmText: "Got it",
  });
  return false;
}

// Any <a data-register-cta> becomes the popup instead of a trip to a page that
// would only turn the visitor away at the last step. The href stays put as the
// no-JS fallback, and as what the link says it does once bookings open.
function mountRegisterCtas() {
  // Anything wearing data-reg-state says out loud where things stand, so the
  // hero cannot go on claiming registrations are open while every button
  // says otherwise.
  const labels = document.querySelectorAll("[data-reg-state]");
  if (labels.length) {
    siteState().then((st) => {
      const open = !!(st && st.registrationsOpen);
      labels.forEach((el) => {
        el.textContent = open ? "Registrations open" : "Registrations opening soon";
      });
    });
  }

  document.querySelectorAll("[data-register-cta]").forEach((el) => {
    el.addEventListener("click", async (e) => {
      // preventDefault has to happen NOW, not after the await — by the time a
      // promise settles the browser has already followed the link.
      e.preventDefault();
      if (await ensureRegistrationsOpen()) location.href = el.href;
    });
  });
}

// ---- Bank-transfer instructions (used by register.html and in-chat booking) ----
const STAGING_HOST = "bangalore-convention-staging.amankumaryadavasasmd.workers.dev";
const IS_STAGING_SITE = window.location.hostname === STAGING_HOST;
let PAYMENT_WHATSAPP = IS_STAGING_SITE ? "919625018330" : "919731034500";
const BANK_DETAILS = {
  accountName: IS_STAGING_SITE ? "STAGING ONLY — DO NOT TRANSFER" : "BENGALURU INTERNATIONAL CONVENTION TRUST",
  bank: IS_STAGING_SITE ? "Test Bank" : "IDFC FIRST Bank",
  branch: IS_STAGING_SITE ? "Staging Branch" : "Koramangala Branch",
  account: IS_STAGING_SITE ? "000000000000" : "60909202646",
  ifsc: IS_STAGING_SITE ? "TEST0000000" : "IDFB0080152",
};

function applyPaymentSettings(payment) {
  if (!payment || !payment.testMode) return;
  if (payment.whatsapp) PAYMENT_WHATSAPP = payment.whatsapp;
  if (payment.bankDetails) Object.assign(BANK_DETAILS, payment.bankDetails);
  document.querySelectorAll("[data-payment-whatsapp]").forEach((el) => {
    el.href = "https://wa.me/" + PAYMENT_WHATSAPP;
    el.textContent = "+" + PAYMENT_WHATSAPP.slice(0, 2) + " " + PAYMENT_WHATSAPP.slice(2, 7) + " " + PAYMENT_WHATSAPP.slice(7);
  });
  const details = {
    accountName: BANK_DETAILS.accountName,
    bank: BANK_DETAILS.bank,
    branch: BANK_DETAILS.branch,
    account: BANK_DETAILS.account,
    ifsc: BANK_DETAILS.ifsc,
  };
  Object.entries(details).forEach(([key, value]) => {
    document.querySelectorAll("[data-payment-" + key + "]").forEach((el) => { el.textContent = value; });
  });
}

siteState().then((st) => applyPaymentSettings(st && st.payment));

function showWhatsAppPaymentProof(record) {
  const ref = "BC-" + String(record.id || "").slice(0, 8).toUpperCase();
  const whatsappDisplay = "+" + PAYMENT_WHATSAPP.slice(0, 2) + " " + PAYMENT_WHATSAPP.slice(2, 7) + " " + PAYMENT_WHATSAPP.slice(7);
  const isAdvance = record.paymentOption === "advance" || record.paymentOption === "registration-fee";
  const optionTitle = isAdvance ? "Registration Fee (30% Advance)" : "Pay in Full";
  const message = [
    "Hello, I would like to register for the Bangalore Convention.",
    "Name: " + (record.name || ""),
    "Mobile: " + (record.phone || ""),
    "Email: " + (record.email || ""),
    "Package: " + (record.categoryName || ""),
    "Payment Option: " + optionTitle,
    "Amount: " + money(record.amount),
    "Booking reference: " + ref,
    "I have transferred the payment. I will attach the screenshot or share the transaction ID here.",
  ].join("\n");
  const whatsappUrl = "https://wa.me/" + PAYMENT_WHATSAPP + "?text=" + encodeURIComponent(message);

  return new Promise((resolve) => {
    const wrap = document.createElement("div");
    wrap.className = "mconfirm-backdrop payment-proof-backdrop";
    wrap.innerHTML =
      '<section class="mconfirm payment-proof-dialog" role="dialog" aria-modal="true" aria-labelledby="paymentProofTitle">' +
      '<button class="payment-proof-close" type="button" aria-label="Close">×</button>' +
      '<div class="proof-orbit" aria-hidden="true"><span>↗</span></div>' +
      '<div class="proof-kicker">YOUR LAST STEP</div>' +
      '<h3 id="paymentProofTitle">Send your payment proof</h3>' +
      '<p>WhatsApp to <strong>' + escapeHtml(whatsappDisplay) + '</strong> will open with your name, package, amount and booking reference ready. Attach your transfer screenshot or add the transaction ID before you send.</p>' +
      '<div class="proof-reference"><span>BOOKING REFERENCE</span><b>' + escapeHtml(ref) + '</b><small>' + escapeHtml(money(record.amount)) + ' · ' + escapeHtml(record.categoryName || "Convention registration") + ' (' + escapeHtml(optionTitle) + ')</small></div>' +
      '<a class="btn primary proof-send" target="_blank" rel="noopener" href="' + whatsappUrl + '"><span aria-hidden="true">◉</span><span class="proof-send-label">Open WhatsApp</span><span class="proof-send-number">· ' + escapeHtml(whatsappDisplay) + '</span></a>' +
      '<button type="button" class="btn ghost proof-later">I still need to make the transfer</button>' +
      '</section>';
    let settled = false;
    const close = (openedWhatsApp) => {
      if (settled) return;
      settled = true;
      document.removeEventListener("keydown", onKey);
      wrap.classList.remove("show");
      setTimeout(() => wrap.remove(), 220);
      resolve(!!openedWhatsApp);
    };
    const onKey = (event) => { if (event.key === "Escape") close(false); };
    wrap.querySelector(".payment-proof-close").addEventListener("click", () => close(false));
    wrap.querySelector(".proof-later").addEventListener("click", () => close(false));
    wrap.querySelector(".proof-send").addEventListener("click", () => close(true));
    wrap.addEventListener("click", (event) => { if (event.target === wrap) close(false); });
    document.addEventListener("keydown", onKey);
    document.body.appendChild(wrap);
    requestAnimationFrame(() => wrap.classList.add("show"));
  });
}

// Kept for compatibility with older pages; new registrations use the bank
// transfer instructions above and never open Razorpay.
//
// record  – the registration object returned by POST /api/registrations
//           (must have: id, amount, name, email, phone, categoryName)
// onSuccess(record) – called after payment succeeds OR if payment is skipped/dismissed
//
async function openRazorpay(record, onSuccess) {
  // Lazily load the Razorpay checkout SDK.
  if (!window.Razorpay) {
    await new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = resolve;
      s.onerror = () => reject(new Error("Could not load Razorpay SDK"));
      document.head.appendChild(s);
    }).catch(() => null);
  }

  // Ask the backend to create a Razorpay order. The amount is NOT sent — the
  // server prices the order from the stored registration, so a tampered value
  // here would be ignored anyway.
  let orderData;
  try {
    orderData = await api("/api/payment/create-order", {
      method: "POST",
      body: JSON.stringify({ registrationId: record.id }),
    });
  } catch (err) {
    // Say so. This used to fall through silently to onSuccess(), so a failed
    // order looked exactly like a completed one.
    console.warn("[payment] create-order failed:", err);
    toast("We couldn't start the payment. Your registration is saved — you can pay at the venue.", "error");
    onSuccess(record);
    return;
  }

  // If keys are not configured yet, show a clear warning instead of silently skipping.
  if (orderData.skipped || !window.Razorpay) {
    console.warn("[payment] Razorpay not configured — add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to your Cloudflare Worker env vars.");
    toast("⚠️ Payment gateway not configured yet — registration saved, payment pending.", "info");
    onSuccess(record);
    return;
  }

  const options = {
    key: orderData.keyId,
    amount: orderData.amount,           // in paise, as returned by Razorpay
    currency: orderData.currency || "INR",
    name: "Bangalore Convention 2027",
    description: record.categoryName || "Convention Registration",
    order_id: orderData.orderId,
    prefill: {
      name: record.name || "",
      email: record.email || "",
      contact: record.phone || "",
    },
    theme: { color: "#5b6cf8" },

    // Called by Razorpay on successful payment (before the modal closes).
    handler: async function (response) {
      let verified = false;
      try {
        await api("/api/payment/verify", {
          method: "POST",
          body: JSON.stringify({
            registrationId: record.id,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          }),
        });
        verified = true;
      } catch (err) {
        // The money left their account but we could not confirm it. Saying
        // nothing here is the worst outcome of all — they would see a plain
        // "Pending" and might pay a second time.
        console.error("[payment] verify failed:", err);
        toast(
          "Payment received, but we couldn't confirm it automatically. Please contact the organisers with your payment id — do not pay again.",
          "error"
        );
      }
      onSuccess({ ...record, paid: verified, paymentId: response.razorpay_payment_id });
    },

    modal: {
      // User closed the checkout without paying — show registration with pending status.
      ondismiss: function () { onSuccess(record); },
    },
  };

  try {
    const rzp = new window.Razorpay(options);
    rzp.open();
  } catch (err) {
    console.warn("[payment] checkout failed to open:", err);
    toast("The payment window couldn't open. Your registration is saved — you can pay at the venue.", "error");
    onSuccess(record);
  }
}

// ---- The downloadable ticket ----------------------------------------------
// Once a registration lands, the delegate can save a ticket right away. The
// paid confirmation email is sent later, after staff verify the payment. This paints the
// same ticket the wizard just built (same per-category icon and gradient, same
// BC- reference, same stub) onto a canvas and hands it over as a PNG: it sits
// in their photos, prints on any printer, and opens at the gate with no
// signal. It is drawn here rather than served from the Worker because the
// Worker has no font renderer; the one thing it CAN draw is the QR, which is
// pulled in from /api/ticket/:code/qr.png. That URL is same-origin, so the
// canvas is never tainted and toBlob() stays allowed.

const TICKET_ICONS = ["🛏️", "🚪", "👥", "👨‍👩‍👦", "🎟️", "⭐"];
const TICKET_STOPS = [
  ["#f59e0b", "#ef4444"],
  ["#38bdf8", "#5b5bf0"],
  ["#a78bfa", "#7c3aed"],
  ["#34d399", "#0ea5e9"],
  ["#fb7185", "#f59e0b"],
];
const TK_SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const TK_MONO = "ui-monospace, Consolas, 'SF Mono', Menlo, monospace";
const TK_EMOJI = "'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif";

// Card-local geometry, in CSS px. Everything above the perforation is fixed;
// the stub sizes itself around the QR, because the QR is drawn at whole
// device pixels per module (see below) and so its exact size is not known
// until the code has been read. The proportions target roughly 1:1.41, so the
// ticket prints onto A-series paper without a band of waste down one side.
const TK_G = { pad: 30, cw: 760, head: 104, band: 190, perf: 410, r: 24, s: 3 };
const TK_QR_TARGET = 520; // design px the QR aims for — about 2/3 of the card
// Only a hairline: a QR is generated with a four-module quiet zone already
// inside it, which at this size is a wider white margin than any padding here
// would add. Reserving another 18px on each side just shrank the code.
const TK_QR_PAD = 10;
const TK_QR_SCALE = 8; // px per module in the fetched QR; pinned, see below

// Read the QR back as a grid of modules rather than keeping it as an image.
// Drawing a downloaded PNG into a box of a different size resamples it, and a
// QR resampled by a non-integer factor gets modules a pixel wider than their
// neighbours — the mush that reads as "low quality" and gives scanners the
// most trouble. With the grid in hand the ticket can paint each module as a
// whole number of device pixels at whatever size the layout wants.
async function ticketQrModules(code) {
  const img = await new Promise((resolve) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () => resolve(null); // a QR-less ticket still carries the code
    // s is pinned rather than left to the endpoint's default: the sampling
    // below looks at the centre of every TK_QR_SCALE-px module, so the client
    // has to name the scale it is expecting.
    im.src = "/api/ticket/" + encodeURIComponent(code) + "/qr.png?s=" + TK_QR_SCALE;
  });
  if (!img || !img.naturalWidth) return null;
  const S = TK_QR_SCALE;
  const n = Math.round(img.naturalWidth / S); // modules across, quiet zone included
  const off = document.createElement("canvas");
  off.width = img.naturalWidth;
  off.height = img.naturalHeight;
  const c = off.getContext("2d", { willReadFrequently: true });
  c.imageSmoothingEnabled = false;
  c.drawImage(img, 0, 0);
  const d = c.getImageData(0, 0, off.width, off.height).data;
  const grid = [];
  for (let my = 0; my < n; my++) {
    const row = [];
    for (let mx = 0; mx < n; mx++) {
      const i = ((my * S + S / 2) * off.width + (mx * S + S / 2)) * 4;
      row.push(d[i] < 128); // true = a dark module
    }
    grid.push(row);
  }
  return { n, grid };
}

async function ticketCanvas(reg, catIndex) {
  const G = TK_G;
  const code = String(reg.ticketCode || "").toUpperCase();
  const qr = code ? await ticketQrModules(code) : null;

  // Whole device pixels per module, so no module is ever a pixel wider than
  // the one beside it. The plate then wraps whatever that came to.
  const mod = qr ? Math.max(1, Math.floor((TK_QR_TARGET * G.s) / qr.n)) : 0;
  const qrSide = qr ? (mod * qr.n) / G.s : TK_QR_TARGET;
  const plate = qrSide + TK_QR_PAD * 2;

  const plateTop = G.perf + 26;
  const codeY = plateTop + plate + 48;
  const refY = codeY + 30;
  const noteY = refY + 34;
  const ch = noteY + 26;

  const W = G.cw + G.pad * 2;
  const H = ch + G.pad * 2;
  const cv = document.createElement("canvas");
  cv.width = W * G.s;
  cv.height = H * G.s;
  const ctx = cv.getContext("2d");
  ctx.scale(G.s, G.s);
  ctx.textBaseline = "alphabetic";

  const cx = W / 2;
  const left = G.pad;
  const right = G.pad + G.cw;
  const y = (v) => G.pad + v; // card-local -> canvas
  const idx = Number.isInteger(catIndex) && catIndex >= 0 ? catIndex : -1;
  const icon = idx >= 0 ? TICKET_ICONS[idx % TICKET_ICONS.length] : "🎟️";
  const stops = idx >= 0 ? TICKET_STOPS[idx % TICKET_STOPS.length] : ["#38bdf8", "#7c3aed"];
  const paid = !!reg.paid;
  const ref = "BC-" + String(reg.id || "").slice(0, 8).toUpperCase();

  function rrPath(x, top, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, top);
    ctx.arcTo(x + w, top, x + w, top + h, rad);
    ctx.arcTo(x + w, top + h, x, top + h, rad);
    ctx.arcTo(x, top + h, x, top, rad);
    ctx.arcTo(x, top, x + w, top, rad);
    ctx.closePath();
  }

  // Shrink-to-fit, then ellipsis: a fourteen-word name must not run off the
  // ticket, and it must not be silently cropped either.
  function fit(text, max, size, weight, family) {
    let px = size;
    ctx.font = weight + " " + px + "px " + family;
    while (px > 15 && ctx.measureText(text).width > max) {
      px -= 1;
      ctx.font = weight + " " + px + "px " + family;
    }
    if (ctx.measureText(text).width <= max) return text;
    let cut = text.length;
    while (cut > 3 && ctx.measureText(text.slice(0, cut) + "…").width > max) cut--;
    return text.slice(0, cut) + "…";
  }

  const mid = (text, baseline, color) => {
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.fillText(text, cx, baseline);
  };

  // Tracked-out capitals, drawn glyph by glyph: ctx.letterSpacing is still
  // missing in enough browsers that trusting it would give some delegates a
  // cramped ticket and others the intended one.
  function spaced(text, baseline, gap, color) {
    const chars = Array.from(text);
    let total = -gap;
    for (const ch2 of chars) total += ctx.measureText(ch2).width + gap;
    let x = cx - total / 2;
    ctx.fillStyle = color;
    ctx.textAlign = "left";
    for (const ch2 of chars) {
      ctx.fillText(ch2, x, baseline);
      x += ctx.measureText(ch2).width + gap;
    }
    return total;
  }

  // ---- backdrop + card ----
  const BACK = "#eef1fb";
  ctx.fillStyle = BACK;
  ctx.fillRect(0, 0, W, H);
  rrPath(left, y(0), G.cw, ch, G.r);
  ctx.fillStyle = "#ffffff";
  ctx.fill();

  ctx.save();
  rrPath(left, y(0), G.cw, ch, G.r);
  ctx.clip(); // keeps the two bands and the stub inside the rounded corners
  const head = ctx.createLinearGradient(left, 0, right, 0);
  head.addColorStop(0, "#38bdf8");
  head.addColorStop(0.55, "#5b5bf0");
  head.addColorStop(1, "#7c3aed");
  ctx.fillStyle = head;
  ctx.fillRect(left, y(0), G.cw, G.head);
  const band = ctx.createLinearGradient(left, y(G.head), right, y(G.band));
  band.addColorStop(0, stops[0]);
  band.addColorStop(1, stops[1]);
  ctx.fillStyle = band;
  ctx.fillRect(left, y(G.head), G.cw, G.band - G.head);
  ctx.fillStyle = "#f8f9ff";
  ctx.fillRect(left, y(G.perf), G.cw, ch - G.perf);
  ctx.restore();

  // ---- header ----
  ctx.font = "800 19px " + TK_SANS;
  spaced("BANGALORE CONVENTION 2027", y(50), 1.8, "#ffffff");
  ctx.font = "600 12.5px " + TK_SANS;
  spaced("09–11 JULY 2027 · BANGALORE, INDIA", y(78), 1.4, "rgba(255,255,255,0.9)");

  // ---- category band ----
  // The icon rides a white disc. Several of the category gradients share a hue
  // with their own emoji, and an icon drawn straight onto the band sinks into
  // it — it read as a smudge rather than a picture.
  const chipY = y((G.head + G.band) / 2);
  ctx.beginPath();
  ctx.arc(cx, chipY, 33, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.fill();
  ctx.font = "38px " + TK_EMOJI;
  mid(icon, chipY + 14, "#111827");

  // ---- body ----
  ctx.font = "700 11.5px " + TK_SANS;
  spaced("DELEGATE PASS · ADMIT ONE", y(232), 2.4, "#6b7280");
  const name = fit(String(reg.name || "Delegate"), G.cw - 80, 40, "800", TK_SANS);
  mid(name, y(292), "#111827");
  const line = fit(
    String(reg.categoryName || "Convention registration") + " · " + money(reg.amount),
    G.cw - 80,
    19,
    "600",
    TK_SANS
  );
  mid(line, y(330), "#4b5563");

  const pillText = paid ? "✓ PAID" : "⏳ PAYMENT PENDING";
  ctx.font = "800 13px " + TK_SANS;
  const pillW = ctx.measureText(pillText).width + 1.2 * (Array.from(pillText).length - 1) + 36;
  rrPath(cx - pillW / 2, y(354), pillW, 34, 17);
  ctx.fillStyle = paid ? "#d9f4e6" : "#fdf0d4";
  ctx.fill();
  spaced(pillText, y(376), 1.2, paid ? "#0b7a43" : "#8a6207");

  // ---- perforation: dashes across, notches bitten out of both edges ----
  ctx.save();
  ctx.setLineDash([10, 9]);
  ctx.strokeStyle = "#c7d2fe";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left + 20, y(G.perf));
  ctx.lineTo(right - 20, y(G.perf));
  ctx.stroke();
  ctx.restore();

  // ---- the stub ----
  const plateX = cx - plate / 2;
  rrPath(plateX, y(plateTop), plate, plate, 18);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#e2e6f8";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  if (qr) {
    // Painted in device pixels with the page transform off, so every module
    // lands on a whole pixel and no two of them differ in width.
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#000000";
    const ox = Math.round((plateX + TK_QR_PAD) * G.s);
    const oy = Math.round(y(plateTop + TK_QR_PAD) * G.s);
    for (let my = 0; my < qr.n; my++) {
      for (let mx = 0; mx < qr.n; mx++) {
        if (qr.grid[my][mx]) ctx.fillRect(ox + mx * mod, oy + my * mod, mod, mod);
      }
    }
    ctx.restore();
  } else {
    // The scanner is the convenience; the ten characters are the ticket.
    ctx.font = "600 16px " + TK_SANS;
    mid("QR couldn't be drawn —", y(plateTop + plate / 2 - 8), "#8a91a8");
    mid("read out the code below", y(plateTop + plate / 2 + 18), "#8a91a8");
  }

  if (code) {
    ctx.font = "800 29px " + TK_MONO;
    spaced(code, y(codeY), 5.5, "#111827");
  }
  ctx.font = "600 14px " + TK_MONO;
  spaced(ref, y(refY), 1.4, "#6b7280");
  ctx.font = "500 13.5px " + TK_SANS;
  mid("Show this at the door — if the QR won't scan, the code works on its own.", y(noteY), "#8a91a8");

  // Notches last, so they punch through the stub fill rather than sit on it.
  ctx.fillStyle = BACK;
  [left, right].forEach((edge) => {
    ctx.beginPath();
    ctx.arc(edge, y(G.perf), 18, 0, Math.PI * 2);
    ctx.fill();
  });

  return cv;
}

// Build the PNG and hand it to the browser. Resolves once the file has been
// offered; the caller decides what to say about it.
async function downloadTicket(reg, catIndex) {
  if (!reg || !reg.ticketCode) throw new Error("This registration has no ticket code yet.");
  const cv = await ticketCanvas(reg, catIndex);
  const blob = await new Promise((resolve) => cv.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("The ticket image could not be encoded.");

  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const filename = "BIAAC-2027-Ticket-" + String(reg.ticketCode).toUpperCase() + ".png";
  if ("download" in a) {
    a.href = href;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } else {
    // Very old iOS: no download attribute, so the image opens in a tab and the
    // delegate long-presses to save it. Better than a dead button.
    window.open(href, "_blank");
  }
  // Long enough for the download to start, short enough not to pin the blob.
  setTimeout(() => URL.revokeObjectURL(href), 60000);
  return filename;
}

// ---- AI chat assistant (Cloudflare Workers AI on the live site) ----
function mountChat() {
  if (document.getElementById("chatWidget")) return;

  const wrap = document.createElement("div");
  wrap.id = "chatWidget";
  wrap.className = "chat-widget";
  wrap.innerHTML = `
    <button class="chat-fab as-box" id="chatFab" type="button" aria-label="Open chat" title="Ask a question">
      <span class="fab-bubble" id="fabBubble" aria-hidden="true"></span>
      <span class="fab-box">\uD83D\uDCAC</span>
      <span class="fab-mascot" aria-hidden="true"><span class="fm-rotor"></span>${mascotHTML("")}</span>
    </button>
    <section class="chat-panel" id="chatPanel" aria-live="polite" hidden>
      <div class="chat-fx" aria-hidden="true"><i></i><i></i><i></i><b></b></div>
      <header class="chat-head">
        <div class="chat-head-main">
          <span class="chat-avatar mini-bot" id="chatAvatar" aria-hidden="true">
            <i class="mb-eye"></i><i class="mb-eye"></i><span class="mb-mouth"></span>
          </span>
          <div>
            <strong>Convention Helper</strong>
            <small>Ask about registration &amp; pricing</small>
          </div>
        </div>
        <button class="chat-close" id="chatClose" type="button" aria-label="Close chat">\u00d7</button>
      </header>
      <div class="chat-log" id="chatLog"></div>
      <div class="chat-voice" id="chatVoice" hidden>
        <span class="voice-orb" aria-hidden="true"></span>
        <span class="voice-viz" id="voiceViz" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
        <span id="chatVoiceLabel">Talk mode on</span>
        <button type="button" id="chatVoiceStop" class="chat-voice-stop">Stop</button>
      </div>
      <form class="chat-input" id="chatForm">
        <button class="chat-mic" id="chatMic" type="button" aria-label="Talk mode" title="Talk mode (voice)">\uD83C\uDFA4</button>
        <input id="chatText" type="text" autocomplete="off" placeholder="Type your question\u2026" />
        <button class="btn primary small" type="submit" id="chatSend">Send</button>
      </form>
    </section>`;
  document.body.appendChild(wrap);
  mountMascot();

  const history = [];
  const panel = document.getElementById("chatPanel");
  const fab = document.getElementById("chatFab");
  const log = document.getElementById("chatLog");
  const form = document.getElementById("chatForm");
  const text = document.getElementById("chatText");
  const sendBtn = document.getElementById("chatSend");
  const micBtn = document.getElementById("chatMic");
  const voiceBar = document.getElementById("chatVoice");
  const voiceLabel = document.getElementById("chatVoiceLabel");

  // Voice mode floats messages over the glow with the history blurred; when
  // the user scrolls back up to read, sharpen everything (.browsing) until
  // they return to the live bottom edge.
  log.addEventListener("scroll", () => {
    const pinned = log.scrollHeight - log.scrollTop - log.clientHeight < 60;
    log.classList.toggle("browsing", !pinned);
  });
  let greeted = false;
  let lastUserText = "";

  // Pre-warm: pick a greeting and start fetching its TTS audio immediately so
  // the very first chat open plays instantly with no perceptible delay.
  const VISITOR_GREETINGS = [
    "Welcome Bro! THE Convention is happening July 9th to 11th. Three inspiring days filled with sessions, community, great food, and unforgettable experiences. What would you like to know?",
    "Hey! Glad you're here! Join us from July 9th to 11th for an amazing convention experience. Whether it's your first time or you're returning, I'd be happy to help. What's on your mind?",
    "Yo! Excited to see your interest in the Convention! this is going to be packed with meaningful connections, engaging activities, and memorable moments. How can I help today?",
    "Bro! The Convention is just around the corner! From July 9th to 11th, Bangalore will host three incredible days of learning, fellowship, and fun. What information are you looking for?"
  ];
  // One greeting per browser session (not per page load) so the audio we cache
  // below always matches the text we'll actually say, and moving between pages
  // never re-synthesises it.
  const prewarmGreetingText = (() => {
    try {
      const saved = sessionStorage.getItem("greetText");
      if (saved) return saved;
    } catch (e) {}
    const pick = VISITOR_GREETINGS[Math.floor(Math.random() * VISITOR_GREETINGS.length)];
    try {
      sessionStorage.setItem("greetText", pick);
    } catch (e) {}
    return pick;
  })();
  let prewarmAudioP = null; // Promise<base64|null>, resolved once TTS is ready

  // Pricing/categories, loaded once so the bot can book on the user's behalf.
  let PRICING = [];
  api("/api/pricing")
    .then((list) => {
      if (Array.isArray(list)) PRICING = list;
    })
    .catch((err) => console.warn("[chat] could not load pricing", err));

  function addMsg(kind, content) {
    const el = document.createElement("div");
    el.className = "chat-msg " + kind;
    if (kind.indexOf("typing") !== -1 && content === "\u2026") {
      // Make the loading indicator look like the mascot is typing.
      el.innerHTML =
        '<span class="mini-bot thinking" aria-hidden="true"><i class="mb-eye"></i><i class="mb-eye"></i><span class="mb-mouth"></span></span>' +
        '<span class="typing-dots"><i></i><i></i><i></i></span>';
    } else {
      el.innerHTML = escapeHtml(content).replace(/\n/g, "<br>");
    }
    log.appendChild(el);
    scrollToMsg(el, kind);
    return el;
  }

  // Scroll only the chat log (never the whole page). For a finished assistant
  // reply, bring the START of the new message into view so long answers are
  // read from the top instead of jumping to the bottom. For the user's own
  // messages and the typing indicator, snap to the bottom.
  function scrollToMsg(el, kind) {
    const k = String(kind || "");
    const isAssistantReply = k.indexOf("assistant") === 0 && k.indexOf("typing") === -1;
    if (isAssistantReply) {
      const delta = el.getBoundingClientRect().top - log.getBoundingClientRect().top;
      const maxTop = log.scrollHeight - log.clientHeight;
      log.scrollTop = Math.min(maxTop, log.scrollTop + delta - 10);
    } else {
      log.scrollTop = log.scrollHeight;
    }
  }

  // Reveal an assistant reply word by word, each word materialising out of a
  // blur — the "live" feel in both typed chat and talk mode. (This replaced
  // the old per-character typewriter + caret.) Calls done() at the end.
  // Words are added as text nodes inside spans, so no escaping is needed.
  function typeOut(el, txt, msPerChar, done) {
    el.innerHTML = "";
    const spans = [];
    String(txt)
      .split(/(\s+)/)
      .forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          const breaks = part.split("\n").length - 1;
          if (breaks) {
            for (let n = 0; n < breaks; n++) el.appendChild(document.createElement("br"));
          } else {
            el.appendChild(document.createTextNode(" "));
          }
          return;
        }
        const s = document.createElement("span");
        s.className = "lw";
        s.textContent = part;
        el.appendChild(s);
        spans.push(s);
      });
    scrollToMsg(el, "assistant");
    // A steady per-word beat reads much smoother than gaps proportional to
    // each word's length (which felt stuttery on long words).
    const perWord = Math.max(45, Math.min(120, msPerChar * 5));
    let i = 0;
    (function step() {
      if (i >= spans.length) {
        scrollToMsg(el, "assistant");
        if (done) done();
        return;
      }
      spans[i++].classList.add("in");
      // Scrolling on every word caused visible jank — every few is plenty.
      if (i % 5 === 1) scrollToMsg(el, "assistant");
      setTimeout(step, perWord);
    })();
  }

  // Streamed twin of typeOut: append only the NEW words of `full` as blur-in
  // spans, so live token streams animate exactly like the greeting. A partial
  // trailing word waits for its next token unless `flush` is set. If the text
  // was rewritten rather than extended, fall back to a plain repaint.
  function appendLive(el, full, flush) {
    const prev = el.__live || "";
    if (!String(full).startsWith(prev)) {
      el.__live = String(full);
      el.innerHTML = escapeHtml(full).replace(/\n/g, "<br>");
      return;
    }
    let delta = String(full).slice(prev.length);
    if (!flush) {
      const cut = Math.max(delta.lastIndexOf(" "), delta.lastIndexOf("\n"));
      if (cut === -1) return;
      delta = delta.slice(0, cut + 1);
    }
    if (!delta) return;
    el.__live = prev + delta;
    let batch = 0;
    delta.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        const breaks = part.split("\n").length - 1;
        if (breaks) {
          for (let n = 0; n < breaks; n++) el.appendChild(document.createElement("br"));
        } else {
          el.appendChild(document.createTextNode(" "));
        }
        return;
      }
      const s = document.createElement("span");
      s.className = "lw";
      s.textContent = part;
      // Words arriving together (a flushed sentence) cascade instead of
      // popping in as one block.
      s.style.transitionDelay = Math.min(batch++ * 28, 560) + "ms";
      el.appendChild(s);
      requestAnimationFrame(() => s.classList.add("in"));
    });
  }

  // Snappy when typing text; a little slower in voice mode so the words appear
  // roughly in step with the spoken audio.
  function writeSpeed(txt, voice) {
    const len = Math.max(1, txt.length);
    return voice
      ? Math.min(60, Math.max(24, Math.round(6500 / len)))
      : Math.min(38, Math.max(9, Math.round(2200 / len)));
  }

  // Build an assistant reply that has the mascot standing right next to it, so
  // it feels like the mascot himself is there producing the words.
  function addAssistantBubble() {
    const row = document.createElement("div");
    row.className = "chat-msg assistant bot-row";
    const bot = document.createElement("span");
    bot.className = "msg-bot mini-bot";
    bot.setAttribute("aria-hidden", "true");
    bot.innerHTML =
      '<i class="mb-eye"></i><i class="mb-eye"></i><span class="mb-mouth"></span>' +
      '<span class="mb-pen">\u270F\uFE0F</span>' +
      '<span class="mb-waves"><i></i><i></i><i></i></span>';
    const txt = document.createElement("span");
    txt.className = "msg-text";
    row.appendChild(bot);
    row.appendChild(txt);
    log.appendChild(row);
    scrollToMsg(row, "assistant");
    return { row, bot, txt };
  }

  // Reveal a reply as if the mascot is scribbling it on screen (text) or saying
  // it out loud (voice) \u2014 the little mascot animates the whole time.
  function typeReply(shown, voice, done) {
    const { bot, txt } = addAssistantBubble();
    // Voice mode: the visualizer bars carry the speaking animation, so the
    // mascot stays still; typed mode keeps its little "writing" scribble.
    if (!voice) bot.classList.add("writing");
    typeOut(txt, shown, writeSpeed(shown, voice), () => {
      bot.classList.remove("writing");
      if (done) done();
    });
  }

  const isMobile = () => window.innerWidth <= 720;

  // Keep the chat panel fitted inside the *visible* viewport. When the mobile
  // keyboard opens, window.visualViewport shrinks; we anchor the panel to that
  // visible area so the header stays on screen and the input sits just above
  // the keyboard instead of the whole page scrolling up.
  function fitPanel() {
    const vv = window.visualViewport;
    if (!isMobile() || !vv) {
      panel.style.position = "";
      panel.style.top = "";
      panel.style.left = "";
      panel.style.right = "";
      panel.style.bottom = "";
      panel.style.width = "";
      panel.style.height = "";
      return;
    }
    const topGap = 12;
    const bottomGap = 12;
    panel.style.position = "fixed";
    panel.style.left = "12px";
    panel.style.right = "12px";
    panel.style.width = "auto";
    panel.style.bottom = "auto";
    panel.style.top = vv.offsetTop + topGap + "px";
    panel.style.height = vv.height - topGap - bottomGap + "px";
  }

  function openChat() {
    startPrewarm(); // no-op if the hover listener already kicked it off
    panel.hidden = false;
    fab.classList.add("open");
    document.body.classList.add("chat-open");
    if (!greeted) {
      greeted = true;
      let greeting;
      if (hasRole("developer")) {
        greeting = "developer mode! want to work on Reflections, Ops, or Feed AI?";
      } else if (isSignedIn()) {
        greeting = "hey! got live numbers ready — registrations, payments, pending, expenses. what do you need?";
      } else {
        greeting = prewarmGreetingText; // use the pre-warmed text
      }
      // Speak the greeting and show it as text. Mic stays off — user taps it
      // to start. The words wait for the panel's tumble to finish — both
      // animating at once is what made the greeting look janky.
      setTimeout(() => {
        if (!isSignedIn()) {
          if (canListen && !recognition) initRecognition();
          processing = false;
          finalBuffer = "";
          lastInterim = "";
          if (silenceTimer) { clearTimeout(silenceTimer); silenceTimer = null; }
          typeReply(greeting, true);
          // speak() owns speaking/speakId/afterSpeak. Handing it the pre-warmed
          // first chunk means the voice starts right away instead of after a
          // full round trip to the TTS service.
          speak(greeting, null, prewarmAudioP);
        } else {
          typeReply(greeting, false);
        }
      }, 430);
    }
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", fitPanel);
      window.visualViewport.addEventListener("scroll", fitPanel);
    }
    fitPanel();
  }

  function closeChat() {
    stopVoiceMode();
    panel.hidden = true;
    fab.classList.remove("open");
    document.body.classList.remove("chat-open");
    if (window.visualViewport) {
      window.visualViewport.removeEventListener("resize", fitPanel);
      window.visualViewport.removeEventListener("scroll", fitPanel);
    }
    // Reset any inline sizing so desktop/CSS rules take over again.
    panel.style.position = "";
    panel.style.top = "";
    panel.style.left = "";
    panel.style.right = "";
    panel.style.bottom = "";
    panel.style.width = "";
    panel.style.height = "";
  }

  // ---- Agentic actions ------------------------------------------------------
  // Where the bot can navigate: keyword -> page file.
  // Every page the assistant can offer to open. `need` mirrors PROTECTED_PAGES
  // on the server — asking to open a page you cannot reach used to silently do
  // nothing, and half the site was missing from this map entirely.
  const PAGES = {
    home: "index.html",
    index: "index.html",
    about: "about.html",
    register: "register.html",
    registration: "register.html",
    pricing: "index.html#pricing",
    privacy: "privacy.html",
    dashboard: "dashboard.html",
    registrations: "registrations.html",
    expenses: "expenses.html",
    checkin: "checkin.html",
    reflections: "reflections.html",
    ops: "ops.html",
    feed: "pages.html",
  };

  const NAV_LABELS = {
    home: "Home",
    index: "Home",
    about: "About",
    register: "Register",
    registration: "Register",
    pricing: "Pricing",
    privacy: "Privacy",
    dashboard: "Dashboard",
    registrations: "Registrations",
    expenses: "Expenses",
    checkin: "Check-in",
    reflections: "Reflections",
    ops: "Ops",
    feed: "Feed AI",
  };

  // Minimum role for the pages that are gated; absent means public.
  const PAGE_NEEDS = {
    dashboard: "staff",
    registrations: "staff",
    expenses: "staff",
    checkin: "staff",
    reflections: "developer",
    ops: "developer",
    feed: "developer",
  };

  // Did the user's last message actually ask to move to a page? Guards against
  // the model deciding to navigate on its own (a common hallucination).
  function userAskedToNavigate(msg) {
    return /\b(go to|goto|take me|bring me|open|show me|navigate|visit|head to|jump to|move to|switch to|send me)\b/i.test(
      msg || ""
    );
  }

  // Are we already viewing this target page?
  function isCurrentPage(target) {
    const file = String(target).split("#")[0].toLowerCase();
    let cur = (location.pathname.split("/").pop() || "").toLowerCase();
    if (!cur) cur = "index.html";
    return cur === file;
  }

  // A tap-to-open suggestion, used instead of an automatic redirect when the
  // navigation wasn't clearly requested.
  function showNavChip(label, target) {
    const card = document.createElement("div");
    card.className = "chat-msg assistant chat-confirm";
    card.innerHTML =
      "<strong>Open the " +
      escapeHtml(label) +
      " page?</strong>" +
      '<div class="chat-confirm-actions">' +
      '<button type="button" class="btn ghost small" data-act="no">No thanks</button>' +
      '<button type="button" class="btn primary small" data-act="go">Open ' +
      escapeHtml(label) +
      "</button>" +
      "</div>";
    log.appendChild(card);
    log.scrollTop = log.scrollHeight;
    card.querySelector('[data-act="no"]').addEventListener("click", () => card.remove());
    card
      .querySelector('[data-act="go"]')
      .addEventListener("click", () => (window.location.href = target));
  }

  // --- Contact-organiser card ---------------------------------------------------
  // Shown when the bot genuinely can't answer; fires an email to the team.
  function showContactCard(prefillSubject) {
    const CATEGORIES = ["Registration", "Payment", "Schedule", "Accommodation", "Travel", "General"];
    const catOpts = CATEGORIES.map(
      (c) => '<option value="' + escapeHtml(c) + '">' + escapeHtml(c) + "</option>"
    ).join("");

    const card = document.createElement("div");
    card.className = "chat-msg assistant chat-contact";
    card.innerHTML =
      '<div class="cc-head">\uD83D\uDCE7 Drop the team a message</div>' +
      '<div class="cc-fields">' +
        '<input class="cc-input" id="ccName"  type="text"  placeholder="Your name"  autocomplete="name" />' +
        '<input class="cc-input" id="ccEmail" type="email" placeholder="Your email" autocomplete="email" />' +
        '<select class="cc-input" id="ccCat"><option value="" disabled selected>Category&hellip;</option>' + catOpts + '</select>' +
        '<input class="cc-input" id="ccSubj" type="text" placeholder="Subject" value="' + escapeHtml(prefillSubject) + '" />' +
        '<textarea class="cc-input cc-desc" id="ccDesc" rows="3" placeholder="Describe your question or issue\u2026"></textarea>' +
      '</div>' +
      '<div class="cc-actions">' +
        '<button type="button" class="btn ghost small cc-cancel">Cancel</button>' +
        '<button type="button" class="btn primary small cc-send">Send \uD83D\uDE80</button>' +
      '</div>' +
      '<div class="cc-status" hidden></div>';

    log.appendChild(card);
    log.scrollTop = log.scrollHeight;

    card.querySelector(".cc-cancel").addEventListener("click", () => card.remove());

    card.querySelector(".cc-send").addEventListener("click", async () => {
      const nameVal  = card.querySelector("#ccName").value.trim();
      const emailVal = card.querySelector("#ccEmail").value.trim();
      const catVal   = card.querySelector("#ccCat").value;
      const subjVal  = card.querySelector("#ccSubj").value.trim();
      const descVal  = card.querySelector("#ccDesc").value.trim();
      const status   = card.querySelector(".cc-status");

      if (!nameVal || !emailVal || !catVal || !subjVal || !descVal) {
        status.hidden = false;
        status.className = "cc-status cc-err";
        status.textContent = "Please fill in all fields.";
        return;
      }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(emailVal)) {
        status.hidden = false;
        status.className = "cc-status cc-err";
        status.textContent = "Please enter a valid email address.";
        return;
      }

      const sendBtn = card.querySelector(".cc-send");
      sendBtn.disabled = true;
      sendBtn.textContent = "Sending\u2026";
      status.hidden = true;

      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: nameVal, email: emailVal,
            category: catVal, subject: subjVal, description: descVal,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok) {
          card.querySelector(".cc-fields").remove();
          card.querySelector(".cc-actions").remove();
          status.hidden = false;
          status.className = "cc-status cc-ok";
          status.textContent = "\u2705 Sent! The team will reply to " + emailVal + " soon.";
        } else {
          sendBtn.disabled = false;
          sendBtn.textContent = "Send \uD83D\uDE80";
          status.hidden = false;
          status.className = "cc-status cc-err";
          status.textContent = "Couldn\u2019t send \u2014 please try again. "+ (data.error || "");
        }
      } catch (e) {
        sendBtn.disabled = false;
        sendBtn.textContent = "Send \uD83D\uDE80";
        status.hidden = false;
        status.className = "cc-status cc-err";
        status.textContent = "Network error \u2014 please check your connection.";
      }
    });
  }
  // ---------------------------------------------------------------------------

  // Render an embedded Google Maps route card (no API key needed) for travel to
  // the convention. Only ever called for convention-related travel.
  function showMapCard(from, to) {
    const dest = String(to || "Bangalore, India").trim() || "Bangalore, India";
    const origin = String(from || "").trim();
    const card = document.createElement("div");
    card.className = "chat-msg assistant chat-map";
    const q = origin
      ? "saddr=" + encodeURIComponent(origin) + "&daddr=" + encodeURIComponent(dest)
      : "q=" + encodeURIComponent(dest);
    const embed = "https://maps.google.com/maps?" + q + "&output=embed";
    const link =
      "https://www.google.com/maps/dir/?api=1" +
      (origin ? "&origin=" + encodeURIComponent(origin) : "") +
      "&destination=" +
      encodeURIComponent(dest);
    card.innerHTML =
      "<strong>" +
      (origin ? escapeHtml(origin) + " \u2192 " + escapeHtml(dest) : escapeHtml(dest)) +
      "</strong>" +
      '<div class="chat-map-frame"><iframe title="Route map" loading="lazy" ' +
      'referrerpolicy="no-referrer-when-downgrade" src="' +
      escapeHtml(embed) +
      '"></iframe></div>' +
      '<a class="chat-map-open" target="_blank" rel="noopener" href="' +
      escapeHtml(link) +
      '">Open in Google Maps \u2197</a>';
    log.appendChild(card);
    log.scrollTop = log.scrollHeight;
  }

  function normalizeCategory(cat) {
    if (!cat) return null;
    const key = String(cat).trim().toLowerCase();
    const match = PRICING.find(
      (c) =>
        c.id.toLowerCase() === key ||
        c.name.toLowerCase() === key ||
        c.name.toLowerCase().includes(key)
    );
    return match ? match.id : null;
  }

  // Split the model reply into the visible message, an optional action, and an
  // optional full-HTML payload (used by the developer page-building actions).
  function parseReply(raw) {
    const marker = raw.indexOf("[[ACTION]]");
    if (marker === -1) return { message: raw.trim(), action: null, html: null };
    const message = raw.slice(0, marker).trim();
    const rest = raw.slice(marker + "[[ACTION]]".length);
    const htmlIdx = rest.indexOf("[[HTML]]");
    const jsonPart = (htmlIdx === -1 ? rest : rest.slice(0, htmlIdx)).trim();
    let html = null;
    if (htmlIdx !== -1) {
      html = rest.slice(htmlIdx + "[[HTML]]".length);
      // Strip a leading newline and any accidental markdown code fences.
      html = html
        .replace(/^\s*\n/, "")
        .replace(/^```[a-z]*\s*/i, "")
        .replace(/```\s*$/, "")
        .trim();
    }
    let action = null;
    try {
      action = JSON.parse(jsonPart);
    } catch (err) {
      console.warn("[chat] could not parse action JSON", err, jsonPart);
    }
    return { message, action, html };
  }

  function handleAssistantReply(raw, voice) {
    const { message, action, html } = parseReply(raw);
    const shown = message || "Okay.";
    history.push({ role: "assistant", content: shown });
    if (voice) {
      // Defer text + action until the moment audio actually starts playing.
      speak(shown, () => {
        typeReply(shown, true);
        if (action) executeAction(action, html);
      });
    } else {
      typeReply(shown, false);
      if (action) executeAction(action, html);
    }
  }

  function executeAction(action, html) {
    if (!action || !action.action) return;
    if (action.action === "navigate") {
      const key = String(action.to || "").toLowerCase();
      const target = PAGES[key];
      if (!target) return;
      const label = NAV_LABELS[key] || key;
      // Don't offer a page the current visitor's role cannot open — the
      // server enforces the same boundary on direct requests.
      const need = PAGE_NEEDS[key];
      const roleBlocked = (need && !hasRole(need)) ||
        (hasRole("developer") && ["register", "registration"].includes(key));
      if (roleBlocked) {
        const roleName = need === "developer" ? "Developer" : "Admin";
        addMsg(
          "assistant",
          "The " + label + " page is available only to the " + roleName + " role" +
            (isSignedIn() ? "." : " — please sign in first.")
        );
        return;
      }
      if (isCurrentPage(target)) {
        addMsg("assistant", "You're already on the " + label + " page.");
        return;
      }
      if (userAskedToNavigate(lastUserText)) {
        // Clear request -> take them, but leave a moment to read the reply.
        addMsg("assistant typing", "Opening the " + label + " page\u2026");
        setTimeout(() => {
          window.location.href = target;
        }, 1200);
      } else {
        // Not a clear navigation ask -> don't redirect on our own; offer a
        // button the user can tap if they actually want to go.
        showNavChip(label, target);
      }
    } else if (action.action === "review_booking") {
      showBookingConfirm(action);
    } else if (action.action === "show_map") {
      showMapCard(action.from, action.to);
    } else if (action.action === "contact_organiser") {
      // The escalation now opens the site-wide help-desk ticket, pre-filled
      // with the question the assistant couldn't answer.
      openContact({ message: action.subject || "" });
    }
  }

  // AI page publishing (/p/<slug>) was removed deliberately. It stored
  // model-generated HTML and served it from this origin, which meant a
  // published page could read the session's cookies and call the admin API on
  // the viewer's behalf \u2014 a stored XSS shipped on purpose. The knowledge base
  // on the Feed AI page replaces it as the way to teach the assistant.

  // The ticket, offered in the log as its own card. The category index is
  // looked up here so the PNG carries the same icon and gradient the register
  // page would have stamped on it.
  function offerTicketDownload(reg) {
    if (!reg || !reg.ticketCode) return;
    const catIndex = PRICING.findIndex((c) => c.id === reg.categoryId);
    const row = document.createElement("div");
    row.className = "chat-msg assistant";
    row.textContent = "Here's your ticket, QR and all \u2014 save it now and the gate works even with no signal.";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn primary small";
    btn.style.marginTop = "10px";
    btn.textContent = "\u2b07 Download ticket";
    btn.addEventListener("click", async () => {
      const label = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Drawing\u2026";
      try {
        await downloadTicket(reg, catIndex);
        toast("Ticket saved \u2014 QR and all. Show it at the door.", "party");
      } catch (err) {
        toast("Couldn't build the ticket image — after payment is verified, your confirmation email will include it.", "error");
      } finally {
        btn.disabled = false;
        btn.textContent = label;
      }
    });
    row.appendChild(document.createElement("br"));
    row.appendChild(btn);
    log.appendChild(row);
    scrollToMsg(row, "assistant");
  }

  function showBookingConfirm(a) {
    const cat = normalizeCategory(a.category);
    const catObj = PRICING.find((c) => c.id === cat);
    const card = document.createElement("div");
    card.className = "chat-msg assistant chat-confirm";
    card.innerHTML =
      "<strong>Review your registration</strong>" +
      row("Name", a.name) +
      row("Email", a.email) +
      row("Phone", a.phone) +
      row("Category", catObj ? catObj.name : a.category || "\u2014") +
      (catObj ? row("Amount", "\u20b9" + catObj.price) : "") +
      '<div class="chat-confirm-actions">' +
      '<button type="button" class="btn ghost small" data-act="cancel">Cancel</button>' +
      '<button type="button" class="btn primary small chat-confirm-ok" data-act="ok">Confirm &amp; register</button>' +
      "</div>";
    log.appendChild(card);
    log.scrollTop = log.scrollHeight;

    function row(label, value) {
      return (
        '<div class="chat-confirm-row"><span>' +
        escapeHtml(label) +
        "</span><b>" +
        escapeHtml(value || "\u2014") +
        "</b></div>"
      );
    }

    card.querySelector('[data-act="cancel"]').addEventListener("click", () => {
      card.remove();
      addMsg("assistant", "No problem \u2014 tell me what you'd like to change.");
    });

    card.querySelector('[data-act="ok"]').addEventListener("click", async (ev) => {
      const btn = ev.currentTarget;
      // The chat can book a place, so it is a register route like any other
      // and closes with them. Without this it would be the one way in while
      // the front door is shut.
      if (!(await ensureRegistrationsOpen())) return;
      btn.disabled = true;
      btn.textContent = "Registering\u2026";
      if (!cat) {
        btn.disabled = false;
        btn.textContent = "Confirm & register";
        addMsg("assistant", "That category didn't match our list \u2014 which stay option would you like?");
        return;
      }
      try {
        const record = await api("/api/registrations", {
          method: "POST",
          body: JSON.stringify({
            name: a.name,
            email: a.email,
            phone: a.phone,
            categoryId: cat,
          }),
        });
        card.querySelector(".chat-confirm-actions").remove();
        const ref = "BC-" + String(record.id || "").slice(0, 8).toUpperCase();
        addMsg("assistant", "✅ Your registration is saved as pending. Reference: **" + ref + "** · Amount: **" + money(record.amount) + "**\n\nBank details\nAccount name: " + BANK_DETAILS.accountName + "\nBank: " + BANK_DETAILS.bank + " · " + BANK_DETAILS.branch + "\nAccount: " + BANK_DETAILS.account + "\nIFSC: " + BANK_DETAILS.ifsc + "\n\nAfter transferring, send the screenshot or transaction ID on WhatsApp. The team will confirm your place after verification.");
        btn.textContent = "Preparing WhatsApp…";
        const openedWhatsApp = await showWhatsAppPaymentProof(record);
        if (openedWhatsApp) addMsg("assistant", "WhatsApp is open with your registration details. Attach your transfer screenshot or add the transaction ID before sending.");
        // A bank-transfer registration remains pending until the team verifies it.
        offerTicketDownload(record);
      } catch (err) {
        btn.disabled = false;
        btn.textContent = "Confirm & register";
        addMsg("assistant", "\u26a0\ufe0f Couldn't register: " + (err && err.message ? err.message : err));
      }
    });
  }
  // ---------------------------------------------------------------------------

  fab.addEventListener("click", () => (panel.hidden ? openChat() : closeChat()));
  document.getElementById("chatClose").addEventListener("click", closeChat);

  // While a reply is still streaming in, keep any [[ACTION]] payload (and a
  // possibly half-received "[[ACT" tail) off the screen — it's a machine
  // directive, not something the user should ever see.
  function visibleText(s) {
    const idx = s.indexOf("[[ACTION]]");
    if (idx !== -1) return s.slice(0, idx).trimEnd();
    for (let i = Math.min(9, s.length); i > 0; i--) {
      if ("[[ACTION]]".startsWith(s.slice(-i))) return s.slice(0, s.length - i);
    }
    return s;
  }

  // ---- Streaming sendToChat: tokens arrive live, TTS queued per sentence ----
  async function sendToChatStream(q, opts) {
    const voice = !!opts.voice;
    const mySpeakId = ++speakId;
    const typingEl = addMsg("assistant typing", "\u2026");
    // Typed mode: the mascot stands beside its words and scribbles while the
    // tokens land, exactly like a non-streamed reply. bubble is its text span.
    let bubble = null, bubbleRow = null, bubbleBot = null;
    let voiceMascot = null;     // voice: { row, bot, txt } from addAssistantBubble
    let fullText = "", sentenceBuf = "", spokenText = "";
    const ttsQueue = [];
    let draining = false, anyQueued = false;

    if (voice) { speaking = true; pauseListening(); setVoiceStatus("thinking"); }

    // Voice mode: reveal text in sync with audio, using the mascot bubble.
    const revealChunk = (chunk) => {
      if (typingEl.parentNode) typingEl.remove();
      if (!voiceMascot) {
        // No "speaking" class — the voice visualizer bars are the only
        // speaking animation; the mascot stays still.
        voiceMascot = addAssistantBubble();
      }
      spokenText += (spokenText ? " " : "") + chunk;
      appendLive(voiceMascot.txt, spokenText, true);
      scrollToMsg(voiceMascot.row, "assistant");
    };
    const queueTts = (chunk) => {
      // Strip [[ACTION]] marker — never feed raw action JSON to TTS.
      const actionIdx = chunk.indexOf("[[ACTION]]");
      const text = (actionIdx !== -1 ? chunk.slice(0, actionIdx) : chunk).trim();
      if (!text || !voice) return;
      anyQueued = true;
      ttsQueue.push({ text, audioP: fetchTts(text) });
      if (!draining) drainTts();
    };
    const drainTts = async () => {
      draining = true;
      setVoiceStatus("speaking");
      while (ttsQueue.length) {
        const item = ttsQueue.shift();
        const audio64 = await item.audioP;
        if (mySpeakId !== speakId) { draining = false; return; }
        revealChunk(item.text); // show it right as it's about to be spoken
        if (audio64) await playClip(audio64, null, mySpeakId);
      }
      draining = false;
      if (mySpeakId === speakId) afterSpeak();
    };

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // No role and no key: the server reads the session cookie. The old
        // payload let anyone send role:"admin" and read live financials.
        body: JSON.stringify({
          messages: history,
          voice,
          stream: true,
          santa: isChristmasTheme(currentTheme()),
          doom: isDoomsdayTheme(currentTheme()),
        }),
      });
      if (!res.ok || !res.body) throw new Error("stream " + res.status);

      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "", finalReply = null, sseError = null, replyDetail = null;

      outer: while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let idx;
        while ((idx = buf.indexOf("\n\n")) !== -1) {
          const msg = buf.slice(0, idx).trim();
          buf = buf.slice(idx + 2);
          if (!msg.startsWith("data:")) continue;
          let data;
          try { data = JSON.parse(msg.slice(5).trim()); } catch { continue; }

          if (data.t) {
            fullText += data.t;
            sentenceBuf += data.t;
            if (!voice) {
              if (typingEl.parentNode) typingEl.remove();
              if (!bubble) {
                const m = addAssistantBubble();
                m.bot.classList.add("writing");
                bubbleRow = m.row;
                bubbleBot = m.bot;
                bubble = m.txt;
              }
              appendLive(bubble, visibleText(fullText));
              log.scrollTop = log.scrollHeight;
            } else {
              // Speak+reveal one chunk at a time as generation continues.
              // Full sentences first; a long clause with no terminator yet
              // is flushed at a word boundary so audio doesn't wait for the
              // whole sentence to finish streaming in.
              for (;;) {
                const m = sentenceBuf.match(/^(.{15,}?[.!?])\s+([\s\S]*)$/);
                if (m) { queueTts(m[1]); sentenceBuf = m[2]; continue; }
                if (sentenceBuf.length > 90) {
                  const comma = sentenceBuf.lastIndexOf(", ", 90);
                  const cut = comma > 20 ? comma + 1 : sentenceBuf.lastIndexOf(" ", 90);
                  if (cut > 20) { queueTts(sentenceBuf.slice(0, cut)); sentenceBuf = sentenceBuf.slice(cut).trimStart(); continue; }
                }
                break;
              }
            }
          }
          if (data.done) finalReply = data.reply;
          if (data.detail) replyDetail = data.detail;
          if (data.error) { sseError = data.error; break outer; }
        }
      }

      // Always logged to the console. Shown inline only for owners, so
      // "the assistant is always resting" is never a mystery to whoever can
      // actually fix it. The server only sends `detail` to signed-in staff.
      if (replyDetail) {
        console.error("[chat/voice] server detail:", replyDetail);
        if (hasRole("developer")) addMsg("assistant", "\uD83D\uDEE0\ufe0f debug: " + replyDetail);
      }

      // SSE sent an error event (AI models unavailable) — show friendly message, not "network error".
      if (sseError) {
        if (typingEl.parentNode) typingEl.remove();
        if (voice) { if (voiceMascot) voiceMascot.row.remove(); } else { if (bubbleRow) bubbleRow.remove(); }
        if (voice) { speaking = false; afterSpeak(); }
        handleAssistantReply(
          "The assistant is resting for a moment \uD83D\uDE34. Please try again shortly \u2014 meanwhile you can sign up on the Register page or reach the organising committee.",
          false
        );
        return;
      }

      if (voice && sentenceBuf.trim()) queueTts(sentenceBuf.trim());
      if (!voice) typingEl.remove(); // voice mode: cleared by revealChunk() in sync with speech

      const replyText = finalReply || fullText;
      if (replyText) {
        // In voice mode the speech pipeline (drainTts) may still be mid-flight —
        // `anyQueued`/`draining` is the real signal, not `bubble` (which only
        // gets set once the first chunk's audio actually starts).
        if (voice ? anyQueued || draining : bubble) {
          const { message, action, html } = parseReply(replyText);
          if (voice) {
            history.push({ role: "assistant", content: replyText });
          } else {
            // Re-render with the clean message (no action markers) and keep
            // history consistent with handleAssistantReply, which stores the
            // shown text rather than the raw reply.
            const shown = message || "Okay.";
            history.push({ role: "assistant", content: shown });
            // Flush any held-back words; appendLive repaints plainly if the
            // cleaned message differs from what streamed in.
            appendLive(bubble, shown, true);
            log.scrollTop = log.scrollHeight;
          }
          if (action) executeAction(action, html);
        } else {
          // Nothing was queued/shown/spoken yet (e.g. entire reply was inside
          // <think> blocks and got filtered out before reaching the client).
          // Route through the normal handler which does both and crucially
          // calls afterSpeak() to unlock voice mode.
          if (typingEl.parentNode) typingEl.remove();
          handleAssistantReply(replyText, voice);
        }
      } else if (buf.trim()) {
        // Plain-JSON response (local dev server doesn't send SSE) — parse and display it.
        try {
          const plain = JSON.parse(buf.trim());
          if (plain.reply) {
            // handleAssistantReply pushes to history itself — no push here.
            handleAssistantReply(plain.reply, voice);
          }
        } catch {}
      }
    } catch (err) {
      console.error("[stream]", err);
      typingEl.remove();
      if (voice) { if (voiceMascot) voiceMascot.row.remove(); } else { if (bubbleRow) bubbleRow.remove(); }
      if (voice) { speaking = false; afterSpeak(); }
      handleAssistantReply(
        "I couldn\u2019t reach the server just now \uD83D\uDCF6. Please check your connection and try again.",
        false
      );
    } finally {
      sendBtn.disabled = false;
      // Stream over -> the mascot puts its pen down.
      if (bubbleBot) bubbleBot.classList.remove("writing");
      if (!isMobile() && !voice) text.focus();
    }
  }

  // ---- Send a message to the assistant (shared by typing and voice) --------
  async function sendToChat(q, opts) {
    opts = opts || {};
    q = (q || "").trim();
    if (!q) return;
    addMsg("user", q);
    history.push({ role: "user", content: q });
    lastUserText = q;
    sendBtn.disabled = true;
    // Typing and voice both use the streaming pipeline so tokens show up live
    // instead of waiting for the whole reply and then re-animating it.
    return sendToChatStream(q, opts);
  }

  // Sending a typed message cuts the bot's voice — focusing or typing alone
  // leaves it talking.
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    stopSpeaking();
    const q = text.value.trim();
    if (!q) return;
    if (voiceMode) stopVoiceMode();
    text.value = "";
    sendToChat(q, { voice: false });
  });

  // Touching the text box is an explicit switch to text mode: the mic must not
  // stay live in the background, listening to the room while the user types.
  const leaveVoiceForTyping = () => {
    if (voiceMode) stopVoiceMode();
  };
  text.addEventListener("focus", leaveVoiceForTyping);
  text.addEventListener("input", leaveVoiceForTyping);

  // ---- Voice / talk mode (browser Web Speech API, no install needed) -------
  // Listen with SpeechRecognition, answer via the same /api/chat, then speak
  // the reply with speechSynthesis and resume listening — a hands-free loop.
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const canListen = !!SpeechRec;
  const canSpeak = "speechSynthesis" in window;
  let voiceMode = false;
  let recognition = null;
  let recognizing = false;
  let speaking = false;
  let interimEl = null;
  let lastSpoken = "";
  // Drop any recognition results until this time (swallows the speaker echo
  // tail right after the bot stops talking).
  let ignoreResultsUntil = 0;
  // True from the moment we capture a phrase until the bot has finished
  // answering + speaking. Blocks new input so mobile can't stack prompts.
  let processing = false;
  // Speech is committed only after a short silence, so we capture the whole
  // sentence instead of just the first word.
  let finalBuffer = "";
  let lastInterim = "";
  let silenceTimer = null;

  // Normalise text so we can tell the user's speech apart from the bot's own
  // voice echoing back through the speakers.
  function normalizeSpeech(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[^a-z0-9 ]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // ---- Voice visualizer (Gemini-style reactive bars) -----------------------
  // While the BOT talks the bars follow the real TTS levels via the Web Audio
  // API. While the USER talks they run on CSS keyframes instead: SpeechRecognition
  // owns the microphone, and opening a second getUserMedia capture alongside it
  // makes Chrome's recogniser stop hearing anything at all. Pretty bars are not
  // worth a mic that doesn't listen.
  const vizEl = document.getElementById("voiceViz");
  const vizBars = vizEl ? Array.prototype.slice.call(vizEl.children) : [];
  let vizAC = null, ttsAnalyser = null, ttsSource = null;
  let vizRaf = 0;
  let vizState = ""; // mirrors the latest setVoiceStatus state
  let ttsLive = false; // true when the current speech is analyser-driven
  const vizLevels = vizBars.map(() => 0);
  let vizData = null; // shared FFT buffer, allocated once

  function vizContext() {
    if (!vizAC) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      vizAC = new AC();
    }
    if (vizAC.state === "suspended") vizAC.resume().catch(() => {});
    return vizAC;
  }

  function makeAnalyser(ctx) {
    const a = ctx.createAnalyser();
    a.fftSize = 256;
    a.smoothingTimeConstant = 0.55;
    return a;
  }

  // Route a TTS <audio> element through the analyser so the bars move with the
  // bot's actual voice. The analyser passes audio on to the speakers.
  function vizAttachAudio(audioEl) {
    const ctx = vizContext();
    // Only ever route a clip through the graph when the context is already
    // running — a suspended context would swallow the audio completely, and a
    // silent bot is a far worse bug than static bars.
    if (!ctx || ctx.state !== "running") {
      ttsLive = false;
      return;
    }
    try {
      if (!ttsAnalyser) {
        ttsAnalyser = makeAnalyser(ctx);
        ttsAnalyser.connect(ctx.destination);
      }
      try { if (ttsSource) ttsSource.disconnect(); } catch (e) {}
      ttsSource = ctx.createMediaElementSource(audioEl);
      ttsSource.connect(ttsAnalyser);
      ttsLive = true;
    } catch (e) {
      ttsLive = false; // unsupported — the clip still plays normally
    }
  }

  // Five symmetric frequency bands (center = low-mids where voices live) so
  // each bar dances independently, like Gemini's waveform.
  const VIZ_BANDS = [[24, 48], [10, 24], [2, 10], [10, 24], [24, 48]];

  // One 0..1 loudness value drives the "horizon glow" that rises from the
  // panel floor in talk mode. Real analyser levels when available; a soft
  // synthetic pulse when speech plays without one; decays to 0 otherwise.
  let fxAmp = 0;
  function fxSetAmp(target) {
    fxAmp = target > fxAmp ? fxAmp + (target - fxAmp) * 0.45 : fxAmp * 0.86;
    if (panel) panel.style.setProperty("--amp", fxAmp < 0.005 ? "0" : fxAmp.toFixed(3));
  }

  function vizFrame() {
    vizRaf = requestAnimationFrame(vizFrame);
    if (!vizEl) return;
    // Speaking is the only state with a real audio graph; listening/thinking
    // fall through to the CSS keyframe bars.
    const analyser = vizState === "speaking" && ttsLive ? ttsAnalyser : null;
    const live = !!(analyser && vizAC && vizAC.state === "running");
    vizEl.classList.toggle("live", live);
    if (!live) {
      // Browser-voice fallback still speaks without an analyser — keep the
      // glow moving; while listening/thinking the aurora breathes gently so
      // talk mode always visibly glows; outside voice mode it sinks to 0.
      const idle = voiceMode ? 0.12 + Math.sin(performance.now() / 850) * 0.06 : 0;
      fxSetAmp(vizState === "speaking" ? 0.2 + Math.random() * 0.35 : idle);
      return; // CSS keyframes take over the bars for this state
    }
    if (!vizData) vizData = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(vizData);
    for (let i = 0; i < vizBars.length; i++) {
      const band = VIZ_BANDS[i] || VIZ_BANDS[0];
      let sum = 0;
      for (let b = band[0]; b < band[1]; b++) sum += vizData[b] || 0;
      const target = Math.min(1, (sum / (band[1] - band[0]) / 255) * 1.6);
      // Fast attack, gentle decay — snappy but never jittery.
      vizLevels[i] = target > vizLevels[i] ? target : vizLevels[i] * 0.8;
      vizBars[i].style.height = (5 + vizLevels[i] * 21).toFixed(1) + "px";
    }
    // Real levels average low; lift and floor them so speech reads clearly.
    const mean = vizLevels.reduce((a, b) => a + b, 0) / vizLevels.length;
    fxSetAmp(Math.min(1, 0.12 + mean * 1.1));
  }

  function vizStart() {
    if (!vizRaf) vizFrame();
  }

  function vizStop() {
    if (vizRaf) cancelAnimationFrame(vizRaf);
    vizRaf = 0;
    if (vizEl) vizEl.classList.remove("live");
    for (let i = 0; i < vizBars.length; i++) {
      vizLevels[i] = 0;
      vizBars[i].style.height = "";
    }
    fxAmp = 0;
    if (panel) panel.style.setProperty("--amp", "0");
  }

  function setVoiceStatus(state) {
    vizState = state;
    if (micBtn) {
      micBtn.classList.toggle("active", voiceMode);
      micBtn.classList.toggle("listening", voiceMode && state === "listening");
      micBtn.classList.toggle("speaking", voiceMode && state === "speaking");
    }
    const chatAvatar = document.getElementById("chatAvatar");
    if (chatAvatar) {
      // The visualizer bars are the speaking animation — the header mascot
      // stays still while the bot talks (only "thinking" still shows).
      chatAvatar.classList.remove("talking");
      chatAvatar.classList.toggle("thinking", voiceMode && state === "thinking");
    }
    if (panel) {
      // Soft ambient glow on the whole panel while talk mode is on.
      panel.classList.toggle("voice-open", voiceMode);
      panel.classList.toggle("voice-speaking", voiceMode && state === "speaking");
      // A1: the glow also runs whenever the bot is AUDIBLY speaking — the
      // greeting included — and dies out when the audio ends.
      panel.classList.toggle("bot-speaking", state === "speaking");
    }
    if (!voiceBar) return;
    voiceBar.hidden = !voiceMode;
    voiceBar.classList.toggle("is-listening", state === "listening");
    voiceBar.classList.toggle("is-speaking", state === "speaking");
    voiceBar.classList.toggle("is-thinking", state === "thinking");
    if (voiceLabel) {
      voiceLabel.textContent =
        state === "listening"
          ? "Listening\u2026"
          : state === "speaking"
          ? "Speaking\u2026"
          : state === "thinking"
          ? "Thinking\u2026"
          : "Talk mode on";
    }
  }

  // Pick the most natural-sounding English voice the browser offers, instead of
  // the default robotic one. Neural/Online voices (Edge) and Google voices sound
  // far better. Cached once voices are loaded (they load asynchronously).
  let preferredVoice = null;
  let voicesReady = false;
  function pickPreferredVoice() {
    if (!canSpeak) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || !voices.length) return null;
    voicesReady = true;
    const en = voices.filter((v) => /^en(-|_|$)/i.test(v.lang || ""));
    const pool = en.length ? en : voices;
    const score = (v) => {
      const n = (v.name || "").toLowerCase();
      let s = 0;
      if (/natural|neural|online/.test(n)) s += 100; // Edge neural voices
      if (/google/.test(n)) s += 60; // Chrome/Android Google voices
      if (/\baria|jenny|libby|sonia|emma|michelle|ava|neerja|prabhat\b/.test(n)) s += 40;
      if (/female|woman/.test(n)) s += 8;
      if (/en-in/i.test(v.lang || "")) s += 12; // prefer Indian English
      else if (/en-gb/i.test(v.lang || "")) s += 6;
      if (v.localService) s += 2;
      return s;
    };
    pool.sort((a, b) => score(b) - score(a));
    preferredVoice = pool[0] || null;
    return preferredVoice;
  }
  if (canSpeak) {
    pickPreferredVoice();
    // Voices often aren't ready on first call; refresh when they load.
    try {
      window.speechSynthesis.onvoiceschanged = pickPreferredVoice;
    } catch (e) {}
  }

  // Speak the assistant's visible message. The mic is turned OFF while the bot
  // talks so it can't hear itself through the speakers and answer its own voice.
  // We always prefer the server's neural TTS (much more natural); if a given
  // request fails we fall back to the browser voice JUST for that message (we no
  // longer disable neural TTS for the whole session, so it stays consistent).
  // onStart() runs the moment audio actually begins, so the on-screen text can
  // be shown in sync with the voice.
  let currentAudio = null;

  // firstAudioP (optional) is an already-in-flight TTS promise for the FIRST
  // chunk — used by the greeting, which is pre-warmed before the chat opens.
  function speak(msg, onStart, firstAudioP) {
    let started = false;
    const startOnce = () => {
      if (started) return;
      started = true;
      try {
        onStart && onStart();
      } catch (e) {}
    };
    if (!msg) {
      startOnce();
      afterSpeak();
      return;
    }
    speaking = true;
    speakId++; // invalidate any in-flight chunk playback from a previous turn
    pauseListening(); // mic off while we talk
    setVoiceStatus("speaking");
    vizStart(); // drive the glow while the voice plays (greeting included)
    // Safety net: reveal text if audio hasn't started yet (Aura-2 is slower
    // than local TTS, so 4.5 s gives it time to respond before we give up).
    const capTimer = setTimeout(startOnce, 4500);
    const begin = () => {
      clearTimeout(capTimer);
      startOnce();
    };
    serverSpeak(msg, begin, firstAudioP);
  }

  // High-quality neural voice from the Worker (Cloudflare MeloTTS).
  // To cut the wait, we speak in CHUNKS: the first sentence is generated and
  // played almost immediately, while the rest is fetched in the background and
  // queued right behind it. Time-to-first-word drops from "whole reply" to
  // "one short sentence".
  let speakId = 0;

  function splitForSpeech(msg) {
    const text = String(msg || "").replace(/\s+/g, " ").trim();
    if (!text) return [];
    const sentences = (text.match(/[^.!?]+[.!?]*/g) || [text])
      .map((s) => s.trim())
      .filter(Boolean);
    // The OPENING chunk is deliberately small: it decides how long the user
    // stares at silence. Later chunks can be bigger because they're fetched
    // while the previous one is already playing.
    const limitFor = (n) => (n === 0 ? 110 : 220);
    const chunks = [];
    let cur = "";
    let total = 0;
    for (const s of sentences) {
      if (total >= 900) break; // hard cap on how much we ever synthesise
      const piece = s.slice(0, 300);
      if (!cur) cur = piece;
      else if (cur.length + 1 + piece.length <= limitFor(chunks.length)) cur += " " + piece;
      else {
        chunks.push(cur);
        total += cur.length;
        cur = piece;
      }
    }
    if (cur && total < 900) chunks.push(cur);
    return chunks;
  }

  // Prepare text for neural TTS: strip emojis and normalise informal spellings
  // that TTS engines either skip or mispronounce badly.
  function sanitizeForTts(raw) {
    return String(raw || "")
      // Strip markdown bold / italic / inline-code
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .replace(/\*(.+?)\*/g, "$1")
      .replace(/`(.+?)`/g, "$1")
      // Drop all emoji (covers BMP misc-symbols + supplementary emoji planes)
      .replace(/[\u{1F000}-\u{1FFFF}]/gu, "")
      .replace(/[\u{2600}-\u{27FF}]/gu, "")
      .replace(/\uFE0F/gu, "")   // variation selector
      .replace(/\u20E3/gu, "")   // combining enclosing keycap
      // Normalise informal words → pronounceable equivalents
      .replace(/\bayyo\b/gi, "ayo")
      .replace(/\bokk+\b/gi, "okay")
      .replace(/\byoo+\b/gi, "yo")
      .replace(/\bngl\b/gi, "")
      .replace(/\bfr\b/gi, "")
      .replace(/\brn\b/gi, "right now")
      .replace(/\bidk\b/gi, "I don't know")
      .replace(/\btbh\b/gi, "to be honest")
      .replace(/\blmao\b/gi, "")
      .replace(/\blol\b/gi, "")
      .replace(/\bomg\b/gi, "oh my god")
      .replace(/\bbro\b/gi, "bro")   // kept — Deepgram handles it fine
      // Tidy up whitespace left behind by removed tokens
      .replace(/\s{2,}/g, " ")
      .trim();
  }

  async function fetchTts(textPart) {
    const clean = sanitizeForTts(textPart);
    if (!clean) return null;
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: clean }),
      });
      if (!res.ok) return null;
      const data = await res.json().catch(() => ({}));
      return data.audio || null;
    } catch (e) {
      return null;
    }
  }

  // Pre-warm the greeting TTS. Only the FIRST chunk is synthesised here: it is
  // short, so it comes back quickly and playback can start the moment the chat
  // opens while the rest is fetched during that first clip. The result is kept
  // for the whole browser session, so moving between pages costs nothing and
  // opening the chat again is instant.
  const GREET_AUDIO_KEY = "greetAudio";
  function startPrewarm() {
    if (prewarmAudioP || isSignedIn()) return;
    let cached = null;
    try {
      cached = sessionStorage.getItem(GREET_AUDIO_KEY);
    } catch (e) {}
    if (cached) {
      prewarmAudioP = Promise.resolve(cached);
      return;
    }
    prewarmAudioP = fetchTts(splitForSpeech(prewarmGreetingText)[0]).then((audio) => {
      if (audio) {
        try {
          sessionStorage.setItem(GREET_AUDIO_KEY, audio);
        } catch (e) {
          /* quota — we just re-fetch next page */
        }
      }
      return audio;
    });
  }
  fab.addEventListener("pointerenter", startPrewarm, { once: true });
  fab.addEventListener("touchstart", startPrewarm, { once: true, passive: true });
  // Don't make the greeting wait for a hover that may never happen (touch
  // devices never hover): warm it as soon as the page has settled, or on the
  // first interaction anywhere, whichever comes first.
  ["pointerdown", "keydown", "scroll"].forEach((ev) =>
    window.addEventListener(ev, startPrewarm, { once: true, passive: true })
  );
  setTimeout(startPrewarm, 1200);

  function playClip(audio64, onStart, myId) {
    return new Promise((resolve) => {
      if (myId !== speakId) return resolve(); // a newer utterance took over
      try {
        window.speechSynthesis && window.speechSynthesis.cancel();
      } catch (e) {}
      const audio = new Audio("data:audio/mp3;base64," + audio64);
      currentAudio = audio;
      // Drive the visualizer bars and the glow with this clip's REAL levels —
      // in talk mode and for spoken greetings alike.
      vizAttachAudio(audio);
      audio.onplay = () => onStart && onStart();
      audio.onended = () => resolve();
      audio.onerror = () => resolve();
      audio.play().catch(() => resolve());
    });
  }

  async function serverSpeak(msg, begin, firstAudioP) {
    const myId = speakId;
    const chunks = splitForSpeech(msg);
    if (!chunks.length) {
      begin && begin();
      afterSpeak();
      return;
    }
    // Prefetch the first chunk (or reuse the pre-warmed one); then loop,
    // prefetching the next while the current one plays so playback is gapless.
    let nextAudio = firstAudioP || fetchTts(chunks[0]);
    for (let i = 0; i < chunks.length; i++) {
      if (myId !== speakId) return; // stopped or superseded
      const audio64 = await nextAudio;
      nextAudio = i + 1 < chunks.length ? fetchTts(chunks[i + 1]) : Promise.resolve(null);
      if (!audio64) {
        // This chunk failed -> speak the remainder with the browser voice.
        browserSpeak(chunks.slice(i).join(" "), i === 0 ? begin : null);
        return;
      }
      await playClip(audio64, i === 0 ? begin : null, myId);
    }
    if (myId === speakId) afterSpeak();
  }

  // Fallback: browser speechSynthesis with the best available voice.
  function browserSpeak(msg, begin) {
    ttsLive = false; // no audio graph here — visualizer uses its CSS animation
    if (!canSpeak) {
      begin && begin();
      afterSpeak();
      return;
    }
    try {
      window.speechSynthesis.cancel();
    } catch (e) {}
    if (!preferredVoice && !voicesReady) pickPreferredVoice();
    const u = new SpeechSynthesisUtterance(msg);
    if (preferredVoice) {
      u.voice = preferredVoice;
      u.lang = preferredVoice.lang || "en-IN";
    } else {
      u.lang = "en-IN";
    }
    u.rate = 1; // natural pace
    u.pitch = 1.05; // slightly warmer
    u.volume = 1;
    u.onstart = () => begin && begin();
    u.onend = afterSpeak;
    u.onerror = afterSpeak;
    // onstart doesn't always fire; reveal the text shortly after as a backup.
    setTimeout(() => begin && begin(), 300);
    try {
      window.speechSynthesis.speak(u);
    } catch (e) {
      begin && begin();
      afterSpeak();
    }
  }

  function afterSpeak() {
    speaking = false;
    processing = false; // ready for the next phrase
    // Ignore the echo tail for a moment, then start listening again.
    ignoreResultsUntil = Date.now() + 500;
    if (voiceMode) {
      setVoiceStatus("listening");
      setTimeout(() => {
        if (voiceMode && !speaking && !processing) startListening();
      }, 250);
    } else {
      // Outside talk mode the loop only existed for this speech — stop it so
      // the glow fully settles and costs nothing.
      setVoiceStatus("");
      vizStop();
    }
  }

  // Immediately silence the bot (used by the Stop button).
  function stopSpeaking() {
    if (!speaking) return;
    speaking = false;
    processing = false;
    speakId++; // abort any queued/in-flight chunk playback
    try {
      if (currentAudio) {
        currentAudio.onended = null;
        currentAudio.onerror = null;
        currentAudio.pause();
        currentAudio = null;
      }
    } catch (e) {}
    try {
      if (canSpeak) window.speechSynthesis.cancel();
    } catch (e) {}
    ignoreResultsUntil = Date.now() + 300;
    if (voiceMode) {
      setVoiceStatus("listening");
      setTimeout(() => {
        if (voiceMode && !speaking && !processing) startListening();
      }, 200);
    } else {
      setVoiceStatus("");
      vizStop();
    }
  }

  // Stop the mic (used while the bot is speaking).
  function pauseListening() {
    if (!recognition) return;
    try {
      recognition.stop();
    } catch (e) {}
  }

  function startListening() {
    if (!voiceMode || !canListen || recognizing || speaking || processing) return;
    try {
      recognition.start();
    } catch (e) {
      /* start() throws if already started; ignore */
    }
  }

  function showInterim(t) {
    if (!interimEl) {
      interimEl = document.createElement("div");
      interimEl.className = "chat-msg user interim";
      log.appendChild(interimEl);
    }
    interimEl.textContent = t;
    log.scrollTop = log.scrollHeight;
  }

  function clearInterim() {
    if (interimEl) {
      interimEl.remove();
      interimEl = null;
    }
  }

  // Send the accumulated phrase once the user has paused. This is the single
  // point that locks input and fires the request, so it can't double up.
  function commitPhrase() {
    if (silenceTimer) {
      clearTimeout(silenceTimer);
      silenceTimer = null;
    }
    const said = (finalBuffer + " " + lastInterim).replace(/\s+/g, " ").trim();
    finalBuffer = "";
    lastInterim = "";
    // Talk mode off (user switched to typing) -> whatever the recogniser was
    // still holding is dropped, never sent. Otherwise a trailing phrase gets
    // committed after the mic was turned off and the bot answers out loud.
    if (!voiceMode) {
      clearInterim();
      return;
    }
    if (!said || processing || speaking) return;
    clearInterim();
    processing = true; // lock: no more input until we've answered + spoken
    pauseListening(); // stop the mic while we answer
    setVoiceStatus("thinking");
    sendToChat(said, { voice: true });
  }

  function initRecognition() {
    recognition = new SpeechRec();
    recognition.lang = "en-IN";
    recognition.interimResults = true;
    // One utterance per listen session. Continuous mode kept a cumulative
    // results array that duplicated words across events; this avoids that.
    recognition.continuous = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => {
      recognizing = true;
      // Fresh session -> start with an empty transcript so nothing carries over.
      finalBuffer = "";
      lastInterim = "";
      if (!speaking) setVoiceStatus("listening");
    };

    recognition.onresult = (ev) => {
      // Ignore anything heard while talk mode is off, while the bot is talking,
      // while it's still answering, or in the echo-tail window. This is what
      // stops mobile stacking prompts.
      if (!voiceMode || speaking || processing || Date.now() < ignoreResultsUntil) {
        clearInterim();
        return;
      }
      let interim = "";
      let finalText = "";
      // Rebuild from the FULL results list each time (don't append incrementally,
      // or repeated onresult events duplicate words -> "what what are are").
      for (let i = 0; i < ev.results.length; i++) {
        const r = ev.results[i];
        if (r.isFinal) finalText += r[0].transcript + " ";
        else interim += r[0].transcript + " ";
      }
      finalBuffer = finalText;
      lastInterim = interim;

      const shown = (finalBuffer + interim).replace(/\s+/g, " ").trim();
      if (shown) showInterim(shown);

      // Backup: if the recognizer keeps the session open, send after a pause.
      // (The primary commit happens on onend when the utterance finishes.)
      if (silenceTimer) clearTimeout(silenceTimer);
      silenceTimer = setTimeout(commitPhrase, 1400);
    };

    recognition.onerror = (ev) => {
      if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
        recognizing = false;
        voiceMode = false;
        stopSpeaking();
        setVoiceStatus("");
        addMsg(
          "assistant",
          "\u26a0\ufe0f I couldn't use the microphone. Please allow mic access in your browser, then tap the mic again."
        );
        return;
      }
      // Some browsers (Edge especially) reject en-IN outright. Retry once in
      // en-US before giving up \u2014 onend restarts listening with the new lang.
      if (ev.error === "language-not-supported" && recognition.lang !== "en-US") {
        recognition.lang = "en-US";
        return;
      }
      // Anything else fatal used to fail SILENTLY here \u2014 voice mode just sat
      // "listening" forever (classic in Edge, whose recognition service often
      // can't start sessions at all). Say so instead, and bow out cleanly.
      if (
        ev.error === "network" ||
        ev.error === "audio-capture" ||
        ev.error === "language-not-supported"
      ) {
        recognizing = false;
        voiceMode = false;
        stopSpeaking();
        setVoiceStatus("");
        addMsg(
          "assistant",
          "\u26a0\ufe0f Voice recognition couldn't start in this browser (" +
            ev.error +
            "). Google Chrome works best for talk mode \u2014 or check that a microphone is connected."
        );
      }
      // 'no-speech' / 'aborted' fall through; onend restarts listening.
    };

    recognition.onend = () => {
      recognizing = false;
      // Talk mode was switched off — stay stopped and drop the tail. stop()
      // makes the recogniser flush one last result, so this really does happen.
      if (!voiceMode) {
        finalBuffer = "";
        lastInterim = "";
        clearInterim();
        return;
      }
      // If the user finished a phrase (recognizer stopped on its own), send it.
      if ((finalBuffer.trim() || lastInterim.trim()) && !processing && !speaking) {
        commitPhrase();
        return;
      }
      // Only auto-restart when we're not paused for speech or a pending answer.
      if (voiceMode && !speaking && !processing) {
        setTimeout(() => {
          if (voiceMode && !speaking && !processing && !recognizing) startListening();
        }, 200);
      }
    };
  }

  function startVoiceMode() {
    if (!canListen) {
      if (panel.hidden) openChat();
      addMsg(
        "assistant",
        "\u26a0\ufe0f Voice input isn't supported in this browser \u2014 try Chrome or Edge."
      );
      return;
    }
    if (!recognition) initRecognition();
    if (panel.hidden) openChat();
    // The greeting (or a previous answer) may still be playing — silence it
    // first, or the mic immediately hears the bot and answers its own voice.
    stopSpeaking();
    voiceMode = true;
    processing = false;
    speaking = false;
    finalBuffer = "";
    lastInterim = "";
    if (silenceTimer) {
      clearTimeout(silenceTimer);
      silenceTimer = null;
    }
    setVoiceStatus("listening");
    startListening();
    vizStart();
  }

  function stopVoiceMode() {
    if (!voiceMode && !recognizing && !speaking) return;
    voiceMode = false;
    try {
      recognition && recognition.stop();
    } catch (e) {}
    try {
      if (currentAudio) {
        currentAudio.onended = null;
        currentAudio.onerror = null;
        currentAudio.pause();
        currentAudio = null;
      }
    } catch (e) {}
    try {
      if (canSpeak) window.speechSynthesis.cancel();
    } catch (e) {}
    speaking = false;
    processing = false;
    finalBuffer = "";
    lastInterim = "";
    if (silenceTimer) {
      clearTimeout(silenceTimer);
      silenceTimer = null;
    }
    clearInterim();
    setVoiceStatus("");
    vizStop();
  }

  function toggleVoiceMode() {
    if (voiceMode) stopVoiceMode();
    else startVoiceMode();
  }

  if (micBtn) {
    if (!canListen && !canSpeak) micBtn.hidden = true;
    micBtn.addEventListener("click", toggleVoiceMode);
  }
  const voiceStopBtn = document.getElementById("chatVoiceStop");
  if (voiceStopBtn) voiceStopBtn.addEventListener("click", stopVoiceMode);
}
