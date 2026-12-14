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
  panel.innerHTML = `<div class="widget-header"><strong>${name}</strong><button aria-label="Đóng ${name}">−</button></div><div class="content" id="${id}-content"></div>`;
  $("widgets").append(panel);
  const button = document.createElement("button");
  button.innerHTML = `<b aria-hidden="true">${icon}</b><span>${name}</span>`;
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
  '<div class="row"><button data-scene="forest">Rừng xanh</button><button data-scene="sunset">Hoàng hôn</button><button data-scene="night">Đêm yên</button></div><p class="muted">Cảnh chuyển động nhẹ được tạo ngay trên web.</p><label>Ảnh / GIF / video của bạn<input id="space-file" type="file" accept="image/*,video/*"></label><button id="reset-space">Về cảnh mặc định</button><p id="space-status" role="status" class="muted"></p><p class="muted">Nguồn clip chill: <a href="https://www.pexels.com/search/videos/nature/" target="_blank" rel="noopener">Pexels</a> · <a href="https://pixabay.com/videos/search/rain/" target="_blank" rel="noopener">Pixabay</a> · <a href="https://mixkit.co/free-stock-video/nature/" target="_blank" rel="noopener">Mixkit</a>. Chọn clip mưa cửa sổ, rừng, bờ biển; kiểm tra giấy phép trước khi dùng. Tệp tải lên chỉ dùng trong phiên hiện tại.</p>';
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
  '<p class="muted">Âm nền tổng hợp, không phụ thuộc link bên ngoài. Trộn các lớp âm theo ý bạn.</p>' +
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
// YouTube Music uses the official YouTube iframe API for playback and volume.
$("music-content").innerHTML =
  '<div id="music-player"></div><label>Link YouTube Music / YouTube<input id="music-url" placeholder="https://music.youtube.com/watch?v=…"></label><button id="music-load">Phát nhạc</button><label>Âm lượng nhạc<input id="music-volume" type="range" min="0" max="100" value="50"></label><p class="muted">Phát qua YouTube; một số bài/playlist không cho nhúng. Khi đó mở trực tiếp trên YouTube Music.</p><a href="https://music.youtube.com/" target="_blank" rel="noopener" id="music-open">Mở YouTube Music ↗</a><p id="music-status" role="status" class="muted"></p>';
let player, ytPromise;
function youtubeReady() {
  if (window.YT?.Player) return Promise.resolve();
  return (ytPromise ??= new Promise((resolve, reject) => {
    window.onYouTubeIframeAPIReady = resolve;
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      ytPromise = null;
      reject(Error("Không tải được YouTube."));
    };
    document.head.append(script);
  }));
}
async function loadMusic(raw, autoplay = true) {
  try {
    const u = new URL(raw);
    if (
      ![
        "music.youtube.com",
        "www.youtube.com",
        "youtube.com",
        "youtu.be",
      ].includes(u.hostname) ||
      u.protocol !== "https:"
    )
      throw Error("Hãy nhập link HTTPS từ YouTube Music hoặc YouTube.");
    const video =
        u.hostname === "youtu.be"
          ? u.pathname.slice(1)
          : u.searchParams.get("v"),
      list = u.searchParams.get("list");
    if (
      !(video && /^[\w-]{11}$/.test(video)) &&
      !(list && /^[\w-]+$/.test(list))
    )
      throw Error("Link cần có mã bài hát hoặc playlist.");
    $("music-open").href = u.href;
    $("music-status").textContent = "Đang tải trình phát…";
    await youtubeReady();
    player?.destroy();
    player = new YT.Player("music-player", {
      height: "190",
      width: "100%",
      videoId: video || undefined,
      playerVars: {
        autoplay: autoplay ? 1 : 0,
        ...(list ? { listType: "playlist", list } : {}),
      },
      events: {
        onReady: (e) => {
          e.target.setVolume(Number($("music-volume").value));
          $("music-status").textContent = "";
        },
        onError: () => {
          $("music-status").textContent =
            "Nội dung không phát được trong web. Hãy dùng liên kết mở trực tiếp.";
        },
      },
    });
    save("focus-music", raw);
  } catch (e) {
    $("music-status").textContent = e.message;
  }
}
$("music-load").onclick = () => loadMusic($("music-url").value.trim());
$("music-volume").oninput = (e) => player?.setVolume?.(Number(e.target.value));
$("music-url").value = read("focus-music", "");
$("clock-content").innerHTML =
  '<div class="digits" id="clock"></div><p id="date" class="center"></p><p class="muted center">Giờ địa phương của thiết bị</p>';
