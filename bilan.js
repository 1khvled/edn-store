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
      .sort((a, b) => counts[b] - counts[a])
      .map((k) => '<div class="bilan-stat"><b>' + counts[k] + "</b><span>" + esc(k) + "</span></div>")
      .join("");
    document.querySelector("[data-bilan-counts]").innerHTML =
      countsHtml || '<p class="bilan-note">Rien à afficher : naviguez sur le site puis revenez.</p>';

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

  document.querySelector("[data-clear]").addEventListener("click", () => {
    if (confirm("Effacer le journal de ce navigateur ?")) { localStorage.removeItem(KEY); render(); }
  });

  render();
})();
