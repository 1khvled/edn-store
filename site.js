/* EDN — interface behaviour: masthead, drawer, shelf, reader demo, catalogue. */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------------- */
  /* Masthead                                                                */
  /* ---------------------------------------------------------------------- */

  const masthead = $("[data-masthead]");
  if (masthead) {
    const onScroll = () => masthead.classList.toggle("is-stuck", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------------------------------------------------------------------- */
  /* Mobile drawer                                                           */
  /* ---------------------------------------------------------------------- */

  const toggle = $("[data-menu-toggle]");
  const drawer = $("[data-drawer]");

  if (toggle && drawer) {
    const label = $("[data-menu-label]", toggle);
    const setOpen = (open) => {
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      toggle.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("menu-open", open);
      if (label) label.textContent = open ? "Fermer" : "Menu";
    };

    toggle.addEventListener("click", () => setOpen(!drawer.classList.contains("is-open")));
    $$("a", drawer).forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ---------------------------------------------------------------------- */
  /* Reveal                                                                  */
  /* ---------------------------------------------------------------------- */

  if (!reduceMotion && "IntersectionObserver" in window) {
    const targets = $$(".section__head, .demo, .method__item, .free-item, .quote blockquote, .pack-close, .pack-note");
    targets.forEach((el) => el.classList.add("reveal"));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    targets.forEach((el) => io.observe(el));
  }

  /* ---------------------------------------------------------------------- */
  /* Shelf                                                                   */
  /* ---------------------------------------------------------------------- */

  const shelf = $("[data-shelf]");
  if (shelf) {
    let down = false;
    let startX = 0;
    let startScroll = 0;
    let moved = false;

    shelf.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") return;
      down = true;
      moved = false;
      startX = e.clientX;
      startScroll = shelf.scrollLeft;
      shelf.classList.add("is-dragging");
    });

    window.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      shelf.scrollLeft = startScroll - dx;
    });

    window.addEventListener("pointerup", () => {
      if (!down) return;
      down = false;
      shelf.classList.remove("is-dragging");
    });

    shelf.addEventListener("click", (e) => {
      if (moved) {
        e.preventDefault();
        moved = false;
      }
    });

    const step = () => Math.round(shelf.clientWidth * 0.8);
    $("[data-shelf-prev]")?.addEventListener("click", () =>
      shelf.scrollBy({ left: -step(), behavior: reduceMotion ? "auto" : "smooth" })
    );
    $("[data-shelf-next]")?.addEventListener("click", () =>
      shelf.scrollBy({ left: step(), behavior: reduceMotion ? "auto" : "smooth" })
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Home reader demo                                                        */
  /* ---------------------------------------------------------------------- */

  const demo = $("[data-demo]");
  if (demo && window.pdfjsLib) {
    const pdfjs = window.pdfjsLib;
    pdfjs.GlobalWorkerOptions.workerSrc = "vendor/pdfjs/pdf.worker.min.js";

    const canvases = $$("[data-demo-canvas]", demo);
    const fallback = $("[data-demo-fallback]", demo);
    const status = $("[data-demo-status]", demo);
    const counter = $("[data-demo-count]", demo);
    const prev = $("[data-demo-prev]", demo);
    const next = $("[data-demo-next]", demo);
    const stage = $(".demo__stage", demo);
    const ctxs = canvases.map((c) => c.getContext("2d", { alpha: false }));

    if (fallback && window.innerWidth <= 720) {
      fallback.src = "previews/preview-01-lca-p2.webp";
      fallback.width = 774;
    }

    let doc = null;
    let pageNo = 2;
    let total = 0;
    let columns = window.innerWidth > 720 ? 2 : 1;
    let rendering = false;
    let queued = false;
    let firstPainted = false;

    const limitStart = () => total;

    const sizeTo = async () => {
      if (!doc) return;

      const numbers =
        columns === 2 ? [pageNo, pageNo + 1].filter((n) => n <= total) : [pageNo];
      const pages = [];
      for (const n of numbers) pages.push(await doc.getPage(n));

      const base = pages[0].getViewport({ scale: 1 });
      const cs = getComputedStyle(stage);
      const padX = parseFloat(cs.paddingLeft) || 0;
      const padY = parseFloat(cs.paddingTop) || 0;
      const availW = Math.max(160, stage.clientWidth - 2 * padX);
      const availH = Math.max(160, stage.clientHeight - 2 * padY);
      const gap = pages.length > 1 ? 1 : 0;
      const scale = Math.min(
        (availW - gap) / (base.width * pages.length),
        availH / base.height
      );
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvases.forEach((c) => {
        c.style.display = "none";
      });

      for (let i = 0; i < pages.length; i += 1) {
        const canvas = canvases[i];
        const viewport = pages[i].getViewport({ scale });
        canvas.style.display = "block";
        canvas.width = Math.round(viewport.width * dpr);
        canvas.height = Math.round(viewport.height * dpr);
        canvas.style.width = `${Math.round(viewport.width)}px`;
        canvas.style.height = `${Math.round(viewport.height)}px`;

        await pages[i].render({
          canvasContext: ctxs[i],
          viewport,
          transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null,
        }).promise;
      }

      if (!firstPainted) {
        firstPainted = true;
        fallback?.classList.add("is-hidden");
      }
    };

    const paintChrome = () => {
      const shown =
        columns === 2 && pageNo + 1 <= total ? `${pageNo}–${pageNo + 1}` : `${pageNo}`;
      counter.textContent = `${shown} / ${total}`;
      if (prev) prev.disabled = pageNo <= 1;
      if (next) next.disabled = pageNo >= limitStart();
    };

    const show = async (n, options = {}) => {
      if (!doc) return;
      if (options.columns) columns = options.columns;
      pageNo = Math.min(Math.max(1, Math.round(n)), limitStart());

      if (rendering) {
        queued = true;
        return;
      }
      rendering = true;
      try {
        await sizeTo();
      } catch (err) {
        console.warn("[demo]", err);
      } finally {
        rendering = false;
        paintChrome();
        if (queued) {
          queued = false;
          show(pageNo);
        }
      }
    };

    const resize = () => {
      clearTimeout(resize.t);
      resize.t = setTimeout(() => {
        const nextColumns = window.innerWidth > 720 ? 2 : 1;
        show(pageNo, { columns: nextColumns });
      }, 180);
    };
    window.addEventListener("resize", resize);

    prev?.addEventListener("click", () => show(pageNo - columns));
    next?.addEventListener("click", () => show(pageNo + columns));
    demo.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(pageNo - columns);
      if (e.key === "ArrowRight") show(pageNo + columns);
    });

    pdfjs
      .getDocument(demo.dataset.src)
      .promise.then(async (loaded) => {
        doc = loaded;
        total = doc.numPages;
        pageNo = 2;
        status.classList.add("is-hidden");
        await show(pageNo);
      })
      .catch((err) => {
        console.warn("[demo]", err);
        status.textContent = "Aperçu indisponible";
      });
  }

  /* ---------------------------------------------------------------------- */
  /* Catalogue                                                               */
  /* ---------------------------------------------------------------------- */

  const catalogue = $("[data-catalogue]");
  const dataEl = $("#cat-data");
  if (catalogue && dataEl) {
    const books = JSON.parse(dataEl.textContent);
    const bySlug = new Map(books.map((b) => [b.slug, b]));
    const rows = $$(".cat-row", catalogue);
    const search = $("[data-cat-search]", catalogue);
    const filters = $$("[data-cat-filter]", catalogue);
    const countEl = $("[data-cat-count]", catalogue);
    const empty = $("[data-cat-empty]", catalogue);

    const plate = {
      cover: $("[data-plate-cover]", catalogue),
      num: $("[data-plate-num]", catalogue),
      title: $("[data-plate-title]", catalogue),
      college: $("[data-plate-college]", catalogue),
      pages: $("[data-plate-pages]", catalogue),
      price: $("[data-plate-price]", catalogue),
      chapters: $("[data-plate-chapters]", catalogue),
      read: $("[data-plate-read]", catalogue),
      buy: $("[data-plate-buy]", catalogue),
    };

    const euro = (n) =>
      new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);

    let current = rows[0]?.dataset.book;
    let category = "all";

    const paint = (slug) => {
      const book = bySlug.get(slug);
      if (!book || !plate.cover) return;
      current = slug;
      plate.cover.src = book.cover;
      plate.cover.alt = `Couverture — ${book.title}`;
      plate.num.textContent = `Tome ${String(book.n).padStart(2, "0")}`;
      plate.title.textContent = book.title;
      plate.college.textContent = book.college;
      plate.pages.textContent = `${book.pages.toLocaleString("fr-FR")} pages`;
      plate.price.textContent = book.free ? "Offert" : book.packOnly ? "Au pack" : euro(book.price);
      plate.chapters.innerHTML = book.chapters
        .slice(0, 7)
        .map((c) => `<li>${c.replace(/[&<>]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[m]))}</li>`)
        .join("");
      plate.read.href = book.reader;
      if (book.free) {
        plate.buy.href = book.freeDownload;
        plate.buy.textContent = "Télécharger le Word";
        plate.buy.removeAttribute("target");
        plate.buy.setAttribute("download", "");
      } else if (book.packOnly) {
        plate.buy.href = "pack.html";
        plate.buy.textContent = "Voir le pack";
        plate.buy.removeAttribute("target");
        plate.buy.removeAttribute("download");
      } else {
        plate.buy.href = book.buy;
        plate.buy.textContent = "Acheter";
        plate.buy.target = "_blank";
        plate.buy.rel = "noopener noreferrer";
        plate.buy.removeAttribute("download");
      }
      rows.forEach((r) => r.classList.toggle("is-active", r.dataset.book === slug));
    };

    rows.forEach((row) => {
      row.addEventListener("mouseenter", () => paint(row.dataset.book));
      row.addEventListener("focusin", () => paint(row.dataset.book));
    });

    const normalize = (s) =>
      s
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    const apply = () => {
      const q = normalize(search?.value.trim() || "");
      let visible = 0;
      rows.forEach((row) => {
        const okCat = category === "all" || row.dataset.cat === category;
        const okText = !q || normalize(row.dataset.search || "").includes(q);
        const show = okCat && okText;
        row.hidden = !show;
        if (show) visible += 1;
      });
      if (countEl) countEl.textContent = `${visible} volume${visible > 1 ? "s" : ""}`;
      if (empty) empty.hidden = visible !== 0;
      const firstVisible = rows.find((r) => !r.hidden);
      if (firstVisible && (!bySlug.has(current) || rows.find((r) => r.dataset.book === current)?.hidden)) {
        paint(firstVisible.dataset.book);
      }
    };

    search?.addEventListener("input", apply);

    filters.forEach((btn) => {
      btn.addEventListener("click", () => {
        category = btn.dataset.catFilter;
        filters.forEach((b) => b.classList.toggle("is-active", b === btn));
        apply();
      });
    });

    const wanted = new URLSearchParams(location.search).get("book");
    if (wanted && bySlug.has(wanted)) {
      paint(wanted);
      const row = rows.find((r) => r.dataset.book === wanted);
      if (row) row.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
    } else if (rows[0]) {
      paint(rows[0].dataset.book);
    }
  }
})();

