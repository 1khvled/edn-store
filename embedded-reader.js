/* ==========================================================================
   EDN — Interactive Embedded PDF Reader + Before/After Slider
   Works on both index.html (with 28-book switcher) and every livre-*.html page.
   ========================================================================== */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* ---------------------------------------------------------------------- */
  /* 1. Interactive Before / After Comparison Slider                        */
  /* ---------------------------------------------------------------------- */

  $$("[data-ba]").forEach((root) => {
    const range = $("[data-ba-range]", root);
    if (!range) return;
    const sync = () => {
      const v = Math.min(95, Math.max(5, Number(range.value) || 52));
      root.style.setProperty("--ba-pos", `${v}%`);
    };
    range.addEventListener("input", sync);
    range.addEventListener("change", sync);
    sync();
  });

  /* ---------------------------------------------------------------------- */
  /* 2. Sticky Home Conversion Bar                                          */
  /* ---------------------------------------------------------------------- */

  const stickyBar = $("[data-home-sticky]");
  if (stickyBar) {
    const hero = $(".hero");
    const footer = $(".footer");
    const updateSticky = () => {
      const heroBottom = hero ? hero.getBoundingClientRect().bottom : -1;
      const footerTop = footer ? footer.getBoundingClientRect().top : window.innerHeight + 100;
      const show = heroBottom < 0 && footerTop > window.innerHeight - 20;
      stickyBar.classList.toggle("is-visible", show);
      stickyBar.setAttribute("aria-hidden", String(!show));
    };
    window.addEventListener("scroll", updateSticky, { passive: true });
    updateSticky();
  }

  /* ---------------------------------------------------------------------- */
  /* 2b. Instant 28-Volume Gallery Filter                                   */
  /* ---------------------------------------------------------------------- */

  $$("[data-lp-filter-group]").forEach((bar) => {
    const target = document.querySelector(bar.dataset.lpFilterGroup);
    if (!target) return;
    const buttons = $$("[data-lp-filter]", bar);
    const items = $$("[data-cat]", target);
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.dataset.lpFilter;
        buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        items.forEach((el) => {
          el.hidden = cat !== "all" && el.dataset.cat !== cat;
        });
      });
    });
  });

  /* ---------------------------------------------------------------------- */
  /* 3. Interactive Embedded PDF Reader (PDF.js)                            */
  /* ---------------------------------------------------------------------- */

  const readers = $$("[data-pdf-reader]");
  if (!readers.length) return;

  function ensurePdfJs(cb) {
    if (window.pdfjsLib) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = "vendor/pdfjs/pdf.worker.min.js";
      return cb(window.pdfjsLib);
    }
    const existing = document.querySelector('script[src*="pdf.min.js"]');
    if (existing) {
      existing.addEventListener("load", () => {
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = "vendor/pdfjs/pdf.worker.min.js";
          cb(window.pdfjsLib);
        }
      });
      return;
    }
    const s = document.createElement("script");
    s.src = "vendor/pdfjs/pdf.min.js";
    s.async = true;
    s.onload = () => {
      if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = "vendor/pdfjs/pdf.worker.min.js";
        cb(window.pdfjsLib);
      }
    };
    document.head.appendChild(s);
  }

  function mountReader(el) {
    const stage = $("[data-pr-stage]", el);
    const spread = $("[data-pr-spread]", el);
    const canvases = $$("[data-pr-canvas]", el);
    const ctxs = canvases.map((c) => c.getContext("2d", { alpha: false }));
    const status = $("[data-pr-status]", el);
    const fallback = $("[data-pr-fallback]", el);
    const titleEl = $("[data-pr-title]", el);
    const metaEl = $("[data-pr-meta]", el);
    const counterEl = $("[data-pr-count]", el);
    const pageDotsEl = $("[data-pr-dots]", el);
    const prevBtn = $("[data-pr-prev]", el);
    const nextBtn = $("[data-pr-next]", el);
    const zoomOutBtn = $("[data-pr-zoomout]", el);
    const zoomInBtn = $("[data-pr-zoomin]", el);
    const zoomLabel = $("[data-pr-zoom]", el);
    const modeBtn = $("[data-pr-mode]", el);
    const nightBtn = $("[data-pr-night]", el);
    const fullBtn = $("[data-pr-fullscreen]", el);
    const openFullLink = $("[data-pr-openfull]", el);
    const selectEl = $("[data-pr-select]", el);
    const tabs = $$("[data-pr-tab]", el);
    const endBanner = $("[data-pr-end]", el);
    const endTitle = $("[data-pr-end-title]", el);
    const endBuy = $("[data-pr-end-buy]", el);
    const endClose = $("[data-pr-end-close]", el);

    const booksScript = $("#embedded-reader-books");
    const booksList = booksScript ? JSON.parse(booksScript.textContent) : [];
    const bySlug = new Map(booksList.map((b) => [b.slug, b]));

    let pdfjs = null;
    let doc = null;
    let fallbackMode = false;
    let fallbackPages = [];
    let currentSlug = el.dataset.slug || (booksList[0] && booksList[0].slug) || "01-lca";
    let currentSrc = el.dataset.src || `previews/preview-${currentSlug}.pdf`;
    let pageNo = Number(el.dataset.startPage) || 3;
    let total = 8;
    let columns = window.innerWidth > 860 ? 2 : 1;
    let prevZoom = 1;
    let zoom = 1;
    let rendering = false;
    let queued = false;
    let loadSeq = 0;
    let endClosed = false;
    const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

    const eur = (n) =>
      new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);

    function syncTabs(slug, shouldScroll = false) {
      tabs.forEach((t) => {
        const active = t.dataset.prTab === slug;
        t.setAttribute("aria-selected", String(active));
        if (active && shouldScroll && typeof t.scrollIntoView === "function") {
          try {
            t.scrollIntoView({ block: "nearest", inline: "nearest", container: "nearest", behavior: "smooth" });
          } catch {}
        }
      });
      if (selectEl && selectEl.value !== slug) selectEl.value = slug;
    }

    function buildDots() {
      if (!pageDotsEl) return;
      pageDotsEl.innerHTML = "";
      for (let i = 1; i <= total; i++) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "pr__dot";
        b.textContent = String(i);
        b.setAttribute("aria-label", `Aller à la page ${i}`);
        b.addEventListener("click", () => show(i));
        pageDotsEl.appendChild(b);
      }
    }

    function updateChrome() {
      const shown =
        columns === 2 && pageNo + 1 <= total ? `${pageNo}–${pageNo + 1}` : `${pageNo}`;
      if (counterEl) counterEl.textContent = `${shown} / ${total}`;
      if (prevBtn) prevBtn.disabled = pageNo <= 1;
      if (nextBtn) nextBtn.disabled = pageNo + (columns === 2 ? 1 : 0) >= total;
      if (zoomLabel) zoomLabel.textContent = `${Math.round(zoom * 100)} %`;
      if (zoomOutBtn) zoomOutBtn.disabled = zoom <= 0.5;
      if (zoomInBtn) zoomInBtn.disabled = zoom >= 4.0;
      if (stage) stage.classList.toggle("is-zoomed", zoom > 1.02);
      if (modeBtn) {
        modeBtn.setAttribute("aria-pressed", String(columns === 2));
        modeBtn.textContent = columns === 2 ? "Double page" : "1 page";
      }
      if (pageDotsEl) {
        $$(".pr__dot", pageDotsEl).forEach((d, idx) => {
          const p = idx + 1;
          const active = p === pageNo || (columns === 2 && p === pageNo + 1);
          d.classList.toggle("is-active", active);
          d.setAttribute("aria-current", active ? "page" : "false");
        });
      }
      if (endBanner) {
        const atEnd = total > 0 && pageNo + (columns === 2 ? 1 : 0) >= total && !endClosed;
        endBanner.hidden = !atEnd;
        const book = bySlug.get(currentSlug);
        if (atEnd && book && endTitle && endBuy) {
          endTitle.textContent = `Vous venez de feuilleter ${book.title} (extrait de ${total} pages).`;
          if (book.free && book.pdf) {
            endBuy.textContent = "Télécharger ce tome gratuit (PDF)";
            endBuy.href = book.pdf;
            endBuy.setAttribute("download", "");
            endBuy.removeAttribute("data-paddle-product");
          } else {
            endBuy.textContent = "Débloquer les 28 tomes — 79 €";
            endBuy.href = "pack.html";
            endBuy.removeAttribute("download");
            endBuy.setAttribute("data-paddle-product", "pack");
            endBuy.setAttribute("data-paddle-label", "Pack intégral 28 tomes — 79 €");
          }
        }
      }
    }

    async function paintFallback(slug) {
      fallbackMode = true;
      fallbackPages = [
        `previews/pages/${slug}-1.webp`,
        `previews/pages/${slug}-2.webp`,
        `previews/pages/${slug}-3.webp`,
      ];
      total = fallbackPages.length;
      if (pageNo > total || pageNo < 1) pageNo = 1;
      buildDots();
      renderFallbackFrame();
    }

    function renderFallbackFrame() {
      const imgs = fallbackPages.slice(pageNo - 1, pageNo - 1 + (columns === 2 ? 2 : 1));
      if (!spread) return;
      canvases.forEach((c) => {
        c.style.display = "none";
      });
      $$(".pr__webp-img", spread).forEach((el) => el.remove());
      const availW = Math.max(240, stage.clientWidth - 40);
      const baseW = columns === 2 && imgs.length > 1 ? Math.floor((availW - 14) / 2) : Math.min(availW, 680);
      imgs.forEach((src) => {
        const im = document.createElement("img");
        im.className = "pr__webp-img";
        im.src = src;
        im.alt = `Extrait ${currentSlug}`;
        im.style.width = `${Math.round(baseW * zoom)}px`;
        im.style.height = "auto";
        spread.appendChild(im);
      });
      if (fallback) fallback.hidden = true;
      if (status) status.hidden = true;
      spread.classList.add("is-ready");
      updateChrome();
    }

    async function paint() {
      if (fallbackMode) {
        renderFallbackFrame();
        return;
      }
      if (!doc) return;
      $$(".pr__webp-img", spread).forEach((el) => el.remove());
      const nums = columns === 2 && pageNo < total ? [pageNo, pageNo + 1] : [pageNo];
      const pages = [];
      for (const n of nums) pages.push(await doc.getPage(n));

      const base = pages[0].getViewport({ scale: 1 });
      const cs = getComputedStyle(stage);
      const padX = (parseFloat(cs.paddingLeft) || 16) * 2;
      const padY = (parseFloat(cs.paddingTop) || 16) * 2;
      const availW = Math.max(240, stage.clientWidth - padX);
      const availH = Math.max(360, stage.clientHeight - padY);
      const gap = nums.length > 1 ? 14 : 0;
      const fitScale = Math.min((availW - gap) / (base.width * nums.length), availH / base.height);
      const scale = fitScale * zoom;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      // Keep the user's focal point centered when zooming in/out
      const prevScrollW = stage.scrollWidth || 1;
      const prevScrollH = stage.scrollHeight || 1;
      const centerXRatio = (stage.scrollLeft + stage.clientWidth / 2) / prevScrollW;
      const centerYRatio = (stage.scrollTop + stage.clientHeight / 2) / prevScrollH;

      canvases.forEach((c) => {
        c.style.display = "none";
      });

      for (let i = 0; i < pages.length; i++) {
        const canvas = canvases[i];
        const vp = pages[i].getViewport({ scale });
        canvas.style.display = "block";
        canvas.width = Math.round(vp.width * dpr);
        canvas.height = Math.round(vp.height * dpr);
        canvas.style.width = `${Math.round(vp.width)}px`;
        canvas.style.height = `${Math.round(vp.height)}px`;
        await pages[i].render({
          canvasContext: ctxs[i],
          viewport: vp,
          transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null,
        }).promise;
      }

      if (zoom !== prevZoom) {
        if (zoom <= 1.02) {
          stage.scrollLeft = 0;
          stage.scrollTop = 0;
        } else {
          stage.scrollLeft = Math.max(0, centerXRatio * stage.scrollWidth - stage.clientWidth / 2);
          stage.scrollTop = Math.max(0, centerYRatio * stage.scrollHeight - stage.clientHeight / 2);
        }
        prevZoom = zoom;
      }

      if (fallback) fallback.hidden = true;
      if (status) status.hidden = true;
      if (spread) spread.classList.add("is-ready");
    }

    async function show(n) {
      if (!doc && !fallbackMode) return;
      const maxStart = columns === 2 ? Math.max(1, total - 1) : total;
      pageNo = Math.min(Math.max(1, Math.round(n)), maxStart);
      if (fallbackMode) {
        renderFallbackFrame();
        return;
      }
      if (rendering) {
        queued = true;
        return;
      }
      rendering = true;
      try {
        await paint();
      } catch (err) {
        console.warn("[EDN PDF Reader]", err);
      } finally {
        rendering = false;
        updateChrome();
        if (queued) {
          queued = false;
          show(pageNo);
        }
      }
    }

    async function loadBook(slug, startAt, userTriggered = false) {
      if (!pdfjs) return;
      const seq = ++loadSeq;
      currentSlug = slug;
      endClosed = false;
      const book = bySlug.get(slug);
      currentSrc = (book && book.file) || el.dataset.src || `previews/preview-${slug}.pdf`;
      syncTabs(slug, userTriggered);

      if (book) {
        if (titleEl) titleEl.textContent = `Tome ${String(book.n).padStart(2, "0")} — ${book.title}`;
        if (metaEl) {
          const priceStr = book.free ? "Offert (0 €)" : book.packOnly ? "Inclus dans le pack" : eur(book.price);
          metaEl.textContent = `${book.college || "Référentiel"} · ${priceStr}`;
        }
      }
      if (openFullLink) openFullLink.href = `reader.html?book=${encodeURIComponent(slug)}`;
      if (status) {
        status.hidden = false;
        status.textContent = "Chargement du PDF…";
      }

      try {
        fallbackMode = false;
        const loaded = await pdfjs.getDocument(currentSrc).promise;
        if (seq !== loadSeq) return;
        doc = loaded;
        total = doc.numPages;
        buildDots();
        await show(startAt || (total >= 4 ? 3 : 1));
      } catch (err) {
        if (seq !== loadSeq) return;
        // Seamless instant WebP gallery fallback (never shows a broken error state)
        await paintFallback(slug);
      }
    }

    const setZoom = (next) => {
      zoom = clamp(+Number(next).toFixed(2), 0.5, 4.0);
      show(pageNo);
    };

    prevBtn?.addEventListener("click", () => show(pageNo - columns));
    nextBtn?.addEventListener("click", () => show(pageNo + columns));
    zoomOutBtn?.addEventListener("click", () => setZoom(zoom - 0.25));
    zoomInBtn?.addEventListener("click", () => setZoom(zoom + 0.25));
    zoomLabel?.addEventListener("click", () => setZoom(1));

    // Ctrl / Cmd + mouse wheel zoom (matches Acrobat / Preview behavior)
    stage?.addEventListener(
      "wheel",
      (e) => {
        if (!e.ctrlKey && !e.metaKey) return;
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
        setZoom(zoom * factor);
      },
      { passive: false }
    );

    // Double-click toggles 100 % ↔ 200 % zoom
    spread?.addEventListener("dblclick", (e) => {
      e.preventDefault();
      setZoom(zoom > 1.2 ? 1 : 2);
    });

    // Drag-to-pan while zoomed in
    let dragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let startScrollX = 0;
    let startScrollY = 0;
    stage?.addEventListener("pointerdown", (e) => {
      if (zoom <= 1.02 || e.button !== 0 || e.target.closest("button, a")) return;
      dragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      startScrollX = stage.scrollLeft;
      startScrollY = stage.scrollTop;
      stage.classList.add("is-panning");
      stage.setPointerCapture?.(e.pointerId);
    });
    stage?.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      stage.scrollLeft = startScrollX - (e.clientX - dragStartX);
      stage.scrollTop = startScrollY - (e.clientY - dragStartY);
    });
    const endPan = () => {
      if (!dragging) return;
      dragging = false;
      stage?.classList.remove("is-panning");
    };
    stage?.addEventListener("pointerup", endPan);
    stage?.addEventListener("pointercancel", endPan);

    // Pinch-to-zoom on mobile / trackpad touch
    let pinchDist = 0;
    let pinchBaseZoom = 1;
    stage?.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length === 2) {
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          pinchDist = Math.hypot(dx, dy);
          pinchBaseZoom = zoom;
        }
      },
      { passive: true }
    );
    stage?.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches.length === 2 && pinchDist > 0) {
          e.preventDefault();
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          const dist = Math.hypot(dx, dy);
          setZoom(pinchBaseZoom * (dist / pinchDist));
        }
      },
      { passive: false }
    );
    stage?.addEventListener("touchend", () => {
      pinchDist = 0;
    });
    modeBtn?.addEventListener("click", () => {
      columns = columns === 2 ? 1 : 2;
      show(pageNo);
    });
    nightBtn?.addEventListener("click", () => {
      const dark = el.classList.toggle("is-night");
      nightBtn.setAttribute("aria-pressed", String(dark));
    });
    fullBtn?.addEventListener("click", () => {
      if (document.fullscreenElement === el) {
        document.exitFullscreen?.();
      } else {
        el.requestFullscreen?.();
      }
    });
    endClose?.addEventListener("click", () => {
      endClosed = true;
      if (endBanner) endBanner.hidden = true;
    });

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => loadBook(tab.dataset.prTab, 3, true));
    });
    selectEl?.addEventListener("change", () => loadBook(selectEl.value, 3, true));

    el.addEventListener("keydown", (e) => {
      if (e.target.tagName === "SELECT" || e.target.tagName === "INPUT") return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        show(pageNo - columns);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        show(pageNo + columns);
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        setZoom(zoom + 0.25);
      } else if (e.key === "-") {
        e.preventDefault();
        setZoom(zoom - 0.25);
      } else if (e.key === "0") {
        e.preventDefault();
        setZoom(1);
      }
    });

    let rTimer;
    window.addEventListener("resize", () => {
      clearTimeout(rTimer);
      rTimer = setTimeout(() => {
        if (window.innerWidth <= 760 && columns === 2) columns = 1;
        show(pageNo);
      }, 180);
    });

    ensurePdfJs((lib) => {
      pdfjs = lib;
      loadBook(currentSlug, pageNo);
    });
    // Immediate fast visual fallback if PDF.js is slow on mobile
    setTimeout(() => {
      if (!doc && !fallbackMode) {
        paintFallback(currentSlug);
      }
    }, 3500);
  }

  /* ---------------------------------------------------------------------- */
  /* 4. Optional Newsletter Capture (Formspree/Brevo or mailto fallback)    */
  /* ---------------------------------------------------------------------- */

  $$("[data-newsletter-form]").forEach((form) => {
    const msg = $("[data-newsletter-msg]", form);
    const input = $("input[name='email']", form);
    const endpoint = form.dataset.endpoint || "";
    const fallbackEmail = form.dataset.fallbackEmail || "contact@edn-reference.fr";

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = (input?.value || "").trim();
      if (!email) return;
      if (msg) {
        msg.hidden = false;
        msg.textContent = "Enregistrement…";
      }
      try {
        localStorage.setItem("edn:newsletter:email", email);
      } catch {}

      if (endpoint) {
        try {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({ email, source: location.pathname }),
          });
          if (!res.ok) throw new Error("HTTP " + res.status);
          if (msg) msg.textContent = "Inscrit ! Surveillez votre boîte mail (vérifiez les spams si besoin).";
          if (input) input.value = "";
          return;
        } catch {
          if (msg) msg.textContent = "Impossible d'envoyer pour l'instant — réessayez dans un instant.";
          return;
        }
      }

      // Honest zero-backend handoff until NEWSLETTER_ENDPOINT is configured
      if (msg) {
        msg.innerHTML = `C'est noté sur cet appareil. <a href="mailto:${fallbackEmail}?subject=${encodeURIComponent("Inscription mises à jour EDN 2026")}&body=${encodeURIComponent("Bonjour, je souhaite recevoir les mises à jour R2C 2026 et les mini-cas ECOS. Mon email : " + email)}" style="text-decoration:underline;color:inherit;font-weight:600;">Confirmer en 1 clic par e-mail →</a>`;
      }
    });
  });

  readers.forEach(mountReader);
})();
