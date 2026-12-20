import { PROJECTS, SKILL_CATEGORIES, CERTIFICATES, INSPECT_ITEMS } from "./data.js";
import { initHeroScene, createInspectViewport } from "./hero-scene.js";

document.addEventListener("DOMContentLoaded", () => {
  /* ------------------------------------------------------------------------
     0. HERO MONTAGE VIDEO & REDUCED MOTION HANDLING
     ------------------------------------------------------------------------ */
  const heroVideo = document.getElementById("hero-bg-video");
  if (heroVideo) {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      heroVideo.pause();
      heroVideo.hidden = true;
    } else {
      heroVideo.muted = true;
      heroVideo.play().catch(() => {
        // Fallback to static poster if autoplay is blocked
      });
    }
    heroVideo.addEventListener("error", () => {
      heroVideo.hidden = true;
    });
  }

  /* ------------------------------------------------------------------------
     1. NAVIGATION & MOBILE DRAWER
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll(".cs2-nav__link, .cs2-mobile-drawer__link"));
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");

  const setActiveNav = (sectionId) => {
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.section === sectionId);
    });
  };

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener("click", () => {
      const isOpen = !mobileDrawer.hidden;
      mobileDrawer.hidden = isOpen;
      mobileToggle.setAttribute("aria-expanded", String(!isOpen));
    });

    mobileDrawer.addEventListener("click", (e) => {
      if (e.target.matches("a")) {
        mobileDrawer.hidden = true;
        mobileToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  const sections = Array.from(document.querySelectorAll("main > section[id]"));
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveNav(entry.target.id);
        }
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );
  sections.forEach((sec) => sectionObserver.observe(sec));

  /* ------------------------------------------------------------------------
     2. PROJECTS: CS2 MAP-SELECTION & PROJECT INSPECTOR
     ------------------------------------------------------------------------ */
  const projectsGrid = document.getElementById("projects-grid");
  const projectInspector = document.getElementById("project-inspector");
  let selectedProjectId = PROJECTS[0].id;
  let selectedShotIndex = 0;

  const renderProjectInspector = () => {
    const project = PROJECTS.find((p) => p.id === selectedProjectId) || PROJECTS[0];
    const activeShot = project.screenshots[selectedShotIndex] || project.screenshots[0];

    projectInspector.innerHTML = `
      <div class="project-inspector__gallery">
        <div class="project-inspector__stage">
          <img
            src="${activeShot.src}"
            alt="${activeShot.label}"
            id="inspector-main-shot"
            loading="lazy"
          />
        </div>
        <div class="project-inspector__thumbs" role="list" aria-label="Project Screenshots">
          ${project.screenshots
            .map(
              (shot, idx) => `
            <button
              type="button"
              class="project-thumb-btn ${idx === selectedShotIndex ? "is-active" : ""}"
              data-shot-idx="${idx}"
              aria-label="View screenshot ${idx + 1}: ${shot.label}"
            >
              <img src="${shot.src}" alt="${shot.label}" loading="lazy" />
            </button>
          `
            )
            .join("")}
        </div>
        <span class="mono-label">${activeShot.label}</span>
      </div>

      <div class="project-inspector__info">
        <span class="hud-tag hud-tag--accent">${project.category}</span>
        <h3>${project.title}</h3>
        <p class="project-inspector__desc">${project.summary}</p>
        <ul class="project-inspector__list">
          ${project.highlights.map((item) => `<li>${item}</li>`).join("")}
        </ul>
        <div class="project-inspector__note">${project.note}</div>
        <div class="map-card__tags" style="margin-bottom: 18px;">
          ${project.tags.map((t) => `<span class="tech-chip">${t}</span>`).join("")}
        </div>
        <div class="project-inspector__actions">
          <a
            href="${project.repoUrl}"
            target="_blank"
            rel="noopener noreferrer"
            class="cs2-btn cs2-btn--primary"
          >
            VIEW REPOSITORY
          </a>
          <button type="button" class="cs2-btn cs2-btn--secondary" id="zoom-project-shot">
            EXPAND SCREENSHOT
          </button>
        </div>
      </div>
    `;

    projectInspector.querySelectorAll(".project-thumb-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedShotIndex = Number(btn.dataset.shotIdx);
        renderProjectInspector();
      });
    });

    const mainShotImg = document.getElementById("inspector-main-shot");
    const zoomBtn = document.getElementById("zoom-project-shot");
    const openShotLightbox = () =>
      openLightbox({
        title: project.shortTitle,
        subtitle: project.category,
        src: activeShot.src,
        alt: activeShot.label,
        desc: activeShot.label,
      });

    if (mainShotImg) mainShotImg.addEventListener("click", openShotLightbox);
    if (zoomBtn) zoomBtn.addEventListener("click", openShotLightbox);
  };

  const renderProjectsGrid = () => {
    projectsGrid.innerHTML = PROJECTS.map(
      (project) => `
      <button
        type="button"
        class="map-card ${project.id === selectedProjectId ? "is-selected" : ""}"
        data-project-id="${project.id}"
        aria-pressed="${project.id === selectedProjectId}"
      >
        <div class="map-card__visual">
          <img src="${project.mapBackdrop}" alt="${project.shortTitle} tactical backdrop" loading="lazy" />
          <span class="map-card__badge">${project.category}</span>
        </div>
        <div class="map-card__body">
          <h3 class="map-card__title">${project.shortTitle}</h3>
          <p class="map-card__desc">${project.summary}</p>
          <div class="map-card__tags">
            ${project.tags.slice(0, 4).map((t) => `<span class="tech-chip">${t}</span>`).join("")}
          </div>
        </div>
      </button>
    `
    ).join("");

    projectsGrid.querySelectorAll(".map-card").forEach((card) => {
      card.addEventListener("click", () => {
        selectedProjectId = card.dataset.projectId;
        selectedShotIndex = 0;
        renderProjectsGrid();
        renderProjectInspector();
      });
    });
  };

  renderProjectsGrid();
  renderProjectInspector();

  /* ------------------------------------------------------------------------
     3. SKILLS: CS2 INVENTORY / LOADOUT GRID
     ------------------------------------------------------------------------ */
  const invTabsEl = document.getElementById("inventory-tabs");
  const invGridEl = document.getElementById("inventory-grid");
  const invCountEl = document.getElementById("inventory-count");
  const invTitleEl = document.getElementById("inv-inspect-title");
  const invCatEl = document.getElementById("inv-inspect-cat");
  const invDescEl = document.getElementById("inv-inspect-desc");
  const invMetaEl = document.getElementById("inv-inspect-meta");

  const allSkills = SKILL_CATEGORIES.flatMap((cat) =>
    cat.items.map((item) => ({ ...item, category: cat.id }))
  );

  let activeCategory = "ALL";
  let selectedSkillName = allSkills[0].name;

  const updateSkillInspector = (skill) => {
    invTitleEl.textContent = skill.name;
    invCatEl.textContent = `CATEGORY // ${skill.category}`;
    invDescEl.textContent = skill.desc;
    invMetaEl.innerHTML = `<span class="tech-chip">VERIFIED SKILL</span><span class="tech-chip">${skill.category}</span>`;
  };

  const renderInventoryTabs = () => {
    const categories = ["ALL", ...SKILL_CATEGORIES.map((c) => c.id)];
    invTabsEl.innerHTML = categories
      .map(
        (cat) => `
      <button
        type="button"
        role="tab"
        class="inv-tab ${cat === activeCategory ? "is-active" : ""}"
        aria-selected="${cat === activeCategory}"
        data-cat="${cat}"
      >
        ${cat}
      </button>
    `
      )
      .join("");

    invTabsEl.querySelectorAll(".inv-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        activeCategory = tab.dataset.cat;
        renderInventoryTabs();
        renderInventoryGrid();
      });
    });
  };

  const renderInventoryGrid = () => {
    const filtered =
      activeCategory === "ALL"
        ? allSkills
        : allSkills.filter((s) => s.category === activeCategory);

    invCountEl.textContent = `${filtered.length} ITEMS`;

    invGridEl.innerHTML = filtered
      .map(
        (skill) => `
      <button
        type="button"
        class="inv-slot ${skill.name === selectedSkillName ? "is-selected" : ""}"
        data-skill="${skill.name}"
      >
        <span class="inv-slot__cat">${skill.category}</span>
        <span class="inv-slot__name">${skill.name}</span>
      </button>
    `
      )
      .join("");

    invGridEl.querySelectorAll(".inv-slot").forEach((slot) => {
      const selectSkill = () => {
        selectedSkillName = slot.dataset.skill;
        const found = allSkills.find((s) => s.name === selectedSkillName);
        if (found) updateSkillInspector(found);
        invGridEl.querySelectorAll(".inv-slot").forEach((el) => {
          el.classList.toggle("is-selected", el.dataset.skill === selectedSkillName);
        });
      };
      slot.addEventListener("click", selectSkill);
      slot.addEventListener("focus", selectSkill);
    });
  };

  renderInventoryTabs();
  renderInventoryGrid();
  updateSkillInspector(allSkills[0]);

  /* ------------------------------------------------------------------------
     4. CERTIFICATES & ACHIEVEMENTS + LIGHTBOX MODAL
     ------------------------------------------------------------------------ */
  const certsGrid = document.getElementById("certificates-grid");
  const lightboxModal = document.getElementById("lightbox-modal");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxSubtitle = document.getElementById("lightbox-subtitle");
  const lightboxImg = document.getElementById("lightbox-image");
  const lightboxDesc = document.getElementById("lightbox-desc");
  const lightboxStage = document.getElementById("lightbox-stage");
  const lightboxZoomBtn = document.getElementById("lightbox-zoom-toggle");

  function openLightbox({ title, subtitle, src, alt, desc }) {
    lightboxTitle.textContent = title;
    lightboxSubtitle.textContent = subtitle;
    lightboxImg.src = src;
    lightboxImg.alt = alt || title;
    lightboxDesc.textContent = desc;
    lightboxStage.classList.remove("is-zoomed");
    lightboxModal.hidden = false;
  }

  function closeLightbox() {
    lightboxModal.hidden = true;
    lightboxStage.classList.remove("is-zoomed");
  }

  if (lightboxZoomBtn) {
    lightboxZoomBtn.addEventListener("click", () => {
      lightboxStage.classList.toggle("is-zoomed");
    });
  }

  document.querySelectorAll("[data-close-lightbox]").forEach((el) => {
    el.addEventListener("click", closeLightbox);
  });

  certsGrid.innerHTML = CERTIFICATES.map(
    (cert) => `
    <button type="button" class="medal-card" data-cert-id="${cert.id}">
      <div class="medal-card__thumb">
        <img src="${cert.image}" alt="${cert.title}" loading="lazy" />
      </div>
      <div class="medal-card__body">
        <span class="hud-tag hud-tag--accent">${cert.badge}</span>
        <h3 class="medal-card__title">${cert.title}</h3>
        <p class="medal-card__desc">${cert.subtitle}</p>
      </div>
    </button>
  `
  ).join("");

  certsGrid.querySelectorAll(".medal-card").forEach((card) => {
    card.addEventListener("click", () => {
      const cert = CERTIFICATES.find((c) => c.id === card.dataset.certId);
      if (cert) {
        openLightbox({
          title: cert.title,
          subtitle: `${cert.subtitle} // ${cert.badge}`,
          src: cert.image,
          alt: cert.title,
          desc: cert.desc,
        });
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. 3D ITEM INSPECTION MODAL & HERO LOADOUT SELECTOR
     ------------------------------------------------------------------------ */
  const inspectModal = document.getElementById("item-inspect-modal");
  const inspectCanvas = document.getElementById("inspect-3d-canvas");
  const inspectLoadingOverlay = document.getElementById("inspect-loading-overlay");
  const inspectTitle = document.getElementById("inspect-modal-title");
  const inspectCat = document.getElementById("inspect-modal-category");
  const inspectDesc = document.getElementById("inspect-modal-desc");
  const inspectSpecs = document.getElementById("inspect-modal-specs");
  const inspectSwitcher = document.getElementById("modal-item-switcher");
  const inspectCta = document.getElementById("inspect-modal-cta");
  const inspectResetBtn = document.getElementById("inspect-reset-camera");

  const inspectViewport = createInspectViewport(inspectCanvas, inspectLoadingOverlay);

  const openInspectModal = (itemId = "sas-agent") => {
    const item = INSPECT_ITEMS.find((i) => i.id === itemId) || INSPECT_ITEMS[0];
    inspectTitle.textContent = item.name;
    inspectCat.textContent = item.category;
    inspectDesc.textContent = item.desc;
    inspectSpecs.innerHTML = item.specs
      .map(
        (s) => `
      <div class="inspect-spec-box">
        <span class="mono-label">${s.label}</span>
        <strong>${s.value}</strong>
      </div>
    `
      )
      .join("");

    inspectSwitcher.innerHTML = INSPECT_ITEMS.map(
      (it) => `
      <button
        type="button"
        class="quick-item-chip ${it.id === item.id ? "is-active" : ""}"
        data-switch-item="${it.id}"
      >
        ${it.shortName}
      </button>
    `
    ).join("");

    inspectSwitcher.querySelectorAll("[data-switch-item]").forEach((btn) => {
      btn.addEventListener("click", () => openInspectModal(btn.dataset.switchItem));
    });

    if (item.ctaLabel && item.ctaTarget) {
      inspectCta.innerHTML = `<a href="${item.ctaTarget}" class="cs2-btn cs2-btn--primary" id="inspect-cta-link">${item.ctaLabel}</a>`;
      document.getElementById("inspect-cta-link").addEventListener("click", closeInspectModal);
    } else {
      inspectCta.innerHTML = "";
    }

    inspectModal.hidden = false;
    if (inspectViewport) {
      inspectViewport.start();
      inspectViewport.setItem(item.id);
    }
  };

  const closeInspectModal = () => {
    inspectModal.hidden = true;
    if (inspectViewport) inspectViewport.stop();
  };

  document.querySelectorAll("[data-close-inspect]").forEach((el) => {
    el.addEventListener("click", closeInspectModal);
  });

  if (inspectResetBtn && inspectViewport) {
    inspectResetBtn.addEventListener("click", () => inspectViewport.resetCamera());
  }

  // Hero 4-Item Loadout Selector
  const heroLoadoutCat = document.getElementById("hero-loadout-cat");
  const heroLoadoutTitle = document.getElementById("hero-loadout-title");
  const heroLoadoutDesc = document.getElementById("hero-loadout-desc");
  const inspectSelectedBtn = document.getElementById("inspect-selected-loadout");
  const loadoutButtons = Array.from(document.querySelectorAll("[data-loadout-item]"));
  let activeLoadoutId = "sas-agent";

  loadoutButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeLoadoutId = btn.dataset.loadoutItem;
      const item = INSPECT_ITEMS.find((i) => i.id === activeLoadoutId) || INSPECT_ITEMS[0];
      loadoutButtons.forEach((b) => b.classList.toggle("is-active", b.dataset.loadoutItem === activeLoadoutId));
      if (heroLoadoutCat) heroLoadoutCat.textContent = item.category;
      if (heroLoadoutTitle) heroLoadoutTitle.textContent = item.name.toUpperCase();
      if (heroLoadoutDesc) heroLoadoutDesc.textContent = item.desc;
      // Open dedicated 3D inspection view immediately for non-hero collectibles
      if (activeLoadoutId !== "sas-agent") {
        openInspectModal(activeLoadoutId);
      }
    });
  });

  if (inspectSelectedBtn) {
    inspectSelectedBtn.addEventListener("click", () => openInspectModal(activeLoadoutId));
  }

  /* ------------------------------------------------------------------------
     5B. CS2 FRIENDS CONNECT MODAL
     ------------------------------------------------------------------------ */
  const connectModal = document.getElementById("cs2-connect-modal");
  const openConnectBtn = document.getElementById("open-connect-modal-btn");
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const connectEmailInput = document.getElementById("connect-email-input");
  const connectCopyCheck = document.getElementById("connect-copy-check");
  const connectCopyFeedback = document.getElementById("connect-copy-feedback");

  const openConnectModal = () => {
    if (!connectModal) return;
    if (connectCopyCheck) connectCopyCheck.classList.remove("is-copied");
    if (connectCopyFeedback) connectCopyFeedback.textContent = "";
    connectModal.hidden = false;
  };

  const closeConnectModal = () => {
    if (!connectModal) return;
    connectModal.hidden = true;
  };

  if (openConnectBtn) {
    openConnectBtn.addEventListener("click", openConnectModal);
  }

  document.querySelectorAll("[data-close-connect]").forEach((el) => {
    el.addEventListener("click", closeConnectModal);
  });

  if (copyEmailBtn && connectEmailInput) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = connectEmailInput.value;
      try {
        await navigator.clipboard.writeText(email);
      } catch {
        connectEmailInput.select();
        document.execCommand("copy");
      }
      if (connectCopyCheck) connectCopyCheck.classList.add("is-copied");
      if (connectCopyFeedback) connectCopyFeedback.textContent = "COPIED TO CLIPBOARD: munjchinmay@gmail.com";
    });
  }

  // Global ESC key closes open modals
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!inspectModal.hidden) closeInspectModal();
      if (!lightboxModal.hidden) closeLightbox();
      if (connectModal && !connectModal.hidden) closeConnectModal();
    }
  });

  /* ------------------------------------------------------------------------
     6. HERO 3D SAS BLUE AGENT INITIALIZATION
     ------------------------------------------------------------------------ */
  initHeroScene({
    canvas: document.getElementById("hero-3d-canvas"),
    fallbackEl: document.getElementById("hero-webgl-fallback"),
    loadingOverlay: document.getElementById("hero-loading-overlay"),
    loadingFill: document.getElementById("hero-loading-fill"),
    loadingPct: document.getElementById("hero-loading-pct"),
    resetBtn: document.getElementById("reset-agent-view"),
    toggleRotateBtn: document.getElementById("toggle-auto-rotate"),
  });

  const params = new URLSearchParams(window.location.search);
  const inspectParam = params.get("inspect");
  if (inspectParam && INSPECT_ITEMS.some((i) => i.id === inspectParam)) {
    openInspectModal(inspectParam);
  }
  const sectionParam = params.get("section");
  if (sectionParam) {
    document.getElementById(sectionParam)?.scrollIntoView({ behavior: "instant" });
  }
  if (params.get("connect") === "1") {
    openConnectModal();
  }
});
