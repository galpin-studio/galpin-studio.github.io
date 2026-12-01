(() => {
  const lightbox = document.querySelector(".lightbox");
  const dialog = lightbox?.querySelector(".lightbox-dialog");
  const video = lightbox?.querySelector("video");
  const clientEl = lightbox?.querySelector(".lightbox-client");
  const titleEl = lightbox?.querySelector(".lightbox-title");
  const subEl = lightbox?.querySelector(".lightbox-sub");
  const closeBtn = lightbox?.querySelector(".lightbox-close");
  const prevBtn = lightbox?.querySelector("[data-dir='prev']");
  const nextBtn = lightbox?.querySelector("[data-dir='next']");
  const countEl = lightbox?.querySelector(".lightbox-count");
  const navEl = lightbox?.querySelector(".lightbox-nav");
  const body = document.body;

  let playlist = [];
  let index = 0;
  let lastFocus = null;

  const parsePlaylist = (btn) => {
    const raw = btn.getAttribute("data-playlist");
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (err) {
        console.warn("Bad playlist JSON", err);
      }
    }
    const src = btn.getAttribute("data-video");
    if (!src) return [];
    return [{
      src,
      poster: btn.getAttribute("data-poster") || "",
      title: btn.getAttribute("data-title") || "",
      duration: btn.getAttribute("data-duration") || "",
      orientation: btn.getAttribute("data-orientation") || "vertical"
    }];
  };

  const render = () => {
    if (!video || !playlist.length) return;
    const item = playlist[index];
    dialog.classList.toggle("is-landscape", item.orientation === "landscape");
    if (clientEl) clientEl.textContent = item.client || "";
    if (titleEl) titleEl.textContent = item.title || "";
    if (subEl) {
      const bits = [item.credit, item.duration].filter(Boolean);
      subEl.textContent = bits.join(" · ");
    }
    if (navEl) navEl.hidden = playlist.length < 2;
    if (countEl) countEl.textContent = `${index + 1} / ${playlist.length}`;
    if (prevBtn) prevBtn.disabled = index === 0;
    if (nextBtn) nextBtn.disabled = index === playlist.length - 1;
    video.pause();
    video.poster = item.poster || "";
    video.src = item.src;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  };

  const closeLightbox = () => {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    lightbox.classList.remove("is-open");
    body.classList.remove("lightbox-open");
    lightbox.setAttribute("aria-hidden", "true");
    if (video) {
      video.pause();
      video.removeAttribute("src");
      video.load();
    }
    if (lastFocus) lastFocus.focus();
  };

  const openLightbox = (btn) => {
    playlist = parsePlaylist(btn).map((item) => ({
      ...item,
      client: item.client || btn.getAttribute("data-client") || "",
      credit: item.credit || btn.getAttribute("data-credit") || ""
    }));
    if (!playlist.length) return;
    index = 0;
    lastFocus = btn;
    lightbox.classList.add("is-open");
    body.classList.add("lightbox-open");
    lightbox.setAttribute("aria-hidden", "false");
    render();
    closeBtn?.focus();
  };

  document.querySelectorAll("[data-video], [data-playlist]").forEach((btn) => {
    btn.addEventListener("click", () => openLightbox(btn));
  });

  closeBtn?.addEventListener("click", closeLightbox);
  lightbox?.querySelector(".lightbox-backdrop")?.addEventListener("click", closeLightbox);
  prevBtn?.addEventListener("click", () => {
    if (index > 0) { index -= 1; render(); }
  });
  nextBtn?.addEventListener("click", () => {
    if (index < playlist.length - 1) { index += 1; render(); }
  });

  document.addEventListener("keydown", (event) => {
    if (!lightbox?.classList.contains("is-open")) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft" && index > 0) { index -= 1; render(); }
    if (event.key === "ArrowRight" && index < playlist.length - 1) { index += 1; render(); }
  });
})();
