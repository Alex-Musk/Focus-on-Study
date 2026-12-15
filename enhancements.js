"use strict";
// Actual recordings are bundled with the site; credits live beside the audio files.
const audioSystem = {};
for (const [key, file] of Object.entries({
  rain: "rain",
  cafe: "coffee-shop",
  wave: "waves",
  wind: "wind",
  fire: "fireplace",
  birds: "birds",
})) {
  const sound = new Audio(`assets/audio/${file}.ogg`);
  sound.loop = true;
  sound.preload = "none";
  sound.addEventListener("error", () => {
    document.getElementById("audio-status").textContent =
      "Không tải được âm thanh. Kiểm tra thư mục assets/audio.";
    document.getElementById(`vol-${key}`).value = 0;
  });
  audioSystem[key] = sound;
  document
    .getElementById(`vol-${key}`)
    .addEventListener("input", async (event) => {
      sound.volume = Number(event.target.value);
      if (sound.volume === 0) {
        sound.pause();
        return;
      }
      try {
        await sound.play();
        document.getElementById("audio-status").textContent = "";
      } catch {
        document.getElementById("audio-status").textContent =
          "Chưa phát được âm thanh. Hãy thử lại.";
      }
    });
}
let focusAudioContext;
function focusAudio() {
  focusAudioContext ??= new AudioContext();
  if (focusAudioContext.state === "suspended") focusAudioContext.resume();
  return focusAudioContext;
}
function focusChime() {
  try {
    const context = focusAudio();
    for (let i = 0; i < 3; i++) {
      const oscillator = context.createOscillator(),
        gain = context.createGain(),
        when = context.currentTime + i * 0.18;
      oscillator.frequency.value = 660 + i * 165;
      gain.gain.setValueAtTime(0.001, when);
      gain.gain.linearRampToValueAtTime(0.12, when + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, when + 0.45);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(when);
      oscillator.stop(when + 0.5);
    }
    return Promise.resolve();
  } catch (error) {
    return Promise.reject(error);
  }
}
// Preserve the original timer/task audio interface without broken remote URLs.
audioSystem.ding = { currentTime: 0, play: focusChime };
audioSystem.alarm = { play: focusChime };
const focusNoise = {};
function makeFocusNoise(kind) {
  const context = focusAudio(),
    buffer = context.createBuffer(
      1,
      context.sampleRate * 10,
      context.sampleRate,
    ),
    values = buffer.getChannelData(0);
  let brown = 0,
    b0 = 0,
    b1 = 0,
    b2 = 0;
  for (let i = 0; i < values.length; i++) {
    let value = Math.random() * 2 - 1;
    if (kind === "brown") {
      brown = (brown + 0.02 * value) / 1.02;
      value = brown * 3.5;
    }
    if (kind === "pink") {
      b0 = 0.99765 * b0 + value * 0.099046;
      b1 = 0.963 * b1 + value * 0.2965164;
      b2 = 0.57 * b2 + value * 1.0526913;
      value = (b0 + b1 + b2 + value * 0.1848) * 0.18;
    }
    values[i] = value * 0.5;
  }
  const source = context.createBufferSource(),
    gain = context.createGain();
  source.buffer = buffer;
  source.loop = true;
  gain.gain.value = 0;
  source.connect(gain).connect(context.destination);
  source.start();
  return { gain, source };
}
for (const kind of ["white", "pink", "brown"]) {
  document.getElementById(`vol-${kind}`).addEventListener("input", (event) => {
    try {
      const context = focusAudio(),
        noise = (focusNoise[kind] ??= makeFocusNoise(kind));
      noise.gain.gain.setTargetAtTime(
        Number(event.target.value) * 0.45,
        context.currentTime,
        0.08,
      );
    } catch {
      document.getElementById("audio-status").textContent =
        "Trình duyệt không hỗ trợ âm thanh tổng hợp.";
    }
  });
}
function readFocus(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function saveFocus(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}
// Space files: local uploads stay private; manifest entries point to repository files.
(function setupSpaces() {
  const video = document.getElementById("bg-video"),
    image = document.getElementById("bg-image"),
    status = document.getElementById("space-status");
  let objectUrl = null,
    request = 0,
    userSelected = false;
  function resetMedia() {
    video.pause();
    video.removeAttribute("src");
    video.load();
    video.hidden = true;
    image.removeAttribute("src");
    image.hidden = true;
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
      objectUrl = null;
    }
  }
  function relativeSpace(raw) {
    const url = new URL(raw, location.href),
      base = new URL("media/", location.href);
    if (
      !url.href.startsWith(base.href) ||
      url.search ||
      url.hash ||
      !/\.(mp4|webm|gif|png|jpe?g|webp)$/i.test(url.pathname)
    )
      throw Error("Dùng đường dẫn media/ten-file.mp4 hoặc .gif.");
    return url;
  }
  async function showSpace(src, type, persist) {
    const current = ++request;
    resetMedia();
    const target = type === "video" ? video : image;
    target.hidden = false;
    target.src = src;
    target.onerror = () => {
      if (current !== request) return;
      target.hidden = true;
      status.textContent =
        "Không đọc được tệp. Kiểm tra tên file và định dạng.";
    };
    if (type === "video")
      try {
        await video.play();
      } catch {
        if (current === request)
          status.textContent = "Không phát được video. Thử MP4 H.264.";
        return;
      }
    if (current !== request) return;
    status.textContent = "";
    if (persist) saveFocus("focus-space-path", persist);
  }
  function selectPath(raw) {
    const url = relativeSpace(raw);
    return showSpace(
      url.href,
      /\.(mp4|webm)$/i.test(url.pathname) ? "video" : "image",
      raw,
    );
  }
  document.getElementById("btn-change-space").onclick = () => {
    try {
      userSelected = true;
      selectPath(document.getElementById("space-input").value.trim());
    } catch (error) {
      status.textContent = error.message;
    }
  };
  document.getElementById("space-file").onchange = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (!/^(video\/(mp4|webm)|image\/(gif|jpeg|png|webp))$/.test(file.type)) {
      status.textContent = "Chọn MP4, WebM, GIF hoặc ảnh.";
      return;
    }
    userSelected = true;
    // Revoke the old URL before creating a fresh one; showSpace resets both media elements.
    const src = URL.createObjectURL(file);
    showSpace(
      src,
      file.type.startsWith("video/") ? "video" : "image",
      null,
    ).then(() => {
      if (video.src === src || image.src === src) objectUrl = src;
      else URL.revokeObjectURL(src);
    });
  };
  const stored = readFocus("focus-space-path", "");
  if (stored)
    try {
      selectPath(stored);
    } catch {}
  if (location.protocol === "file:") {
    if (!stored)
      status.textContent =
        "Chọn tệp từ máy hoặc mở qua Live Server để dùng thư mục media.";
    return;
  }
  fetch("media/spaces.json")
    .then((response) => {
      if (!response.ok) throw Error();
      return response.json();
    })
    .then((entries) => {
      if (!Array.isArray(entries)) throw Error();
      const valid = entries.filter((entry) => {
        try {
          return (
            entry && typeof entry.name === "string" && relativeSpace(entry.src)
          );
        } catch {
          return false;
        }
      });
      for (const entry of valid) {
        const button = document.createElement("button");
        button.className = "rounded bg-white/10 hover:bg-white/20 p-3 text-xs";
        button.textContent = entry.name;
        button.onclick = () => {
          userSelected = true;
          selectPath(entry.src);
        };
        document.getElementById("space-suggestions").append(button);
      }
      if (!stored && !userSelected) {
        if (valid.length) selectPath(valid[0].src);
        else
          status.textContent =
            "Thêm video/GIF vào thư mục media hoặc chọn tệp từ máy.";
      }
    })
    .catch(() => {
      if (!stored && !userSelected)
        status.textContent =
          "Chưa đọc được media/spaces.json. Bạn vẫn có thể chọn tệp từ máy.";
    });
  window.addEventListener("pagehide", () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  });
})();
// YouTube volume is supported by its official player API. Spotify Embed has no setVolume API.
let focusMusicPlayer = null,
  focusYoutubeReady = null,
  focusMusicVersion = 0;
