const CLIPS = Array.isArray(window.STILLFORM_CLIPS) ? window.STILLFORM_CLIPS : [];

const GUMROAD_URLS = {
  architectural: "https://kakdiko.gumroad.com/l/tvnnn",
  corporate: "https://kakdiko.gumroad.com/l/ounbdm",
  nature: "https://kakdiko.gumroad.com/l/cgjqw",
  vault: "https://kakdiko.gumroad.com/l/ayvps",
  freeSample: "https://kakdiko.gumroad.com/l/ojgzlh"
};

const PACKS = {
  architectural: {
    title: "Pack 01: Architectural & Product Loops (25)",
    price: "$29 USD",
    cta: "Buy Pack 01 on Gumroad ($29)",
    summary: "Twenty-five static-camera studio backdrops (travertine podiums, water caustics, silk, botanical shadows, frosted glass) with Extended Agency License option ($149) on Gumroad.",
    artifact: "releases/Stillform-Batch01-25-Architectural-Product-Loops.zip (196 MB)",
    features: [
      "25x 1080p silent H.264 MP4 files (196 MB ZIP)",
      "25x 720p VP9 WebM loops + 25x WebP poster frames",
      "HTML / React / Framer video embed guide",
      "Standard ($29) or Extended Agency ($149) commercial rights"
    ]
  },
  corporate: {
    title: "Pack 02: Clean Corporate & SaaS Motion (25)",
    price: "$39 USD",
    cta: "Buy Pack 02 on Gumroad ($39)",
    summary: "Twenty-five subtle architectural glass, brushed titanium, and dark slate motion backgrounds engineered for high text readability behind SaaS hero headlines and keynote slides.",
    artifact: "releases/Stillform-Batch02-25-Clean-Corporate-Motion-Loops.zip (118.5 MB)",
    features: [
      "25x 1080p silent H.264 MP4 files (118.5 MB ZIP)",
      "25x 720p VP9 WebM loops + 25x WebP poster frames",
      "HTML / React / Framer video embed guide",
      "Standard ($39) or Extended Agency ($149) commercial rights"
    ]
  },
  nature: {
    title: "Pack 03: Timeless Nature & Ambient Loops (25)",
    price: "$29 USD",
    cta: "Buy Pack 03 on Gumroad ($29)",
    summary: "Twenty-five natural cinema-graded loops (mountain mist, rain on dark glass, ocean swells, sunlit forest canopy, hearth embers) for wellness apps, hospitality, and video essays.",
    artifact: "releases/Stillform-Batch03-25-Timeless-Nature-Ambient-Loops.zip (271.4 MB)",
    features: [
      "25x 1080p silent H.264 MP4 files (271.4 MB ZIP)",
      "25x 720p VP9 WebM loops + 25x WebP poster frames",
      "HTML / React / Framer video embed guide",
      "Standard ($29) or Extended Agency ($134) commercial rights"
    ]
  },
  vault: {
    title: "All-Access Studio Vault (All 75 Loops)",
    price: "$79 USD",
    cta: "Buy All 75 Vault on Gumroad ($79)",
    summary: "Complete 3-collection library combining Architectural Product, Clean Corporate SaaS, and Timeless Nature packs in one studio download.",
    artifact: "All 3 ZIP archives (586 MB combined: Batch 01 + Batch 02 + Batch 03)",
    features: [
      "75x 1080p silent H.264 MP4 files across all 3 pillars",
      "75x 720p VP9 WebM loops + 75x WebP poster frames",
      "Extended Agency option ($149) for unlimited client projects",
      "Plain-English Commercial License + AI Disclosure"
    ]
  }
};

