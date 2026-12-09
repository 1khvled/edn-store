import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./core.mjs";

/* Le portier : la boutique et le site ne doivent pas diverger en silence.
 *
 * Lecture de _audit/gumroad.json (produit par verify-gumroad.mjs) et verdict.
 * Utilisé par build.mjs : en mode --strict, une dérive bloque la construction.
 * En mode normal, la construction a lieu mais le verdict est écrit dans
 * _audit/gate.json et affiché.
 */

const DAY = 86400000;

export function checkGate({ maxAgeDays = 14 } = {}) {
  const file = path.join(ROOT, "_audit", "gumroad.json");
  const reasons = [];

  if (!fs.existsSync(file)) {
    return {
      ok: false,
      audit: null,
      ageDays: null,
      reasons: ["aucun audit : lancer node _build/verify-gumroad.mjs"],
    };
  }

  const audit = JSON.parse(fs.readFileSync(file, "utf8"));
  const ageDays = Math.floor((Date.now() - new Date(audit.checkedAt).getTime()) / DAY);

  if (ageDays > maxAgeDays) reasons.push(`audit vieux de ${ageDays} jours (max ${maxAgeDays})`);
  if (audit.priceMismatch) reasons.push(`${audit.priceMismatch}/${audit.products} prix différents du site`);
  if (audit.staleFiles) reasons.push(`${audit.staleFiles}/${audit.products} fichiers antérieurs aux PDF`);
  if (audit.publishedFalse) reasons.push(`${audit.publishedFalse}/${audit.products} produits non publiés`);

  return { ok: reasons.length === 0, audit, ageDays, reasons };
}

export function reportGate() {
  const g = checkGate();
  const out = {
    checkedAt: new Date().toISOString(),
    ok: g.ok,
    auditDate: g.audit?.checkedAt || null,
    ageDays: g.ageDays,
    products: g.audit?.products ?? null,
    priceMismatch: g.audit?.priceMismatch ?? null,
    staleFiles: g.audit?.staleFiles ?? null,
    publishedFalse: g.audit?.publishedFalse ?? null,
    reasons: g.reasons,
  };
  fs.mkdirSync(path.join(ROOT, "_audit"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, "_audit", "gate.json"), JSON.stringify(out, null, 2), "utf8");
  return out;
}
