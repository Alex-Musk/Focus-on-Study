"use strict";
const $ = (id) => document.getElementById(id);
const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const save = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    alert(
      "Không thể lưu trên thiết bị. Hãy kiểm tra dung lượng hoặc quyền lưu trữ.",
    );
  }
};
const panels = [
  ["spaces", "◈", "Không gian"],
  ["sounds", "≋", "Âm thanh"],
  ["music", "♫", "Nhạc"],
  ["timer", "◷", "Pomodoro"],
  ["clock", "◴", "Đồng hồ"],
  ["calendar", "▦", "Lịch"],
  ["tasks", "☑", "Nhiệm vụ"],
];
let z = 20;
for (const [id, icon, name] of panels) {
  const panel = document.createElement("section");
  panel.id = `widget-${id}`;
  panel.className = "widget";
  panel.hidden = true;
  panel.style.cssText = `left:${40 + (panels.findIndex((p) => p[0] === id) % 3) * 100}px;top:60px`;
  if (id === "clock") panel.style.cssText = "left:calc(50% - 150px);top:32px";
  if (id === "calendar") panel.style.cssText = "left:40px;top:150px";
  panel.innerHTML = `<div class="widget-header"><strong>${name}</strong><button aria-label="Đóng ${name}">−</button></div><div class="content" id="${id}-content"></div>`;
  $("widgets").append(panel);
  const button = document.createElement("button");
  const icons = {
    spaces: "fa-earth-americas",
    sounds: "fa-sliders",
    music: "fa-play",
    timer: "fa-hourglass-half",
    clock: "fa-clock",
    calendar: "fa-calendar-days",
    tasks: "fa-list-check",
  };
  button.innerHTML = `<i class="fa-solid ${icons[id]}" aria-hidden="true"></i><span>${name}</span>`;
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", panel.id);
  button.onclick = () => {
    panel.hidden = !panel.hidden;
    panel.style.zIndex = ++z;
    button.setAttribute("aria-expanded", String(!panel.hidden));
  };
  $("dock").append(button);
  panel.querySelector("button").onclick = () => {
    panel.hidden = true;
    button.setAttribute("aria-expanded", "false");
  };
  panel.onpointerdown = () => (panel.style.zIndex = ++z);
  const header = panel.querySelector(".widget-header");
  header.onpointerdown = (e) => {
    if (e.target.closest("button")) return;
    const r = panel.getBoundingClientRect(),
      dx = e.clientX - r.left,
      dy = e.clientY - r.top;
    header.setPointerCapture(e.pointerId);
    header.onpointermove = (e) => {
      panel.style.left =
        Math.max(0, Math.min(innerWidth - panel.offsetWidth, e.clientX - dx)) +
        "px";
      panel.style.top =
        Math.max(0, Math.min(innerHeight - 90, e.clientY - dy)) + "px";
    };
    header.onpointerup = () => (header.onpointermove = null);
    header.onpointercancel = () => (header.onpointermove = null);
  };
}
$("spaces-content").innerHTML =
  '<div class="row"><button data-scene="forest">Rừng xanh</button><button data-scene="sunset">Hoàng hôn</button><button data-scene="night">Đêm yên</button></div><label>Ảnh / GIF / video của bạn<input id="space-file" type="file" accept="image/*,video/*"></label><button id="reset-space">Về cảnh mặc định</button><p id="space-status" role="status" class="muted"></p>';
let sceneUrl;
function clearMedia() {
  for (const id of ["bg-video", "bg-image"]) {
    $(id).hidden = true;
    $(id).removeAttribute("src");
  }
  $("bg-video").load();
  if (sceneUrl) URL.revokeObjectURL(sceneUrl);
  sceneUrl = null;
}
function scene(name) {
  clearMedia();
  $("scene").className = ["forest", "sunset", "night"].includes(name)
    ? name
    : "forest";
  save("focus-scene", $("scene").className);
}
document
  .querySelectorAll("[data-scene]")
  .forEach((b) => (b.onclick = () => scene(b.dataset.scene)));
