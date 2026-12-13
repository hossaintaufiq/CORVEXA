// Clicks through the main actions against a running app: `npm run build && npm start`, then `npm run e2e`.
// Uses an installed Edge by default; set BROWSER_CHANNEL=chrome to use Chrome.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? "msedge" });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.setDefaultTimeout(8000);
const problems = [];
page.on("console", (m) => ["error", "warning"].includes(m.type()) && problems.push(m.text()));
page.on("pageerror", (e) => problems.push(e.message));

const go = (route) => page.goto(BASE + route, { waitUntil: "networkidle" });
const button = (name) => page.getByRole("button", { name, exact: true });
const rows = () => page.locator("tbody tr").count();
let passed = 0;
async function step(name, run) {
  try {
    await run();
    passed++;
    console.log("ok  ", name);
  } catch (error) {
    console.log("FAIL", name, "-", error.message.split("\n")[0]);
    process.exitCode = 1;
  }
}

await step("global search opens a record", async () => {
  await go("/");
  await page.getByRole("combobox", { name: /^Search entities/ }).fill("ACC-1009");
  await page.keyboard.press("Enter");
  await page.waitForURL("**/entities?id=ACC-1009");
  await page.getByRole("dialog").waitFor();
});

await step("alerts: search, sort and paginate", async () => {
  await go("/alerts");
  const first = await page.locator("tbody tr").first().innerText();
  await button("Next page").click();
  assert.notEqual(await page.locator("tbody tr").first().innerText(), first);
  await button("Amount").click();
  await page.getByPlaceholder("Search alert").fill("ALT-5030");
  assert.equal(await rows(), 1);
});

await step("alerts: review, note, assign and escalate", async () => {
  await go("/alerts?id=ALT-5032");
  const drawer = page.getByRole("dialog");
  await button("Mark as reviewed").click();
  await button("Reviewed").waitFor();
  await drawer.getByLabel("Assigned to").selectOption("AN-02");
  await drawer.getByLabel("New note").fill("Checked by the smoke test");
  await button("Add note").click();
  await drawer.getByText("Checked by the smoke test").waitFor();
  await button("Escalate case").click();
  await button("Escalated").waitFor();
  await button("Open investigation").click();
  await page.waitForURL("**/investigations/CASE-*");
});

await step("investigation: status and steps persist across reload", async () => {
  await go("/investigations/CASE-7001");
  await button("4 Resolved").click();
  await page.getByRole("checkbox").first().click();
  await page.reload({ waitUntil: "networkidle" });
  assert.equal(await page.locator('[aria-current="step"]').innerText().then((t) => t.includes("Resolved")), true);
  assert.equal(await page.getByRole("checkbox").first().getAttribute("aria-checked"), "true");
});

await step("graph: path, expand, filter and reset", async () => {
  await go("/graph");
  const count = () => page.locator(".react-flow__node").count();
  const initial = await count();
  await button("Try ACC-1009 to PER-6001").click();
  await button("Highlight path").click();
  await page.getByText(/\d+ hops/).waitFor();
  await button("Clear").click();
  await button("Show full network").click();
  await page.waitForTimeout(600);
  assert.ok((await count()) > initial, "full network shows more nodes");
  await page.getByRole("checkbox", { name: "Account" }).click();
  await page.waitForTimeout(300);
  assert.equal(await page.locator('.react-flow__node[data-id^="ACC-"]').count(), 0);
  await button("Reset graph").click();
  await page.waitForTimeout(600);
  assert.equal(await count(), initial);
  await page.locator("#graph-search").fill("DEV-2001");
  await button("Find").click();
  await page.getByRole("heading", { name: "Android · fp 9a3f" }).waitFor();
});

await step("transactions: filter and open detail", async () => {
  await go("/transactions");
  await page.getByLabel("Status").selectOption("blocked");
  await page.locator("tbody tr").first().click();
  await page.getByRole("dialog").getByText("Related transaction graph").waitFor();
});

await step("cases: create with an alert", async () => {
  await go("/cases");
  await button("New case").click();
  const dialog = page.getByRole("dialog");
  await button("Create case").click();
  await dialog.getByRole("alert").waitFor();
  await dialog.getByLabel("Title").fill("Smoke test case");
  await dialog.getByRole("checkbox").first().click();
  await button("Create case").click();
  await page.getByRole("dialog").getByText("Smoke test case").first().waitFor();
});

await step("audit trail records those actions", async () => {
  await go("/audit");
  await page.getByPlaceholder("Search action").fill("Smoke test case");
  assert.ok((await rows()) >= 1);
  const download = page.waitForEvent("download");
  await button("Export CSV").click();
  assert.equal((await download).suggestedFilename(), "corvexa-demo-audit.csv");
});

await step("settings: thresholds validate and save", async () => {
  await go("/settings");
  await page.getByRole("tab", { name: "Risk thresholds" }).click();
  await page.getByLabel("Critical from").fill("10");
  assert.equal(await button("Save changes").isDisabled(), true);
  await page.getByLabel("Critical from").fill("95");
  await button("Save changes").click();
  await page.getByText("Settings saved").waitFor();
});

await step("analytics: chart table view and model run selector", async () => {
  await go("/analytics");
  await button("Show Fraud pattern distribution as table").click();
  await page.getByRole("rowheader", { name: "Card testing burst" }).waitFor();
  await go("/models");
  await page.getByLabel("Evaluation run").selectOption("RUN-106");
  await page.getByText("RUN-106, illustrative").waitFor();
});

await step("notifications, date range and demo reset", async () => {
  await go("/");
  await page.getByRole("button", { name: /^Notifications/ }).click();
  await page.getByRole("menuitem", { name: "Mark all as read" }).click();
  await page.getByRole("button", { name: "Notifications, 0 unread" }).waitFor();
  const analyzed = () => page.locator("dt", { hasText: "Transactions analyzed" }).locator("+ dd").innerText();
  const all = await analyzed();
  await page.getByLabel("Date range").first().selectOption("7d");
  assert.notEqual(await analyzed(), all);
  await button("Account menu").click();
  await page.getByRole("menuitem", { name: "Reset demo data" }).click();
  assert.equal(await analyzed(), all);
});

await step("mobile navigation", async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  await go("/");
  await button("Open navigation").click();
  await page.getByRole("dialog").getByRole("link", { name: "Transactions" }).click();
  await page.waitForURL("**/transactions");
});

await step("no console errors or warnings", async () => {
  assert.deepEqual(problems, []);
});

await browser.close();
console.log(`${passed} steps passed`);