function loadFocusYoutube() {
  if (window.YT?.Player) return Promise.resolve();
  return (focusYoutubeReady ??= new Promise((resolve, reject) => {
    window.onYouTubeIframeAPIReady = resolve;
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      focusYoutubeReady = null;
      reject(Error("Không tải được YouTube."));
    };
    document.head.append(script);
  }));
}
async function connectMusicVolume(frame) {
  const version = ++focusMusicVersion,
    slider = document.getElementById("vol-music"),
    note = document.getElementById("music-volume-note");
  focusMusicPlayer?.destroy?.();
  focusMusicPlayer = null;
  slider.disabled = true;
  if (new URL(frame.src).hostname === "open.spotify.com") {
    note.textContent =
      "Spotify: chỉnh âm lượng trong trình phát hoặc trình duyệt.";
    return;
  }
  note.textContent = "Đang kết nối trình phát…";
  try {
    await loadFocusYoutube();
    if (version !== focusMusicVersion || !frame.isConnected) return;
    frame.id = "focus-youtube-player";
    focusMusicPlayer = new YT.Player(frame, {
      events: {
        onReady: (event) => {
          if (version !== focusMusicVersion) return;
          slider.disabled = false;
          event.target.setVolume(Number(slider.value) * 100);
          note.textContent = "";
        },
        onError: () => {
          if (version === focusMusicVersion) {
            slider.disabled = true;
            note.textContent = "Không điều khiển được nội dung này.";
          }
        },
      },
    });
  } catch (error) {
    note.textContent = error.message;
  }
}
document.getElementById("vol-music").oninput = (event) =>
  focusMusicPlayer?.setVolume?.(Number(event.target.value) * 100);