/* --------------------------------------------------------------------------
   Catalogue — tri ([data-sort]) ; boutons [data-copy] — retour « copié »
   Délégation : fonctionne avec les boutons ajoutés après coup, sans
   toucher aux gestionnaires existants (filtre, aperçu, dialog…).
   -------------------------------------------------------------------------- */
(() => {
  let bySlug = new Map();
  try {
    const dataEl = document.getElementById("cat-data");
    if (dataEl) bySlug = new Map(JSON.parse(dataEl.textContent).map((b) => [b.slug, b]));
  } catch {
    /* sans données JSON, le tri retombe sur le texte des lignes */
  }

  const titleOf = (row) =>
    bySlug.get(row.dataset.book)?.title ||
    row.querySelector(".cat-row__title")?.textContent.trim() ||
    row.dataset.book ||
    "";

  const pagesOf = (row) => {
    const book = bySlug.get(row.dataset.book);
    if (book && Number.isFinite(book.pages)) return book.pages;
    const digits = row.querySelector(".cat-row__pages")?.textContent.replace(/\D/g, "");
    return digits ? parseInt(digits, 10) : 0;
  };

  /* Tri instantané : aucun déplacement animé, donc rien à désactiver
     pour prefers-reduced-motion. Réappendre les lignes conserve leur
     état (hidden) et leurs écouteurs (survol, aperçu). */
  let sortKey = null;
  let sortDir = 1;

  document.addEventListener("click", (e) => {
    const btn = e.target.closest?.("[data-sort]");
    const list = document.querySelector("[data-cat-list]");
    if (!btn || !list) return;
    e.preventDefault();

    const raw = (btn.dataset.sort || "").toLowerCase();
    const key = raw.includes("page") ? "pages" : "title";
    if (raw.includes("desc")) sortDir = -1;
    else if (raw.includes("asc")) sortDir = 1;
    else if (sortKey === key) sortDir = -sortDir;
    else sortDir = 1;
    sortKey = key;

    const rows = [...list.querySelectorAll(".cat-row")];
    const byTitle = (a, b) =>
      titleOf(a).localeCompare(titleOf(b), "fr-FR", { sensitivity: "base", numeric: true });
    rows.sort((a, b) => {
      const cmp = key === "pages" ? pagesOf(a) - pagesOf(b) || byTitle(a, b) : byTitle(a, b);
      return cmp * sortDir;
    });
    rows.forEach((row) => list.append(row));

    const keyOf = (b) =>
      (b.dataset.sort || "").toLowerCase().includes("page") ? "pages" : "title";
    document.querySelectorAll("[data-sort]").forEach((b) => {
      const on = keyOf(b) === key;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });
  });

  /* Copie d’un lien : le libellé devient « Copié » deux secondes.
     On ne remplace que le nœud texte du libellé, jamais les icônes. */
  const live = document.createElement("span");
  live.className = "copy-live";
  live.setAttribute("aria-live", "polite");
  document.body.append(live);

  const originals = new WeakMap();
  const timers = new Map();

  const labelNode = (btn) =>
    btn.querySelector("[data-copy-label], [data-copy-status], .copy-label") ||
    [...btn.querySelectorAll("span")].find((s) => s.textContent.trim()) ||
    [...btn.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim()) ||
    btn;

  const flash = (btn, message, ok) => {
    const node = labelNode(btn);
    if (!originals.has(btn)) {
      originals.set(btn, {
        node,
        html: node.nodeType === Node.ELEMENT_NODE ? node.innerHTML : null,
        text: node.textContent,
      });
    }
    clearTimeout(timers.get(btn));
    node.textContent = message;
    btn.classList.toggle("is-copied", ok);
    live.textContent = ok ? "Lien copié." : message;
    timers.set(
      btn,
      setTimeout(() => {
        const orig = originals.get(btn);
        if (orig) {
          if (orig.html !== null) orig.node.innerHTML = orig.html;
          else orig.node.textContent = orig.text;
        }
        btn.classList.remove("is-copied");
        originals.delete(btn);
        timers.delete(btn);
        live.textContent = "";
      }, 2000)
    );
  };

  const textToCopy = (btn) => {
    let value =
      (btn.dataset.copyUrl || btn.dataset.copyHref || "").trim();
    const raw = (btn.dataset.copy || "").trim();
    if (!value && raw && !/^[#.[]/.test(raw)) value = raw;
    if (!value && raw) {
      const target = document.querySelector(raw);
      if (target) value = target.value || target.href || target.textContent.trim();
    }
    if (!value && btn.dataset.copyTarget) {
      const target = document.querySelector(btn.dataset.copyTarget);
      if (target) value = target.value || target.href || target.textContent.trim();
    }
    if (!value) {
      const link = btn.closest(".cat-row, [data-book], article, li")?.querySelector("a[href]");
      if (link) value = link.href;
    }
    if (!value) value = location.href;
    try {
      value = new URL(value, location.href).href;
    } catch {
      /* valeur déjà absolue ou texte libre : on la laisse telle quelle */
    }
    return value;
  };

  const writeClipboard = async (text) => {
    if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;opacity:0";
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    area.remove();
    if (!ok) throw new Error("copie impossible");
  };

  document.addEventListener("click", (e) => {
    const btn = e.target.closest?.("[data-copy]");
    if (!btn) return;
    e.preventDefault();
    writeClipboard(textToCopy(btn)).then(
      () => flash(btn, "Copié", true),
      () => flash(btn, "Copie impossible", false)
    );
  });
})();

/* --------------------------------------------------------------------------
   Sticky buy bar — product pages, phones
   -------------------------------------------------------------------------- */
(() => {
  const bar = document.querySelector("[data-buybar]");
  if (!bar) return;

  const footer = document.querySelector(".footer");
  let queued = false;

  const update = () => {
    queued = false;
    const passedHero = window.scrollY > 460;
    const footerTop = footer ? footer.getBoundingClientRect().top : Infinity;
    const atFooter = footerTop < window.innerHeight - 30;
    bar.classList.toggle("is-visible", passedHero && !atFooter);
  };

  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  update();
})();


/* --------------------------------------------------------------------------
   Catalogue — quick view dialog
   -------------------------------------------------------------------------- */
(() => {
  const dlg = document.querySelector("[data-qv]");
  const dataEl = document.getElementById("cat-data");
  if (!dlg || !dataEl) return;

  let books = [];
  try { books = JSON.parse(dataEl.textContent); } catch (err) { return; }
  const bySlug = new Map(books.map((b) => [b.slug, b]));
  const price = (b) => (b.free ? "Offert" : b.packOnly ? "Au pack — 79 €" : b.price.toFixed(2).replace(".", ",") + " €");

  const $ = (sel) => dlg.querySelector(sel);

  const open = (slug) => {
    const b = bySlug.get(slug);
    if (!b) return;

    $("[data-qv-cover]").src = b.cover;
    $("[data-qv-cover]").alt = "Couverture — " + b.title;
    $("[data-qv-num]").textContent = "Tome " + String(b.n).padStart(2, "0");
    $("[data-qv-title]").textContent = b.title;
    $("[data-qv-college]").textContent = b.college || "";
    $("[data-qv-pages]").textContent = b.pages.toLocaleString("fr-FR") + " pages";
    $("[data-qv-price]").textContent = price(b);

    const list = $("[data-qv-chapters]");
    list.innerHTML = "";
    const chapters = (b.chapters || []).slice(0, 7);
    if (!chapters.length) {
      const li = document.createElement("li");
      li.textContent = "Le sommaire détaillé se découvre dans l'extrait.";
      list.append(li);
    } else {
      chapters.forEach((c, i) => {
        const li = document.createElement("li");
        const n = document.createElement("span");
        n.textContent = String(i + 1).padStart(2, "0");
        const t = document.createElement("span");
        t.textContent = c.replace(/^chapitre\s+\d+\s*[:—–-]\s*/i, "");
        li.append(n, t);
        list.append(li);
      });
    }

    $("[data-qv-read]").href = b.reader;
    $("[data-qv-book]").href = "livre-" + b.slug + ".html";
    const buy = $("[data-qv-buy]");
    buy.href = b.buy || "pack.html";
    buy.textContent = b.free ? "Télécharger" : b.packOnly ? "Voir le pack" : "Acheter ce tome";

    dlg.showModal();
    $("[data-qv-close]").focus();
  };

  document.querySelector("[data-cat-list]")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-peek]");
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    open(btn.dataset.peek);
  });

  $("[data-qv-close]").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) dlg.close();
  });
})();

