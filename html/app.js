// Croqu3ta Notify NUI: notifications and key prompts. Draws what client/main.lua sends; never takes focus.
(() => {
  const RES = typeof GetParentResourceName === "function" ? GetParentResourceName() : null;
  const stack = document.getElementById("stack");
  const helpBox = document.getElementById("help");
  let max = 5;
  let volume = 0.35;
  // Short chimes, throttled so a burst of notifications does not stack sounds.
  let lastSound = 0;
  function play(name) {
    if (!name || volume <= 0 || !/^[\w-]+$/.test(name)) return;
    const now = Date.now();
    if (now - lastSound < 120) return;
    lastSound = now;
    const s = new Audio(`sounds/${name}.wav`);
    s.volume = volume;
    s.play().catch(() => {});
  }

  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const svg = (paths, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;

  // Built-in icons, usable by name from Lua: notify({ icon = 'car' }).
  const ICONS = {
    bell: svg('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>'),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.4),
    x: svg('<path d="M7 7l10 10M17 7L7 17"/>', 2.4),
    alert: svg('<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17.5v.01"/>', 2.2),
    info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>'),
    wrench: svg('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>', 1.8),
    car: svg('<path d="M5 16l1.5-5.5A2 2 0 0 1 8.4 9h7.2a2 2 0 0 1 1.9 1.5L19 16"/><rect x="3" y="16" width="18" height="4" rx="1"/><path d="M7 20v1M17 20v1"/>', 1.8),
    cart: svg('<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.4a1 1 0 0 0 1 .8h9.8a1 1 0 0 0 1-.8L21 7H6"/>', 1.8),
    store: svg('<path d="M3 9l1.5-5h15L21 9"/><path d="M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z"/><path d="M5 13v7h14v-7"/>', 1.8),
    money: svg('<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>', 1.8),
    card: svg('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>', 1.8),
    fish: svg('<path d="M2 12c3-4 7-6 11-6 4 0 7 3 9 6-2 3-5 6-9 6-4 0-8-2-11-6z"/><path d="M2 12l-0 0M17 11v.01"/>', 1.8),
    phone: svg('<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>', 1.8),
    shield: svg('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', 1.8),
    lock: svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', 2),
    key: svg('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>', 1.8),
    user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', 1.8),
    star: svg('<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>', 1.8),
  };
  const icon = name => {
    if (!name) return ICONS.bell;
    if (/^(https?|nui):\/\//.test(name) || /\.(png|webp|jpg|svg)$/i.test(name)) return `<img src="${esc(name)}" alt="">`;
    return ICONS[name] || ICONS.bell;
  };

  // ---------------------------------------------------------------- notifications

  const live = new Map(); // key -> { el, count, timer }

  function remove(key) {
    const n = live.get(key);
    if (!n) return;
    live.delete(key);
    clearTimeout(n.timer);
    n.el.classList.add("leaving");
    setTimeout(() => n.el.remove(), 230);
  }

  function arm(key, duration) {
    const n = live.get(key);
    clearTimeout(n.timer);
    const bar = n.el.querySelector(".timer");
    bar.style.animation = "none";
    void bar.offsetWidth;
    bar.style.animation = `timer ${duration}ms linear forwards`;
    n.timer = setTimeout(() => remove(key), duration);
  }

  function notify(d) {
    play(d.sound);
    const key = [d.type, d.title || "", d.message, d.color].join("|");
    const same = live.get(key);
    if (same) {
      same.count += 1;
      same.el.querySelector(".count").textContent = "×" + same.count;
      same.el.classList.remove("bump");
      void same.el.offsetWidth;
      same.el.classList.add("bump");
      return arm(key, d.duration);
    }
    const caption = d.title || (d.type === "custom" ? "" : d.label || "");
    const el = document.createElement("div");
    el.className = "n " + (d.type === "custom" ? "custom" : d.type);
    el.style.setProperty("--c", d.color || "#f2f2f3");
    el.innerHTML = `<div class="ic">${icon(d.icon)}</div>
      <div class="txt">${caption ? `<span class="k">${esc(caption)}</span>` : ""}<span class="m">${esc(d.message)}</span></div>
      <span class="count"></span><div class="timer"></div>`;
    stack.appendChild(el);
    live.set(key, { el, count: 1, timer: null });
    arm(key, d.duration);
    // Oldest leave first when too many are on screen.
    while (live.size > max) remove(live.keys().next().value);
  }

  // ---------------------------------------------------------------- key prompts

  const groups = new Map(); // id -> element

  function help(id, prompts) {
    let g = groups.get(id);
    const fresh = !g;
    if (!g) {
      g = document.createElement("div");
      g.style.display = "contents";
      groups.set(id, g);
      helpBox.appendChild(g);
    }
    g.innerHTML = prompts.map(p => `
      <div class="h ${p.disabled ? "disabled" : ""} ${p.key ? "" : "nokey"}" ${fresh ? "" : 'style="animation:none"'}>
        ${p.key ? `<span class="key ${p.hold ? "hold" : ""}"><span class="fill" style="height: 0%"></span><span>${esc(p.key)}</span></span>` : ""}
        <span class="l">${esc(p.label)}</span><span class="sub">${p.disabled && p.reason ? esc(p.reason) : ""}</span>
      </div>`).join("");
  }

  function helpHide(id) {
    const g = groups.get(id);
    if (!g) return;
    groups.delete(id);
    g.querySelectorAll(".h").forEach(h => h.classList.add("leaving"));
    setTimeout(() => g.remove(), 170);
  }

  function helpProgress(id, index, pct) {
    const g = groups.get(id);
    const row = g && g.querySelectorAll(".h")[index - 1];
    if (!row) return;
    const key = row.querySelector(".key");
    key.classList.toggle("holding", pct > 0);
    key.querySelector(".fill").style.height = Math.round(pct * 100) + "%";
    const sub = row.querySelector(".sub");
    sub.textContent = pct > 0 && pct < 1 ? Math.round(pct * 100) + "%" : "";
  }

  // ---------------------------------------------------------------- messages

  window.addEventListener("message", e => {
    const m = e.data || {};
    if (m.action === "config") {
      stack.className = "stack " + (m.position || "top-center");
      helpBox.className = "help " + (m.helpPosition || "right");
      max = m.max || 5;
      if (typeof m.volume === "number") volume = Math.max(0, Math.min(1, m.volume));
    } else if (m.action === "notify") notify(m);
    else if (m.action === "help") help(m.id, m.prompts || []);
    else if (m.action === "helpHide") helpHide(m.id);
    else if (m.action === "helpProgress") helpProgress(m.id, m.index, m.pct);
  });

  if (RES) {
    fetch(`https://${RES}/ready`, { method: "POST", body: "{}" }).catch(() => {});
  } else {
    // Browser preview: the same demo as /notifydemo.
    document.body.style.background = "#222 url('../design/bg.webp') center / cover no-repeat";
    const post = (m, t) => setTimeout(() => window.postMessage(m, "*"), t);
    const T = { info: ["bell", "#f2f2f3", "Info"], success: ["check", "#6ee7a8", "Success"], error: ["x", "#ff7a6b", "Error"], warning: ["alert", "#ffc44d", "Warning"] };
    const n = (type, message, title, t) => post({ action: "notify", type, message, title, duration: 60000, icon: T[type][0], color: T[type][1], label: T[type][2] }, t);
    n("info", "Your vehicle was taken to the impound.", null, 0);
    n("success", "Paid $545 by card.", "Purchase", 150);
    n("error", "Not enough cash.", null, 300);
    n("error", "Not enough cash.", null, 450);
    n("error", "Not enough cash.", null, 600);
    n("warning", "Your armour is about to break.", null, 750);
    post({ action: "notify", type: "custom", title: "Benny's Motorworks", message: "We just opened. Come and tune your car.", duration: 60000, icon: "wrench", color: "#c39bff" }, 900);
    post({ action: "help", id: "demo", prompts: [{ key: "E", label: "Open shop" }, { key: "G", label: "Hold to rob", hold: true }, { key: "H", label: "Lockpick", disabled: true, reason: "Needs lockpick" }] }, 100);
    post({ action: "helpProgress", id: "demo", index: 2, pct: 0.62 }, 400);
  }
})();
