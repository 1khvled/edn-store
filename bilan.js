/* Bilan local du tunnel — lit edn:events dans localStorage, agrège, exporte. */
(() => {
  const KEY = "edn:events";
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } };
  const fmt = (t) => new Date(t).toLocaleString("fr-FR");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const render = () => {
    const list = read();
    document.querySelector("[data-bilan-when]").textContent = list.length
      ? list.length + " événement" + (list.length > 1 ? "s" : "") + " · depuis le " + fmt(list[0].t)
      : "Aucun événement dans ce navigateur.";

    const counts = {};
    for (const e of list) counts[e.n] = (counts[e.n] || 0) + 1;
    const countsHtml = Object.keys(counts)
      .sort((a, b) => String(a).localeCompare(String(b), "fr"))
      .map((k) => '<div class="bilan-stat"><b>' + counts[k] + "</b><span>" + esc(k) + "</span></div>")
      .join("");
    const views = counts.view || 0;
    const clicks = list.length - views;
    const rate = views ? (clicks / views * 100).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " %" : "—";
    const rateHtml = '<div class="bilan-stat bilan-stat--rate"><b>' + rate + "</b><span>taux de clic — clics / vues</span></div>";
    document.querySelector("[data-bilan-counts]").innerHTML =
      countsHtml ? countsHtml + rateHtml : rateHtml + '<p class="bilan-note">Rien à afficher : naviguez sur le site puis revenez.</p>';

    const byBook = {};
    for (const e of list) if (e.b) byBook[e.b] = (byBook[e.b] || 0) + 1;
    const bookHtml = Object.entries(byBook)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => "<li><span>" + esc(k) + "</span><b>" + v + "</b></li>")
      .join("");
    document.querySelector("[data-bilan-books]").innerHTML = bookHtml || "<li><span>—</span><b>0</b></li>";

    const byPath = {};
    for (const e of list) byPath[e.p] = (byPath[e.p] || 0) + 1;
    const pathHtml = Object.entries(byPath)
      .sort((a, b) => b[1] - a[1]).slice(0, 12)
      .map(([k, v]) => "<li><span>" + esc(k) + "</span><b>" + v + "</b></li>")
      .join("");
    document.querySelector("[data-bilan-paths]").innerHTML = pathHtml || "<li><span>—</span><b>0</b></li>";

    const rows = list.slice(-20).reverse()
      .map((e) => "<tr><td>" + fmt(e.t) + "</td><td>" + esc(e.n) + '</td><td>' + (esc(e.b) || "—") + "</td><td>" + esc(e.p) + "</td></tr>")
      .join("");
    document.querySelector("[data-bilan-events]").innerHTML = rows || '<tr><td colspan="4">—</td></tr>';
  };

  const download = (name, text, mime) => {
    const blob = new Blob([text], { type: mime });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  const buildReport = () => {
    const list = read();
    const counts = {};
    const byBook = {};
    const byPath = {};
    for (const e of list) {
      counts[e.n] = (counts[e.n] || 0) + 1;
      if (e.b) byBook[e.b] = (byBook[e.b] || 0) + 1;
      byPath[e.p] = (byPath[e.p] || 0) + 1;
    }
    const views = counts.view || 0;
    const clicks = list.length - views;
    const rate = views ? (clicks / views * 100).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " %" : "—";
    const lines = [
      "Bilan local du tunnel — export du " + fmt(Date.now()),
      list.length + " événement" + (list.length > 1 ? "s" : "") + " · depuis le " + (list.length ? fmt(list[0].t) : "—"),
      "Taux de clic : " + rate + " (" + clicks + " clics / " + views + " vues)",
      "",
      "Événements (par nom) :",
      ...Object.keys(counts).sort((a, b) => String(a).localeCompare(String(b), "fr")).map((k) => "- " + k + " : " + counts[k]),
      "",
      "Par tome :",
      ...Object.entries(byBook).sort((a, b) => b[1] - a[1]).map(([k, v]) => "- " + k + " : " + v),
      "",
      "Par page :",
      ...Object.entries(byPath).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => "- " + k + " : " + v),
    ];
    return lines.join("\n");
  };

  document.querySelector("[data-export=csv]").addEventListener("click", () => {
    const rows = [["date", "event", "book", "path"]];
    for (const e of read()) rows.push([new Date(e.t).toISOString(), e.n, e.b || "", e.p]);
    const csv = rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(",")).join("\n");
    download("edn-tunnel-" + new Date().toISOString().slice(0, 10) + ".csv", csv, "text/csv;charset=utf-8");
  });

  document.querySelector("[data-export=json]").addEventListener("click", () => {
    download("edn-tunnel-" + new Date().toISOString().slice(0, 10) + ".json",
      JSON.stringify({ exportedAt: new Date().toISOString(), events: read() }, null, 2), "application/json");
  });

  const copyButton = document.querySelector("[data-copy-report]");
  if (copyButton) {
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(buildReport());
      } catch (err) {
        /* Repli silencieux : presse-papiers indisponible, rien à signaler. */
      }
    });
  }

  document.querySelector("[data-clear]").addEventListener("click", () => {
    if (confirm("Effacer le journal de ce navigateur ?")) { localStorage.removeItem(KEY); render(); }
  });

  render();
})();