/* --------------------------------------------------------------------------
   Polish runtime — image fade-in, hero parallax
   -------------------------------------------------------------------------- */
(() => {
  /* fade in only the images that are still loading, so a JS failure can
     never leave a blank page */
  /* only below-the-fold images: fading the hero would delay the LCP by the
     length of the transition (measured: 2.08 s -> 2.6 s) */
  document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
    if (img.complete) return;
    img.classList.add("is-loading");
    const done = () => img.classList.remove("is-loading");
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
  });

  const stack = document.querySelector(".hero__stack");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!stack || reduce.matches) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY;
    if (y > 900) return;
    stack.style.transform = "translate3d(0," + (y * 0.06).toFixed(1) + "px,0)";
  };
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }, { passive: true });
})();


/* --------------------------------------------------------------------------
   À l'intérieur — swap the three pages when a tome tab is chosen
   -------------------------------------------------------------------------- */
(() => {
  const stage = document.querySelector("[data-lookstage]");
  const tabs = [...document.querySelectorAll("[data-lookbook]")];
  if (!stage || !tabs.length) return;

  const pages = [...stage.querySelectorAll("[data-lookpage]")];
  const cta = document.querySelector("[data-lookcta]");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const titles = new Map(
    tabs.map((t) => [t.dataset.lookbook, t.querySelector(".lookhome__tab-t").textContent.trim()])
  );

  const apply = (slug) => {
    pages.forEach((a) => {
      const n = a.dataset.lookpage;
      const img = a.querySelector("img");
      img.src = "previews/pages/" + slug + "-" + n + ".webp";
      img.alt = "Page " + n + " du " + (titles.get(slug) || slug);
      a.href = "reader.html?book=" + slug + "&p=" + n;
      a.dataset.book = slug;
    });
    if (cta) {
      cta.href = "reader.html?book=" + slug;
      cta.dataset.book = slug;
    }
    stage.classList.remove("is-swapping");
  };

  const select = (slug, focus) => {
    tabs.forEach((t) => {
      const on = t.dataset.lookbook === slug;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    if (reduce) { apply(slug); return; }
    stage.classList.add("is-swapping");
    setTimeout(() => apply(slug), 180);
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => select(tab.dataset.lookbook));
    tab.addEventListener("keydown", (e) => {
      const i = tabs.indexOf(tab);
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const next = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
        select(next.dataset.lookbook, true);
      }
    });
  });
})();


