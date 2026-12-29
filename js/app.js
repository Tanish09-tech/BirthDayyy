/* ==========================================================================
   ROMANTIC 5-PAGE BIRTHDAY WEBSITE — APPLICATION LOGIC
   Handles:
   - Smooth instant SPA navigation between the 5 chapters (+ URL hash sync)
   - Rendering content cleanly from js/config.js
   - Graceful photo placeholder fallback (zero broken image icons)
   - Interactive Page 1 envelope flap opening
   - Page 3 full-screen Polaroid lightbox with keyboard & button navigation
   - Page 5 interactive candle blowout, smoke wisps, confetti burst & letter reveal
   - Gentle ambient floating rose petals & golden fairy sparkles
   ========================================================================== */

(function () {
  "use strict";

  const config = window.BIRTHDAY_CONFIG;
  const totalPages = config.chapters.length;
  let currentPage = 1;
  let highestVisited = 1;
  let isTransitioning = false;
  let candlesBlown = false;
  let activeLightboxIndex = 0;

  // Small inline SVG icons (keeps the site 100% self-contained)
  const ICONS = {
    photo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M21 15l-4.5-4.5a1.5 1.5 0 0 0-2.1 0L7 18"/></svg>`,
    camera: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5A2 2 0 0 1 6 6.5h2.2l1.3-2h5l1.3 2H18a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8.5z"/><circle cx="12" cy="12.5" r="3.2"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20.6C11.4 20.1 4 14.3 4 8.9 4 6 6.3 3.8 9 3.8c1.6 0 2.5.8 3 1.7.5-.9 1.4-1.7 3-1.7 2.7 0 5 2.2 5 5.1 0 5.4-7.4 11.2-8 11.7z"/></svg>`,
    sparkle: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.1 6.2L20 10.5l-5.9 2.3L12 19l-2.1-6.2L4 10.5l5.9-2.3L12 2z"/></svg>`,
    coffee: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a3 3 0 0 1 0 6h-1"/><path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8z"/><path d="M8 3v2M12 3v2"/></svg>`,
    compass: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="15.5 8.5 13.4 13.4 8.5 15.5 10.6 10.6 15.5 8.5" fill="currentColor" stroke="none"/></svg>`,
    "heart-gold": `<svg viewBox="0 0 24 24" fill="#D4AF6A"><path d="M12 20.6C11.4 20.1 4 14.3 4 8.9 4 6 6.3 3.8 9 3.8c1.6 0 2.5.8 3 1.7.5-.9 1.4-1.7 3-1.7 2.7 0 5 2.2 5 5.1 0 5.4-7.4 11.2-8 11.7z"/></svg>`,
    smile: `<svg viewBox="0 0 24 24" fill="none" stroke="#C47D88" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="#FBE8EB" fill-opacity="0.65"/><path d="M8.5 14.2c1 1.6 2.2 2.3 3.5 2.3s2.5-.7 3.5-2.3"/><circle cx="9.2" cy="10" r="0.9" fill="#C47D88" stroke="none"/><circle cx="14.8" cy="10" r="0.9" fill="#C47D88" stroke="none"/></svg>`,
    chat: `<svg viewBox="0 0 24 24" fill="none" stroke="#C47D88" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h7A2.5 2.5 0 0 1 16 6.5v4a2.5 2.5 0 0 1-2.5 2.5H9l-3.5 3v-3H6.5A2.5 2.5 0 0 1 4 10.5v-4z" fill="#FBE8EB"/><path d="M16 9h1.5A2.5 2.5 0 0 1 20 11.5v4a2.5 2.5 0 0 1-2.5 2.5H17v2.5L14 18h-2.5a2.5 2.5 0 0 1-2.2-1.3"/></svg>`,
    "home-heart": `<svg viewBox="0 0 24 24" fill="none" stroke="#B66B78" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 11.2L12 4l8.5 7.2V19a1.8 1.8 0 0 1-1.8 1.8H5.3A1.8 1.8 0 0 1 3.5 19v-7.8z" fill="#FBE8EB" fill-opacity="0.7"/><path d="M12 16.5s-3-1.9-3-3.9a1.7 1.7 0 0 1 3-1 1.7 1.7 0 0 1 3 1c0 2-3 3.9-3 3.9z" fill="#C47D88" stroke="none"/></svg>`,
    paperclip: `<svg viewBox="0 0 28 52" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M18 14v24a7 7 0 0 1-14 0V12a10 10 0 0 1 20 0v26a4 4 0 0 1-8 0V16"/></svg>`,
    cornerRose: `<svg viewBox="0 0 90 90" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M32 18C48 10 64 16 70 30C52 32 38 28 32 18Z" fill="#9EB095" fill-opacity="0.65"/><path d="M18 32C10 48 16 64 30 70C32 52 28 38 18 32Z" fill="#A6B99E" fill-opacity="0.62"/><circle cx="24" cy="24" r="16" fill="#F4CAD1"/><path d="M14 23C14 14 24 10 32 15C38 19 37 30 29 34C21 38 14 31 14 23Z" fill="#E6ABB6"/><path d="M19 23C20 17 26 16 29 21C31 25 27 29 22 29C19 29 18 26 19 23Z" fill="#C97F8C"/><circle cx="44" cy="14" r="7" fill="#F8DADF"/><circle cx="44" cy="14" r="3.4" fill="#DDA0AC"/><circle cx="14" cy="46" r="6.5" fill="#F8DADF"/><circle cx="14" cy="46" r="3.2" fill="#DDA0AC"/><circle cx="38" cy="36" r="2.2" fill="#D4AF6A" fill-opacity="0.78"/></svg>`
  };

  // DOM References
  const progressStatus = document.getElementById("progress-status");
  const topBackBtn = document.getElementById("top-back-btn");
  const progressDots = Array.from(document.querySelectorAll(".progress-dot"));
  const pageSections = Array.from(document.querySelectorAll(".story-page"));
  const envelopeBtn = document.getElementById("envelope-btn");

  const timelineContainer = document.getElementById("timeline-container");
  const memoryGrid = document.getElementById("memory-grid");
  const reasonsGrid = document.getElementById("reasons-grid");

  // Lightbox elements
  const lightbox = document.getElementById("lightbox");
  const lightboxFrame = document.getElementById("lightbox-frame");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxPlaceholder = document.getElementById("lightbox-placeholder");
  const lightboxCount = document.getElementById("lightbox-count");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxText = document.getElementById("lightbox-text");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");

  // Page 5 cake & letter elements
  const cakeStage = document.querySelector(".cake-stage");
  const cakeBtn = document.getElementById("cake-btn");
  const blowCandlesBtn = document.getElementById("blow-candles-btn");
  const relightBtn = document.getElementById("relight-btn");
  const cakePrompt = document.getElementById("cake-prompt");
  const scrollReveal = document.getElementById("scroll-reveal");
  const songToggleBtn = document.getElementById("song-toggle-btn");

  // Helper: create a photo slot with graceful fallback (no broken image icons)
  function createPhotoSlot(src, alt, placeholderLabel, objectPosition) {
    const slot = document.createElement("div");
    slot.className = "photo-slot";

    const placeholder = document.createElement("div");
    placeholder.className = "photo-slot__placeholder";
    placeholder.innerHTML = `
      <span class="photo-slot__icon" aria-hidden="true">${ICONS.photo}</span>
      <span class="photo-slot__label">${placeholderLabel}</span>
      <span class="photo-slot__hint">Drop photo in assets/images</span>
    `;

    const img = document.createElement("img");
    img.className = "photo-slot__img";
    img.alt = alt;
    img.loading = "lazy";
    img.decoding = "async";
    if (objectPosition) {
      img.style.objectPosition = objectPosition;
    }

    img.addEventListener("load", function () {
      if (img.naturalWidth > 0) {
        slot.classList.add("has-photo");
      }
    });

    img.addEventListener("error", function () {
      slot.classList.remove("has-photo");
      img.style.display = "none";
    });

    img.src = src;

    slot.appendChild(placeholder);
    slot.appendChild(img);
    return slot;
  }

  // Track which memory photos exist so the lightbox mirrors them cleanly
  const loadedMemoryImages = new Set();

  // ========================================================================
  // RENDER DYNAMIC CHAPTERS FROM js/config.js
  // ========================================================================
  function renderTimeline() {
    if (!timelineContainer) return;
    timelineContainer.innerHTML = "";

    config.timeline.forEach(function (item) {
      const row = document.createElement("article");
      row.className = "timeline-item";

      const marker = document.createElement("div");
      marker.className = "timeline-marker";
      marker.setAttribute("aria-hidden", "true");
      marker.innerHTML = `
        <span style="width:18px;height:18px;display:inline-flex;">${ICONS[item.icon] || ICONS.heart}</span>
        <span class="timeline-marker__flower">✿</span>
      `;

      const card = document.createElement("div");
      card.className = "timeline-card";

      const photoSlot = createPhotoSlot(item.image, item.title, item.placeholderLabel, item.objectPosition);

      const meta = document.createElement("div");
      meta.className = "timeline-card__meta";

      const title = document.createElement("h3");
      title.className = "timeline-card__title";
      title.textContent = item.title;

      const date = document.createElement("span");
      date.className = "timeline-card__date";
      date.textContent = item.date;

      const note = document.createElement("p");
      note.className = "timeline-card__note";
      note.textContent = item.note;

      meta.appendChild(title);
      meta.appendChild(date);
      card.appendChild(photoSlot);
      card.appendChild(meta);
      card.appendChild(note);

      row.appendChild(marker);
      row.appendChild(card);
      timelineContainer.appendChild(row);
    });
  }

  function renderMemoryWall() {
    if (!memoryGrid) return;
    memoryGrid.innerHTML = "";

    config.memories.forEach(function (mem, index) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "memory-polaroid";
      btn.style.setProperty("--tilt", mem.tilt || "0deg");
      btn.setAttribute("aria-label", `Open memory: ${mem.title}`);

      if (mem.accent === "tape-left" || mem.accent === "tape-right" || mem.accent === "tape-both") {
        btn.classList.add(`accent-${mem.accent}`);
      } else if (mem.accent === "pin-rose" || mem.accent === "pin-gold") {
        const pin = document.createElement("span");
        pin.className = `pin-decor ${mem.accent === "pin-gold" ? "pin-decor--gold" : "pin-decor--rose"}`;
        pin.setAttribute("aria-hidden", "true");
        btn.appendChild(pin);
      } else if (mem.accent === "paperclip") {
        const clip = document.createElement("span");
        clip.className = "paperclip-decor";
        clip.setAttribute("aria-hidden", "true");
        clip.innerHTML = ICONS.paperclip;
        btn.appendChild(clip);
      }

      const slot = createPhotoSlot(mem.image, mem.title, mem.placeholderLabel, mem.objectPosition);
      const imgEl = slot.querySelector("img");
      if (imgEl) {
        imgEl.loading = "eager";
        imgEl.addEventListener("load", function () {
          if (imgEl.naturalWidth > 0) loadedMemoryImages.add(index);
        });
      }

      const title = document.createElement("h3");
      title.className = "memory-polaroid__title";
      title.textContent = mem.title;

      const caption = document.createElement("p");
      caption.className = "memory-polaroid__caption";
      caption.textContent = mem.caption;

      btn.appendChild(slot);
      btn.appendChild(title);
      btn.appendChild(caption);

      if (mem.date) {
        const dateBadge = document.createElement("span");
        dateBadge.className = "memory-polaroid__date";
        dateBadge.textContent = mem.date;
        btn.appendChild(dateBadge);
      }

      btn.addEventListener("click", function () {
        openLightbox(index);
      });

      memoryGrid.appendChild(btn);
    });
  }

  function renderReasons() {
    if (!reasonsGrid) return;
    reasonsGrid.innerHTML = "";

    config.reasons.forEach(function (reason) {
      const card = document.createElement("article");
      card.className = "reason-card";
      card.innerHTML = `
        <span class="reason-card__floral reason-card__floral--tl" aria-hidden="true">${ICONS.cornerRose}</span>
        <span class="reason-card__floral reason-card__floral--br" aria-hidden="true">${ICONS.cornerRose}</span>
        <div class="reason-card__icon" aria-hidden="true">${ICONS[reason.icon] || ICONS["heart-gold"]}</div>
        <h2 class="reason-card__title"></h2>
        <p class="reason-card__text"></p>
      `;
      card.querySelector(".reason-card__title").textContent = reason.title;
      card.querySelector(".reason-card__text").textContent = reason.text;
      reasonsGrid.appendChild(card);
    });
  }

  function renderLetter() {
    const salutation = document.getElementById("letter-salutation");
    const body = document.getElementById("letter-body");
    const closing = document.getElementById("letter-closing");
    const signature = document.getElementById("letter-signature");

    if (salutation) salutation.textContent = config.letter.salutation;
    if (closing) closing.textContent = config.letter.closing;
    if (signature) {
      signature.innerHTML = `${config.letter.signature} <span aria-hidden="true">♥</span>`;
    }
    if (body) {
      body.innerHTML = "";
      config.letter.paragraphs.forEach(function (text) {
        const p = document.createElement("p");
        p.textContent = text;
        body.appendChild(p);
      });
    }
  }

  // ========================================================================
  // SPA PAGE NAVIGATION
  // ========================================================================
  function updateProgressUI(pageNum) {
    const chapter = config.chapters[pageNum - 1];
    if (progressStatus && chapter) {
      progressStatus.textContent = chapter.label;
    }

    if (topBackBtn) {
      topBackBtn.hidden = pageNum === 1;
    }

    progressDots.forEach(function (dot) {
      const dotPage = Number(dot.dataset.goto);
      dot.classList.toggle("is-active", dotPage === pageNum);
      dot.classList.toggle("is-visited", dotPage < pageNum || (dotPage <= highestVisited && dotPage !== pageNum));
      if (dotPage === pageNum) {
        dot.setAttribute("aria-current", "page");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  }

  function goToPage(targetNum, options) {
    const opts = options || {};
    const nextNum = Math.max(1, Math.min(totalPages, Number(targetNum)));
    if (nextNum === currentPage && !opts.force) return;
    if (isTransitioning) return;

    const isBack = nextNum < currentPage;
    const prevEl = pageSections[currentPage - 1];
    const nextEl = pageSections[nextNum - 1];

    isTransitioning = true;

    // Reset envelope animation state when returning to Page 1
    if (nextNum === 1 && envelopeBtn) {
      envelopeBtn.classList.remove("is-opening");
    }

    // Gently fade out birthday song if leaving Page 5
    if (nextNum !== 5 && isSongPlaying) {
      stopBirthdaySong();
    }

    if (prevEl && prevEl !== nextEl) {
      prevEl.classList.add("is-leaving");
    }

    window.setTimeout(function () {
      pageSections.forEach(function (section) {
        section.classList.remove("is-active", "is-leaving", "is-entering-back");
      });

      currentPage = nextNum;
      highestVisited = Math.max(highestVisited, nextNum);

      if (nextEl) {
        if (isBack) nextEl.classList.add("is-entering-back");
        nextEl.classList.add("is-active");
      }

      updateProgressUI(nextNum);

      // Update URL hash gracefully without causing scroll jump
      const chapter = config.chapters[nextNum - 1];
      if (chapter && !opts.skipHash && window.history && window.history.pushState) {
        window.history.pushState({ page: nextNum }, "", `#${chapter.hash}`);
      }

      window.scrollTo({ top: 0, behavior: "smooth" });
      isTransitioning = false;
    }, opts.instant ? 0 : 210);
  }

  function getPageFromHash() {
    const hash = window.location.hash.replace("#", "").toLowerCase();
    if (!hash) return 1;
    const match = config.chapters.find(function (c) {
      return c.hash === hash || `page-${c.id}` === hash;
    });
    return match ? match.id : 1;
  }

  // Bind all navigation buttons using delegation
  document.addEventListener("click", function (event) {
    const navTrigger = event.target.closest("[data-goto]");
    if (!navTrigger) return;

    const target = Number(navTrigger.dataset.goto);

    // If tapping the main button on Page 1, briefly open the wax-sealed envelope first
    if (navTrigger.id === "open-surprise-btn" && envelopeBtn && currentPage === 1) {
      triggerEnvelopeThenGo(target);
      return;
    }

    // If clicking Restart Our Journey, gently relight candles so the finale is fresh next time
    if (navTrigger.id === "restart-btn") {
      resetCakeAndLetter();
    }

    goToPage(target);
  });

  if (topBackBtn) {
    topBackBtn.addEventListener("click", function () {
      if (currentPage > 1) {
        goToPage(currentPage - 1);
      }
    });
  }

  // Envelope click shortcut
  function triggerEnvelopeThenGo(targetPage) {
    if (!envelopeBtn || envelopeBtn.classList.contains("is-opening")) return;
    envelopeBtn.classList.add("is-opening");
    window.setTimeout(function () {
      goToPage(targetPage);
    }, 520);
  }

  if (envelopeBtn) {
    envelopeBtn.addEventListener("click", function () {
      triggerEnvelopeThenGo(2);
    });
  }

  window.addEventListener("hashchange", function () {
    const hashPage = getPageFromHash();
    if (hashPage !== currentPage) {
      goToPage(hashPage, { skipHash: true });
    }
  });

  // ========================================================================
  // PAGE 3: LIGHTBOX MODAL
  // ========================================================================
  function updateLightboxContent(index) {
    const mem = config.memories[index];
    if (!mem) return;

    activeLightboxIndex = index;
    lightboxCount.textContent = mem.date
      ? `${index + 1} / ${config.memories.length} • ${mem.date}`
      : `${index + 1} / ${config.memories.length}`;
    lightboxTitle.textContent = mem.title;
    lightboxText.textContent = mem.caption;

    if (loadedMemoryImages.has(index)) {
      lightboxImg.src = mem.image;
      lightboxImg.alt = mem.title;
      lightboxImg.style.objectPosition = mem.objectPosition || "center";
      lightboxFrame.classList.add("has-photo");
    } else {
      lightboxImg.removeAttribute("src");
      lightboxImg.alt = "";
      lightboxFrame.classList.remove("has-photo");
      lightboxPlaceholder.innerHTML = `
        <span class="photo-slot__icon" style="width:58px;height:58px;" aria-hidden="true">${ICONS.photo}</span>
        <span class="photo-slot__label" style="font-size:0.84rem;">${mem.placeholderLabel}</span>
        <span class="photo-slot__hint" style="font-size:1.25rem;">Add this photo inside assets/images/</span>
      `;
    }
  }

  function openLightbox(index) {
    updateLightboxContent(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightboxClose.focus();
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  function stepLightbox(delta) {
    const next = (activeLightboxIndex + delta + config.memories.length) % config.memories.length;
    updateLightboxContent(next);
  }

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener("click", function () { stepLightbox(-1); });
  if (lightboxNext) lightboxNext.addEventListener("click", function () { stepLightbox(1); });

  if (lightbox) {
    lightbox.addEventListener("click", function (event) {
      if (event.target.dataset.closeLightbox === "true") {
        closeLightbox();
      }
    });
  }

  document.addEventListener("keydown", function (event) {
    if (lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") stepLightbox(-1);
    if (event.key === "ArrowRight") stepLightbox(1);
  });

  // ========================================================================
  // PAGE 5: DREAMY RHODES & KALIMBA BIRTHDAY BEAT (Web Audio API)
  // Supports optional custom MP3 via config.music.customAudio
  // ========================================================================
  let audioCtx = null;
  let songMasterGain = null;
  let songDryBus = null;
  let songReverbBus = null;
  let songDelayBus = null;
  let noiseBuffer = null;
  let songLoopTimer = null;
  let customAudioEl = null;
  let isSongPlaying = false;

  const NOTE_FREQ = {
    C2: 65.41, F2: 87.31, G2: 98.00, A2: 110.00, Bb2: 116.54, C3: 130.81,
    D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, Bb3: 233.08,
    B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00,
    A4: 440.00, Bb4: 466.16, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46,
    A5: 880.00, C6: 1046.50
  };

  // Sweet, expressive "Happy Birthday" melody in F major (beat, note, dur, vel)
  const BIRTHDAY_MELODY = [
    [0.0, "C4", 0.72, 0.78], [0.75, "C4", 0.24, 0.65],
    [1.0, "D4", 0.96, 0.92], [2.0, "C4", 0.96, 0.84], [3.0, "F4", 0.96, 0.98],
    [4.0, "E4", 1.90, 0.88], [6.0, "C4", 0.72, 0.74], [6.75, "C4", 0.24, 0.64],
    [7.0, "D4", 0.96, 0.92], [8.0, "C4", 0.96, 0.84], [9.0, "G4", 0.96, 1.00],
    [10.0, "F4", 1.90, 0.90], [12.0, "C4", 0.72, 0.78], [12.75, "C4", 0.24, 0.70],
    [13.0, "C5", 0.96, 1.00], [14.0, "A4", 0.96, 0.90], [15.0, "F4", 0.96, 0.88],
    [16.0, "E4", 0.96, 0.86], [17.0, "D4", 0.96, 0.88], [18.0, "Bb4", 0.72, 0.95], [18.75, "Bb4", 0.24, 0.82],
    [19.0, "A4", 0.96, 0.96], [20.0, "F4", 0.96, 0.88], [21.0, "G4", 0.96, 0.94],
    [22.0, "F4", 2.95, 1.00]
  ];

  // Lush romantic jazz-pop voicings (Fmaj7 - Cmaj9 - C9 - Fmaj7 - Fmaj7 - Bbmaj7 - Gm9/C9 - Fmaj7)
  const BIRTHDAY_BARS = [
    { beat: 1,  bass: "F2",  chord: ["F3", "A3", "C4", "E4"], shimmer: "A5" },
    { beat: 4,  bass: "C3",  chord: ["E3", "G3", "B3", "D4"], shimmer: "G4" },
    { beat: 7,  bass: "C3",  chord: ["E3", "G3", "Bb3", "D4"], shimmer: "C5" },
    { beat: 10, bass: "F2",  chord: ["F3", "A3", "C4", "E4"], shimmer: "A4" },
    { beat: 13, bass: "F2",  chord: ["F3", "A3", "C4", "E4"], shimmer: "F5" },
    { beat: 16, bass: "Bb2", chord: ["F3", "A3", "Bb3", "D4"], shimmer: "D5" },
    { beat: 19, bass: "C3",  chord: ["F3", "G3", "A3", "C4"], shimmer: "E5" },
    { beat: 22, bass: "F2",  chord: ["F3", "A3", "C4", "E4", "F4"], final: true }
  ];

  function createVelvetReverb(ctx, seconds) {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < length; i++) {
        const decay = Math.pow(1 - i / length, 2.7);
        const white = (Math.random() * 2 - 1) * decay;
        // One-pole low-pass for silky, warm hall tail (zero metallic harshness)
        prev = prev * 0.72 + white * 0.28;
        data[i] = prev * 0.85;
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  function ensureAudioContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();

      songMasterGain = audioCtx.createGain();
      songMasterGain.gain.value = 0.0001;
      songMasterGain.connect(audioCtx.destination);

      // Gentle master warmth filter + soft compressor glue
      const glue = audioCtx.createDynamicsCompressor();
      glue.threshold.value = -16;
      glue.knee.value = 18;
      glue.ratio.value = 3;
      glue.attack.value = 0.01;
      glue.release.value = 0.18;
      glue.connect(songMasterGain);

      songDryBus = audioCtx.createGain();
      songDryBus.gain.value = 0.88;
      songDryBus.connect(glue);

      // Lush stereo velvet reverb send
      const reverb = createVelvetReverb(audioCtx, 2.3);
      songReverbBus = audioCtx.createGain();
      songReverbBus.gain.value = 0.36;
      songReverbBus.connect(reverb);
      reverb.connect(glue);

      // Warm dreamy dotted-eighth echo send
      const delay = audioCtx.createDelay(1.0);
      delay.delayTime.value = 0.41;
      const delayFilter = audioCtx.createBiquadFilter();
      delayFilter.type = "lowpass";
      delayFilter.frequency.value = 1850;
      const delayFeedback = audioCtx.createGain();
      delayFeedback.gain.value = 0.24;
      songDelayBus = audioCtx.createGain();
      songDelayBus.gain.value = 0.16;

      songDelayBus.connect(delay);
      delay.connect(delayFilter);
      delayFilter.connect(delayFeedback);
      delayFeedback.connect(delay);
      delayFilter.connect(songReverbBus);
      delayFilter.connect(glue);

      // White noise buffer for crisp brushed shaker / snap
      const len = audioCtx.sampleRate * 0.25;
      noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  // Dreamy kalimba / celeste melody voice
  function playKalimbaNote(freq, startTime, duration, velocity) {
    const body = audioCtx.createOscillator();
    const tine = audioCtx.createOscillator();
    const env = audioCtx.createGain();
    const tineGain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    body.type = "sine";
    body.frequency.setValueAtTime(freq, startTime);

    tine.type = "triangle";
    tine.frequency.setValueAtTime(freq * 2, startTime);
    tineGain.gain.setValueAtTime(0.16 * velocity, startTime);
    tineGain.gain.exponentialRampToValueAtTime(0.001, startTime + Math.min(duration * 0.55, 0.28));

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2800, startTime);
    filter.frequency.exponentialRampToValueAtTime(1100, startTime + duration + 0.2);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(0.32 * velocity, startTime + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.34);

    body.connect(filter);
    tine.connect(tineGain);
    tineGain.connect(filter);
    filter.connect(env);
    env.connect(songDryBus);
    env.connect(songReverbBus);
    env.connect(songDelayBus);

    body.start(startTime);
    tine.start(startTime);
    body.stop(startTime + duration + 0.38);
    tine.stop(startTime + duration + 0.38);
  }

  // Warm slightly detuned Rhodes electric piano chords
  function playRhodesChord(notes, startTime, duration, volume, strum) {
    notes.forEach(function (noteName, idx) {
      const freq = NOTE_FREQ[noteName];
      if (!freq) return;
      const t = startTime + idx * (strum || 0.028);

      const oscA = audioCtx.createOscillator();
      const oscB = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();

      oscA.type = "sine";
      oscB.type = "triangle";
      oscA.frequency.setValueAtTime(freq, t);
      oscB.frequency.setValueAtTime(freq, t);
      oscB.detune.setValueAtTime(idx % 2 === 0 ? 4.5 : -4.5, t);

      const mixB = audioCtx.createGain();
      mixB.gain.value = 0.14;

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1350, t);
      filter.frequency.exponentialRampToValueAtTime(520, t + duration);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(volume, t + 0.038);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration + 0.16);

      oscA.connect(filter);
      oscB.connect(mixB);
      mixB.connect(filter);
      filter.connect(gain);
      gain.connect(songDryBus);
      gain.connect(songReverbBus);

      oscA.start(t);
      oscB.start(t);
      oscA.stop(t + duration + 0.2);
      oscB.stop(t + duration + 0.2);
    });
  }

  // Subtle music-box sparkle chime
  function playSparkleChime(noteName, startTime, volume) {
    const freq = NOTE_FREQ[noteName];
    if (!freq) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.9);

    osc.connect(gain);
    gain.connect(songReverbBus);
    gain.connect(songDelayBus);
    osc.start(startTime);
    osc.stop(startTime + 0.95);
  }

  function playBassNote(freq, startTime, duration) {
    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(240, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.30, startTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.12);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(songDryBus);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.16);
  }

  // Cozy warm lo-fi kick drum
  function playKick(startTime, intensity) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(118, startTime);
    osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.13);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(intensity, startTime + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.22);

    osc.connect(gain);
    gain.connect(songDryBus);
    osc.start(startTime);
    osc.stop(startTime + 0.24);
  }

  // Warm rim / finger-snap
  function playSoftSnap(startTime, volume) {
    if (!noiseBuffer) return;
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1650, startTime);
    filter.Q.setValueAtTime(1.2, startTime);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.11);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(songDryBus);
    gain.connect(songReverbBus);
    src.start(startTime);
    src.stop(startTime + 0.13);
  }

  function playShaker(startTime, volume) {
    if (!noiseBuffer) return;
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(5600, startTime);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.055);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(songDryBus);
    src.start(startTime);
    src.stop(startTime + 0.07);
  }

  function scheduleBirthdayPhrase() {
    if (!isSongPlaying || !audioCtx) return;
    const bpm = 108;
    const beatDur = 60 / bpm;
    const start = audioCtx.currentTime + 0.08;
    const totalBeats = 26;

    // 1. Kalimba / celeste melody
    BIRTHDAY_MELODY.forEach(function (entry) {
      const freq = NOTE_FREQ[entry[1]];
      if (!freq) return;
      playKalimbaNote(freq, start + entry[0] * beatDur, entry[2] * beatDur, entry[3]);
    });

    // 2. Lush Rhodes chords, bass & swaying lo-fi beat
    BIRTHDAY_BARS.forEach(function (bar, barIdx) {
      const t = start + bar.beat * beatDur;
      // Beat 1: warm sub kick + bass + gentle strummed Rhodes chord
      playKick(t, bar.final ? 0.34 : 0.42);
      playBassNote(NOTE_FREQ[bar.bass], t, bar.final ? 2.6 * beatDur : 2.1 * beatDur);
      playRhodesChord(bar.chord, t, bar.final ? 3.2 * beatDur : 2.0 * beatDur, bar.final ? 0.095 : 0.078, 0.03);

      if (!bar.final) {
        // Gentle brushed shaker groove
        playShaker(t + 0.5 * beatDur, 0.035);
        playSoftSnap(t + 1.0 * beatDur, 0.13);
        playShaker(t + 1.5 * beatDur, 0.048);
        playSoftSnap(t + 2.0 * beatDur, 0.10);
        playRhodesChord(bar.chord, t + 2.0 * beatDur, 0.72 * beatDur, 0.038, 0.015);
        playShaker(t + 2.5 * beatDur, 0.042);

        if (barIdx % 2 === 1) {
          playKick(t + 2.5 * beatDur, 0.17);
        }
        if (bar.shimmer) {
          playSparkleChime(bar.shimmer, t + 1.5 * beatDur, 0.038);
        }
      } else {
        // Dreamy ascending harp/celeste sparkle finale
        ["A4", "C5", "E5", "F5", "A5", "C6"].forEach(function (n, i) {
          playSparkleChime(n, t + (0.28 + i * 0.14) * beatDur, 0.055);
        });
      }
    });

    songLoopTimer = window.setTimeout(scheduleBirthdayPhrase, totalBeats * beatDur * 1000);
  }

  function updateSongButtonUI(playing) {
    if (!songToggleBtn) return;
    songToggleBtn.classList.toggle("is-playing", playing);
    songToggleBtn.setAttribute("aria-pressed", String(playing));
    const label = playing ? "Pause birthday song" : "Play birthday song";
    songToggleBtn.setAttribute("aria-label", label);
    songToggleBtn.setAttribute("title", label);
  }

  function startBirthdaySong() {
    const customUrl = config.music && config.music.customAudio ? config.music.customAudio.trim() : "";
    if (customUrl) {
      if (!customAudioEl) {
        customAudioEl = new Audio(customUrl);
        customAudioEl.loop = true;
        customAudioEl.volume = 0.72;
      }
      isSongPlaying = true;
      updateSongButtonUI(true);
      customAudioEl.play().catch(function () {
        isSongPlaying = false;
        updateSongButtonUI(false);
      });
      return;
    }

    const ctx = ensureAudioContext();
    if (!ctx) return;
    if (isSongPlaying) return;

    isSongPlaying = true;
    updateSongButtonUI(true);

    const now = ctx.currentTime;
    songMasterGain.gain.cancelScheduledValues(now);
    songMasterGain.gain.setValueAtTime(Math.max(songMasterGain.gain.value, 0.0001), now);
    songMasterGain.gain.linearRampToValueAtTime(0.76, now + 0.3);

    scheduleBirthdayPhrase();
  }

  function stopBirthdaySong() {
    isSongPlaying = false;
    updateSongButtonUI(false);

    if (customAudioEl) {
      customAudioEl.pause();
    }

    if (songLoopTimer) {
      window.clearTimeout(songLoopTimer);
      songLoopTimer = null;
    }

    if (audioCtx && songMasterGain) {
      const now = audioCtx.currentTime;
      songMasterGain.gain.cancelScheduledValues(now);
      songMasterGain.gain.setValueAtTime(Math.max(songMasterGain.gain.value, 0.0001), now);
      songMasterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    }
  }

  function toggleBirthdaySong() {
    if (isSongPlaying) {
      stopBirthdaySong();
    } else {
      startBirthdaySong();
    }
  }

  if (songToggleBtn) {
    songToggleBtn.addEventListener("click", toggleBirthdaySong);
  }

  // ========================================================================
  // PAGE 5: INTERACTIVE CAKE, CONFETTI BURST & LETTER REVEAL
  // ========================================================================
  function blowOutCandles() {
    if (candlesBlown) return;
    candlesBlown = true;

    cakeStage.classList.add("is-blown");
    cakeBtn.setAttribute("aria-expanded", "true");
    cakePrompt.textContent = "Your wish has been sent to the stars ✨";
    blowCandlesBtn.hidden = true;
    relightBtn.hidden = false;

    launchConfettiBurst();
    startBirthdaySong();

    // Gently unfurl the ornate scroll letter
    window.setTimeout(function () {
      scrollReveal.classList.add("is-open");
      scrollReveal.setAttribute("aria-hidden", "false");
      window.setTimeout(function () {
        scrollReveal.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 360);
    }, 320);
  }

  function resetCakeAndLetter() {
    candlesBlown = false;
    cakeStage.classList.remove("is-blown");
    cakeBtn.setAttribute("aria-expanded", "false");
    cakePrompt.textContent = "Close your eyes, make a wish...";
    blowCandlesBtn.hidden = false;
    relightBtn.hidden = true;
    scrollReveal.classList.remove("is-open");
    scrollReveal.setAttribute("aria-hidden", "true");
  }

  if (cakeBtn) cakeBtn.addEventListener("click", blowOutCandles);
  if (blowCandlesBtn) blowCandlesBtn.addEventListener("click", blowOutCandles);
  if (relightBtn) relightBtn.addEventListener("click", resetCakeAndLetter);

  // ========================================================================
  // AMBIENT FLOATING PETALS & GOLDEN SPARKLES
  // ========================================================================
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initAmbientParticles() {
    const canvas = document.getElementById("ambient-canvas");
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext("2d");

    let width = 0;
    let height = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    const petals = [];
    const sparkles = [];
    const petalColors = ["#f3c6ce", "#ecc0ca", "#f8dce1", "#e5aab6"];

    for (let i = 0; i < 16; i++) {
      petals.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 5 + Math.random() * 6,
        speedY: 0.35 + Math.random() * 0.45,
        speedX: -0.25 + Math.random() * 0.5,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.025,
        swayPhase: Math.random() * Math.PI * 2,
        color: petalColors[i % petalColors.length],
        opacity: 0.32 + Math.random() * 0.32
      });
    }

    for (let i = 0; i < 20; i++) {
      sparkles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 1.2 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.02,
        driftY: -0.08 - Math.random() * 0.14
      });
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      // Soft golden sparkles
      for (let i = 0; i < sparkles.length; i++) {
        const s = sparkles[i];
        s.phase += s.speed;
        s.y += s.driftY;
        if (s.y < -10) {
          s.y = height + 10;
          s.x = Math.random() * width;
        }
        const alpha = 0.25 + 0.55 * Math.abs(Math.sin(s.phase));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = "#E8C97E";
        ctx.shadowColor = "rgba(255, 226, 150, 0.85)";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Falling blush petals
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.swayPhase += 0.016;
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.swayPhase) * 0.38;
        p.angle += p.spin;

        if (p.y > height + 24) {
          p.y = -20;
          p.x = Math.random() * width;
        }
        if (p.x > width + 24) p.x = -20;
        if (p.x < -24) p.x = width + 20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      window.requestAnimationFrame(draw);
    }

    draw();
  }

  // ========================================================================
  // CONFETTI BURST (fires when candles are blown out)
  // ========================================================================
  function launchConfettiBurst() {
    const canvas = document.getElementById("confetti-canvas");
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext("2d");

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const originX = width / 2;
    const originY = Math.min(height * 0.38, 300);
    const palette = ["#F4C4CD", "#D4AF6A", "#C47D88", "#FFFDF9", "#E9D19B", "#DDA0AC"];
    const pieces = [];

    for (let i = 0; i < 88; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3.2 + Math.random() * 6.8;
      pieces.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.6,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.24,
        color: palette[i % palette.length],
        life: 1,
        shape: i % 5 === 0 ? "circle" : "rect"
      });
    }

    let frame = 0;
    function step() {
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      let alive = 0;
      for (let i = 0; i < pieces.length; i++) {
        const c = pieces[i];
        c.x += c.vx;
        c.y += c.vy;
        c.vy += 0.14;
        c.vx *= 0.988;
        c.rot += c.rotSpeed;
        c.life -= 0.0085;

        if (c.life <= 0 || c.y > height + 40) continue;
        alive += 1;

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.globalAlpha = Math.max(0, c.life);
        ctx.fillStyle = c.color;
        if (c.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, c.w * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        }
        ctx.restore();
      }

      if (alive > 0 && frame < 200) {
        window.requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    }

    step();
  }

  // ========================================================================
  // BOOTSTRAP
  // ========================================================================
  renderTimeline();
  renderMemoryWall();
  renderReasons();
  renderLetter();
  initAmbientParticles();

  const initialPage = getPageFromHash();
  if (initialPage !== 1) {
    goToPage(initialPage, { instant: true, skipHash: true, force: true });
  } else {
    updateProgressUI(1);
  }
})();
