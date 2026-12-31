/* EDN — the reader. PDF.js, one document at a time. */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const clamp = (n, min, max) => Math.min(Math.max(n, min), max);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const dataEl = $("#reader-books");
  if (!dataEl || !window.pdfjsLib) return;

  const pdfjs = window.pdfjsLib;
  pdfjs.GlobalWorkerOptions.workerSrc = "vendor/pdfjs/pdf.worker.min.js";

  const BOOKS = JSON.parse(dataEl.textContent);
  const bySlug = new Map(BOOKS.map((b) => [b.slug, b]));

  const EXTRA = {
    ecos: {
      key: "ecos",
      title: "Le guide des 15 stations ECOS",
      meta: "Ressource offerte · 17 pages",
      file: "Guide-Officiel-Stations-ECOS-2026.pdf",
      note: "Guide ECOS 2026 · ressource offerte.",
    },
    qcm: {
      key: "qcm",
      title: "La banque de 100 QCM corrigés",
      meta: "Ressource offerte · 50 pages",
      file: "Banque-QCM-100-Questions-Corrigees.pdf",
      note: "Banque de QCM · ressource offerte.",
    },
    carnet: {
      key: "carnet",
      title: "Le carnet d'erreurs",
      meta: "Ressource offerte · 12 pages",
      file: "Carnet-d-Erreurs-EDN-Major-2025.pdf",
      note: "Carnet d'erreurs · ressource offerte.",
    },
  };

  const params = new URLSearchParams(location.search);
  const docKey = params.get("doc");
  let info;

  if (docKey && EXTRA[docKey]) {
    info = EXTRA[docKey];
  } else {
    const book = bySlug.get(params.get("book")) || BOOKS[0];
    info = {
      key: book.slug,
      title: book.title,
      meta: `Extrait · 8 pages`,
      file: book.file,
      note: `Extrait de 8 pages — la version complète en compte ${book.pages.toLocaleString("fr-FR")}.`,
      book,
    };
  }

  document.title = `${info.title} — Le lecteur | EDN`;

  /* ---------------------------------------------------------------------- */
  /* Elements                                                               */
  /* ---------------------------------------------------------------------- */

  const stage = $("[data-rd-stage]");
  const pagesEl = $("[data-rd-pages]");

  /* Position d'une page dans le flux de défilement du lecteur.
     offsetTop est relatif au mauvais ancêtre : on mesure au rect. */
  function scrollTopOf(el) {
    if (!pagesEl || !el) return 0;
    return el.getBoundingClientRect().top - pagesEl.getBoundingClientRect().top + pagesEl.scrollTop;
  }
  const side = $("[data-rd-side]");
  const loading = $("[data-rd-loading]");
  const loadingText = $("[data-rd-loading-text]");
  const meta = $("[data-rd-meta]");
  const select = $("[data-rd-book]");
  const pageInput = $("[data-rd-page]");
  const totalEl = $("[data-rd-total]");
  const prevBtn = $("[data-rd-prev]");
  const nextBtn = $("[data-rd-next]");
  const zoomLabel = $("[data-rd-fit]");
  const progress = $("[data-rd-progress]");
  const footnote = $("[data-rd-footnote]");
  const sideTitle = $("[data-rd-side-title]");
  const outlineEl = $("[data-rd-outline]");
  const outlineHint = $("[data-rd-outline-hint]");
  const thumbsEl = $("[data-rd-thumbs]");
  const searchInput = $("[data-rd-search-input]");
  const searchHint = $("[data-rd-search-hint]");
  const resultsEl = $("[data-rd-results]");

  const endCard = $("[data-rd-end]");
  let endDismissed = false;

  /* The reader has just finished page 8 of a 345-page book. That is the
     warmest moment in the whole funnel, so it gets a real offer — the book
     they are reading, at its price, plus the pack. */
  function updateEndCard() {
    if (!endCard) return;
    const book = info.book;
    const atEnd = total > 0 && page >= total && mode !== "scroll";
    if (!book || !atEnd || endDismissed) {
      endCard.hidden = true;
      return;
    }

    const title = $("[data-rd-end-title]");
    const text = $("[data-rd-end-text]");
    const buy = $("[data-rd-end-buy]");
    const pack = $("[data-rd-end-pack]");

    if (title) title.textContent = `Il vous reste ${(book.pages - 8).toLocaleString("fr-FR")} pages du tome ${String(book.n).padStart(2, "0")}.`;
    if (text) {
      text.textContent = book.download
        ? `Le volume complet fait ${book.pages.toLocaleString("fr-FR")} pages — et il est offert en entier, en PDF et en Word.`
        : `Le volume complet fait ${book.pages.toLocaleString("fr-FR")} pages, en Word, PDF et ePub. Téléchargement immédiat, remboursé sous 30 jours.`;
    }

    if (buy) {
      if (book.download) {
        buy.href = book.pdf || book.download;
        buy.setAttribute("download", "");
        buy.removeAttribute("target");
        buy.removeAttribute("data-paddle-product");
        buy.textContent = book.pdf ? "Télécharger le PDF complet" : "Télécharger le tome";
        buy.dataset.track = "free_download";
      } else if (book.packOnly) {
        buy.href = "pack.html";
        buy.removeAttribute("target");
        buy.setAttribute("data-paddle-product", "pack");
        buy.setAttribute("data-paddle-label", "Pack intégral 28 tomes — 79 €");
        buy.textContent = "Acheter le pack — 79 €";
        buy.dataset.track = "cta_pack";
      } else {
        buy.href = "pack.html";
        buy.removeAttribute("target");
        buy.setAttribute("data-paddle-product", book.slug);
        buy.setAttribute("data-paddle-label", `Tome ${String(book.n).padStart(2, "0")} · ${book.title}`);
        buy.textContent = "Acheter ce tome — " + euro(book.price);
        buy.dataset.track = "cta_buy";
      }
      buy.dataset.book = book.slug;
    }

    /* a free tome is the best place to sell the other 26 */
    if (pack) pack.hidden = Boolean(book.packOnly);
    endCard.hidden = false;
  }

  $("[data-rd-end-close]")?.addEventListener("click", () => {
    endDismissed = true;
    if (endCard) endCard.hidden = true;
  });

  if (select) select.value = info.book ? info.book.slug : "";
  if (meta) meta.textContent = info.meta;
  if (footnote) footnote.textContent = info.note;
  if (sideTitle) sideTitle.textContent = info.title;

  /* ---------------------------------------------------------------------- */
  /* State                                                                  */
  /* ---------------------------------------------------------------------- */

  let pdf = null;
  let total = 0;
  let page = 1;
  let mode = "single";
  try {
    const savedMode = localStorage.getItem("edn:reader:mode");
    if (savedMode) mode = savedMode;
  } catch (err) {
    /* storage may be disabled */
  }
  if (!["single", "spread", "scroll"].includes(mode)) mode = "single";
  let zoom = 1;
  let fit = "page";
  let renderToken = 0;
  let painting = false;
  let pending = false;
  let scaleNow = 1;
  let pageTexts = new Map();
  let scrollObserver = null;
  let thumbObserver = null;
  let sidebarOpen = window.innerWidth > 860;

  const storeKey = `edn:reader:page:${info.key}`;
  const savedPage = Number(localStorage.getItem(storeKey));
  const requested = Number(params.get("p"));
  const startPage = Number.isFinite(requested) && requested > 0 ? requested : Number.isFinite(savedPage) && savedPage > 0 ? savedPage : 1;

  if (!sidebarOpen) side?.classList.add("is-closed");
  updateSidebarButton();
  updateModeTitle();

  /* ---------------------------------------------------------------------- */
  /* Helpers                                                                */
  /* ---------------------------------------------------------------------- */

  const euro = (n) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);

  function setUrl() {
    const p = new URLSearchParams(location.search);
    if (page > 1) p.set("p", String(page));
    else p.delete("p");
    const query = p.toString();
    history.replaceState(null, "", `${location.pathname}${query ? `?${query}` : ""}`);
  }

  function savePage() {
    try {
      localStorage.setItem(storeKey, String(page));
    } catch (err) {
      /* storage may be disabled */
    }
  }

  function updateSidebarButton() {
    const btn = $("[data-rd-sidebar]");
    if (!btn) return;
    btn.setAttribute("aria-expanded", String(sidebarOpen));
    btn.classList.toggle("is-active", sidebarOpen);
  }

  function updateChrome() {
    if (!total) return;
    if (pageInput) {
      pageInput.max = String(total);
      pageInput.value = String(page);
    }
    if (totalEl) totalEl.textContent = String(total);
    if (prevBtn) prevBtn.disabled = page <= 1;
    if (nextBtn) nextBtn.disabled = page >= total;
    if (zoomLabel) zoomLabel.textContent = `${Math.round(scaleNow * 100)} %`;
    if (pagesEl) pagesEl.classList.toggle("is-zoomed", zoom > 1.02);
    if (progress) progress.style.width = `${(page / total) * 100}%`;
    if (outlineEl) {
      $$(".rd-outline button", outlineEl).forEach((b) =>
        b.classList.toggle("is-active", Number(b.dataset.page) === page)
      );
    }
    if (thumbsEl) {
      $$(".rd-thumb", thumbsEl).forEach((b) => b.classList.toggle("is-active", Number(b.dataset.page) === page));
    }
    savePage();
    updateEndCard();
  }

  function announce(message) {
    if (loadingText && loading && !loading.classList.contains("is-hidden")) {
      loadingText.textContent = message;
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Scale                                                                  */
  /* ---------------------------------------------------------------------- */

  function computeScale(baseViewport, columns = 1) {
    const pad = window.innerWidth <= 620 ? 20 : 52;
    const availW = Math.max(160, stage.clientWidth - pad);
    const availH = Math.max(160, stage.clientHeight - pad);
    const byPage = Math.min(availW / (baseViewport.width * columns), availH / baseViewport.height);
    const byWidth = availW / (baseViewport.width * columns);
    const base = fit === "width" ? byWidth : byPage;
    return clamp(base * zoom, 0.2, 6);
  }

  /* ---------------------------------------------------------------------- */
  /* Paint                                                                  */
  /* ---------------------------------------------------------------------- */

  async function paint() {
    if (!pdf) return;
    if (painting) {
      pending = true;
      return;
    }
    painting = true;
    const token = ++renderToken;

    try {
      if (mode === "scroll") await paintScroll(token);
      else await paintPages(token);
    } catch (err) {
      console.warn("[reader]", err);
    } finally {
      painting = false;
      if (pending) {
        pending = false;
        paint();
      }
    }
  }

  async function paintPages(token) {
    const columns = mode === "spread" ? 2 : 1;
    const numbers =
      mode === "spread" ? [page, page + 1].filter((n) => n <= total) : [page];

    pagesEl.className = "rd-pages";
    pagesEl.innerHTML = "";
    pagesEl.scrollTop = 0;

    for (const n of numbers) {
      if (token !== renderToken) return;
      const pageObj = await pdf.getPage(n);
      if (token !== renderToken) return;

      const base = pageObj.getViewport({ scale: 1 });
      const scale = computeScale(base, columns);
      const viewport = pageObj.getViewport({ scale });
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const wrap = document.createElement("div");
      wrap.className = "rd-page";
      wrap.dataset.page = String(n);
      wrap.style.width = `${Math.round(viewport.width)}px`;
      wrap.style.height = `${Math.round(viewport.height)}px`;

      const canvas = document.createElement("canvas");
      canvas.width = Math.round(viewport.width * dpr);
      canvas.height = Math.round(viewport.height * dpr);
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      wrap.append(canvas);

      pagesEl.append(wrap);

      await pageObj.render({
        canvasContext: canvas.getContext("2d", { alpha: false }),
        viewport,
        transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null,
      }).promise;

      scaleNow = scale;
      if (token !== renderToken) return;
    }

    updateChrome();
  }

  async function paintScroll(token) {
    pagesEl.className = "rd-pages is-scroll";
    pagesEl.innerHTML = "";
    if (scrollObserver) scrollObserver.disconnect();

    const first = await pdf.getPage(1);
    if (token !== renderToken) return;
    const base = first.getViewport({ scale: 1 });
    const scale = computeScale(base, 1);
    scaleNow = scale;

    const width = Math.round(base.width * scale);
    const height = Math.round(base.height * scale);

    for (let n = 1; n <= total; n += 1) {
      const wrap = document.createElement("div");
      wrap.className = "rd-page";
      wrap.dataset.page = String(n);
      wrap.style.width = `${width}px`;
      wrap.style.height = `${height}px`;
      wrap.innerHTML = '<canvas aria-hidden="true"></canvas>';
      pagesEl.append(wrap);
    }

    scrollObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const wrap = entry.target;
          if (wrap.dataset.rendered === "1" || wrap.dataset.busy === "1") return;
          scrollObserver.unobserve(wrap);
          renderIntoScroll(wrap, Number(wrap.dataset.page), scale);
        });
      },
      { root: pagesEl, rootMargin: "700px 0px" }
    );

    $$(".rd-page", pagesEl).forEach((wrap) => scrollObserver.observe(wrap));

    requestAnimationFrame(() => {
      const target = $(`.rd-page[data-page="${page}"]`, pagesEl);
      if (target) pagesEl.scrollTop = scrollTopOf(target) - 16;
      updateChrome();
    });
  }

  async function renderIntoScroll(wrap, n, scale) {
    wrap.dataset.busy = "1";
    try {
      const pageObj = await pdf.getPage(n);
      const viewport = pageObj.getViewport({ scale });
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const canvas = $("canvas", wrap);
      canvas.width = Math.round(viewport.width * dpr);
      canvas.height = Math.round(viewport.height * dpr);
      await pageObj.render({
        canvasContext: canvas.getContext("2d", { alpha: false }),
        viewport,
        transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null,
      }).promise;
      wrap.dataset.rendered = "1";
    } catch (err) {
      console.warn("[reader]", err);
    } finally {
      wrap.dataset.busy = "0";
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Navigation                                                             */
  /* ---------------------------------------------------------------------- */

  function go(n, options = {}) {
    if (!total) return;
    const next = clamp(Math.round(n), 1, total);
    const changed = next !== page;
    page = next;

    if (mode === "scroll" && pdf) {
      const target = $(`.rd-page[data-page="${page}"]`, pagesEl);
      if (target) {
        pagesEl.scrollTo({
          top: scrollTopOf(target) - 16,
          behavior: options.instant || reduceMotion ? "auto" : "smooth",
        });
      }
      updateChrome();
      setUrl();
      return;
    }

    if (changed || options.force) {
      paint();
      updateChrome();
      setUrl();
    }
  }

  function step(delta) {
    if (mode === "scroll") go(page + delta);
    else if (mode === "spread") go(page + delta * 2);
    else go(page + delta);
  }

  function setMode(next) {
    mode = next;
    localStorage.setItem("edn:reader:mode", mode);
    zoom = 1;
    fit = "page";
    updateModeTitle();
    paint();
  }

  function updateModeTitle() {
    const btn = $("[data-rd-mode]");
    if (!btn) return;
    const labels = { single: "Page simple", spread: "Double page", scroll: "Défilement continu" };
    btn.title = `Mode : ${labels[mode]} — cliquer pour changer`;
    btn.setAttribute("aria-label", `Mode de lecture : ${labels[mode]}`);
  }

  /* ---------------------------------------------------------------------- */
  /* Outline and thumbnails                                                 */
  /* ---------------------------------------------------------------------- */

  async function pageLabel(n) {
    if (pageTexts.has(n)) return pageTexts.get(n);
    const pageObj = await pdf.getPage(n);
    const content = await pageObj.getTextContent();
    const text = content.items
      .map((item) => item.str)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    pageTexts.set(n, text);
    return text;
  }

  /* Le sommaire se construit à partir du plus gros texte de chaque page,
     débarrassé de son en-tête courant. */
  async function pageHeading(n) {
    try {
      const pageObj = await pdf.getPage(n);
      const content = await pageObj.getTextContent();
      const items = content.items.filter((item) => item.str && item.str.trim());
      if (!items.length) return `Page ${n}`;

      let best = null;
      for (const item of items) {
        const size = item.height || Math.hypot(item.transform[2], item.transform[3]) || 0;
        if (!best || size > best.size) best = { item, size };
      }

      const y = best.item.transform[5];
      const line = items
        .filter((item) => Math.abs(item.transform[5] - y) < 2.5)
        .sort((a, b) => a.transform[4] - b.transform[4])
        .map((item) => item.str)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();

      let label = line
        .replace(/^TOME\s+\d+\s*[•·—–-]\s*/i, "")
        .replace(/\s*[•·]\s*TOME\s+\d+\s*$/i, "")
        .replace(/\s*[•·]\s*$/, "")
        .trim();

      if (label.length > 72) {
        label = label.slice(0, 72);
        const cut = label.lastIndexOf(" ");
        label = `${label.slice(0, cut > 40 ? cut : 72).trim()}…`;
      }

      return label || `Page ${n}`;
    } catch (err) {
      return `Page ${n}`;
    }
  }

  async function buildOutline() {
    if (!outlineEl) return;
    outlineEl.innerHTML = "";
    const frag = document.createDocumentFragment();

    for (let n = 1; n <= total; n += 1) {
      const label = await pageHeading(n);
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.page = String(n);
      btn.innerHTML = `<span class="n">${String(n).padStart(2, "0")}</span><span class="t"></span>`;
      $(".t", btn).textContent = label;
      btn.addEventListener("click", () => {
        go(n);
        closeSidebarOnMobile();
      });
      li.append(btn);
      frag.append(li);
    }

    outlineEl.append(frag);
    if (outlineHint) outlineHint.hidden = true;
    updateChrome();
  }

  function buildThumbs() {
    if (!thumbsEl) return;
    thumbsEl.innerHTML = "";
    const frag = document.createDocumentFragment();

    for (let n = 1; n <= total; n += 1) {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rd-thumb";
      btn.dataset.page = String(n);
      btn.innerHTML = `<span class="rd-thumb__frame"><canvas></canvas></span><span class="rd-thumb__num">${String(n).padStart(2, "0")}</span>`;
      btn.addEventListener("click", () => {
        go(n);
        closeSidebarOnMobile();
      });
      li.append(btn);
      frag.append(li);
    }

    thumbsEl.append(frag);

    if ("IntersectionObserver" in window) {
      thumbObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const thumb = entry.target;
            thumbObserver.unobserve(thumb);
            renderThumb(thumb, Number(thumb.dataset.page));
          });
        },
        { root: $('[data-panel="thumbs"]'), rootMargin: "300px 0px" }
      );
      $$(".rd-thumb", thumbsEl).forEach((t) => thumbObserver.observe(t));
    }
  }

  async function renderThumb(btn, n) {
    try {
      const pageObj = await pdf.getPage(n);
      const base = pageObj.getViewport({ scale: 1 });
      const target = 104;
      const scale = target / base.width;
      const viewport = pageObj.getViewport({ scale });
      const canvas = $("canvas", btn);
      canvas.width = Math.round(viewport.width * 2);
      canvas.height = Math.round(viewport.height * 2);
      await pageObj.render({
        canvasContext: canvas.getContext("2d", { alpha: false }),
        viewport,
        transform: [2, 0, 0, 2, 0, 0],
      }).promise;
    } catch (err) {
      /* a thumbnail may fail without breaking the reader */
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Search                                                                 */
  /* ---------------------------------------------------------------------- */

  let searchTimer = 0;

  async function runSearch(query) {
    const q = query.trim().toLowerCase();
    if (!resultsEl || !pdf) return;
    resultsEl.innerHTML = "";

    if (q.length < 3) {
      if (searchHint) {
        searchHint.hidden = false;
        searchHint.textContent = "Entrez au moins trois caractères.";
      }
      return;
    }

    if (searchHint) {
      searchHint.hidden = false;
      searchHint.textContent = "Recherche en cours…";
    }

    const found = [];
    for (let n = 1; n <= total; n += 1) {
      const text = await pageLabel(n);
      const lower = text.toLowerCase();
      let at = lower.indexOf(q);
      let hits = 0;
      while (at !== -1 && hits < 3) {
        found.push({
          n,
          pre: text.slice(Math.max(0, at - 42), at),
          match: text.slice(at, at + q.length),
          post: text.slice(at + q.length, at + q.length + 56),
          lead: at > 42,
        });
        hits += 1;
        at = lower.indexOf(q, at + q.length);
      }
      if (found.length >= 80) break;
    }

    if (searchHint) {
      searchHint.textContent = found.length
        ? `${found.length} résultat${found.length > 1 ? "s" : ""}.`
        : "Aucun résultat dans ce document.";
    }

    const frag = document.createDocumentFragment();
    found.forEach((hit) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.innerHTML = `<span class="p">Page ${hit.n}</span><span class="s"></span>`;
      const span = $(".s", btn);
      span.append(document.createTextNode(`${hit.lead ? "…" : ""}${hit.pre}`));
      const mark = document.createElement("mark");
      mark.textContent = hit.match;
      span.append(mark, document.createTextNode(`${hit.post}…`));
      btn.addEventListener("click", () => {
        go(hit.n);
        closeSidebarOnMobile();
      });
      li.append(btn);
      frag.append(li);
    });
    resultsEl.append(frag);
  }

  /* ---------------------------------------------------------------------- */
  /* Sidebar                                                                */
  /* ---------------------------------------------------------------------- */

  function openSidebar() {
    sidebarOpen = true;
    side?.classList.remove("is-closed");
    updateSidebarButton();
  }

  function closeSidebarOnMobile() {
    if (window.innerWidth <= 860) {
      sidebarOpen = false;
      side?.classList.add("is-closed");
      updateSidebarButton();
    }
  }

  function toggleSidebar() {
    sidebarOpen = !sidebarOpen;
    side?.classList.toggle("is-closed", !sidebarOpen);
    updateSidebarButton();
  }

  function selectTab(name) {
    $$("[data-rd-tab]").forEach((b) => {
      const active = b.dataset.rdTab === name;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    $$("[data-panel]").forEach((p) => {
      p.hidden = p.dataset.panel !== name;
    });
    if (name === "search") {
      openSidebar();
      setTimeout(() => searchInput?.focus(), 40);
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Bindings                                                               */
  /* ---------------------------------------------------------------------- */

  $("[data-rd-prev]")?.addEventListener("click", () => step(-1));
  $("[data-rd-next]")?.addEventListener("click", () => step(1));
  $("[data-rd-sidebar]")?.addEventListener("click", toggleSidebar);
  $("[data-rd-search]")?.addEventListener("click", () => {
    openSidebar();
    selectTab("search");
  });

  $$("[data-rd-tab]").forEach((btn) =>
    btn.addEventListener("click", () => selectTab(btn.dataset.rdTab))
  );

  $("[data-rd-zoomin]")?.addEventListener("click", () => {
    zoom = clamp(zoom * 1.2, 0.4, 5);
    paint();
  });

  $("[data-rd-zoomout]")?.addEventListener("click", () => {
    zoom = clamp(zoom / 1.2, 0.4, 5);
    paint();
  });

  $("[data-rd-fit]")?.addEventListener("click", () => {
    zoom = 1;
    fit = "page";
    paint();
  });

  $("[data-rd-mode]")?.addEventListener("click", () => {
    const order = ["single", "spread", "scroll"];
    setMode(order[(order.indexOf(mode) + 1) % order.length]);
  });

  $("[data-rd-fullscreen]")?.addEventListener("click", () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.();
  });

  select?.addEventListener("change", () => {
    if (!select.value) return;
    location.href = `reader.html?book=${encodeURIComponent(select.value)}`;
  });

  pageInput?.addEventListener("change", () => {
    go(Number(pageInput.value), { force: true });
  });

  pageInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      go(Number(pageInput.value), { force: true });
      pageInput.blur();
    }
  });

  searchInput?.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => runSearch(searchInput.value), 320);
  });

  document.addEventListener("keydown", (e) => {
    const tag = e.target?.tagName;
    const typing = tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA";

    if (e.key === "Escape") {
      if (document.activeElement === searchInput) searchInput.blur();
      else if (window.innerWidth <= 860) {
        sidebarOpen = false;
        side?.classList.add("is-closed");
        updateSidebarButton();
      }
      return;
    }

    if (typing) return;

    switch (e.key) {
      case "ArrowRight":
      case "PageDown":
        e.preventDefault();
        step(1);
        break;
      case "ArrowLeft":
      case "PageUp":
        e.preventDefault();
        step(-1);
        break;
      case "Home":
        e.preventDefault();
        go(1);
        break;
      case "End":
        e.preventDefault();
        go(total);
        break;
      case "+":
      case "=":
        e.preventDefault();
        zoom = clamp(zoom * 1.2, 0.4, 5);
        paint();
        break;
      case "-":
        e.preventDefault();
        zoom = clamp(zoom / 1.2, 0.4, 5);
        paint();
        break;
      case "0":
        e.preventDefault();
        zoom = 1;
        fit = "page";
        paint();
        break;
      case "f":
        e.preventDefault();
        $("[data-rd-fullscreen]")?.click();
        break;
      case "s":
        e.preventDefault();
        toggleSidebar();
        break;
      case "/":
        e.preventDefault();
        openSidebar();
        selectTab("search");
        break;
      default:
        break;
    }
  });

  stage?.addEventListener(
    "wheel",
    (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      zoom = clamp(zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15), 0.4, 5);
      paint();
    },
    { passive: false }
  );

  // Double-click toggles 100 % ↔ 200 % zoom
  pagesEl?.addEventListener("dblclick", (e) => {
    if (e.target.closest("button, a")) return;
    zoom = zoom > 1.2 ? 1 : 2;
    paint();
  });

  // Drag-to-pan when zoomed in
  let rdDragging = false;
  let rdStartX = 0;
  let rdStartY = 0;
  let rdScrollX = 0;
  let rdScrollY = 0;
  pagesEl?.addEventListener("pointerdown", (e) => {
    if (zoom <= 1.02 || e.button !== 0) return;
    rdDragging = true;
    rdStartX = e.clientX;
    rdStartY = e.clientY;
    rdScrollX = pagesEl.scrollLeft;
    rdScrollY = pagesEl.scrollTop;
    pagesEl.classList.add("is-panning");
    pagesEl.setPointerCapture?.(e.pointerId);
  });
  pagesEl?.addEventListener("pointermove", (e) => {
    if (!rdDragging) return;
    pagesEl.scrollLeft = rdScrollX - (e.clientX - rdStartX);
    pagesEl.scrollTop = rdScrollY - (e.clientY - rdStartY);
  });
  const endRdPan = () => {
    if (!rdDragging) return;
    rdDragging = false;
    pagesEl?.classList.remove("is-panning");
  };
  pagesEl?.addEventListener("pointerup", endRdPan);
  pagesEl?.addEventListener("pointercancel", endRdPan);

  let scrollTick = 0;
  pagesEl?.addEventListener("scroll", () => {
    if (mode !== "scroll" || !total) return;
    cancelAnimationFrame(scrollTick);
    scrollTick = requestAnimationFrame(() => {
      const center = pagesEl.scrollTop + pagesEl.clientHeight * 0.4;
      let best = page;
      let bestDist = Infinity;
      $$(".rd-page", pagesEl).forEach((wrap) => {
        const mid = scrollTopOf(wrap) + wrap.offsetHeight / 2;
        const dist = Math.abs(mid - center);
        if (dist < bestDist) {
          bestDist = dist;
          best = Number(wrap.dataset.page);
        }
      });
      if (best !== page) {
        page = best;
        updateChrome();
        setUrl();
      }
    });
  });

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (window.innerWidth > 860 && !sidebarOpen) {
        /* keep the user's chosen state on desktop */
      }
      paint();
    }, 180);
  });

  /* ---------------------------------------------------------------------- */
  /* Load                                                                   */
  /* ---------------------------------------------------------------------- */

  announce("Ouverture du volume…");

  pdfjs
    .getDocument(info.file)
    .promise.then(async (doc) => {
      pdf = doc;
      total = doc.numPages;
      page = clamp(startPage, 1, total);
      loading?.classList.add("is-hidden");
      buildThumbs();
      paint();
      buildOutline();
    })
    .catch((err) => {
      console.warn("[reader]", err);
      if (loadingText) loadingText.textContent = "Impossible d'ouvrir ce document.";
      if (loading) loading.classList.remove("is-hidden");
    });
})();

/* --------------------------------------------------------------------------
   Mode nuit du lecteur
   -------------------------------------------------------------------------- */
(() => {
  const btn = document.querySelector("[data-rd-night]");
  if (!btn) return;
  const KEY = "edn:reader:night";

  const apply = (on) => {
    document.body.classList.toggle("is-night", on);
    btn.setAttribute("aria-pressed", String(on));
    btn.title = on ? "Mode jour" : "Mode nuit";
    btn.setAttribute("aria-label", on ? "Passer en mode jour" : "Passer en mode nuit");
  };

  let on = false;
  try { on = localStorage.getItem(KEY) === "1"; } catch (err) {}
  apply(on);

  btn.addEventListener("click", () => {
    on = !document.body.classList.contains("is-night");
    apply(on);
    try { localStorage.setItem(KEY, on ? "1" : "0"); } catch (err) {}
  });
})();