const state = {
  collection: "all",
  query: "",
  pack: "architectural",
  activeClip: null
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const gridEl = document.getElementById("catalog-grid");
const emptyEl = document.getElementById("catalog-empty");
const countEl = document.getElementById("visible-count");
const searchInput = document.getElementById("clip-search");
const heroVideo = document.getElementById("hero-video");
const heroToggle = document.getElementById("hero-play-toggle");

if (prefersReducedMotion && heroVideo) {
  heroVideo.pause();
  heroToggle.textContent = "Play Preview";
  heroToggle.setAttribute("aria-pressed", "true");
}

heroToggle.addEventListener("click", () => {
  if (heroVideo.paused) {
    heroVideo.play().catch(() => {});
    heroToggle.textContent = "Pause Preview";
    heroToggle.setAttribute("aria-pressed", "false");
  } else {
    heroVideo.pause();
    heroToggle.textContent = "Play Preview";
    heroToggle.setAttribute("aria-pressed", "true");
  }
});

function renderCatalog() {
  const q = state.query.trim().toLowerCase();
  const filtered = CLIPS.filter((clip) => {
    const matchCol = state.collection === "all" || clip.collection === state.collection;
    const matchText =
      !q ||
      clip.title.toLowerCase().includes(q) ||
      clip.desc.toLowerCase().includes(q) ||
      clip.id.toLowerCase().includes(q) ||
      clip.collectionLabel.toLowerCase().includes(q);
    return matchCol && matchText;
  });

  countEl.textContent = `Showing ${filtered.length} of ${CLIPS.length} clips`;
  gridEl.innerHTML = "";

  if (filtered.length === 0) {
    emptyEl.hidden = false;
    return;
  }

  emptyEl.hidden = true;

  for (const clip of filtered) {
    const card = document.createElement("article");
    card.className = "clip-card";
    card.innerHTML = `
      <button type="button" class="clip-thumb-btn" aria-label="Preview ${clip.id} ${clip.title}">
        <video
          muted
          loop
          playsinline
          preload="none"
          poster="./assets/posters/${clip.file}.webp"
          width="1280"
          height="720"
        >
          <source src="./assets/webm/${clip.file}.webm" type="video/webm" />
        </video>
        <span class="clip-tag mono">${clip.id} · ${clip.webmKb} KB</span>
      </button>
      <div class="clip-info">
        <div>
          <h3 class="clip-title">${clip.title}</h3>
          <p class="clip-sub mono">${clip.collectionLabel} · 1080p (${clip.mp4Mb} MB)</p>
        </div>
        <button type="button" class="inspect-btn">Inspect</button>
      </div>
    `;

    const thumbBtn = card.querySelector(".clip-thumb-btn");
    const vid = card.querySelector("video");
    const inspectBtn = card.querySelector(".inspect-btn");

    if (!prefersReducedMotion) {
      thumbBtn.addEventListener("mouseenter", () => { vid.play().catch(() => {}); });
      thumbBtn.addEventListener("mouseleave", () => { vid.pause(); });
    }

    thumbBtn.addEventListener("click", () => openClipModal(clip));
    inspectBtn.addEventListener("click", () => openClipModal(clip));
    gridEl.appendChild(card);
  }
}

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.collection = btn.dataset.collection;
    document.querySelectorAll(".filter-btn").forEach((b) => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    renderCatalog();
  });
});

searchInput.addEventListener("input", (e) => {
  state.query = e.target.value;
  renderCatalog();
});

document.getElementById("reset-filters-btn").addEventListener("click", () => {
  state.collection = "all";
  state.query = "";
  searchInput.value = "";
  document.querySelectorAll(".filter-btn").forEach((b) => {
    const active = b.dataset.collection === "all";
    b.classList.toggle("is-active", active);
    b.setAttribute("aria-pressed", String(active));
  });
  renderCatalog();
});

document.getElementById("toggle-all-motion").addEventListener("click", () => {
  document.querySelectorAll("video").forEach((v) => v.pause());
  heroToggle.textContent = "Play Preview";
  heroToggle.setAttribute("aria-pressed", "true");
});

// Clip Modal
const clipModal = document.getElementById("clip-modal");
const modalVideo = document.getElementById("modal-video");
const copyStatus = document.getElementById("copy-status");

function openClipModal(clip) {
  state.activeClip = clip;
  document.getElementById("modal-id").textContent = `${clip.id} · ${clip.file}.mp4`;
  document.getElementById("modal-title").textContent = clip.title;
  document.getElementById("modal-desc").textContent = clip.desc;
  document.getElementById("modal-specs").textContent =
    `1920x1080 MP4 (${clip.mp4Mb} MB) · 1280x720 WebM (${clip.webmKb} KB) · 24fps · 8.0s Continuous Loop · Silent`;
  copyStatus.textContent = "";

  modalVideo.poster = `./assets/posters/${clip.file}.webp`;
  modalVideo.src = `./assets/webm/${clip.file}.webm`;
  clipModal.showModal();
  if (!prefersReducedMotion) {
    modalVideo.play().catch(() => {});
  }
}