function tickClock() {
  $("clock").textContent = new Date().toLocaleTimeString("vi-VN");
  $("date").textContent = new Date().toLocaleDateString("vi-VN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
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
  '<div class="row"><button id="month-prev" aria-label="Tháng trước">‹</button><strong id="month-title" class="center"></strong><button id="month-next" aria-label="Tháng sau">›</button></div><div id="calendar-grid" class="grid"></div><form id="event-form" class="stack"><label>Ngày<input id="event-date" type="date" required></label><label>Tên sự kiện<input id="event-title" required maxlength="200"></label><div class="row"><label>Bắt đầu<input id="event-start" type="time" value="09:00" required></label><label>Kết thúc<input id="event-end" type="time" value="10:00" required></label></div><button>Thêm sự kiện</button></form><div id="event-list"></div><hr><button id="export-ics">Xuất .ics</button><label>Nhập .ics<input id="import-ics" type="file" accept=".ics,text/calendar"></label><p class="muted">Nhập sự kiện đơn lẻ (cả ngày hoặc có giờ). Lịch lặp lại chưa được hỗ trợ; không tự mở rộng các lần lặp.</p><details><summary>Đồng bộ Google Calendar</summary><p>Bật Calendar API trong Google Cloud, tạo OAuth Client ID loại Web và thêm origin của website vào Authorized JavaScript origins. Cần chạy website qua HTTP localhost hoặc HTTPS.</p><label>OAuth Client ID<input id="google-client" placeholder="…apps.googleusercontent.com"></label><button id="google-sync">Kết nối & đồng bộ</button><button id="google-disconnect">Ngắt kết nối</button><p>Lấy sự kiện ±12 tháng từ lịch chính và gửi sự kiện tạo/nhập tại đây lên Google. Không đồng bộ thao tác xóa. Mỗi lần bấm sẽ cập nhật dữ liệu; không tự đồng bộ nền.</p></details><p id="calendar-status" class="muted" role="status"></p>';
const localDay = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
let events = read("focus-events", []),
  month = new Date();
month.setDate(1);
$("event-date").value = localDay(new Date());
function storeEvents() {
  save("focus-events", events);
  renderCalendar();
}
function renderCalendar() {
  const selected = $("event-date").value;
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
      $("event-date").value = key;
      renderCalendar();
    };
    grid.append(b);
  }
  $("event-list").replaceChildren();
  const dayEvents = events
    .filter((e) => e.date === selected)
    .sort((a, b) => (a.start || "").localeCompare(b.start || ""));
  if (!dayEvents.length)
    $("event-list").textContent = "Chưa có sự kiện trong ngày này.";
  for (const e of dayEvents) {
    const row = document.createElement("article");
    row.className = "event";
    const del = document.createElement("button");
    del.textContent = "×";
    del.setAttribute("aria-label", "Xóa bản lưu trên máy");
    del.onclick = () => {
      events = events.filter((x) => x !== e);
      storeEvents();
      $("calendar-status").textContent =
        "Đã xóa trên máy. Sự kiện Google vẫn được giữ và có thể xuất hiện lại khi đồng bộ.";
    };
    const text = document.createElement("span");
    text.textContent = `${e.start ? e.start + " – " + e.end : "Cả ngày"} · ${e.title}${e.googleId ? " · Google" : ""}`;
    row.append(del, text);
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
$("event-date").onchange = () => {
  const d = new Date($("event-date").value + "T12:00:00");
  if (!isNaN(d)) {
    month = d;
    month.setDate(1);
    renderCalendar();
  }
};
$("event-form").onsubmit = (e) => {
  e.preventDefault();
  if ($("event-end").value <= $("event-start").value) {
    $("calendar-status").textContent = "Giờ kết thúc phải sau giờ bắt đầu.";
    return;
  }
  const title = $("event-title").value.trim();
  if (!title) return;
  events.push({
    id: crypto.randomUUID(),
    title,
    date: $("event-date").value,
    start: $("event-start").value,
    end: $("event-end").value,
  });
  $("event-title").value = "";
  storeEvents();
  $("calendar-status").textContent =
    "Đã lưu trên máy. Bấm đồng bộ để gửi lên Google.";
};
renderCalendar();
const icsEscape = (s) =>
  s
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
function icsTime(date, time) {
  return date.replaceAll("-", "") + "T" + time.replace(":", "") + "00";
}
$("export-ics").onclick = () => {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Focus Space//VI",
    "CALSCALE:GREGORIAN",
  ];
  for (const e of events) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.id}`,
      `DTSTAMP:${new Date()
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}/, "")}`,
      `SUMMARY:${icsEscape(e.title)}`,
    );
    if (e.start)
      lines.push(
        `DTSTART:${icsTime(e.date, e.start)}`,
        `DTEND:${icsTime(e.endDate || e.date, e.end)}`,
      );
    else {
      const next = new Date((e.endDate || e.date) + "T12:00:00");
      if (!e.endDate) next.setDate(next.getDate() + 1);
      lines.push(
        `DTSTART;VALUE=DATE:${e.date.replaceAll("-", "")}`,
        `DTEND;VALUE=DATE:${localDay(next).replaceAll("-", "")}`,
      );
    }
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  const blob = new Blob([lines.join("\r\n") + "\r\n"], {
      type: "text/calendar;charset=utf-8",
    }),
    url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = "focus-space.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
function parseIcsDate(value) {
  if (!/^\d{8}(T\d{6}Z?)?$/.test(value)) return null;
  const iso = `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
  if (value.length === 8) return { date: iso };
  if (value.endsWith("Z")) {
    const d = new Date(
      `${iso}T${value.slice(9, 11)}:${value.slice(11, 13)}:${value.slice(13, 15)}Z`,
    );
    return { date: localDay(d), time: d.toTimeString().slice(0, 5) };
  }
  return { date: iso, time: value.slice(9, 11) + ":" + value.slice(11, 13) };
}
$("import-ics").onchange = async (e) => {
  try {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2e6) throw Error("Tệp quá lớn (tối đa 2 MB).");
    const text = (await file.text()).replace(/\r?\n[ \t]/g, "");
    let added = 0,
      skipped = 0;
    for (const match of text.matchAll(
      /BEGIN:VEVENT\r?\n([\s\S]*?)END:VEVENT/g,
    )) {
      const block = match[1];
      if (/^(RRULE|RECURRENCE-ID|DTSTART;[^\r\n]*TZID)/m.test(block)) {
        skipped++;
        continue;
      }
      const field = (name) =>
        block
          .match(new RegExp("^" + name + "(?:;[^:\\r\\n]*)?:(.*)$", "m"))?.[1]
          ?.trim();
      const start = parseIcsDate(field("DTSTART") || ""),
        end = parseIcsDate(field("DTEND") || "");
      const title = field("SUMMARY");
      if (!start || !title) {
        skipped++;
        continue;
      }
      const id = field("UID") || crypto.randomUUID();
      if (events.some((e) => e.id === id)) continue;
      events.push({
        id,
        title: title.replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1"),
        date: start.date,
        start: start.time || "",
        end: end?.time || start.time || "",
        endDate: end?.date,
      });
      added++;
    }
    storeEvents();
    $("calendar-status").textContent =
      `Đã nhập ${added} sự kiện; bỏ qua ${skipped} mục không hỗ trợ (lặp lại/múi giờ TZID/thiếu dữ liệu).`;
  } catch (err) {
    $("calendar-status").textContent = err.message;
  } finally {
    e.target.value = "";
  }
};
let tokenClient,
  token = "",
  syncing = false;
const googleScope = "https://www.googleapis.com/auth/calendar.events";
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
    for (const e of events.filter((e) => !e.googleId)) {
      // Stable API id makes retry safe after interrupted requests.
      const googleId =
        "f" +
        Array.from(new TextEncoder().encode(e.id))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
      const start = e.start
        ? { dateTime: new Date(`${e.date}T${e.start}:00`).toISOString() }
        : { date: e.date };
      const next = new Date(e.date + "T12:00:00");
      next.setDate(next.getDate() + 1);
      const end = e.start
        ? {
            dateTime: new Date(
              `${e.endDate || e.date}T${e.end || e.start}:00`,
            ).toISOString(),
          }
        : { date: e.endDate || localDay(next) };
      const res = await fetch(
        "https://www.googleapis.com/calendar/v3/calendars/primary/events",
        {
          method: "POST",
          headers: {
            Authorization: "Bearer " + token,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ id: googleId, summary: e.title, start, end }),
        },
      );
      if (!res.ok && res.status !== 409)
        throw Error(
          `Không gửi được sự kiện (${res.status}). Các mục đã gửi vẫn được lưu.`,
        );
      e.googleId = googleId;
      save("focus-events", events);
    }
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
