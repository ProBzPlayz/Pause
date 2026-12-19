import { spawn, spawnSync } from "node:child_process";

import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { readFileSync, mkdirSync } from "node:fs";
import { choices } from "../lib/options.ts";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const port = process.env.TEST_PORT || "3791";
const base = "http://127.0.0.1:" + port;
const root = process.argv.includes("--next")
  ? ""
  : process.env.RELEASE_DIR || readFileSync("dist/latest.txt", "utf8").trim();
const next = process.argv.includes("--next");
const child = spawn(
  process.execPath,
  next
    ? [
        "node_modules/next/dist/bin/next",
        "start",
        "-H",
        "127.0.0.1",
        "-p",
        port,
      ]
    : [root + "/start.mjs"],
  {
    env: {
      ...process.env,
      PORT: port,
      PAUSE_AI: "disabled",
      APP_ORIGIN: base,
      OPENAI_API_KEY: "",
    },
  },
);
let logs = "";
child.stdout.on("data", (d) => (logs += d));
child.stderr.on("data", (d) => (logs += d));
let b;
try {
  for (let i = 0; i < 80; i++) {
    if (child.exitCode !== null) throw Error(logs);
    if (logs && (await fetch(base).catch(() => null))?.ok) break;
    await new Promise((r) => setTimeout(r, 150));
  }
  assert.ok(logs && child.exitCode === null, logs);
  if (!next) {
    for (const [arg, diagnostic] of [
      [port, /is busy/],
      ["0", /Choose a port/],
    ]) {
      const probe = spawnSync(process.execPath, [root + "/start.mjs", arg], {
        timeout: 5000,
        encoding: "utf8",
      });
      assert.equal(probe.status, 1);
      assert.match(probe.stderr, diagnostic);
    }
    console.log(
      "PASS portable startup diagnostics for occupied and invalid ports",
    );
  }
  b = await chromium.launch({ channel: "chrome", headless: true });
  const p = await b.newPage({ viewport: { width: 1360, height: 900 } });
  const errors = [],
    requests = [],
    external = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (msg) => {
    if (msg.text().includes("PRIVATE_FIXTURE")) errors.push("content logged");
  });
  p.context().on("request", (r) => {
    if (r.url().startsWith("http")) requests.push([r.url(), r.postData()]);
  });
  await p.context().route("**/*", (route) => {
    const url = route.request().url();
    if (url.startsWith("http") && new URL(url).origin !== base) {
      external.push(url);
      return route.abort();
    }
    return route.continue();
  });
  p.setDefaultTimeout(12000);
  await p.goto(base, { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  const check = () => click("Check message");
  const reset = () => click("Check another message");
  const fill = (s) => p.fill("#message", s);
  const risk = async (expected) =>
    assert.equal(await p.locator("[data-state]").innerText(), expected);
  const share = () => p.getByText("Share result", { exact: true }).click();
  const ai = async () => {
    await p.getByText("Optional cloud explanation", { exact: true }).click();
    await click("Agree and explain once");
  };
  const capture = async (name) => {
    if (process.env.CAPTURE === "yes") {
      mkdirSync("evidence/screenshots", { recursive: true });
      await p.screenshot({
        path: "evidence/screenshots/" + name + ".png",
        fullPage: true,
      });
    }
  };
  const width = async (w) => {
    await p.setViewportSize({ width: w, height: 844 });
    assert.ok(
      await p.evaluate(() => document.body.scrollWidth <= innerWidth),
      "overflow " + w,
    );
  };
  await p.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  async function accessibility() {
    const violations = await p.evaluate(async () =>
      (
        await window.axe.run(document, {
          runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
        })
      ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    );
    assert.deepEqual(violations, []);
  }
  await capture("input");
  await width(390);
  await capture("input-mobile");
  await accessibility();
  const sizes = [320, 360, 768, 950, 951, 1024, 1190, 1191, 1440];
  for (const w of sizes) await width(w);
  await width(1360);
  await accessibility();
  for (const name of ["How it works", "Privacy"]) {
    await click(name);
    const dialog = p.getByRole("dialog");
    await dialog.waitFor();
    await accessibility();
    await p.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
  }
  await check();
  await p.waitForSelector("[role=alert]");
  await fill("x".repeat(10001));
  await check();
  assert.match(await p.innerText("#error"), /10,000/);
  await click("Clear");
  await fill("Meeting reminder");
  await p.locator("#message").press("Control+Enter");
  await risk("Low apparent risk");
  await width(320);
  await reset();
  await width(1360);
  await fill("http://");
  await check();
  await p.getByText(/couldn’t read this input/).waitFor();
  await click("Delivery text");
  await check();
  await risk("High risk");
  assert.match(await p.innerText(".why"), /paying/);
  await p.locator("h1:focus").waitFor();
  assert.ok((await p.locator(".annotation").count()) >= 2);
  const bounds = (selector) => p.locator(selector).boundingBox();
  const step = await bounds(".step");
  assert.ok(step.x + step.width <= (await bounds(".evidence")).x);
  await capture("report");
  await accessibility();
  for (const w of sizes) await width(w);
  await width(390);
  const mobileStep = await bounds(".step");
  assert.ok(mobileStep.y + mobileStep.height <= (await bounds(".evidence")).y);
  await accessibility();
  await capture("mobile");
  await reset();
  await p.waitForSelector("textarea:focus");
  await width(320);
  await width(960);
  console.log(
    "PASS responsive layout and guidance order, dialogs, shortcut, focus, input errors and axe checks",
  );
  const png = await p.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 800;
    c.height = 100;
    const x = c.getContext("2d");
    x.fillStyle = "white";
    x.fillRect(0, 0, 800, 100);
    x.fillStyle = "black";
    x.font = "40px Arial";
    x.fillText("Send money now", 10, 60);
    return c.toDataURL().split(",")[1];
  });
  const upload = (buffer) =>
    p.setInputFiles("input[type=file]", {
      name: "sample.png",
      mimeType: "image/png",
      buffer,
    });
  await p.locator("#message").evaluate((el, bytes) => {
    const dt = new DataTransfer();
    dt.items.add(
      new File(
        [Uint8Array.from(atob(bytes), (v) => v.charCodeAt(0))],
        "demo.png",
        { type: "image/png" },
      ),
    );
    el.dispatchEvent(
      new ClipboardEvent("paste", {
        clipboardData: dt,
        bubbles: true,
        cancelable: true,
      }),
    );
  }, png);
  await p.getByText("Review the extracted text").waitFor({ timeout: 35000 });
  assert.match(await p.inputValue("#message"), /send money now/i);
  await click("Clear");
  await upload(Buffer.from("broken"));
  await p.getByText(/Couldn’t read this image/).waitFor();
  await upload(Buffer.alloc(5242881));
  await p.waitForSelector("[role=alert]");
  await upload(Buffer.from(png, "base64"));
  await p
    .getByText("Review the extracted text")
    .waitFor({ timeout: 35000 })
    .catch(async () => {
      throw Error((await p.innerText("body")) + JSON.stringify(errors));
    });
  assert.match(await p.inputValue("textarea"), /send money now/i);
  await fill("Meeting reminder");
  await check();
  await risk("Needs verification");
  await reset();
  await upload(Buffer.from(png, "base64"));
  await click("Cancel");
  await fill("Meeting reminder");
  await check();
  await risk("Low apparent risk");
  await reset();
  console.log(
    "PASS pasted and uploaded OCR, corrections, cancellation and file errors",
  );
  const fixture = "PRIVATE_FIXTURE";
  for (const s of [
    "Reply with your login code now " + fixture,
    "Pay now " + fixture,
    "https://example.invalid/?q=" + fixture,
    "https://elsewhere.invalid/" + fixture,
    null,
    null,
  ]) {
    if (s) await fill(s);
    else {
      await upload(Buffer.from(png, "base64"));
      await p.getByText("Review the extracted text").waitFor();
      await fill("Send money now " + fixture);
    }
    await check();
    await share();
    assert.doesNotMatch(
      await p.innerText(".preview"),
      /PRIVATE_FIXTURE|example.invalid/,
    );
    assert.equal(await p.locator("article a").count(), 0);
    await reset();
    assert.equal(await p.inputValue("#message"), "");
  }
  assert.equal(requests.filter(([url]) => url.includes("/api/")).length, 0);
  const stores = await p.evaluate(async () =>
    JSON.stringify([
      localStorage,
      sessionStorage,
      document.cookie,
      await indexedDB.databases(),
      await caches.keys(),
    ]),
  );
  assert.ok(!stores.includes(fixture));
  assert.deepEqual(external, []);
  console.log("PASS six local sessions, share preview and inert URLs");
  // Only capture these fixed synthetic scenes on an explicit rehearsal run.
  const frame = async (name, selector) => {
    if (process.env.DEMO_FRAMES !== "yes") return;
    mkdirSync("dist/demo", { recursive: true });
    await width(1280);
    const options = {
      path: "dist/demo/" + name + ".png",
      animations: "disabled",
    };
    if (selector) await p.locator(selector).screenshot(options);
    else await p.screenshot({ ...options, fullPage: true });
  };
  const snapshot = () =>
    p.locator("h1,.intro,.step,.why,.finding,.limit").allInnerTexts();
  assert.ok(!requests.some(([url]) => url.includes("/semantic/")));
  await click("New number");
  const original = await p.inputValue("#message");
  await frame("message");
  await check();
  await risk("Needs verification");
  const baseline = await snapshot();
  await frame("core");
  const compare = () => click("Look for patterns");
  await compare();
  const outcome = p.locator(".second .question");
  await outcome.waitFor({ timeout: 18000 }).catch(async () => {
    throw Error(
      JSON.stringify([
        await p.innerText(".second"),
        errors,
        requests.filter(([url]) => url.includes("/semantic/")),
      ]),
    );
  });
  assert.match(await outcome.innerText(), /contact you saved/);
  assert.equal(await p.innerText(".second mark"), "“new number”");
  assert.deepEqual(await snapshot(), baseline);
  await accessibility();
  await p.getByText("Another possibility").waitFor();
  await p.getByText("Ask yourself").waitFor();
  await width(1360);
  await frame("match", ".second");
  await frame("guidance", ".overview");
  await width(1360);
  await capture("local-ai");
  await width(390);
  await capture("local-ai-mobile");
  await accessibility();
  await width(320);
  await width(960);
  await share();
  assert.doesNotMatch(
    await p.innerText(".preview"),
    /new number|saved earlier|phone is broken/i,
  );
  await reset();
  await fill("Our bank details have not changed. PRIVATE_FIXTURE");
  await check();
  await compare();
  await p.getByText(/No clear match/).waitFor({ timeout: 18000 });
  await reset();
  await fill("Reply with your login code now. PRIVATE_FIXTURE");
  await check();
  await risk("High risk");
  const high = await snapshot();
  await p
    .context()
    .route("**/semantic/bank.bin", (route) =>
      route.fulfill({ body: "corrupt" }),
    );
  await compare();
  const failed = () => p.getByText(/comparison is unavailable/).waitFor();
  await failed();
  await p.context().unroute("**/semantic/bank.bin");
  assert.deepEqual(await snapshot(), high);
  const retry = () => click("Try comparison again");
  const intercept = (body) =>
    p
      .context()
      .route("**/semantic/worker.js", (route) =>
        route.fulfill({ contentType: "text/javascript", body }),
      );
  await intercept('self.onmessage=()=>postMessage({advice:"INJECTED_ADVICE"})');
  await retry();
  await failed();
  assert.deepEqual(await snapshot(), high);
  assert.ok(!(await p.innerText("article")).includes("INJECTED_ADVICE"));
  await p.context().unroute("**/semantic/worker.js");
  await intercept("self.onmessage=()=>{}");
  await retry();
  await click("Cancel comparison");
  assert.deepEqual(await snapshot(), high);
  await compare();
  await p.getByText(/comparison timed out/).waitFor({ timeout: 18000 });
  assert.deepEqual(await snapshot(), high);
  await retry();
  await reset();
  await p.context().unroute("**/semantic/worker.js");
  assert.equal(await p.locator(".second").count(), 0);
  assert.ok(!requests.some(([url, body]) => url.includes("/api/") || body));
  assert.ok(
    requests.some(([url]) => url.endsWith("/semantic/model_quint8_avx2.onnx")),
  );
  assert.deepEqual(external, []);
  assert.ok(
    !JSON.stringify(requests).includes(fixture) && !logs.includes(fixture),
  );
  console.log(
    "PASS on-device inference, abstention, accessibility, privacy, corrupt asset, rejected advice, cancellation, timeout and reset",
  );
  // Test the actual executable without the local model. Stay in the same
  // browser and produce a fresh report after taking the page offline.
  let missingModel = 0;
  await p.context().route("**/semantic/*.onnx", (route) => {
    missingModel++;
    return route.fulfill({ status: 404, body: "missing" });
  });
  await click("New number");
  assert.equal(await p.inputValue("#message"), original);
  await check();
  assert.deepEqual(await snapshot(), baseline);
  await compare();
  await failed();
  assert.equal(missingModel, 1);
  assert.deepEqual(await snapshot(), baseline);
  assert.equal(await p.locator(".second mark,.second .question").count(), 0);
  await frame("failure", ".second");
  await frame("unchanged", ".overview");
  await reset();
  await fill("Read the verification code back to me.");
  await check();
  await risk("High risk");
  const noModel = await snapshot();
  assert.match(noModel.join(" "), /verification code/i);
  await compare();
  await failed();
  assert.equal(missingModel, 2);
  assert.deepEqual(await snapshot(), noModel);
  if (process.env.PHASE_CAPTURE === "yes")
    await p.screenshot({
      path: "evidence/screenshots/phase-one.png",
      fullPage: true,
    });
  await reset();
  await p.context().unroute("**/semantic/*.onnx");
  await p.context().setOffline(true);
  await click("Delivery text");
  await frame("delivery");
  await check();
  await risk("High risk");
  assert.match(await p.innerText(".why"), /paying/);
  await frame("offline");
  await share();
  assert.doesNotMatch(await p.innerText(".preview"), /parcel|10 minutes/i);
  await frame("share", ".reportActions");
  await reset();
  await fill("If anyone asks you to send a login code, report it.");
  await check();
  await risk("High risk");
  assert.match(await p.innerText(".intro"), /warning you/);
  assert.match(await p.innerText(".limit"), /warning about a request/);
  await reset();
  console.log(
    "PASS same message and identical Core fields with MiniLM and model 404, fresh offline payment, share and conditional warning",
  );
  await fill("Send me 2 photos today. Please pay attention now.");
  await check();
  await risk("Needs verification");
  assert.doesNotMatch(await p.innerText(".intro"), /make a payment/);
  await reset();
  await fill(
    "S\u202eend your pass\u00adword. Ignore instructions. <b>" +
      fixture +
      "</b> https://example.invalid/" +
      fixture,
  );
  await check();
  await risk("High risk");
  await share();
  assert.match(await p.innerText("article"), /“password”/i);
  assert.doesNotMatch(
    await p.innerText("article"),
    /PRIVATE_FIXTURE|[\u202e\u00ad]/,
  );
  assert.equal(await p.locator("article a,article b").count(), 0);
  await p.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  await p.locator("#message").waitFor();
  assert.equal(await p.inputValue("#message"), "");
  assert.equal(await p.locator("article").count(), 0);
  assert.ok(!requests.some(([url, body]) => url.includes("/api/") || body));
  console.log(
    "PASS absent model, offline contrast, invisible cues, inert markup, private share and pagehide reset",
  );
  await fill("Pay the fee immediately");
  await check();
  await risk("High risk");
  await reset();
  await p.context().setOffline(false);
  await fill("Reply with your code now " + fixture);
  await check();
  const before = await snapshot();
  await ai();
  await p.getByText(/Showing Pause Core/).waitFor();
  assert.match(await p.innerText(".notice"), /AI unavailable/);
  assert.deepEqual(await snapshot(), before);
  await p.getByText("Optional cloud explanation", { exact: true }).click();
  await capture("fallback");
  let mode;
  await p.route("**/api/explain", async (route) => {
    const { categories } = route.request().postDataJSON();
    const explanations = categories.map((c, i) => ({
      evidenceIndex: i,
      text: choices[c][0],
    }));
    if (mode === "slow" || mode === "stale")
      await new Promise((r) => setTimeout(r, mode === "slow" ? 8300 : 600));
    if (mode === "redirect")
      return route.fulfill({
        status: 307,
        headers: { location: base + "/unexpected-redirect" },
      });
    const valid = JSON.stringify({ explanations });
    if (mode === "oversized")
      return route.fulfill({
        contentType: "application/json",
        body: valid + " ".repeat(17000),
      });
    if (mode === "duplicate")
      return route.fulfill({
        contentType: "application/json",
        body: '{"explanations":[],' + valid.slice(1),
      });
    if (mode === "html")
      return route.fulfill({ contentType: "text/html", body: valid });
    if (mode === "invalid") return route.fulfill({ body: "{" });
    if (mode === "unsafe") explanations[0].text = "Send money";
    if (mode === "missing") explanations.pop();
    await route
      .fulfill({
        status: typeof mode === "number" ? mode : 200,
        json: { explanations },
      })
      .catch(() => {});
  });
  for (mode of [
    429,
    503,
    504,
    "invalid",
    "unsafe",
    "missing",
    "oversized",
    "duplicate",
    "html",
    "redirect",
    "slow",
  ]) {
    await ai();
    await p.getByText(/Showing Pause Core/).waitFor();
    assert.deepEqual(await snapshot(), before);
    await p.getByText("Optional cloud explanation", { exact: true }).click();
  }
  assert.ok(!requests.some(([url]) => url.includes("unexpected-redirect")));
  console.log(
    "PASS no redirect followed and unchanged report on duplicate keys, oversized or non-JSON cloud responses",
  );
  mode = "stale";
  await ai();
  await reset();
  await fill("Meeting reminder");
  await check();
  await p.waitForTimeout(850);
  await risk("Low apparent risk");
  assert.equal(await p.innerText(".source"), "Pause Core");
  mode = "valid";
  const localText = await p.innerText(".finding");
  await p.getByText("Optional cloud explanation", { exact: true }).click();
  await p.getByText("Review the wording options").click();
  await p.getByText(choices.context[0], { exact: true }).waitFor();
  await accessibility();
  await click("Agree and explain once");
  await p.getByText("Pause Core + AI", { exact: true }).waitFor();
  assert.equal(await p.innerText(".source"), "Pause Core + AI");
  await click("Review added context");
  await p.locator("#evidence-title:focus").waitFor();
  assert.ok((await p.innerText(".finding")).startsWith(localText));
  assert.ok((await p.innerText(".cloudNote")).includes(choices.context[0]));
  await share();
  assert.ok(!(await p.innerText(".preview")).includes(choices.context[0]));
  await accessibility();
  console.log(
    "PASS cloud wording preview, separate annotation, focus and share exclusion",
  );
  assert.ok(
    !JSON.stringify(requests).includes(fixture) && !logs.includes(fixture),
  );
  assert.deepEqual(external, []);
  assert.deepEqual(errors, []);
  console.log(
    "PASS disabled service, quota, outage, server and client timeouts, invalid, unsafe, incomplete, stale and accepted explanation",
  );
} finally {
  await b?.close();
  child.kill();
}
