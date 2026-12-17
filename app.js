(() => {
  const HUB_CONFIG_PATH = "./server.json";
  const DEFAULT_FANPAGE = "https://www.facebook.com/profile.php?id=61596756621364";

  const CHARACTERS = [
    {
      name: "Goku",
      planet: "xayda",
      planetLabel: "Hành tinh Xayda",
      desc: "Chiến binh Saiyan kiên cường, nổi bật với lối đánh bùng nổ, hóa Khỉ Khổng Lồ và bứt phá tới Bản Năng Vô Cực.",
      tags: ["Cận chiến bùng nổ", "Khỉ Khổng Lồ", "Bản Năng Vô Cực"],
      frameA: "./assets/web/chars/goku-1.png",
      frameB: "./assets/web/chars/goku-2.png"
    },
    {
      name: "Vegeta",
      planet: "xayda",
      planetLabel: "Hành tinh Xayda",
      desc: "Hoàng tử Saiyan kiêu hãnh, chuyên áp đảo trực diện, khống chế mục tiêu và dồn sát thương mạnh mẽ.",
      tags: ["Áp đảo trực diện", "Khống chế dứt điểm", "Bản Ngã Tối Thượng"],
      frameA: "./assets/web/chars/vegeta-1.png",
      frameB: "./assets/web/chars/vegeta-2.png"
    },
    {
      name: "Piccolo",
      planet: "namek",
      planetLabel: "Hành tinh Namếc",
      desc: "Chiến thuật gia toàn diện của hành tinh Namếc, vừa hỗ trợ hồi phục đồng đội vừa tung đòn xuyên phá uy lực.",
      tags: ["Trị thương & Hồi sinh", "Makankosappo", "Orange Piccolo"],
      frameA: "./assets/web/chars/piccolo-1.png",
      frameB: "./assets/web/chars/piccolo-2.png"
    },
    {
      name: "Gohan",
      planet: "earth",
      planetLabel: "Hành tinh Trái Đất",
      desc: "Sở hữu tiềm năng bùng nổ với Dịch Chuyển Tức Thời, Quả Cầu Kênh Khi và sức mạnh thức tỉnh Gohan Beast.",
      tags: ["Kamejoko", "Quả Cầu Kênh Khi", "Gohan Beast"],
      frameA: "./assets/web/chars/gohan-1.png",
      frameB: "./assets/web/chars/gohan-2.png"
    },
    {
      name: "Trunks",
      planet: "earth",
      planetLabel: "Hành tinh Trái Đất",
      desc: "Chiến binh đến từ tương lai với phong cách cơ động, linh hoạt khống chế và xoay chuyển cục diện trận đấu.",
      tags: ["Cơ động linh hoạt", "Dịch Chuyển Tức Thời", "Ultimate Trunks"],
      frameA: "./assets/web/chars/trunks-1.png",
      frameB: "./assets/web/chars/trunks-2.png"
    }
  ];

  const byId = (id) => document.getElementById(id);
  const numberFmt = new Intl.NumberFormat("vi-VN");

  let endpoint = "";
  let serverOnline = false;
  let charIndex = 0;

  async function fetchJson(url, options = {}, timeout = 4500) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(url, { ...options, signal: controller.signal, cache: "no-store" });
      const data = await response.json();
      return { ok: response.ok, data };
    } finally {
      window.clearTimeout(timer);
    }
  }

  function applyOptionalLinks(cfg) {
    const fanpage = (cfg && cfg.fanpageUrl) ? String(cfg.fanpageUrl).trim() : DEFAULT_FANPAGE;
    ["header-fanpage", "support-fanpage-btn", "footer-fanpage", "modal-fanpage-link"].forEach((id) => {
      const el = byId(id);
      if (el && fanpage) el.href = fanpage;
    });
    const pcBtn = byId("btn-download-pc");
    const apkBtn = byId("btn-download-apk");
    if (pcBtn && cfg && cfg.downloadPc) {
      pcBtn.href = String(cfg.downloadPc).trim();
      pcBtn.target = "_blank";
      pcBtn.rel = "noopener noreferrer";
      pcBtn.dataset.directDownload = "true";
    }
    if (apkBtn && cfg && cfg.downloadApk) {
      apkBtn.href = String(cfg.downloadApk).trim();
      apkBtn.target = "_blank";
      apkBtn.rel = "noopener noreferrer";
      apkBtn.dataset.directDownload = "true";
    }
  }

  async function resolveEndpoint() {
    try {
      const res = await fetchJson(`${HUB_CONFIG_PATH}?t=${Date.now()}`, {}, 3500);
      if (res.ok && res.data && res.data.url) {
        endpoint = String(res.data.url).trim().replace(/\/+$/, "");
        applyOptionalLinks(res.data);
        return endpoint;
      }
    } catch (_) {}
    endpoint = "";
    return "";
  }

  function setStatus(state, text) {
    const dot = byId("status-dot");
    const label = byId("status-text");
    if (dot) dot.className = `status-dot ${state}`;
    if (label) label.textContent = text;
  }

  async function refreshStatus() {
    await resolveEndpoint();
    if (!endpoint) {
      serverOnline = false;
      setStatus("offline", "Máy chủ đang tạm bảo trì");
      return;
    }
    try {
      const res = await fetchJson(`${endpoint}/api/status?t=${Date.now()}`, {}, 4500);
      if (res.ok && res.data && res.data.ok) {
        serverOnline = true;
        const onlineCount = Number(res.data.online) || 0;
        setStatus("online", onlineCount > 0 ? `Máy chủ đang hoạt động · ${numberFmt.format(onlineCount)} online` : "Máy chủ đang hoạt động");
        return;
      }
    } catch (_) {}
    serverOnline = false;
    setStatus("offline", "Máy chủ đang tạm bảo trì");
  }

  /* ==================== RANKING ==================== */
  function renderRankingMessage(msg) {
    const tbody = byId("ranking-body");
    if (!tbody) return;
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 4;
    td.className = "ranking-state";
    td.textContent = msg;
    tr.appendChild(td);
    tbody.replaceChildren(tr);
  }

  function planetCssClass(planet) {
    const p = String(planet || "").toLowerCase();
    if (p.includes("xayda")) return "xayda";
    if (p.includes("namek") || p.includes("namếc")) return "namek";
    return "earth";
  }

  function createRankRow(player, index) {
    const tr = document.createElement("tr");

    const tdRank = document.createElement("td");
    const medal = document.createElement("span");
    medal.className = `rank-medal ${index === 0 ? "gold" : index === 1 ? "silver" : index === 2 ? "bronze" : ""}`;
    medal.textContent = String(index + 1).padStart(2, "0");
    tdRank.appendChild(medal);

    const tdPlayer = document.createElement("td");
    const wrap = document.createElement("div");
    wrap.className = "rank-player";
    const name = document.createElement("b");
    name.textContent = player.name || "Chiến binh";
    const sub = document.createElement("small");
    sub.textContent = `${player.character || "Nhân vật"} · Lv.${Number(player.level) || 1}`;
    wrap.append(name, sub);
    tdPlayer.appendChild(wrap);

    const tdPlanet = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = `rank-planet ${planetCssClass(player.planet)}`;
    badge.textContent = player.planet || "Trái Đất";
    tdPlanet.appendChild(badge);

    const tdPower = document.createElement("td");
    tdPower.className = "num rank-power";
    tdPower.textContent = numberFmt.format(Math.max(0, Number(player.power) || 0));

    tr.append(tdRank, tdPlayer, tdPlanet, tdPower);
    return tr;
  }

  async function loadRanking() {
    const btn = byId("btn-ranking-refresh");
    if (btn) btn.disabled = true;
    renderRankingMessage("Đang tải bảng xếp hạng...");
    try {
      if (!endpoint) await resolveEndpoint();
      if (!endpoint) throw new Error("offline");
      const res = await fetchJson(`${endpoint}/api/player-power-ranking?limit=10&t=${Date.now()}`, {}, 4500);
      if (!res.ok || !res.data || !res.data.ok || !Array.isArray(res.data.players)) {
        throw new Error("invalid");
      }
      if (!res.data.players.length) {
        renderRankingMessage("Chưa có chiến binh nào ghi danh trên bảng xếp hạng.");
      } else {
        const tbody = byId("ranking-body");
        if (tbody) tbody.replaceChildren(...res.data.players.map(createRankRow));
      }
    } catch (_) {
      renderRankingMessage("Máy chủ đang tạm bảo trì — Bảng xếp hạng sẽ tự cập nhật khi mở lại.");
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  /* ==================== AUTH FORMS ==================== */
  function showFormMsg(el, type, text) {
    if (!el) return;
    el.hidden = false;
    el.className = `form-msg ${type}`;
    el.textContent = text;
  }

  document.querySelectorAll("[data-auth-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.authTab;
      document.querySelectorAll("[data-auth-tab]").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      const regForm = byId("form-register");
      const pwForm = byId("form-passwd");
      if (regForm) regForm.hidden = target !== "register";
      if (pwForm) pwForm.hidden = target !== "passwd";
    });
  });

  document.querySelectorAll("[data-toggle-pass]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = byId(btn.dataset.togglePass);
      if (!input) return;
      const hidden = input.type === "password";
      input.type = hidden ? "text" : "password";
      btn.setAttribute("aria-label", hidden ? "Ẩn mật khẩu" : "Hiện mật khẩu");
    });
  });

  byId("form-register")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = byId("reg-msg");
    const btn = byId("btn-register");
    const username = byId("reg-user").value.trim();
    const password = byId("reg-pass").value;
    const password2 = byId("reg-pass2").value;

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      return showFormMsg(msg, "err", "Tên tài khoản cần từ 3–20 ký tự chữ không dấu, số hoặc dấu _.");
    }
    if (password.length < 4 || password.length > 32) {
      return showFormMsg(msg, "err", "Mật khẩu cần từ 4 đến 32 ký tự.");
    }
    if (password !== password2) {
      return showFormMsg(msg, "err", "Mật khẩu nhập lại chưa khớp.");
    }

    await refreshStatus();
    if (!endpoint || !serverOnline) {
      return showFormMsg(msg, "err", "Máy chủ đang tạm bảo trì, vui lòng thử lại sau.");
    }

    const prevHtml = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = "Đang tạo tài khoản...";
    try {
      const res = await fetchJson(
        `${endpoint}/api/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password })
        },
        7000
      );
      if (res.ok && res.data && res.data.ok) {
        showFormMsg(msg, "ok", res.data.message || `Đăng ký tài khoản [${username}] thành công! Mở game để đăng nhập ngay.`);
        e.target.reset();
      } else {
        showFormMsg(msg, "err", (res.data && res.data.error) || "Không thể tạo tài khoản lúc này.");
      }
    } catch (_) {
      showFormMsg(msg, "err", "Không kết nối được tới máy chủ. Vui lòng thử lại sau.");
    } finally {
      btn.disabled = false;
      btn.innerHTML = prevHtml;
    }
  });

  byId("form-passwd")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = byId("pw-msg");
    const btn = byId("btn-passwd");
    const username = byId("pw-user").value.trim();
    const oldPassword = byId("pw-old").value;
    const newPassword = byId("pw-new").value;

    if (!username) return showFormMsg(msg, "err", "Vui lòng nhập tên tài khoản.");
    if (newPassword.length < 4 || newPassword.length > 32) {
      return showFormMsg(msg, "err", "Mật khẩu mới cần từ 4 đến 32 ký tự.");
    }

    await refreshStatus();
    if (!endpoint || !serverOnline) {
      return showFormMsg(msg, "err", "Máy chủ đang tạm bảo trì, vui lòng thử lại sau.");
    }

    const prevHtml = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = "Đang cập nhật...";
    try {
      const res = await fetchJson(
        `${endpoint}/api/change-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, oldPassword, newPassword })
        },
        7000
      );
      if (res.ok && res.data && res.data.ok) {
        showFormMsg(msg, "ok", res.data.message || "Đổi mật khẩu thành công!");
        e.target.reset();
      } else {
        showFormMsg(msg, "err", (res.data && res.data.error) || "Không thể cập nhật mật khẩu.");
      }
    } catch (_) {
      showFormMsg(msg, "err", "Không kết nối được tới máy chủ. Vui lòng thử lại sau.");
    } finally {
      btn.disabled = false;
      btn.innerHTML = prevHtml;
    }
  });

  /* ==================== CHARACTER SHOWCASE ==================== */
  function renderCharacter(nextIndex) {
    charIndex = (nextIndex + CHARACTERS.length) % CHARACTERS.length;
    const c = CHARACTERS[charIndex];
    const card = byId("char-stage-card");
    if (card) card.dataset.planet = c.planet;

    const frameA = byId("char-frame-a");
    const frameB = byId("char-frame-b");
    if (frameA) { frameA.src = c.frameA; frameA.alt = c.name; }
    if (frameB) frameB.src = c.frameB;

    const badge = byId("char-planet-badge");
    if (badge) {
      badge.className = `planet-badge ${c.planet}`;
      badge.textContent = c.planetLabel;
    }
    if (byId("char-name")) byId("char-name").textContent = c.name;
    if (byId("char-desc")) byId("char-desc").textContent = c.desc;

    const tagsWrap = byId("char-tags");
    if (tagsWrap) {
      tagsWrap.replaceChildren(...c.tags.map((text) => {
        const span = document.createElement("span");
        span.className = "skill-chip";
        span.textContent = text;
        return span;
      }));
    }

    document.querySelectorAll("[data-char]").forEach((pill, i) => {
      const active = i === charIndex;
      pill.classList.toggle("active", active);
      pill.setAttribute("aria-selected", String(active));
    });
  }

  document.querySelectorAll("[data-char]").forEach((pill, i) => {
    pill.addEventListener("click", () => renderCharacter(i));
  });
  byId("char-prev")?.addEventListener("click", () => renderCharacter(charIndex - 1));
  byId("char-next")?.addEventListener("click", () => renderCharacter(charIndex + 1));
  renderCharacter(0);

  /* ==================== MOBILE NAV & DOWNLOAD MODAL ==================== */
  const navToggle = byId("nav-toggle");
  const mainNav = byId("main-nav");
  navToggle?.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
  mainNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      navToggle?.setAttribute("aria-expanded", "false");
    });
  });

  const modal = byId("download-modal");
  function openDownloadModal(platform) {
    if (!modal) return;
    const title = byId("modal-title");
    const body = byId("modal-body");
    if (platform === "pc") {
      if (title) title.textContent = "Tải Phiên Bản Windows PC (.exe)";
      if (body) body.textContent = "Link tải bản Windows PC mới nhất đang được ghim trực tiếp tại FanPage chính thức của Chiến Binh Rồng Online.";
    } else {
      if (title) title.textContent = "Tải Phiên Bản Android (.apk)";
      if (body) body.textContent = "Link tải bản Android APK mới nhất đang được ghim trực tiếp tại FanPage chính thức của Chiến Binh Rồng Online.";
    }
    modal.hidden = false;
  }
  function closeDownloadModal() {
    if (modal) modal.hidden = true;
  }
  document.querySelectorAll("[data-download-platform]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      if (btn.dataset.directDownload === "true") return;
      e.preventDefault();
      openDownloadModal(btn.dataset.downloadPlatform);
    });
  });
  byId("modal-close")?.addEventListener("click", closeDownloadModal);
  byId("modal-ok")?.addEventListener("click", closeDownloadModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeDownloadModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) closeDownloadModal();
  });

  /* ==================== INIT & POLLING ==================== */
  byId("btn-ranking-refresh")?.addEventListener("click", loadRanking);

  (async () => {
    await refreshStatus();
    await loadRanking();
  })();
  window.setInterval(refreshStatus, 25000);
  window.setInterval(loadRanking, 30000);
})();