document.getElementById("close-modal-btn").addEventListener("click", () => {
  modalVideo.pause();
  clipModal.close();
});

clipModal.addEventListener("click", (e) => {
  if (e.target === clipModal) {
    modalVideo.pause();
    clipModal.close();
  }
});

document.getElementById("modal-buy-link").addEventListener("click", () => {
  modalVideo.pause();
  clipModal.close();
});

document.getElementById("copy-snippet-btn").addEventListener("click", async () => {
  if (!state.activeClip) return;
  const f = state.activeClip.file;
  const snippet = `<video autoplay loop muted playsinline preload="metadata" poster="/posters/${f}.webp" width="1280" height="720">\n  <source src="/webm/${f}.webm" type="video/webm" />\n  <source src="/mp4/${f}.mp4" type="video/mp4" />\n</video>`;
  try {
    await navigator.clipboard.writeText(snippet);
    copyStatus.textContent = `Copied HTML embed snippet for ${state.activeClip.id}.`;
  } catch {
    copyStatus.textContent = `Snippet ready: /webm/${f}.webm + /posters/${f}.webp`;
  }
});

// Pack Switcher
function updatePackUI(packKey) {
  state.pack = packKey;
  const p = PACKS[packKey];
  document.getElementById("license-title").textContent = p.title;
  document.getElementById("license-price").textContent = p.price;
  document.getElementById("license-summary").textContent = p.summary;
  document.getElementById("primary-checkout-btn").textContent = p.cta;

  const listEl = document.getElementById("license-features");
  listEl.innerHTML = p.features.map((item) => `<li>${item}</li>`).join("");

  document.querySelectorAll(".tier-btn").forEach((b) => {
    const active = b.dataset.pack === packKey;
    b.classList.toggle("is-active", active);
    b.setAttribute("aria-pressed", String(active));
  });
}

document.querySelectorAll(".tier-btn").forEach((btn) => {
  btn.addEventListener("click", () => updatePackUI(btn.dataset.pack));
});

// Checkout / Release Modal
const checkoutModal = document.getElementById("checkout-modal");
function openCheckoutModal(title, body, fileNote) {
  document.getElementById("checkout-modal-title").textContent = title;
  document.getElementById("checkout-modal-body").textContent = body;
  document.getElementById("checkout-modal-file").textContent = fileNote;
  checkoutModal.showModal();
}

document.getElementById("primary-checkout-btn").addEventListener("click", () => {
  const url = GUMROAD_URLS[state.pack];
  if (url) {
    window.open(url, "_blank", "noopener,noreferrer");
    return;
  }
  const p = PACKS[state.pack];
  openCheckoutModal(
    `${p.title} (${p.price})`,
    "Gumroad listing is staged locally and ready to connect once published.",
    p.artifact
  );
});

function openSampleModal() {
  window.open(GUMROAD_URLS.freeSample, "_blank", "noopener,noreferrer");
}

document.getElementById("open-sample-btn").addEventListener("click", openSampleModal);
document.getElementById("pricing-sample-btn").addEventListener("click", openSampleModal);
document.getElementById("close-checkout-btn").addEventListener("click", () => checkoutModal.close());
checkoutModal.addEventListener("click", (e) => {
  if (e.target === checkoutModal) checkoutModal.close();
});

// Custom Vault Brief Form
const briefForm = document.getElementById("custom-brief-form");
const feedbackEl = document.getElementById("form-feedback");

briefForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = briefForm.clientName.value.trim();
  const email = briefForm.clientEmail.value.trim();
  const palette = briefForm.brandPalette.value.trim();

  if (!name || !email || !email.includes("@") || !palette) {
    feedbackEl.hidden = false;
    feedbackEl.className = "form-feedback is-error";
    feedbackEl.textContent = "Please fill in your name, a valid work email, and your brand color or material notes.";
    return;
  }

  feedbackEl.hidden = false;
  feedbackEl.className = "form-feedback is-success";
  feedbackEl.innerHTML = `Brief prepared for ${name} (${email}). Submit your custom 20-loop order directly via <a href="https://fastwork.com/user/5our7o?tab=services" target="_blank" rel="noopener">Fastwork Studio</a>.`;
  briefForm.reset();
});

renderCatalog();
