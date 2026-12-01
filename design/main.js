/* ==========================================================================
   subham.das — interactions
   1. small stuff (clock, typed prompt, nav, reveals)
   2. the lanyard ID card (pendulum you can grab and fling)
   3. bento: ascii globe, heatmap, counters
   4. 3D project cards with live ascii art + flip
   5. keyboard stack, terminal contact
   6. BIT — the critter that rides your scrollbar
   ========================================================================== */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TZ = "Asia/Kolkata"; // owner's timezone — change me

  /* shared pointer state */
  const mouse = { x: -999, y: -999, vx: 0, vy: 0, last: performance.now() };
  addEventListener("pointermove", (e) => {
    mouse.vx = e.clientX - mouse.x;
    mouse.vy = e.clientY - mouse.y;
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.last = performance.now();
  }, { passive: true });

  /* ---------------------------------------------------------------------
     1. small stuff
     --------------------------------------------------------------------- */
  const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: TZ });
  const clock = () => {
    const t = fmt.format(new Date());
    $("#clock").textContent = t + " IST";
    $("#local-time").textContent = t + " local";
  };
  clock(); setInterval(clock, 10000);
  $("#lastlogin").textContent = new Date().toLocaleString("en-GB", { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

  // typed prompt in the hero
  (() => {
    const el = $("#typed");
    const lines = ["whoami", "cat now.txt", "git commit -m \"make it feel alive\"", "npm run build-something-good", "echo $CURIOSITY"];
    let li = 0, ci = 0, dir = 1;
    const step = () => {
      const s = lines[li];
      ci += dir;
      el.textContent = s.slice(0, ci);
      if (dir === 1 && ci === s.length) { dir = -1; return setTimeout(step, 1800); }
      if (dir === -1 && ci === 0) { dir = 1; li = (li + 1) % lines.length; return setTimeout(step, 400); }
      setTimeout(step, dir === 1 ? rand(55, 120) : 28);
    };
    setTimeout(step, 700);
  })();

  // nav border on scroll
  const nav = $("#nav");
  addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 10), { passive: true });

  // generic reveal + staggered tiles
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add("in");
      io.unobserve(el);
      if (el.matches(".t-stat")) countUp(el);
      if (el.matches(".t-heat")) heatWave();
    });
  }, { threshold: 0.18 });
  $$(".reveal").forEach((el) => io.observe(el));
  $$(".tile").forEach((el, i) => { el.style.transitionDelay = (i % 6) * 80 + "ms"; io.observe(el); });
  const kbIO = new IntersectionObserver(([en]) => { if (en.isIntersecting) $("#keyboard").classList.add("in"); }, { threshold: 0.3 });
  kbIO.observe($("#keyboard"));

  function countUp(tile) {
    const el = $("[data-count]", tile);
    const to = +el.dataset.count, t0 = performance.now(), dur = 1600;
    const f = (now) => {
      const p = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(to * e).toLocaleString();
      if (p < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }

  /* ---------------------------------------------------------------------
     2. lanyard ID card — a real pendulum
     --------------------------------------------------------------------- */
  const lanyard = $("#lanyard"), idcard = $("#idcard");
  const pend = { th: 0.12, w: 0, drag: false, grab: 0, lastTh: 0, tiltX: 0, tiltY: 0 };
  const pivot = () => { const r = lanyard.getBoundingClientRect(); const s = lanyard.parentElement.getBoundingClientRect(); return { x: s.left + s.width / 2, y: s.top }; };
  const pointerAngle = (e) => { const p = pivot(); return -Math.atan2(e.clientX - p.x, e.clientY - p.y); };
  lanyard.addEventListener("pointerdown", (e) => {
    pend.drag = true; pend.grab = pointerAngle(e) - pend.th; pend.lastTh = pend.th;
    lanyard.setPointerCapture(e.pointerId);
    bit.react("card");
  });
  lanyard.addEventListener("pointermove", (e) => {
    if (pend.drag) { pend.th = clamp(pointerAngle(e) - pend.grab, -2.4, 2.4); return; }
    const r = idcard.getBoundingClientRect();
    pend.tiltY = ((e.clientX - r.left) / r.width - 0.5) * 18;
    pend.tiltX = -((e.clientY - r.top) / r.height - 0.5) * 14;
    idcard.style.setProperty("--sheen", ((e.clientX - r.left) / r.width) * 360 + "deg");
  });
  lanyard.addEventListener("pointerleave", () => { pend.tiltX = pend.tiltY = 0; });
  const release = () => { pend.drag = false; };
  lanyard.addEventListener("pointerup", release);
  lanyard.addEventListener("pointercancel", release);

  let ctX = 0, ctY = 0;
  function stepLanyard(dt, t) {
    const s = dt / 1000;
    if (pend.drag) {
      pend.w = pend.w * 0.5 + ((pend.th - pend.lastTh) / Math.max(s, 0.001)) * 0.5;
      pend.lastTh = pend.th;
    } else {
      const breeze = Math.sin(t / 1700) * 0.05 + Math.sin(t / 830) * 0.02;
      pend.w += (-9.5 * Math.sin(pend.th) - 0.9 * pend.w + breeze) * s;
      pend.th += pend.w * s;
    }
    ctX += (pend.tiltX - ctX) * 0.12; ctY += (pend.tiltY - ctY) * 0.12;
    const twist = clamp(pend.w * 9, -35, 35);
    lanyard.style.transform = `rotateZ(${pend.th}rad) rotateY(${twist}deg)`;
    idcard.style.transform = `rotateX(${ctX}deg) rotateY(${ctY}deg)`;
  }

  /* ---------------------------------------------------------------------
     3. bento
     --------------------------------------------------------------------- */
  // heatmap
  const heat = $("#heat"); let heatTotal = 0;
  for (let i = 0; i < 26 * 7; i++) {
    const c = document.createElement("i");
    const wk = Math.floor(i / 7), day = i % 7;
    let v = Math.random() * (0.6 + wk / 40) - (day === 0 || day === 6 ? 0.25 : 0);
    const l = v > 0.85 ? 4 : v > 0.65 ? 3 : v > 0.42 ? 2 : v > 0.22 ? 1 : 0;
    heatTotal += l * 3 + (l ? 1 : 0);
    c.dataset.target = l; c.dataset.l = 0;
    heat.appendChild(c);
  }
  $("#heat-total").textContent = heatTotal + " contributions";
  function heatWave() {
    $$("i", heat).forEach((c, i) => setTimeout(() => (c.dataset.l = c.dataset.target), Math.floor(i / 7) * 45 + (i % 7) * 18));
  }

  // ascii globe
  const globe = $("#globe"); let globeVisible = false;
  new IntersectionObserver(([en]) => (globeVisible = en.isIntersecting)).observe(globe);
  const HOME = { lon: (78 * Math.PI) / 180, lat: (22 * Math.PI) / 180 }; // marker — change me
  function drawGlobe(t) {
    const cols = 32, rows = 17, cw = 6, ch = 10, R = Math.min(cols * cw, rows * ch) / 2 - 1;
    const rot = t / 2600;
    const light = [-0.55, -0.5, 0.67];
    const sea = ".·:-", land = "=+*#%@";
    let out = "";
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = (c + 0.5) * cw - (cols * cw) / 2, py = (r + 0.5) * ch - (rows * ch) / 2;
        const d2 = px * px + py * py;
        if (d2 > R * R) { out += " "; continue; }
        const nx = px / R, ny = py / R, nz = Math.sqrt(1 - nx * nx - ny * ny);
        const lon = Math.atan2(nx, nz) + rot, lat = Math.asin(-ny);
        const L = 0.22 + 0.78 * clamp(nx * light[0] + ny * light[1] + nz * light[2], 0, 1);
        // marker
        let dl = Math.atan2(Math.sin(lon - HOME.lon), Math.cos(lon - HOME.lon));
        if (Math.abs(dl) < 0.14 && Math.abs(lat - HOME.lat) < 0.16 && nz > 0.2) { out += '<span class="e">●</span>'; continue; }
        const n = Math.sin(lon * 3) * Math.cos(lat * 2.2) + Math.sin(lon * 5 + 1.3) * Math.sin(lat * 3 + 2) * 0.6 + Math.sin(lon * 2 - lat * 4) * 0.4;
        if (n > 0.32) out += land[Math.min(land.length - 1, Math.floor(L * land.length))];
        else out += sea[Math.min(sea.length - 1, Math.floor(L * sea.length * 0.9))];
      }
      out += "\n";
    }
    globe.innerHTML = out;
    const deg = Math.round((((-rot * 180) / Math.PI) % 360 + 540) % 360 - 180);
    $("#globe-lon").textContent = Math.abs(deg) + "°" + (deg >= 0 ? "E" : "W");
  }

  /* ---------------------------------------------------------------------
     4. 3D project cards + live ascii art
     --------------------------------------------------------------------- */
  const RAMP = " .,:-=+*#%@";
  const ramp = (v) => RAMP[clamp(Math.floor(v * (RAMP.length - 1) + 0.5), 0, RAMP.length - 1)];
  const GEN = {
    waves(st, c, r, t) {
      let o = "";
      for (let y = 0; y < r; y++) {
        for (let x = 0; x < c; x++) {
          const v = (Math.sin(x * 0.16 + t * 1.5) + Math.sin(y * 0.32 - t * 1.1) + Math.sin((x * 0.5 + y) * 0.11 + t * 0.6)) / 3;
          const ch = ramp((v + 1) / 2);
          o += v > 0.8 ? `<span class="hot">${ch}</span>` : ch;
        }
        o += "\n";
      }
      return o;
    },
    rain(st, c, r, t) {
      if (!st.drops || st.drops.length !== c) st.drops = Array.from({ length: c }, () => ({ y: rand(-r, r), s: rand(0.15, 0.55), l: Math.floor(rand(4, 14)) }));
      const glyphs = "01{}[]/=;:+*$#";
      const rows = Array.from({ length: r }, () => Array(c).fill(" "));
      st.drops.forEach((d, x) => {
        d.y += d.s; if (d.y - d.l > r) { d.y = rand(-8, 0); d.s = rand(0.15, 0.55); }
        for (let k = 0; k < d.l; k++) {
          const y = Math.floor(d.y) - k; if (y < 0 || y >= r) continue;
          const g = glyphs[(x * 7 + y * 13 + Math.floor(t * 3)) % glyphs.length];
          rows[y][x] = k === 0 ? `<span class="hot">${esc(g)}</span>` : k < d.l * 0.4 ? esc(g) : ".";
        }
      });
      return rows.map((row) => row.join("")).join("\n");
    },
    ripple(st, c, r, t) {
      const cx = st.mx ?? c / 2 + Math.sin(t * 0.7) * c * 0.3, cy = st.my ?? r / 2 + Math.cos(t * 0.9) * r * 0.3;
      let o = "";
      for (let y = 0; y < r; y++) {
        for (let x = 0; x < c; x++) {
          const d = Math.hypot((x - cx) * 0.6, y - cy);
          const v = Math.sin(d * 0.9 - t * 5) * Math.exp(-d * 0.035);
          const ch = ramp((v + 1) / 2);
          o += v > 0.7 && d < 14 ? `<span class="hot">${ch}</span>` : ch;
        }
        o += "\n";
      }
      return o;
    },
    life(st, c, r, t) {
      const seed = () => { st.g = Array.from({ length: r }, () => Array.from({ length: c }, () => (Math.random() < 0.22 ? 1 : 0))); st.n = 0; };
      if (!st.g || st.g.length !== r || st.g[0].length !== c) seed();
      if (st.mx != null) for (let k = 0; k < 3; k++) { const yy = clamp(Math.round(st.my + rand(-2, 2)), 0, r - 1), xx = clamp(Math.round(st.mx + rand(-2, 2)), 0, c - 1); st.g[yy][xx] = 1; }
      st.tick = (st.tick || 0) + 1;
      if (st.tick % 2 === 0) {
        const g = st.g, ng = g.map((row) => row.slice()); let alive = 0;
        for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) {
          let n = 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) n += g[(y + dy + r) % r][(x + dx + c) % c] === 1 ? 1 : 0;
          const a = g[y][x] === 1;
          ng[y][x] = a ? (n === 2 || n === 3 ? 1 : 2) : n === 3 ? 1 : 0; // 2 = just died
          alive += ng[y][x] === 1;
        }
        st.g = ng; st.n++;
        if (alive < c * r * 0.04 || st.n > 500) seed();
      }
      return st.g.map((row) => row.map((v) => (v === 1 ? "#" : v === 2 ? "·" : " ")).join("")).join("\n").replace(/#{3,}/g, (m) => `<span class="hot">${m}</span>`);
    },
    bars(st, c, r, t) {
      if (!st.v || st.v.length !== c) { st.v = Array(c).fill(0.2); st.tg = Array(c).fill(0.5); }
      const rows = Array.from({ length: r }, () => Array(c).fill(" "));
      for (let x = 0; x < c; x++) {
        if (x % 3 === 2) continue;
        const b = Math.floor(x / 3);
        if (Math.random() < 0.06) st.tg[x] = clamp(0.25 + 0.55 * Math.abs(Math.sin(b * 0.7 + t)) + rand(-0.15, 0.2), 0.05, 0.95);
        if (x % 3 === 1) { st.v[x] = st.v[x - 1]; } else st.v[x] += (st.tg[x] - st.v[x]) * 0.12;
        const h = Math.floor(st.v[x] * r);
        for (let k = 0; k < h; k++) rows[r - 1 - k][x] = k === h - 1 ? '<span class="hot">=</span>' : k > h - 4 ? "|" : ":";
      }
      return rows.map((row) => row.join("")).join("\n");
    },
  };

  const cards = $$(".card").map((card) => {
    const st = { card, art: $(".art", card), gen: GEN[card.dataset.art], state: {}, vis: false, c: 0, r: 0 };
    const size = () => { const b = card.getBoundingClientRect(); st.c = Math.ceil(b.width / 7.22); st.r = Math.ceil(b.height / 12); };
    size(); addEventListener("resize", size);

    card.addEventListener("pointermove", (e) => {
      const b = card.getBoundingClientRect();
      const px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
      card.classList.add("tilting");
      card.style.setProperty("--ry", (px - 0.5) * 16 + "deg");
      card.style.setProperty("--rx", -(py - 0.5) * 12 + "deg");
      card.style.setProperty("--gx", px * 100 + "%");
      card.style.setProperty("--gy", py * 100 + "%");
      st.state.mx = px * st.c; st.state.my = py * st.r;
    });
    card.addEventListener("pointerleave", () => {
      card.classList.remove("tilting");
      card.style.setProperty("--ry", "0deg"); card.style.setProperty("--rx", "0deg");
      st.state.mx = st.state.my = null;
    });
    card.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      card.classList.remove("tilting");
      card.classList.toggle("flipped");
      if (card.classList.contains("flipped")) bit.react("flip");
    });
    card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); card.click(); } });
    return st;
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape") $$(".card.flipped").forEach((c) => c.classList.remove("flipped")); });

  const sceneIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      const scene = en.target, st = cards.find((c) => c.card.parentElement === scene);
      st.vis = en.isIntersecting;
      if (en.isIntersecting && scene.classList.contains("enter")) {
        const idx = $$(".card-scene").indexOf(scene);
        setTimeout(() => scene.classList.remove("enter"), (idx % 2) * 140);
      }
    });
  }, { threshold: 0.12 });
  $$(".card-scene").forEach((s) => sceneIO.observe(s));

  // slow ticker for ascii (≈14fps is plenty and kind to laptops)
  setInterval(() => {
    const t = performance.now() / 1000;
    cards.forEach((st) => { if (st.vis && st.c) st.art.innerHTML = st.gen(st.state, st.c, st.r, t); });
    if (globeVisible) drawGlobe(performance.now());
  }, reduce ? 400 : 70);
  drawGlobe(0);

  /* ---------------------------------------------------------------------
     5a. keyboard stack
     --------------------------------------------------------------------- */
  const KEYS = [
    { k: "~", n: "stack/", w: 1, s: "dark", d: "everything below is something I use for real." },
    { k: "R", n: "React", w: 2, d: "react — daily driver, 4 yrs. hooks, suspense, the works." },
    { k: "T", n: "TypeScript", w: 2, s: "accent", d: "typescript — strict mode or nothing." },
    { k: "N", n: "Node.js", w: 2, d: "node — APIs, CLIs, and the occasional cursed script." },
    { k: "X", n: "Next.js", w: 2, d: "next.js — app router, server components, edge." },
    { k: "P", n: "Python", w: 2, d: "python — ML experiments, data wrangling, glue." },
    { k: "G", n: "Go", w: 1, s: "dark", d: "go — fast little services and CLIs. gopher gang." },
    { k: "Q", n: "Postgres", w: 2, d: "postgres — the answer to most 'which database' questions." },
    { k: "D", n: "Docker", w: 2, d: "docker — it works on my machine, and now yours too." },
    { k: "A", n: "AWS", w: 2, d: "aws — lambda, s3, ecs. bills read carefully." },
    { k: "L", n: "Linux", w: 2, s: "dark", d: "linux — home. dotfiles lovingly over-engineered." },
    { k: "I", n: "Git", w: 2, d: "git — rebase enjoyer. reflog survivor." },
    { k: "W", n: "Tailwind", w: 2, d: "tailwind — utility classes, design tokens, no regrets." },
    { k: "F", n: "Figma", w: 2, s: "dark", d: "figma — I design before I build. sometimes after." },
    { k: "C", n: "Claude API", w: 3, s: "accent", d: "claude api — agents, tool use, evals. miku approves." },
    { k: "E", n: "Redis", w: 2, d: "redis — caches, queues, rate limits." },
    { k: "␣", n: "space — always learning", w: 4, s: "dark", code: "Space", d: "currently learning: rust, distributed systems, patience." },
    { k: "U", n: "Rust", w: 1, d: "rust — learning. the borrow checker and I are in therapy." },
  ];
  const keysEl = $("#keys"), lcd = $("#lcd");
  const keyMap = {};
  KEYS.forEach((d) => {
    const b = document.createElement("button");
    b.className = `key w${d.w} ${d.s || ""}`;
    b.innerHTML = `<span class="k">${esc(d.k)}</span><span class="n">${esc(d.n)}</span>`;
    const show = () => (lcd.textContent = "> " + d.d);
    b.addEventListener("pointerenter", show);
    b.addEventListener("click", () => { press(b); show(); bitKey(d.k); });
    keysEl.appendChild(b);
    keyMap[d.code || "Key" + d.k] = { el: b, d };
  });
  function press(el) { el.classList.add("down"); setTimeout(() => el.classList.remove("down"), 140); }
  function bitKey(k) {
    const lines = { C: "claude api? that's family.", U: "ooh, rust. brave.", G: "gopher gang ✦", "␣": "always learning. same." };
    if (lines[k]) bit.say(lines[k], 2200);
  }
  addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea") || e.metaKey || e.ctrlKey || e.altKey) return;
    const hit = keyMap[e.code];
    const kbRect = $("#keyboard").getBoundingClientRect();
    const kbOnScreen = kbRect.top < innerHeight && kbRect.bottom > 0;
    if (hit && kbOnScreen) {
      if (e.code === "Space") e.preventDefault();
      press(hit.el); lcd.textContent = "> " + hit.d.d; bitKey(hit.d.k);
    }
    // summon bit by typing its name anywhere
    typedBuf = (typedBuf + e.key.toLowerCase()).slice(-4);
    if (typedBuf === "miku") bit.react("summon");
  });
  let typedBuf = "";

  /* ---------------------------------------------------------------------
     5b. terminal contact
     --------------------------------------------------------------------- */
  const out = $("#out"), form = $("#shell-form"), input = $("#shell-in");
  const hist = []; let hi = 0;
  const print = (html, cls = "") => { const d = document.createElement("div"); if (cls) d.className = cls; d.innerHTML = html; out.appendChild(d); out.scrollTop = out.scrollHeight; };
  const CMDS = {
    help: () => print(`<span class="k">whoami</span> · <span class="k">email</span> · <span class="k">github</span> · <span class="k">linkedin</span> · <span class="k">resume</span> · <span class="k">ls</span> · <span class="k">cat</span> · <span class="k">miku</span> · <span class="k">date</span> · <span class="k">clear</span><br/><span class="c">psst: try </span><span class="y">sudo hire subham</span>`),
    whoami: () => print("subham das — software engineer. builds things that feel <span class=\"k\">alive</span>."),
    email: () => print('→ <span class="g">hello@yourdomain.dev</span> <span class="c">(opening your mail client…)</span>'),
    github: () => print('→ <span class="g">github.com/your-handle</span>'),
    linkedin: () => print('→ <span class="g">linkedin.com/in/your-handle</span>'),
    resume: () => print('→ resume.pdf <span class="c">· 1 page · no buzzwords (ok, two)</span>'),
    ls: () => print('<span class="k">projects/</span>  now.txt  secrets.txt  <span class="g">miku.exe</span>'),
    date: () => print(new Date().toString()),
    clear: () => (out.innerHTML = ""),
    exit: () => print("there is no exit. only scrolling."),
    miku: () => { print('<span class="g">./miku.exe</span> → miku has been notified. look right →'); bit.react("summon"); },
    "./miku.exe": () => CMDS.miku(),
  };
  function run(raw) {
    const cmd = raw.trim(); if (!cmd) return;
    print(`<span class="k">guest@subham ~ %</span> ${esc(cmd)}`);
    hist.push(cmd); hi = hist.length;
    const low = cmd.toLowerCase();
    if (low === "sudo hire subham") {
      print('<span class="c">[sudo] password for guest: ********</span>');
      setTimeout(() => { print('<span class="g">✓ access granted.</span> drafting offer letter… <span class="y">excellent taste.</span>'); confetti(); bit.react("hired"); }, 600);
      return;
    }
    if (low.startsWith("sudo")) return print("guest is not in the sudoers file. this incident will be reported (to miku).");
    if (low.startsWith("rm ")) return print("miku is holding the files hostage. <span class=\"k\">no.</span>");
    if (low.startsWith("echo ")) return print(esc(cmd.slice(5)));
    if (low === "cat now.txt") return print("building: a local-first notes app<br/>learning: rust<br/>reading: DDIA");
    if (low === "cat secrets.txt") return print('<span class="k">permission denied.</span> nice try though.');
    if (low.startsWith("cat")) return print("cat: specify a file. (meow)");
    if (CMDS[low]) return CMDS[low]();
    print(`zsh: command not found: ${esc(cmd.split(" ")[0])} <span class="c">— try 'help'</span>`);
  }
  form.addEventListener("submit", (e) => { e.preventDefault(); run(input.value); input.value = ""; });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") { hi = Math.max(0, hi - 1); input.value = hist[hi] || ""; e.preventDefault(); }
    if (e.key === "ArrowDown") { hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ""; e.preventDefault(); }
  });
  $$(".suggest button").forEach((b) => b.addEventListener("click", () => { run(b.dataset.cmd); input.focus({ preventScroll: true }); }));

  function confetti() {
    const glyphs = ["✦", "★", "✧", "*", "+", "◆", "~"];
    const colors = ["#e4703f", "#f2c14e", "#a6c99a", "#141312", "#f19563"];
    const r = $(".shell").getBoundingClientRect();
    for (let i = 0; i < 46; i++) {
      const s = document.createElement("span");
      s.className = "confetti"; s.textContent = pick(glyphs);
      s.style.left = r.left + r.width / 2 + "px"; s.style.top = r.top + 40 + "px";
      s.style.color = pick(colors);
      s.style.setProperty("--dx", rand(-360, 360) + "px");
      s.style.setProperty("--dy", rand(-260, 320) + "px");
      s.style.setProperty("--r", rand(-540, 540) + "deg");
      document.body.appendChild(s); setTimeout(() => s.remove(), 1900);
    }
  }

  // footer ground
  (() => {
    const g = $("#ground"); const n = 220;
    let grass = "", soil = "";
    for (let i = 0; i < n; i++) {
      const r = Math.random();
      grass += r < 0.04 ? '<span style="color:var(--ember)">*</span>' : r < 0.25 ? "," : r < 0.38 ? "'" : r < 0.48 ? "|" : r < 0.55 ? "/" : r < 0.6 ? "\\" : r < 0.66 ? "v" : " ";
      soil += Math.random() < 0.5 ? "▔" : "▔";
    }
    g.innerHTML = grass + "\n" + `<span class="soil">${soil}</span>`;
  })();

  // nav anchor clicks: smooth scroll, and bit is told it's a ride, not a fall
  let autoScrollUntil = 0;
  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const id = a.getAttribute("href"); const el = id === "#top" ? document.body : $(id);
    if (!el) return;
    e.preventDefault();
    autoScrollUntil = performance.now() + 1500;
    bit.react("ride");
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }));

  /* ---------------------------------------------------------------------
     6. BIT — the critter
     --------------------------------------------------------------------- */
  const bit = (() => {
    const el = $("#critter"), pre = $("#bit"), thread = $("#thread"), snapT = $("#thread-snap");
    const bubble = $("#bubble"), stars = $("#stars"), prop = $("#prop"), body = $(".body", el);
    const ticks = $("#ticks");
    const sections = $$("[data-sec]");
    ticks.innerHTML = sections.map((s, i) => `<span>${String(i).padStart(2, "0")} ${s.dataset.sec}</span>`).join("");
    const tickEls = $$("span", ticks);

    /* --- face / sprite ---
       a square body drawn in box characters (17 cols x 9 lines ≈ square).
       the screen inside is an overlay with its own, smaller type, so it can
       show a big face — or whatever miku is *saying* in small words. */
    const SCREEN_ROWS = 7;
    const F = { look: 0, feet: "   d           b   ", ant: "o" };
    const MOOD = {
      idle: { eyes: "oo", mouth: "w" }, blink: { eyes: "--" }, happy: { eyes: "^^", mouth: "w", blush: 1 },
      wow: { eyes: "OO", mouth: "o", brows: "''" }, scared: { eyes: "OO", mouth: "~", brows: "/\\" }, hurt: { eyes: "xx", mouth: "~" },
      dizzy: { eyes: "@@", mouth: "~" }, sleep: { eyes: "--", mouth: "." }, effort: { eyes: "><", mouth: "-", brows: "\\/" },
      focus: { eyes: "oo", mouth: "-" }, read: { eyes: "uu", mouth: "-" }, wink: { eyes: "^o", mouth: "w", blush: 1 },
      whistle: { eyes: "--", mouth: "o" }, smug: { eyes: "--", mouth: "w", blush: 1 },
    };
    let mood = "idle", blinking = false;
    const ARMS0 = { a1L: " ", a1R: " ", a2L: " ", a2R: " ", a3L: " ", a3R: " " };
    let arms = { ...ARMS0 };
    const setArms = (o) => (arms = { ...ARMS0, ...o });

    const scrIn = document.createElement("div");
    scrIn.className = "screen-in";
    pre.after(scrIn);

    // talking state: tokens of {ch, hot}, revealed one by one
    const talk = { cells: null, t0: 0, end: 0 };

    function faceHTML() {
      const base = MOOD[mood] || MOOD.idle;
      const m = blinking && !["dizzy", "hurt", "sleep"].includes(mood) ? { ...base, eyes: "--" } : base;
      // 9-col mini grid: blush · eye · · mouth · · eye · blush
      const row = () => Array(9).fill(" ");
      const r0 = row(), r1 = row(), r2 = row();
      if (m.brows) { r0[1] = m.brows[0]; r0[7] = m.brows[1]; }
      r1[1] = m.eyes[0]; r1[7] = m.eyes[1];
      r2[4] = m.mouth || "w";
      const line = (r) => esc(r.join(""));
      let r2h = line(r2);
      if (m.blush) r2h = `<span class="b">~</span>${esc(r2.slice(1, 8).join(""))}<span class="b">~</span>`;
      return `<pre class="face" style="transform:translateX(${F.look * 0.6}em)">${line(r0)}\n${line(r1)}\n${r2h}</pre>`;
    }

    function talkHTML(now) {
      const shown = Math.min(talk.cells.length, Math.floor((now - talk.t0) / 24));
      let html = "", hot = false;
      for (let i = 0; i < shown; i++) {
        const c = talk.cells[i];
        if (c.hot !== hot) { html += c.hot ? '<b>' : '</b>'; hot = c.hot; }
        html += esc(c.ch);
      }
      if (hot) html += "</b>";
      const typing = shown < talk.cells.length;
      if (typing || Math.floor(now / 380) % 2) html += '<i class="cur">_</i>';
      if (!typing && !talk.end) talk.end = now + 1300 + talk.cells.length * 45;
      if (talk.end && now > talk.end) talk.cells = null;
      return `<div class="say">${html}</div>`;
    }

    let lastHTML = "", lastScr = "";
    function render(now = performance.now()) {
      const blank = " ".repeat(15);
      const mid = [];
      for (let i = 0; i < SCREEN_ROWS; i++) {
        const l = i === 2 ? arms.a2L : i === 3 ? arms.a3L : " ";
        const r = i === 2 ? arms.a2R : i === 3 ? arms.a3R : " ";
        mid.push(`${esc(l)}│${blank}│${esc(r)}`);
      }
      const lines = [
        `         <span class="a">${F.ant}</span>         `,
        `${esc(arms.a1L)}╭───────┴───────╮${esc(arms.a1R)}`,
        ...mid,
        ` ╰─┬──<span class="n">m i k u</span>──┬─╯ `,
        esc(F.feet),
      ];
      const html = lines.join("\n");
      if (html !== lastHTML) { pre.innerHTML = html; lastHTML = html; }
      const s = talk.cells ? talkHTML(now) : faceHTML();
      if (s !== lastScr) { scrIn.innerHTML = s; lastScr = s; scrIn.classList.toggle("talking", !!talk.cells); }
    }

    /* --- talking happens on the screen; thinking goes in a bubble outside --- */
    function toCells(text) {
      const cells = []; let hot = false;
      text.replace(/<b>|<\/b>|[^<]+|</g, (tok) => {
        if (tok === "<b>") hot = true;
        else if (tok === "</b>") hot = false;
        else for (const ch of tok) cells.push({ ch, hot });
        return "";
      });
      return cells;
    }

    let bubbleTimer = 0, lastSay = 0;
    function say(text, ms = 2600, kind = "say") {
      const now = performance.now();
      lastSay = now;
      if (kind === "think") {
        clearTimeout(bubbleTimer);
        bubble.className = "bubble think";
        bubble.innerHTML = text;
        requestAnimationFrame(() => bubble.classList.add("show"));
        bubbleTimer = setTimeout(() => bubble.classList.remove("show"), ms);
        return;
      }
      Object.assign(talk, { cells: toCells(text), t0: now, end: 0 });
      el.classList.remove("talk"); void el.offsetWidth; el.classList.add("talk");
    }
    function glyph(ch, color) {
      const g = document.createElement("span");
      g.className = "float-glyph"; g.textContent = ch;
      g.style.left = rand(-14, 4) + "px"; g.style.top = rand(-8, 6) + "px";
      if (color) g.style.color = color;
      body.appendChild(g); setTimeout(() => g.remove(), 2300);
    }
    function showProp(txt) { if (!txt) { prop.classList.remove("show"); return; } prop.innerHTML = txt; prop.classList.add("show"); }

    /* --- physics state --- */
    const S = {
      mode: "hang", // hang | fall | ground | rethread | climb
      y: 120, vy: 0, th: 0, w: 0, hop: 0, hopV: 0,
      threadH: 0, stress: 0, ema: 0, prevInst: 0,
      lastSY: scrollY, born: performance.now(), modeT: 0,
      lastScrollAt: 0, lastActAt: performance.now(), act: null, actEnd: 0, nextAct: performance.now() + 5000,
      asleep: false, nextBlink: performance.now() + 2000, clicks: [], sec: -1, warned: false, H: 100,
    };
    const TOP = () => (innerWidth < 720 ? 70 : 92);
    const BOTTOM = 26;
    const measure = () => { S.H = el.offsetHeight; };
    render(); measure(); addEventListener("resize", measure);
    const targetY = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? clamp(scrollY / max, 0, 1) : 0;
      return TOP() + p * (innerHeight - TOP() - BOTTOM - S.H);
    };
    const groundY = () => innerHeight - S.H - 10;
    S.y = targetY(); S.threadH = S.y;

    function setMode(m) { S.mode = m; S.modeT = performance.now(); el.style.transformOrigin = m === "hang" || m === "climb" || m === "rethread" ? "50% 0" : "50% 55%"; }

    /* --- activities: what bit does when you leave it alone --- */
    const LAPTOP = " _____\n|<span class=\"a\">&gt;_</span>   |\n|_____|\n\\_____\\";
    const MUG = "  ) )\n ( (\n.___.\n|   |)\n'---'";
    const BOOK = " ____ ____\n|~~~~|~~~~|\n|~~~ |~~~ |\n|____|____|";
    const BUG = "\n\n  <span class=\"a\">/\\_/\\</span>\n  (o.o)\n   &gt;^&lt;";
    const ACTS = {
      type: { dur: 6500, start() { mood = "focus"; F.look = -1; showProp(LAPTOP); say(pick(["fix: typo in the fix for the typo", "refactor: it was fine before", "feat: add more feat", "chore: rename x → y → x", "// TODO: get hired"]), 3200, "think"); },
        tick(t) { setArms({ a3L: Math.floor(t / 120) % 2 ? "-" : "_" }); if (Math.random() < 0.012) glyph(pick([";", "{}", "</>", "=>"]), "#e4703f"); } },
      coffee: { dur: 5200, start() { mood = "happy"; F.look = -1; showProp(MUG); setArms({ a3L: "-" }); }, tick(t) { mood = Math.floor(t / 1400) % 2 ? "whistle" : "happy"; } },
      read: { dur: 6000, start() { mood = "read"; F.look = -1; showProp(BOOK); setArms({ a3L: "\\" }); say(pick(["chapter 7: why the cache lied", "hmm. 'designing data-intensive apps'", "the docs. i read the docs."]), 3000, "think"); }, tick() {} },
      whistle: { dur: 4200, start() { mood = "whistle"; }, tick() { if (Math.random() < 0.03) glyph(pick(["♪", "♫"])); } },
      wave: { dur: 2600, start() { mood = "happy"; say(pick(["hi there!", "o/ hello", "nice cursor."]), 2200); }, tick(t) { setArms({ a2R: Math.floor(t / 220) % 2 ? "/" : "\\" , a1R: Math.floor(t / 220) % 2 ? " " : " " }); } },
      stretch: { dur: 2400, start() { mood = "smug"; setArms({ a1L: "\\", a1R: "/" }); glyph("~"); }, tick() {} },
      bug: { dur: 4200, start() { mood = "wow"; F.look = -1; showProp(BUG); say("found a bug. it's kinda cute.", 2800); }, tick(t) { if (t > 1800) mood = "focus"; } },
      think: { dur: 3600, start() { mood = "focus"; F.look = -1; say(pick(["is it a bug or a feature?", "centering a div… done.", "0 warnings. suspicious.", "it works on my machine.", "have you flipped the cards yet?", "git push --force? …no."]), 3400, "think"); }, tick() {} },
    };
    function startAct(name) {
      endAct();
      S.act = name; S.actStart = performance.now(); S.actEnd = S.actStart + ACTS[name].dur;
      ACTS[name].start();
    }
    function endAct() {
      if (!S.act) return;
      S.act = null; showProp(""); setArms({}); mood = "idle"; F.look = 0;
    }

    /* --- falling --- */
    function fall(reason) {
      if (reduce || S.mode === "fall" || S.mode === "ground") return;
      endAct(); wake(true);
      snapT.style.transition = "none"; snapT.style.height = S.threadH + "px"; snapT.style.opacity = 1;
      requestAnimationFrame(() => requestAnimationFrame(() => { snapT.style.transition = ""; snapT.style.height = "0px"; snapT.style.opacity = 0; }));
      S.threadH = 0; S.stress = 0; S.vy = -0.25; S.spin = rand(0.25, 0.5) * (Math.random() < 0.5 ? -1 : 1); S.bounces = 0;
      setMode("fall"); mood = "scared"; setArms({ a1L: "\\", a1R: "/" }); F.feet = "  d             b  ";
      say(reason || pick(["WAAAH—", "too fast!!", "nooooo—", "the thread!!"]), 1200);
    }
    function impact() {
      const r = el.getBoundingClientRect();
      const t = document.createElement("div"); t.className = "thud"; t.textContent = pick(["*thud*", "*bonk*", "*plap*"]);
      t.style.left = r.left - 50 + "px"; t.style.top = r.top + 10 + "px";
      document.body.appendChild(t); setTimeout(() => t.remove(), 1000);
      for (let i = 0; i < 6; i++) {
        const d = document.createElement("span"); d.className = "dust"; d.textContent = pick([".", "·", "˙", "°"]);
        d.style.left = r.left + r.width / 2 + rand(-20, 20) + "px"; d.style.top = r.bottom - 8 + "px";
        d.style.setProperty("--dx", (i < 3 ? -1 : 1) * rand(14, 34) + "px");
        document.body.appendChild(d); setTimeout(() => d.remove(), 850);
      }
      const main = $("#main"); main.classList.remove("shake"); void main.offsetWidth; main.classList.add("shake");
      pend.w += rand(-1.5, 1.5); // the ID card feels it too
    }

    /* --- sleep --- */
    function wake(silent) {
      if (!S.asleep) return;
      S.asleep = false; F.ant = "o"; mood = "wow"; glyph("!", "#e4703f");
      if (!silent) say(pick(["huh? i was debugging.", "i wasn't asleep.", "oh! hi. hello."]), 2200);
      setTimeout(() => { if (mood === "wow") mood = "idle"; }, 700);
    }

    /* --- reactions to the rest of the page --- */
    function react(what) {
      const now = performance.now();
      S.lastActAt = now; wake(true);
      if (S.mode !== "hang") return;
      if (what === "ride") { endAct(); mood = "happy"; setArms({ a1L: "\\", a1R: "/" }); say("wheeeee", 1400); setTimeout(() => { if (!S.act) setArms({}); }, 1500); }
      if (what === "summon") { startAct("wave"); say("you called?", 2000); }
      if (what === "hired") { endAct(); mood = "happy"; S.hopV = -0.55; setArms({ a1L: "\\", a1R: "/" }); say("best decision you've made today ✦", 3200); for (let i = 0; i < 4; i++) setTimeout(() => glyph(pick(["✦", "★", "♪"]), "#e4703f"), i * 250); setTimeout(() => setArms({}), 3000); }
      if (what === "flip" && now - lastSay > 6000 && Math.random() < 0.5) say(pick(["the back side is my favourite", "ooh, a terminal", "flip them all!"]), 2000);
      if (what === "card" && now - lastSay > 5000) say(pick(["careful, that's an ID", "wheee, swing it", "don't lose that badge"]), 1800);
    }

    el.addEventListener("click", () => {
      const now = performance.now();
      wake(true);
      if (S.mode === "ground") return say(pick(["five more minutes…", "still seeing stars", "ow."]), 1600);
      if (S.mode !== "hang") return;
      S.clicks = S.clicks.filter((c) => now - c < 2200); S.clicks.push(now);
      if (S.clicks.length >= 5) { S.clicks = []; return fall("you did this."); }
      endAct();
      S.hopV = -0.45; S.w += rand(-2, 2);
      mood = pick(["happy", "wow", "wink"]);
      say(pick(["hey!", "that tickles", "boop.", "i'm working here", "01101000 01101001", "careful, i'm only 7 lines tall", "click me 4 more times. i dare you."]), 1800);
      setTimeout(() => { if (!S.act && S.mode === "hang") mood = "idle"; }, 900);
    });

    const SECTION_LINES = {
      hi: "hi, i'm <b>miku</b>. scroll gently ↓",
      about: "the globe's real. ish.",
      work: "my favourite part ↓ tilt them!",
      log: "hover a commit. lots of history here.",
      stack: "psst — the keyboard works. type!",
      "say hi": "say hi! i'll deliver it personally.",
    };

    /* --- main loop --- */
    let last = performance.now();
    function frame(now) {
      const rawDt = Math.max(1, now - last), dt = Math.min(rawDt, 50); last = now;
      const f = dt / 16.67;
      stepLanyard(dt, now);

      // scroll velocity (px/ms) + stress
      const sy = scrollY, inst = clamp((sy - S.lastSY) / rawDt, -10, 10);
      S.lastSY = sy;
      S.ema = S.ema * 0.75 + inst * 0.25;
      const speed = Math.abs(S.ema);
      if (Math.abs(inst) > 0.02) { S.lastScrollAt = now; S.lastActAt = now; if (S.asleep) wake(); }
      const riding = now < autoScrollUntil;
      const settled = now - S.born > 900;
      if (!riding && settled && speed > 1.8 && (S.mode === "hang" || S.mode === "climb")) S.stress = Math.min(1.2, S.stress + ((speed - 1.8) * dt) / 420);
      S.stress = Math.max(0, S.stress - dt / 1100);

      // card swing from page scroll
      pend.w += clamp(inst - S.prevInst, -3, 3) * 0.05;

      const ty = targetY();

      if (S.mode === "hang") {
        S.y += (ty - S.y) * (1 - Math.exp(-dt / 85));
        S.threadH = S.y + S.hop;

        if (S.stress >= 1) fall();
        else {
          // pendulum: kicks from scroll acceleration, a little wobble, cursor pokes
          S.w += clamp(inst - S.prevInst, -4, 4) * 0.9 * (Math.random() < 0.5 ? -1 : 1);
          if (speed > 0.25) S.w += Math.sin(now / 95) * speed * 0.35 * f;
          const r = el.getBoundingClientRect();
          if (mouse.x > r.left - 30 && mouse.x < r.right + 30 && mouse.y > r.top - 10 && mouse.y < r.bottom + 10 && now - mouse.last < 60) {
            S.w -= clamp(mouse.vx, -30, 30) * 0.06;
          }
          S.w += (-S.th * 0.018 - S.w * 0.045) * f;
          S.th = clamp(S.th + S.w * f, -38, 38);

          // hop
          if (S.hopV || S.hop) { S.hopV += 0.0035 * dt; S.hop += S.hopV * dt; if (S.hop > 0) { S.hop = 0; S.hopV = 0; } }

          // feelings
          if (S.stress > 0.35) {
            endAct(); mood = "scared"; F.look = 0; setArms({ a1L: "\\", a1R: "/" });
            if (!S.warned) { S.warned = true; say(pick(["whoa whoa—", "slow down!!", "i'm holding on by a thread"]), 1500); }
          } else if (speed > 0.12 && !riding) {
            endAct(); F.look = 0;
            if (S.ema > 0) { mood = "happy"; setArms({ a1L: "\\", a1R: "/" }); F.feet = Math.floor(now / 180) % 2 ? "   d           b   " : "  d             b  "; }
            else { mood = "effort"; setArms({ a1L: "\\", a1R: "/" }); F.feet = Math.floor(now / 140) % 2 ? "   d           b   " : "    d         b    "; }
          } else {
            if (S.stress < 0.1) S.warned = false;
            if (!S.act && !S.asleep && (mood === "happy" || mood === "effort" || mood === "scared") && now - S.lastScrollAt > 250) { mood = "idle"; setArms({}); }
            F.feet = "   d           b   ";
            idle(now);
          }
        }
      } else if (S.mode === "fall") {
        S.vy += 0.0032 * dt;
        S.y += S.vy * dt;
        S.th += S.spin * dt;
        setArms(Math.floor(now / 90) % 2 ? { a1L: "\\", a1R: "/" } : { a2L: "-", a2R: "-" });
        const g = groundY();
        if (S.y >= g) {
          S.y = g;
          if (S.bounces === 0) { impact(); mood = "hurt"; }
          S.bounces++;
          if (S.vy > 0.35 && S.bounces < 3) { S.vy = -S.vy * 0.32; S.spin *= -0.5; }
          else { S.vy = 0; setMode("ground"); S.restTh = (S.th % 360 > 0 ? 1 : -1) * rand(8, 14); setArms({ a3L: "_", a3R: "_" }); }
        }
      } else if (S.mode === "ground") {
        const t = now - S.modeT;
        S.y = groundY();
        // settle rotation to a slumped angle
        const norm = ((S.th % 360) + 540) % 360 - 180;
        S.th = norm + ((t < 2700 ? S.restTh : 0) - norm) * 0.15;
        if (t > 450 && t < 2700) { mood = "dizzy"; stars.classList.add("show"); }
        if (t > 2700 && stars.classList.contains("show")) {
          stars.classList.remove("show"); mood = "blink"; setArms({}); F.feet = "   d           b   ";
          setTimeout(() => (mood = "idle"), 250);
          say(pick(["i'm ok!", "who moved the floor?", "10/10 landing.", "ow. my pixels.", "scroll gently, pls"]), 2000);
        }
        if (t > 3900) { setMode("rethread"); S.threadH = 0; mood = "idle"; F.look = 0; }
      } else if (S.mode === "rethread") {
        S.y = groundY();
        S.threadH = Math.min(S.y, S.threadH + 1.6 * dt);
        if (S.threadH >= S.y) { setMode("climb"); say("brb, climbing", 1600); }
      } else if (S.mode === "climb") {
        const d = ty - S.y, step = 0.28 * dt;
        S.y += clamp(d, -step, step);
        S.threadH = S.y;
        S.th *= 0.9;
        mood = "effort"; F.look = 0;
        const ph = Math.floor(now / 160) % 2;
        setArms(ph ? { a1L: "\\", a2R: "/" } : { a2L: "\\", a1R: "/" });
        F.feet = ph ? "   d           b   " : "    d         b    ";
        if (Math.abs(d) < 2) { setMode("hang"); mood = "happy"; setArms({}); F.feet = "   d           b   "; S.stress = 0; setTimeout(() => { if (mood === "happy" && !S.act) mood = "idle"; }, 900); }
        if (S.stress >= 1) fall("not again—");
      }
      S.prevInst = inst;

      // section awareness
      let cur = 0;
      sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.45) cur = i; });
      if (cur !== S.sec) {
        tickEls.forEach((t, i) => t.classList.toggle("on", i === cur));
        const first = S.sec === -1; S.sec = cur;
        const line = SECTION_LINES[sections[cur].dataset.sec];
        if (S.mode === "hang" && line) setTimeout(() => { if (S.mode === "hang" && !S.asleep) say(line, 2600); }, first ? 1400 : 500);
      }

      // render
      blinkTick(now);
      el.style.transform = `translate(50%, ${S.y + (S.mode === "hang" ? S.hop : 0)}px) rotate(${S.th}deg)`;
      thread.style.height = Math.max(0, S.threadH) + "px";
      thread.style.opacity = S.threadH > 2 ? 1 : 0;
      render();
      requestAnimationFrame(frame);
    }

    function blinkTick(now) {
      if (now > S.nextBlink) {
        blinking = true;
        setTimeout(() => (blinking = false), 120);
        S.nextBlink = now + (Math.random() < 0.2 ? 260 : rand(2200, 5200)); // sometimes double-blink
      }
    }

    function idle(now) {
      // eyes follow your cursor
      if (!S.act && !S.asleep) {
        const r = el.getBoundingClientRect(), cx = r.left + r.width / 2;
        F.look = mouse.x < 0 ? 0 : mouse.x < cx - 90 ? -1 : mouse.x > cx + 40 ? 1 : 0;
      }
      if (S.act) {
        ACTS[S.act].tick(now - S.actStart);
        if (now > S.actEnd) { endAct(); S.nextAct = now + rand(4500, 9000); }
        return;
      }
      if (S.asleep) { if (Math.random() < 0.012) glyph(pick(["z", "Z", "z"])); return; }
      const quiet = now - Math.max(S.lastActAt, mouse.last);
      if (quiet > 26000 && !reduce) { S.asleep = true; mood = "sleep"; F.ant = "."; F.look = 0; say("zzz… (wake me if you scroll)", 2200, "think"); return; }
      if (now > S.nextAct && now - S.lastScrollAt > 2200) {
        startAct(pick(["type", "type", "coffee", "read", "whistle", "wave", "stretch", "bug", "think", "think"]));
      }
    }

    render();
    requestAnimationFrame(frame);
    return { say, react };
  })();

  /* ---------------------------------------------------------------------
     7. the left margin — editor-style line numbers down the page edge;
        the line you're reading lights up orange.
     --------------------------------------------------------------------- */
  (() => {
    const gutter = $("#gutter");
    if (!gutter) return;
    const LH = 26;
    const docTop = (el) => { let y = 0, n = el; while (n) { y += n.offsetTop; n = n.offsetParent; } return y; };

    let spans = [], ranges = [], active = -1, curSec = -1;

    function build() {
      gutter.innerHTML = ""; spans = []; ranges = []; active = curSec = -1;
      if (innerWidth < 1100) return;

      // line numbers
      const H = document.documentElement.scrollHeight;
      const n = Math.floor(H / LH);
      gutter.style.height = n * LH + "px";
      const frag = document.createDocumentFragment();
      for (let i = 1; i <= n; i++) { const s = document.createElement("span"); s.textContent = i; frag.appendChild(s); spans.push(s); }
      gutter.appendChild(frag);
      const secs = $$("[data-sec]");
      const starts = secs.map((s) => clamp(Math.floor(docTop(s) / LH) + (s.id === "top" ? 0 : 3), 0, n - 1));
      starts.forEach((st, i) => { spans[st].classList.add("mark"); ranges.push([st, i + 1 < starts.length ? starts[i + 1] : n]); });

      update();
    }

    function update() {
      if (!spans.length) return;
      const a = clamp(Math.floor((scrollY + innerHeight * 0.45) / LH), 0, spans.length - 1);
      if (a !== active) { if (spans[active]) spans[active].classList.remove("on"); spans[a].classList.add("on"); active = a; }
      const sec = ranges.findIndex(([s, e]) => a >= s && a < e);
      if (sec !== curSec) {
        if (ranges[curSec]) for (let i = ranges[curSec][0]; i < ranges[curSec][1]; i++) spans[i].classList.remove("in");
        if (ranges[sec]) for (let i = ranges[sec][0]; i < ranges[sec][1]; i++) spans[i].classList.add("in");
        curSec = sec;
      }
    }

    addEventListener("scroll", update, { passive: true });
    let rt;
    addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(build, 200); });
    addEventListener("load", build);
    if (document.fonts) document.fonts.ready.then(build);
    setTimeout(build, 60);
  })();
})();
