(() => {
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
  let charIndex = 0;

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
    btn.addEventListener("click", () => openDownloadModal(btn.dataset.downloadPlatform));
  });
  byId("modal-close")?.addEventListener("click", closeDownloadModal);
  byId("modal-ok")?.addEventListener("click", closeDownloadModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeDownloadModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) closeDownloadModal();
  });
})();