$("reset-space").onclick = () => scene("forest");
scene(read("focus-scene", "forest"));
$("space-file").onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (!/^(image|video)\//.test(file.type)) return;
  clearMedia();
  sceneUrl = URL.createObjectURL(file);
  const el = $(file.type.startsWith("video/") ? "bg-video" : "bg-image");
  el.src = sceneUrl;
  el.hidden = false;
  el.onerror = () => {
    $("space-status").textContent =
      "Không đọc được tệp này. Hãy thử JPG, GIF hoặc MP4 H.264.";
    clearMedia();
  };
  if (el.tagName === "VIDEO")
    try {
      await el.play();
    } catch {
      $("space-status").textContent =
        "Không phát được video. Hãy thử MP4 H.264.";
    }
};
// Procedural ambience: no remote audio dependencies. Cafe is a synthetic approximation.
let ctx;
const channels = {};
function audio() {
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function chime() {
  const c = audio();
  for (let i = 0; i < 3; i++) {
    const o = c.createOscillator(),
      g = c.createGain();
    o.frequency.value = 660 + i * 165;
    g.gain.setValueAtTime(0, c.currentTime + i * 0.18);
    g.gain.linearRampToValueAtTime(0.12, c.currentTime + i * 0.18 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + i * 0.18 + 0.5);
    o.connect(g).connect(c.destination);
    o.start(c.currentTime + i * 0.18);
    o.stop(c.currentTime + i * 0.18 + 0.5);
  }
}
const sounds = [
  ["rain", "Mưa nhẹ"],
  ["cafe", "Quán cà phê · mô phỏng"],
  ["wave", "Sóng biển"],
  ["white", "Nhiễu trắng"],
  ["pink", "Nhiễu hồng"],
  ["brown", "Nhiễu nâu"],
  ["wind", "Gió qua tán cây"],
];
$("sounds-content").innerHTML =
  sounds
    .map(
      ([id, label]) =>
        `<label>${label}<input aria-label="Âm lượng ${label}" type="range" id="vol-${id}" min="0" max="1" step="0.01" value="0"></label>`,
    )
    .join("") +
  '<button id="mute-all">Tắt toàn bộ âm nền</button><p id="audio-status" class="muted" role="status"></p>';
function channel(id) {
  const c = audio(),
    size = c.sampleRate * 8,
    b = c.createBuffer(1, size, c.sampleRate),
    data = b.getChannelData(0);
  let last = 0,
    b0 = 0,
    b1 = 0,
    b2 = 0;
  for (let i = 0; i < size; i++) {
    let w = Math.random() * 2 - 1;
    if (id === "brown") {
      last = (last + 0.02 * w) / 1.02;
      w = last * 3.5;
    }
    if (id === "pink") {
      b0 = 0.99765 * b0 + w * 0.099046;
      b1 = 0.963 * b1 + w * 0.2965164;
      b2 = 0.57 * b2 + w * 1.0526913;
      w = (b0 + b1 + b2 + w * 0.1848) * 0.18;
    }
    data[i] = w * 0.5;
  }
  const source = c.createBufferSource();
  source.buffer = b;
  source.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = id === "rain" ? "highpass" : "lowpass";
  filter.frequency.value = {
    rain: 900,
    cafe: 650,
    wave: 700,
    wind: 400,
    white: 18000,
    pink: 18000,
    brown: 18000,
  }[id];
  const gain = c.createGain();
  gain.gain.value = 0;
  source.connect(filter).connect(gain).connect(c.destination);
  source.start();
  let lfo;
  if (["wave", "wind", "cafe"].includes(id)) {
    lfo = c.createOscillator();
    const depth = c.createGain();
    lfo.frequency.value = id === "wave" ? 0.12 : id === "wind" ? 0.07 : 0.8;
    depth.gain.value = id === "cafe" ? 250 : 280;
    lfo.connect(depth).connect(filter.frequency);
    lfo.start();
  }
  return { gain, source, lfo };
}
for (const [id] of sounds)
  $(`vol-${id}`).oninput = (e) => {
    try {
      const ch = (channels[id] ??= channel(id));
      audio();
      ch.gain.gain.setTargetAtTime(
        Number(e.target.value) * 0.45,
        ctx.currentTime,
        0.1,
      );
    } catch {
      $("audio-status").textContent = "Trình duyệt không hỗ trợ Web Audio.";
    }
  };
$("mute-all").onclick = () => {
  for (const [id] of sounds) {
    $(`vol-${id}`).value = 0;
    if (channels[id])
      channels[id].gain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
  }
};
// Embed the official player, without recreating YouTube Music's queue or artwork.
$("music-content").innerHTML =
  `<div id="music-player-shell" class="embed-shell"><div id="music-empty"><i class="fa-brands fa-youtube" aria-hidden="true"></i></div></div><form id="music-form" class="row"><input id="music-url" type="url" required aria-label="Link YouTube Music" placeholder="Dán link YouTube Music…"><button aria-label="Mở nhạc" title="Mở nhạc">↵</button></form><p id="music-status" class="muted" role="status"></p><a id="music-open" href="https://music.youtube.com/" target="_blank" rel="noopener">YouTube Music ↗</a>`;
$("widget-music").querySelector(".widget-header strong").textContent =
  "YouTube Music";
const musicVolumeLabel = document.createElement("label");
musicVolumeLabel.innerHTML =
  'Nhạc<input id="music-volume" aria-label="Âm lượng nhạc" type="range" min="0" max="100" value="50">';
$("sounds-content").prepend(musicVolumeLabel);
function musicLink(raw) {
  const url = new URL(raw);
  if (
    url.protocol !== "https:" ||
    ![
      "music.youtube.com",
      "www.youtube.com",
      "youtube.com",
      "youtu.be",
    ].includes(url.hostname)
  )
    throw Error("Dán link YouTube Music hoặc YouTube.");
  const video =
    url.hostname === "youtu.be"
      ? url.pathname.slice(1)
      : url.searchParams.get("v");
  const list = url.searchParams.get("list");
  const validVideo = video && /^[\w-]{11}$/.test(video),
    validList = list && /^[\w-]{1,200}$/.test(list);
  if (!validVideo && !validList)
    throw Error("Link cần có bài hát hoặc playlist.");
  const embed = new URL(
    "https://www.youtube.com/embed/" + (validVideo ? video : "videoseries"),
  );
  if (validList) embed.searchParams.set("list", list);
  embed.searchParams.set("enablejsapi", "1");
  embed.searchParams.set("playsinline", "1");
  if (location.protocol !== "file:")
    embed.searchParams.set("origin", location.origin);
  return { url, embed };
}
let musicFrame;
function setMusicVolume() {
  musicFrame?.contentWindow?.postMessage(
    JSON.stringify({
      event: "command",
      func: "setVolume",
      args: [Number($("music-volume").value)],
    }),
    "https://www.youtube.com",
  );
}
function loadMusic(raw, autoplay = true) {
  try {
    const { url, embed } = musicLink(raw);
    embed.searchParams.set("autoplay", autoplay ? "1" : "0");
    const frame = document.createElement("iframe");
    frame.id = "music-player";
    frame.title = "YouTube Music — trình phát YouTube";
    frame.src = embed.href;
    frame.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.onload = () => {
      frame.contentWindow.postMessage(
        JSON.stringify({ event: "listening", id: "music-player" }),
        "https://www.youtube.com",
      );
      setMusicVolume();
    };
    musicFrame = frame;
    $("music-player-shell").replaceChildren(frame);
    $("music-open").href = url.href;
    $("music-status").textContent = "";
    save("focus-music", raw);
  } catch (error) {
    $("music-status").textContent = error.message;
  }
}
window.addEventListener("message", (event) => {
  if (
    event.origin !== "https://www.youtube.com" ||
    event.source !== musicFrame?.contentWindow
  )
    return;
  try {
    const data =
      typeof event.data === "string" ? JSON.parse(event.data) : event.data;
    if (data.event === "onReady") setMusicVolume();
    if (data.event === "onError")
      $("music-status").textContent =
        "Bài này không cho nhúng. Mở bằng liên kết bên dưới.";
  } catch {}
});
$("music-form").onsubmit = (event) => {
  event.preventDefault();
  loadMusic($("music-url").value.trim());
};
$("music-volume").oninput = setMusicVolume;
$("music-url").value = read("focus-music", "");
const musicDock = document.querySelector('[aria-controls="widget-music"]');
musicDock.addEventListener("click", () => {
  if (!$("widget-music").hidden && !musicFrame && $("music-url").value)
    loadMusic($("music-url").value, false);
});
$("clock-content").innerHTML = '<div class="digits" id="clock"></div>';
$("widget-clock").setAttribute("aria-label", "Đồng hồ");
function tickClock() {
  $("clock").textContent = new Date().toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}
tickClock();
setInterval(tickClock, 1000);
$("timer-content").innerHTML =
  '<div class="row"><button data-min="25">Tập trung</button><button data-min="5">Nghỉ ngắn</button><button data-min="15">Nghỉ dài</button></div><div class="digits" id="countdown">25:00</div><label>Thời gian (phút)<input id="duration" type="number" min="1" max="180" value="25"></label><div class="row"><button id="timer-start">Bắt đầu</button><button id="timer-reset">Đặt lại</button></div><p id="timer-status" class="muted" role="status">Phiên tập trung 25 phút</p>';
let remaining = 1500,
  endTime = 0,
  running = false;
function timerDisplay() {
  $("countdown").textContent =
    `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;
  $("timer-start").textContent = running ? "Tạm dừng" : "Bắt đầu";
}
function resetTimer() {
  running = false;
  remaining = Math.round(
    Math.max(1, Math.min(180, Number($("duration").value) || 25)) * 60,
  );
  timerDisplay();
}
document.querySelectorAll("[data-min]").forEach(
  (b) =>
    (b.onclick = () => {
      $("duration").value = b.dataset.min;
      resetTimer();
      $("timer-status").textContent = `${b.textContent}: ${b.dataset.min} phút`;
    }),
);
$("duration").onchange = resetTimer;
$("timer-reset").onclick = resetTimer;
$("timer-start").onclick = () => {
  audio();
  if (running) {
    remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
    running = false;
  } else if (remaining > 0) {
    endTime = Date.now() + remaining * 1000;
    running = true;
  }
  timerDisplay();
};
setInterval(() => {
  if (!running) return;
  remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
  if (!remaining) {
    running = false;
    chime();
    $("timer-status").textContent = "Hoàn thành phiên! Hãy nghỉ ngơi một chút.";
  }
  timerDisplay();
}, 250);
$("tasks-content").innerHTML =
  '<form id="task-form" class="row"><input id="task-input" placeholder="Nhiệm vụ mới" maxlength="300" required aria-label="Nhiệm vụ mới"><button>Thêm</button></form><div id="task-list"></div>';
let tasks = read("focus-tasks", []);
function renderTasks() {
  $("task-list").replaceChildren();
  tasks.forEach((t) => {
    const row = document.createElement("label");
    row.className = "task";
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = t.done;
    check.onchange = () => {
      t.done = check.checked;
      save("focus-tasks", tasks);
      if (t.done) chime();
    };
    const span = document.createElement("span");
    span.textContent = t.text;
    const del = document.createElement("button");
    del.textContent = "×";
    del.setAttribute("aria-label", "Xóa nhiệm vụ");
    del.onclick = (e) => {
      e.preventDefault();
      tasks = tasks.filter((x) => x !== t);
      save("focus-tasks", tasks);
      renderTasks();
    };
    row.append(check, span, del);
    $("task-list").append(row);
  });
}
renderTasks();
$("task-form").onsubmit = (e) => {
  e.preventDefault();
  const text = $("task-input").value.trim();
  if (!text) return;
  tasks.push({ text, done: false });
  save("focus-tasks", tasks);
  renderTasks();
  $("task-form").reset();
};
// Calendar: local events, ICS interchange and explicitly requested Google sync.
$("calendar-content").innerHTML =
  `<div class="calendar-layout"><div class="month-pane"><div class="row"><button id="month-prev" aria-label="Tháng trước">‹</button><strong id="month-title" class="center"></strong><button id="month-next" aria-label="Tháng sau">›</button></div><div id="calendar-grid" class="grid"></div></div><div class="day-pane"><strong id="selected-day"></strong><div id="event-list"></div></div></div><details class="calendar-settings"><summary aria-label="Kết nối lịch" title="Kết nối lịch"><i class="fa-solid fa-gear"></i></summary><div class="stack"><input id="google-client" aria-label="Google OAuth Client ID" placeholder="Google OAuth Client ID"><div class="row"><button id="google-sync">Đồng bộ Google</button><button id="google-disconnect">Ngắt kết nối</button></div></div></details><p id="calendar-status" class="muted" role="status"></p>`;
const localDay = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
let events = read("focus-events", []),
  month = new Date();
month.setDate(1);
let selectedDate = localDay(new Date());
function storeEvents() {
  save("focus-events", events);
  renderCalendar();
}
function renderCalendar() {
  const selected = selectedDate;
  $("month-title").textContent = month.toLocaleDateString("vi-VN", {
    month: "long",
    year: "numeric",
  });
  const grid = $("calendar-grid");
  grid.replaceChildren();
  for (const name of ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]) {
    const el = document.createElement("small");
    el.textContent = name;
    grid.append(el);
  }
  for (let i = 0; i < (month.getDay() + 6) % 7; i++)
    grid.append(document.createElement("span"));
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  for (let day = 1; day <= days; day++) {
    const key = localDay(new Date(month.getFullYear(), month.getMonth(), day)),
      b = document.createElement("button");
    b.textContent = day;
    b.classList.toggle("selected", key === selected);
    b.classList.toggle(
      "has-event",
      events.some((e) => e.date === key),
    );
    b.setAttribute("aria-label", key);
    b.onclick = () => {
      selectedDate = key;
      renderCalendar();
    };
    grid.append(b);
  }
  $("selected-day").textContent = new Date(
    selectedDate + "T12:00:00",
  ).toLocaleDateString("vi-VN", { day: "numeric", month: "long" });
  $("event-list").replaceChildren();
  const dayEvents = events
    .filter((e) => e.date === selected)
    .sort((a, b) => (a.start || "").localeCompare(b.start || ""));
  if (!dayEvents.length)
    $("event-list").textContent = "Chưa có sự kiện trong ngày này.";
  for (const e of dayEvents) {
    const row = document.createElement("article");
    row.className = "event";
    const text = document.createElement("span");
    text.textContent = `${e.start ? e.start + " – " + e.end : "Cả ngày"} · ${e.title}${e.googleId ? " · Google" : ""}`;
    row.append(text);
    $("event-list").append(row);
  }
}
$("month-prev").onclick = () => {
  month.setMonth(month.getMonth() - 1);
  renderCalendar();
};
$("month-next").onclick = () => {
  month.setMonth(month.getMonth() + 1);
  renderCalendar();
};
renderCalendar();
let tokenClient,
  token = "",
  syncing = false;
const googleScope = "https://www.googleapis.com/auth/calendar.events.readonly";
$("google-client").value = read("focus-google-client", "");
function loadGoogle() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) return resolve();
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.onload = resolve;
    s.onerror = () => reject(Error("Không tải được đăng nhập Google."));
    document.head.append(s);
  });
}
async function googleRequest(path, options = {}) {
  const response = await fetch(
    "https://www.googleapis.com/calendar/v3/calendars/primary/events" + path,
    {
      ...options,
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
    },
  );
  if (!response.ok) {
    if (response.status === 401) token = "";
    throw Error(
      `Google Calendar lỗi ${response.status}. Kiểm tra quyền Calendar API hoặc kết nối lại.`,
    );
  }
  return response.json();
}
async function syncGoogle() {
  if (syncing) return;
  syncing = true;
  $("google-sync").disabled = true;
  try {
    $("calendar-status").textContent = "Đang đồng bộ…";
    const min = new Date();
    min.setMonth(min.getMonth() - 12);
    const max = new Date();
    max.setMonth(max.getMonth() + 12);
    let page;
    const remote = [];
    do {
      const params = new URLSearchParams({
        timeMin: min.toISOString(),
        timeMax: max.toISOString(),
        singleEvents: "true",
        maxResults: "2500",
        ...(page ? { pageToken: page } : {}),
      });
      const result = await googleRequest("?" + params);
      remote.push(...(result.items || []));
      page = result.nextPageToken;
    } while (page);
    events = events.filter(
      (e) => !e.googleId || e.date < localDay(min) || e.date > localDay(max),
    );
    for (const r of remote) {
      if (r.status === "cancelled" || !r.start) continue;
      const d = r.start.dateTime ? new Date(r.start.dateTime) : null,
        en = r.end?.dateTime ? new Date(r.end.dateTime) : null;
      const existing = events.find((e) => e.googleId === r.id);
      const mapped = {
        id: existing?.id || "google-" + r.id,
        googleId: r.id,
        title: r.summary || "(Không có tiêu đề)",
        date: d ? localDay(d) : r.start.date,
        start: d ? d.toTimeString().slice(0, 5) : "",
        end: en ? en.toTimeString().slice(0, 5) : "",
        endDate: en ? localDay(en) : r.end?.date,
      };
      if (existing) Object.assign(existing, mapped);
      else events.push(mapped);
    }
    storeEvents();
    $("calendar-status").textContent =
      `Đã đồng bộ ${remote.length} sự kiện Google trong khoảng ±12 tháng.`;
  } catch (e) {
    $("calendar-status").textContent = e.message;
  } finally {
    syncing = false;
    $("google-sync").disabled = false;
  }
}
$("google-sync").onclick = async () => {
  try {
    const id = $("google-client").value.trim();
    if (!id.endsWith(".apps.googleusercontent.com"))
      throw Error(
        "Cần OAuth Client ID của website để kết nối Google Calendar.",
      );
    save("focus-google-client", id);
    await loadGoogle();
    if (token) return syncGoogle();
    tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: id,
      scope: googleScope,
      callback: (r) => {
        if (r.error) {
          $("calendar-status").textContent = "Không kết nối được: " + r.error;
          return;
        }
        token = r.access_token;
        syncGoogle();
      },
      error_callback: () => {
        $("calendar-status").textContent =
          "Cửa sổ đăng nhập bị đóng hoặc bị chặn. Hãy thử lại.";
      },
    });
    tokenClient.requestAccessToken();
  } catch (e) {
    $("calendar-status").textContent = e.message;
  }
};
$("google-disconnect").onclick = () => {
  if (syncing) {
    $("calendar-status").textContent =
      "Hãy chờ lượt đồng bộ kết thúc trước khi ngắt kết nối.";
    return;
  }
  if (token) google.accounts.oauth2.revoke(token);
  token = "";
  $("calendar-status").textContent =
    "Đã ngắt kết nối. Bản lưu sự kiện trên máy vẫn được giữ.";
};
