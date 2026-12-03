// NOXGATE — noxgate.gg client behavior
// 1. Optional lite YouTube embed once TRAILER_YOUTUBE_ID is set.
// 2. Native <dialog closedby="any"> screenshot lightbox with mandatory Safari fallback.

const TRAILER_YOUTUBE_ID = ""; // Paste your 11-char YouTube video ID when your cinematic/gameplay trailer is live!

(() => {
  // Optional lite-YouTube embed swap (zero YouTube JS loaded until user clicks Play)
  if (TRAILER_YOUTUBE_ID) {
    const ctaWrap = document.getElementById("video-cta-wrap");
    const stage = document.getElementById("video-stage");
    if (ctaWrap && stage) {
      ctaWrap.innerHTML = "";
      const playBtn = document.createElement("button");
      playBtn.type = "button";
      playBtn.className = "btn btn-primary";
      playBtn.textContent = "Play Trailer";
      playBtn.addEventListener("click", () => {
        const iframe = document.createElement("iframe");
        iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(TRAILER_YOUTUBE_ID)}?autoplay=1&rel=0`;
        iframe.title = "Noxgate Official Gameplay Trailer";
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        iframe.allowFullscreen = true;
        stage.innerHTML = "";
        stage.appendChild(iframe);
      });
      ctaWrap.appendChild(playBtn);
    }
  }

  // Screenshot Lightbox using native <dialog closedby="any">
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

  // Fallback for browsers without native <dialog closedby="any"> support (e.g., Safari)
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) {
        dialog.close();
      }
    });
  }
})();
