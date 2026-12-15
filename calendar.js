// Read-only Google Calendar, shown beside the selected date. No event writes.
(function () {
  const $ = (id) => document.getElementById(id),
    read = readFocus,
    save = saveFocus;
  function onDay(event, date) {
    if (date < event.date) return false;
    if (!event.endDate) return date === event.date;
    if (!event.start || event.end === "00:00") return date < event.endDate;
    return date <= event.endDate;
  }
  const localDay = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  let events = read("focus-calendar-events", []),
    month = new Date();
  month.setDate(1);
  let selectedDate = localDay(new Date());
  function storeEvents() {
    save("focus-calendar-events", events);
    renderCalendar();
  }
  function renderCalendar() {
    const selected = selectedDate;
    $("calendar-month").textContent = month.toLocaleDateString("vi-VN", {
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
    const days = new Date(
      month.getFullYear(),
      month.getMonth() + 1,
      0,
    ).getDate();
    for (let day = 1; day <= days; day++) {
      const key = localDay(
          new Date(month.getFullYear(), month.getMonth(), day),
        ),
        b = document.createElement("button");
      b.textContent = day;
      b.classList.toggle("selected", key === selected);
      b.classList.toggle(
        "has-event",
        events.some((e) => onDay(e, key)),
      );
      b.setAttribute("aria-label", key);
      b.onclick = () => {
        selectedDate = key;
        renderCalendar();
      };
      grid.append(b);
    }
    $("calendar-day").textContent = new Date(
      selectedDate + "T12:00:00",
    ).toLocaleDateString("vi-VN", { day: "numeric", month: "long" });
    $("calendar-events").replaceChildren();
    const dayEvents = events
      .filter((e) => onDay(e, selected))
      .sort((a, b) => (a.start || "").localeCompare(b.start || ""));
    if (!dayEvents.length)
      $("calendar-events").textContent = "Chưa có sự kiện trong ngày này.";
    for (const e of dayEvents) {
      const row = document.createElement("article");
      row.className = "event";
      const text = document.createElement("span");
      text.textContent = `${e.start ? e.start + " – " + e.end : "Cả ngày"} · ${e.title}${e.googleId ? " · Google" : ""}`;
      row.append(text);
      $("calendar-events").append(row);
    }
  }
  $("calendar-prev").onclick = () => {
    month.setMonth(month.getMonth() - 1);
    renderCalendar();
  };
  $("calendar-next").onclick = () => {
    month.setMonth(month.getMonth() + 1);
    renderCalendar();
  };
  renderCalendar();
  let tokenClient,
    token = "",
    syncing = false;
  const googleScope =
    "https://www.googleapis.com/auth/calendar.events.readonly";
  let tokenExpiresAt = 0;
  $("calendar-client-id").value = read("focus-google-client", "");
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
    $("calendar-sync").disabled = true;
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
      $("calendar-sync").disabled = false;
    }
  }
  $("calendar-sync").onclick = async () => {
    try {
      const id = $("calendar-client-id").value.trim();
      if (!id.endsWith(".apps.googleusercontent.com"))
        throw Error(
          "Cần OAuth Client ID của website để kết nối Google Calendar.",
        );
      save("focus-google-client", id);
      await loadGoogle();
      if (token && Date.now() < tokenExpiresAt) return syncGoogle();
      tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: id,
        scope: googleScope,
        callback: (r) => {
          if (r.error) {
            $("calendar-status").textContent = "Không kết nối được: " + r.error;
            return;
          }
          token = r.access_token;
          tokenExpiresAt =
            Date.now() + Math.max(0, Number(r.expires_in) - 60) * 1000;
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
  $("calendar-disconnect").onclick = () => {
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
})();
