// NOXGATE — noxgate.gg client behavior
// 1. One-switch Steam Wishlist CTA upgrade + lite YouTube Devlog embed.
// 2. Ambient hero & viewport-gated silent video loops with WCAG 2.2.2 Pause/Play control.
// 3. Interactive 4-World Explorer + accessible Day <-> Midnight native range slider.
// 4. Prism Owl Live Unity 6 <-> 25-Bone Blender Rig toggle + biome bestiary filter.
// 5. Native <dialog closedby="any"> screenshot lightbox with Safari fallback.

const STEAM_APP_URL = ""; // Flip to Steam store URL once Valve review clears!
const TRAILER_YOUTUBE_ID = "vAaQD_kfP8o"; // Official Gameplay Trailer | Build for Midnight
const NOTIFY_ENDPOINT = ""; // Optional: drop a Formspree / Buttondown / Worker POST URL here; falls back to mailto:hello@noxgate.gg when empty.

(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let motionPausedByUser = prefersReducedMotion.matches;

  // 1) Optional one-switch Steam Wishlist CTA activation
  if (STEAM_APP_URL) {
    document.querySelectorAll("[data-steam-cta]").forEach((el) => {
      el.setAttribute("href", STEAM_APP_URL);
      el.textContent = el.classList.contains("btn-sm") ? "Wishlist on Steam" : "Wishlist Noxgate on Steam";
    });
  }

  // 2) Lite YouTube embed (zero YouTube scripts loaded until clicked)
  if (TRAILER_YOUTUBE_ID) {
    const ctaWrap = document.getElementById("video-cta-wrap");
    const stage = document.getElementById("video-stage");
    if (ctaWrap && stage) {
      ctaWrap.innerHTML = "";
      const playBtn = document.createElement("button");
      playBtn.type = "button";
      playBtn.className = "btn btn-primary";
      playBtn.textContent = "Play Official Trailer";
      playBtn.addEventListener("click", () => {
        const iframe = document.createElement("iframe");
        iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(TRAILER_YOUTUBE_ID)}?autoplay=1&rel=0`;
        iframe.title = "NOXGATE — Official Gameplay Trailer | Build for Midnight";
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        iframe.allowFullscreen = true;
        stage.innerHTML = "";
        stage.appendChild(iframe);
      });
      ctaWrap.appendChild(playBtn);
    }
  }

  // 3) Hero ambient video + viewport-gated silent loops + WCAG 2.2.2 Pause/Play button
  const heroVideo = document.getElementById("hero-video");
  const motionToggle = document.getElementById("hero-motion-toggle");
  const viewportVideos = Array.from(document.querySelectorAll("video.viewport-video"));
  const visibleVideos = new Set();

  function safePlay(vid) {
    if (!vid || motionPausedByUser) return;
    const p = vid.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  }

  function syncMotionState() {
    if (heroVideo) {
      if (motionPausedByUser) {
        heroVideo.pause();
        heroVideo.classList.remove("is-playing");
      } else {
        safePlay(heroVideo);
      }
    }
    viewportVideos.forEach((vid) => {
      if (motionPausedByUser || !visibleVideos.has(vid)) {
        vid.pause();
      } else {
        safePlay(vid);
      }
    });
    if (motionToggle) {
      motionToggle.textContent = motionPausedByUser ? "Play motion" : "Pause motion";
      motionToggle.setAttribute("aria-label", motionPausedByUser ? "Play background and showcase videos" : "Pause background and showcase videos");
    }
  }

  if (heroVideo) {
    heroVideo.addEventListener("playing", () => {
      if (!motionPausedByUser) heroVideo.classList.add("is-playing");
    });
  }

  if (motionToggle) {
    motionToggle.addEventListener("click", () => {
      motionPausedByUser = !motionPausedByUser;
      syncMotionState();
    });
  }

  if ("IntersectionObserver" in window && viewportVideos.length) {
    const vidObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const vid = entry.target;
          if (entry.isIntersecting) {
            visibleVideos.add(vid);
            safePlay(vid);
          } else {
            visibleVideos.delete(vid);
            vid.pause();
          }
        });
      },
      { rootMargin: "120px 0px", threshold: 0.15 }
    );
    viewportVideos.forEach((vid) => vidObserver.observe(vid));
  }

  prefersReducedMotion.addEventListener("change", (ev) => {
    motionPausedByUser = ev.matches;
    syncMotionState();
  });
  syncMotionState();

  // 4) Interactive 4-World Explorer + Day <-> Midnight Comparison Slider
  const WORLD_DATA = {
    fungal: {
      name: "Fungal Frontier",
      badge: "Bioluminescent Canopy",
      tagClass: "threat-tag threat-tag-violet",
      threats: "Native Threats: Spore Swarmers, Wall Sappers, Mushroom Lords & Spore Titans",
      desc: "Towering bioluminescent mushroom groves, glowing turquoise canyon cascades, and pulsing mycelial veins that light up the frontier floor once nightfall hits.",
      cta: "Inspect Fungal Creatures ↓",
      dayAlt: "Fungal Frontier colony at noon (12:00) in Unity 6",
      nightAlt: "Fungal Frontier colony at midnight (21:00) in Unity 6 with glowing mycelial veins and spotlights",
    },
    ice: {
      name: "Frozen Expanse",
      badge: "Glacial Frontier",
      tagClass: "threat-tag threat-tag-cyan",
      threats: "Native Threats: Prism Owls & Ice Lords (more species in development)",
      desc: "Wind-sculpted snowfields and cracked glacial rivers where habitat warmth, power grid discipline, and overlapping spotlight arcs decide who sees dawn.",
      cta: "Inspect Ice Creatures ↓",
      dayAlt: "Frozen Expanse colony at noon (12:00) in Unity 6",
      nightAlt: "Frozen Expanse colony at midnight (21:00) in Unity 6 with sweeping spotlights and moonlit snow",
    },
    lava: {
      name: "Volcanic Basin",
      badge: "Molten Faultlines",
      tagClass: "threat-tag threat-tag-coral",
      threats: "Native Threats: Magma Beasts & Kilnbacks (more species in development)",
      desc: "Branching magma fissures and jagged basalt crags—high geothermal energy potential paired with searing volcanic night raids that ignite the dark.",
      cta: "Inspect Lava Creatures ↓",
      dayAlt: "Volcanic Basin colony at noon (12:00) in Unity 6",
      nightAlt: "Volcanic Basin colony at midnight (21:00) in Unity 6 with glowing magma rivers and turret spotlights",
    },
    swamp: {
      name: "Mire Delta",
      badge: "Bioluminescent Marsh",
      tagClass: "threat-tag threat-tag-green",
      threats: "Native Threats: Wading Cathedral Swamp Lords & marsh ambushers",
      desc: "Reflective wetland banks and dense stilt-tree groves turning into an emerald-lit nocturnal labyrinth that rewards smart chokepoint defense.",
      cta: "Inspect Swamp Creatures ↓",
      dayAlt: "Mire Delta colony at noon (12:00) in Unity 6",
      nightAlt: "Mire Delta colony at midnight (21:00) in Unity 6 with glowing domes and emerald night lighting",
    },
  };

  const worldsSection = document.getElementById("worlds");
  const worldTabs = Array.from(document.querySelectorAll(".world-tab"));
  const worldStageShell = document.getElementById("world-stage-shell");
  const compareStage = document.getElementById("compare-stage");
  const compareRange = document.getElementById("day-night-range");
  const dayWebp = document.getElementById("compare-day-webp");
  const dayImg = document.getElementById("compare-day-img");
  const nightWebp = document.getElementById("compare-night-webp");
  const nightImg = document.getElementById("compare-night-img");
  const worldNameEl = document.getElementById("world-active-name");
  const worldBadgeEl = document.getElementById("world-active-badge");
  const worldThreatsEl = document.getElementById("world-active-threats");
  const worldDescEl = document.getElementById("world-active-desc");
  const worldJumpBtn = document.getElementById("world-inspect-fauna");

  function syncSplitSlider() {
    if (!compareStage || !compareRange) return;
    const val = Number(compareRange.value);
    compareStage.style.setProperty("--split", `${val}%`);
    compareRange.setAttribute("aria-valuetext", `${val}% daylight, ${100 - val}% midnight`);
  }

  if (compareRange) {
    syncSplitSlider();
    compareRange.addEventListener("input", syncSplitSlider);
  }

  function selectWorld(worldKey, moveFocus = false) {
    const info = WORLD_DATA[worldKey];
    if (!info || !worldsSection) return;
    worldsSection.setAttribute("data-active-world", worldKey);

    worldTabs.forEach((tab) => {
      const selected = tab.getAttribute("data-world") === worldKey;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && moveFocus) tab.focus();
      if (selected && worldStageShell) {
        worldStageShell.setAttribute("aria-labelledby", tab.id);
      }
    });

    if (dayWebp && dayImg) {
      dayWebp.setAttribute("srcset", `assets/compare-${worldKey}-day.webp`);
      dayImg.setAttribute("src", `assets/compare-${worldKey}-day.jpg`);
      dayImg.setAttribute("alt", info.dayAlt);
    }
    if (nightWebp && nightImg) {
      nightWebp.setAttribute("srcset", `assets/compare-${worldKey}-night.webp`);
      nightImg.setAttribute("src", `assets/compare-${worldKey}-night.jpg`);
      nightImg.setAttribute("alt", info.nightAlt);
    }
    if (worldNameEl) worldNameEl.textContent = info.name;
    if (worldBadgeEl) {
      worldBadgeEl.textContent = info.badge;
      worldBadgeEl.className = info.tagClass;
    }
    if (worldThreatsEl) worldThreatsEl.textContent = info.threats;
    if (worldDescEl) worldDescEl.textContent = info.desc;
    if (worldJumpBtn) {
      worldJumpBtn.textContent = info.cta;
      worldJumpBtn.setAttribute("data-jump-biome", worldKey);
    }
  }

  worldTabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => selectWorld(tab.getAttribute("data-world")));
    tab.addEventListener("keydown", (e) => {
      let next = null;
      if (e.key === "ArrowRight") next = (idx + 1) % worldTabs.length;
      else if (e.key === "ArrowLeft") next = (idx - 1 + worldTabs.length) % worldTabs.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = worldTabs.length - 1;
      if (next !== null) {
        e.preventDefault();
        selectWorld(worldTabs[next].getAttribute("data-world"), true);
      }
    });
  });

  // 5) Prism Owl Live Unity 6 <-> 25-Bone Blender Rig Mode Toggle
  const owlVideo = document.getElementById("prism-owl-video");
  const owlModeBtns = Array.from(document.querySelectorAll("[data-owl-mode]"));
  const owlModeTag = document.getElementById("owl-mode-tag");
  const owlModeCopy = document.getElementById("owl-mode-copy");
  const owlRigLegend = document.getElementById("owl-rig-legend");

  const OWL_MODES = {
    unity: {
      src: "assets/video/loop-prism-owl.mp4",
      poster: "assets/creature-prism-owl.jpg",
      tag: "Frozen Expanse · Live Unity 6",
      copy: "An iridescent glacial predator animated frame-by-frame against real owl wildlife footage. It mirrors its first attacker—hold fire, close the gap, or break line of sight before its facial disc flashes back.",
      showLegend: false,
    },
    rig: {
      src: "assets/video/loop-prism-owl-rig.mp4",
      poster: "assets/creature-prism-owl-rig.jpg",
      tag: "Blender 5.2 · 25-Bone X-Ray Rig",
      copy: "Under the iridescent plumage, twenty-five custom bones drive the wing primaries, coverts, tail fans, and 4-bone talon tuck—verified across 7 synchronized cameras in our automated Motion Lab.",
      showLegend: true,
    },
  };

  owlModeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.getAttribute("data-owl-mode");
      const cfg = OWL_MODES[mode];
      if (!cfg || !owlVideo) return;

      owlModeBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      const source = owlVideo.querySelector("source");
      if (source) source.setAttribute("src", cfg.src);
      owlVideo.setAttribute("poster", cfg.poster);
      owlVideo.load();
      safePlay(owlVideo);

      if (owlModeTag) owlModeTag.textContent = cfg.tag;
      if (owlModeCopy) owlModeCopy.textContent = cfg.copy;
      if (owlRigLegend) owlRigLegend.hidden = !cfg.showLegend;
    });
  });

  // 6) Interactive Biome Bestiary Filter + Jump from 4-World Explorer
  const filterBtns = Array.from(document.querySelectorAll("[data-biome-filter]"));
  const creatureCards = Array.from(document.querySelectorAll("#creatures-grid .creature-card"));
  const filterStatus = document.getElementById("filter-status");
  const BIOME_NAMES = {
    all: "all 4 worlds",
    fungal: "Fungal Frontier",
    ice: "Frozen Expanse",
    lava: "Volcanic Basin",
    swamp: "Mire Delta",
  };

  function applyBiomeFilter(biome) {
    let shown = 0;
    filterBtns.forEach((btn) => {
      const active = btn.getAttribute("data-biome-filter") === biome;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    creatureCards.forEach((card) => {
      const match = biome === "all" || card.getAttribute("data-biome") === biome;
      card.hidden = !match;
      if (match) shown++;
    });
    if (filterStatus) {
      const noun = shown === 1 ? "live Unity 6 creature" : "live Unity 6 creatures";
      filterStatus.textContent = `Showing ${shown} ${noun} in ${BIOME_NAMES[biome] || biome}`;
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => applyBiomeFilter(btn.getAttribute("data-biome-filter")));
  });

  if (worldJumpBtn) {
    worldJumpBtn.addEventListener("click", () => {
      const targetBiome = worldJumpBtn.getAttribute("data-jump-biome") || "all";
      applyBiomeFilter(targetBiome);
      const threatsEl = document.getElementById("threats");
      if (threatsEl) threatsEl.scrollIntoView({ behavior: prefersReducedMotion.matches ? "auto" : "smooth" });
    });
  }

  // 7) Accessible Notify-Me Form (:user-invalid + ARIA sync + fallback) & Press Email Copy
  const notifyForm = document.getElementById("notify-form");
  const notifyEmail = document.getElementById("notify-email");
  const notifyStatus = document.getElementById("notify-status");
  const notifySubmit = document.getElementById("notify-submit");
  const notifyCompany = document.getElementById("notify-company");
  const copyPressBtn = document.getElementById("copy-press-email");
  const copyStatus = document.getElementById("copy-email-status");

  if (notifyForm && notifyEmail) {
    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
      else el.removeAttribute("aria-describedby");
    };

    const announcer = document.createElement("div");
    announcer.setAttribute("aria-live", "polite");
    announcer.classList.add("visually-hidden");
    document.body.append(announcer);
    let announceTimer;
    let announcedField;

    const spokenText = (node) => {
      const copy = node.cloneNode(true);
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => {
        n.replaceWith(`${n.getAttribute("aria-label")}: `);
      });
      return copy.textContent.replace(/\s+/g, " ").trim();
    };

    const announceError = (el) => {
      const error = document.getElementById(el.dataset.error);
      if (!error) return;
      const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : "";
      clearTimeout(announceTimer);
      announcer.textContent = "";
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = label + spokenText(error);
      }, 500);
    };

    const supportsUserInvalid = typeof CSS !== "undefined" && CSS.supports("selector(:user-invalid)");
    const dirtyState = new WeakMap();
    const flagged = new WeakSet();
    const announced = new WeakSet();

    const syncFieldAria = (el, announce = false) => {
      if (!el.matches?.("input, select, textarea")) return;
      const invalid = supportsUserInvalid
        ? el.matches(":user-invalid")
        : el.classList.contains("user-invalid-fallback");
      const field = el.closest(".field");
      if (invalid) {
        if (announce && !announced.has(el)) {
          announceError(el);
          announced.add(el);
        }
        el.setAttribute("aria-invalid", "true");
        if (field) field.classList.add("is-invalid");
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute("aria-invalid") !== "true") {
        el.setAttribute("aria-invalid", "false");
        if (field) field.classList.remove("is-invalid");
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedField === el) {
          clearTimeout(announceTimer);
          announcer.textContent = "";
        }
      }
    };

    notifyEmail.setAttribute("aria-invalid", "false");

    notifyEmail.addEventListener("blur", () => {
      if (!supportsUserInvalid) {
        const st = dirtyState.get(notifyEmail) || { interacted: false, blurred: false };
        st.blurred = true;
        dirtyState.set(notifyEmail, st);
        if (st.interacted) {
          notifyEmail.classList.toggle("user-invalid-fallback", !notifyEmail.validity.valid);
          notifyEmail.classList.toggle("user-valid-fallback", notifyEmail.validity.valid);
        }
      }
      syncFieldAria(notifyEmail, true);
    });

    notifyEmail.addEventListener("input", () => {
      if (!supportsUserInvalid) {
        const st = dirtyState.get(notifyEmail) || { interacted: false, blurred: false };
        st.interacted = true;
        dirtyState.set(notifyEmail, st);
        if (st.blurred) {
          notifyEmail.classList.toggle("user-invalid-fallback", !notifyEmail.validity.valid);
          notifyEmail.classList.toggle("user-valid-fallback", notifyEmail.validity.valid);
        }
      }
      if (notifyEmail.hasAttribute("aria-invalid")) syncFieldAria(notifyEmail, false);
    });

    notifyEmail.addEventListener("invalid", () => {
      if (!supportsUserInvalid) {
        dirtyState.set(notifyEmail, { interacted: true, blurred: true });
        notifyEmail.classList.add("user-invalid-fallback");
        notifyEmail.classList.remove("user-valid-fallback");
      }
      announced.add(notifyEmail);
      syncFieldAria(notifyEmail, false);
    });

    notifyForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (notifyCompany && notifyCompany.value.trim() !== "") return;
      if (!notifyEmail.checkValidity()) {
        notifyEmail.focus();
        syncFieldAria(notifyEmail, false);
        return;
      }

      const email = notifyEmail.value.trim();
      if (NOTIFY_ENDPOINT) {
        if (notifySubmit) notifySubmit.disabled = true;
        if (notifyStatus) notifyStatus.textContent = "Subscribing...";
        try {
          const resp = await fetch(NOTIFY_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({ email, source: "noxgate.gg" }),
          });
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
          if (notifyStatus) notifyStatus.textContent = "You're on the list for Steam launch & demo alerts.";
          notifyForm.reset();
          syncFieldAria(notifyEmail, false);
        } catch {
          if (notifyStatus) {
            notifyStatus.textContent = "Couldn't reach signup server—email hello@noxgate.gg directly to join the list.";
          }
        } finally {
          if (notifySubmit) notifySubmit.disabled = false;
        }
        return;
      }

      const subject = encodeURIComponent("Noxgate Steam & Playtest Alerts");
      const body = encodeURIComponent(`Please notify me when the Noxgate Steam page and demo playtests open.\n\nEmail: ${email}`);
      window.location.href = `mailto:hello@noxgate.gg?subject=${subject}&body=${body}`;
      if (notifyStatus) {
        notifyStatus.textContent = `Opening your mail app to send ${email} to hello@noxgate.gg (or email hello@noxgate.gg directly).`;
      }
    });
  }

  if (copyPressBtn) {
    copyPressBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("hello@noxgate.gg");
        if (copyStatus) copyStatus.textContent = "Copied hello@noxgate.gg to clipboard.";
      } catch {
        if (copyStatus) copyStatus.textContent = "Press email: hello@noxgate.gg";
      }
    });
  }

  // 8) Native <dialog closedby="any"> Screenshot Lightbox with Safari fallback
  const dialog = document.getElementById("lightbox");
  const imgEl = document.getElementById("lightbox-img");
  const webpEl = document.getElementById("lightbox-webp");
  const captionEl = document.getElementById("lightbox-caption");

  if (!dialog || !imgEl || !webpEl || !captionEl) return;

  const triggers = document.querySelectorAll("[data-lightbox-src]");
  let lastTrigger = null;

  triggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const src = btn.getAttribute("data-lightbox-src");
      const webp = btn.getAttribute("data-lightbox-webp") || "";
      const title = btn.getAttribute("data-lightbox-title") || "";

      lastTrigger = btn;
      webpEl.setAttribute("srcset", webp);
      imgEl.setAttribute("src", src);
      imgEl.setAttribute("alt", title);
      captionEl.textContent = title;
      dialog.showModal();
    });
  });

  dialog.addEventListener("close", () => {
    if (lastTrigger instanceof HTMLElement) {
      lastTrigger.focus();
    }
  });

  if (!("closedBy" in HTMLDialogElement.prototype)) {
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    });
  }
})();
