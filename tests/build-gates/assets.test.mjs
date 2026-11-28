import test from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";

const CRITICAL_PAGES = [
  "index.html",
  "register.html",
  "login.html",
  "account.html",
  "about.html",
  "venue.html",
  "privacy.html",
  "refund.html",
  "terms.html",
  "checkin.html",
  "dashboard.html",
  "registrations.html",
  "expenses.html",
  "ops.html",
  "pages.html",
  "reflections.html",
  "403.html",
];

const CRITICAL_STATIC_FILES = [
  "css/style.css",
  "js/common.js",
  "favicon.svg",
];

const BROCHURE_ASSETS = [
  "docs/BIAAC_2027_All_Page_Final.pdf",
  "docs/BIAAC_2027_A4_English.pdf",
  "docs/BIAAC_2027_A4_Hindi.pdf",
  "docs/BIAAC_2027_A4_Kannada.pdf",
  "docs/BIAAC_2027_A4_Malayalam.pdf",
  "docs/BIAAC_2027_A4_Tamil.pdf",
  "docs/BIAAC_2027_A4_Telugu.pdf",
  "img/brochure/page-1.jpg",
  "img/brochure/page-2.jpg",
  "img/brochure/page-3.jpg",
  "img/brochure/page-4.jpg",
  "img/brochure/a4-english.jpg",
  "img/brochure/a4-hindi.jpg",
  "img/brochure/a4-kannada.jpg",
  "img/brochure/a4-malayalam.jpg",
  "img/brochure/a4-tamil.jpg",
  "img/brochure/a4-telugu.jpg",
];

test("Asset Integrity Verification", async (t) => {
  for (const page of CRITICAL_PAGES) {
    await t.test(`HTML Page Exists and Non-Empty: public/${page}`, () => {
      const fullPath = path.join("public", page);
      assert.ok(fs.existsSync(fullPath), `Missing required page: ${fullPath}`);
      const stats = fs.statSync(fullPath);
      assert.ok(stats.size > 50, `Page is suspiciously small or empty: ${fullPath} (${stats.size} bytes)`);
    });
  }

  for (const asset of CRITICAL_STATIC_FILES) {
    await t.test(`Static Asset Exists and Non-Empty: public/${asset}`, () => {
      const fullPath = path.join("public", asset);
      assert.ok(fs.existsSync(fullPath), `Missing required asset: ${fullPath}`);
      const stats = fs.statSync(fullPath);
      assert.ok(stats.size > 50, `Asset is empty: ${fullPath} (${stats.size} bytes)`);
    });
  }

  for (const doc of BROCHURE_ASSETS) {
    await t.test(`Brochure Asset Exists and Non-Empty: public/${doc}`, () => {
      const fullPath = path.join("public", doc);
      assert.ok(fs.existsSync(fullPath), `Missing brochure asset: ${fullPath}`);
      const stats = fs.statSync(fullPath);
      assert.ok(stats.size > 1000, `Brochure asset too small or corrupt: ${fullPath} (${stats.size} bytes)`);
    });
  }
});
