/* ==========================================================================
   EDN — Paddle.js v2 Overlay Checkout Controller
   Intercepts all [data-paddle-product] buttons across the storefront and
   opens the localized French Paddle overlay (CB, Apple Pay, Google Pay, PayPal).
   ========================================================================== */
(() => {
  "use strict";

  const cfg = window.EDN_PADDLE || {};
  let paddleReady = false;
  let scriptRequested = false;

  function track(name, book) {
    try {
      if (typeof window.va === "function") {
        window.va("event", { name, data: { book: book || "pack", provider: "paddle" } });
      }
      const key = "edn:events";
      const list = JSON.parse(localStorage.getItem(key) || "[]");
      list.push({ t: Date.now(), n: name, b: book || "pack", p: location.pathname });
      if (list.length > 300) list.splice(0, list.length - 300);
      localStorage.setItem(key, JSON.stringify(list));
    } catch {}
  }

  function initPaddle() {
    if (paddleReady || !window.Paddle || !cfg.clientToken) return;
    try {
      if (cfg.environment === "sandbox") {
        window.Paddle.Environment.set("sandbox");
      }
      window.Paddle.Initialize({
        token: cfg.clientToken,
        eventCallback: (ev) => {
          if (!ev) return;
          if (ev.name === "checkout.completed") {
            const txId = ev.data?.transaction_id || "";
            const prod = ev.data?.custom_data?.product || "pack";
            track("purchase_completed", prod);
            const url = new URL(cfg.successUrl || "/merci.html", location.origin);
            if (txId) url.searchParams.set("tx", txId);
            url.searchParams.set("product", prod);
            location.href = url.toString();
          }
        },
      });
      paddleReady = true;
    } catch (err) {
      console.error("[EDN Paddle] Init error:", err);
    }
  }

  function loadPaddleSdk(cb) {
    if (window.Paddle) {
      initPaddle();
      if (cb) cb();
      return;
    }
    if (scriptRequested) {
      const wait = setInterval(() => {
        if (window.Paddle) {
          clearInterval(wait);
          initPaddle();
          if (cb) cb();
        }
      }, 80);
      return;
    }
    scriptRequested = true;
    const s = document.createElement("script");
    s.src = "https://cdn.paddle.com/paddle/v2/paddle.js";
    s.async = true;
    s.onload = () => {
      initPaddle();
      if (cb) cb();
    };
    document.head.appendChild(s);
  }

  // Preload Paddle SDK cleanly when clientToken is configured
  if (cfg.clientToken) {
    loadPaddleSdk();
  }

  function openFallbackModal(productKey, label) {
    let dlg = document.getElementById("edn-paddle-modal");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "edn-paddle-modal";
      dlg.style.cssText =
        "max-width:440px;width:92%;border:1px solid #d8d2c7;border-radius:10px;padding:24px;background:#faf7f1;color:#14171a;font-family:inherit;box-shadow:0 20px 50px rgba(0,0,0,.18);";
      dlg.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <strong style="font-size:1.05rem;">Paiement sécurisé Paddle</strong>
          <button type="button" data-close style="border:0;background:none;font-size:1.4rem;cursor:pointer;line-height:1;">×</button>
        </div>
        <p data-msg style="margin:0 0 14px;line-height:1.5;font-size:.95rem;color:#3a3f46;"></p>
        <p style="margin:0 0 16px;font-size:.86rem;color:#5f666f;">Besoin d'aide ? Écrivez à <a href="mailto:${cfg.supportEmail || "contact@edn-reference.fr"}" style="color:#7a2e2e;font-weight:600;">${cfg.supportEmail || "contact@edn-reference.fr"}</a> ou téléchargez d'abord nos <a href="gratuit.html" style="color:#7a2e2e;font-weight:600;">2 tomes gratuits</a>.</p>
        <button type="button" data-close class="btn btn--sm" style="width:100%;justify-content:center;">Fermer</button>
      `;
      dlg.addEventListener("click", (e) => {
        if (e.target.hasAttribute("data-close") || e.target === dlg) dlg.close();
      });
      document.body.appendChild(dlg);
    }
    const msg = dlg.querySelector("[data-msg]");
    msg.textContent = `La passerelle Paddle pour « ${label || productKey} » est prête sur le site et attend l'activation des identifiants Paddle (clientToken + Price ID) via tooling/paddle-setup.mjs.`;
    if (typeof dlg.showModal === "function") dlg.showModal();
  }

  window.ednOpenCheckout = function ednOpenCheckout(productKey, label) {
    const key = productKey || "pack";
    const priceId = cfg.prices && cfg.prices[key];
    track(key === "pack" ? "cta_pack" : "cta_buy", key);

    if (!cfg.clientToken || !priceId) {
      openFallbackModal(key, label);
      return false;
    }

    loadPaddleSdk(() => {
      if (!window.Paddle) return openFallbackModal(key, label);
      window.Paddle.Checkout.open({
        items: [{ priceId, quantity: 1 }],
        customData: { product: key, edition: "2026-v2" },
        settings: {
          displayMode: "overlay",
          theme: "light",
          locale: "fr",
          allowLogout: true,
          successUrl: `${cfg.successUrl || location.origin + "/merci.html"}?product=${encodeURIComponent(key)}`,
        },
      });
    });
    return true;
  };

  document.addEventListener("click", (e) => {
    const el = e.target.closest && e.target.closest("[data-paddle-product]");
    if (!el) return;
    const productKey = el.getAttribute("data-paddle-product");
    if (!productKey) return;
    e.preventDefault();
    const label = el.getAttribute("data-paddle-label") || el.textContent.trim();
    window.ednOpenCheckout(productKey, label);
  });
})();
