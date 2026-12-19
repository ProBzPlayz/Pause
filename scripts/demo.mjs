// Run the browser tests with DEMO_FRAMES=yes first. These are real synthetic
// browser captures. Narrative copy is separate from the application views.
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { readFileSync as read, writeFileSync as write } from "node:fs";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const dir = "dist/demo/";
const data = (path, type = "image/png") =>
  "data:" + type + ";base64," + read(path).toString("base64");
const font = (name, style = "normal") =>
  data(
    "node_modules/@fontsource-variable/" +
      name +
      "/files/" +
      name +
      "-latin-wght-" +
      style +
      ".woff2",
    "font/woff2",
  );
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const p = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  // Render using local assets only.
  await p.route("**/*", (route) =>
    route.request().url().startsWith("file:")
      ? route.continue()
      : route.abort(),
  );
  write(
    dir + "render.html",
    "<!doctype html><title>Pause demo renderer</title>",
  );
  await p.goto(pathToFileURL(dir + "render.html").href);
  assert.deepEqual(read(dir + "guidance.png"), read(dir + "unchanged.png"));
  const shot = async (name, alt, crop) => {
    let src = data(dir + name + ".png");
    if (crop)
      src = await p.evaluate(
        async ({ src, crop }) => {
          const image = new Image();
          image.src = src;
          await image.decode();
          const canvas = document.createElement("canvas");
          const [x, y, w, h] = crop;
          canvas.width = w;
          canvas.height = h;
          canvas.getContext("2d").drawImage(image, x, y, w, h, 0, 0, w, h);
          return canvas.toDataURL();
        },
        { src, crop },
      );
    return '<img alt="' + alt + '" src="' + src + '">';
  };
  const scenes = [
    [
      "A familiar voice",
      "Would you save <em>this number?</em>",
      "“Hi Mum, my phone is broken…” Someone wants you to save a new number. How do you check who’s writing?",
      await shot(
        "message",
        "Hi Mum, my phone is broken so please save this new number instead.",
        [556, 160, 686, 426],
      ),
    ],
    [
      "Pause Core",
      "Check through <em>a saved contact.</em>",
      "Core gives a next step immediately. It can’t tell who wrote the message or identify a clear request here.",
      await shot(
        "guidance",
        "Needs verification. Confirm the request through a trusted app or previously saved contact.",
      ),
    ],
    [
      "On-device AI",
      "What could <em>change?</em>",
      "MiniLM picks up “new number”. You might be talking to someone else. A broken phone is plausible too. The risk level stays the same.",
      await shot(
        "match",
        "The local model suggests a change of contact details and asks whether the person can confirm through a contact saved earlier.",
      ),
    ],
    [
      "Simulated model outage",
      "Same message. <em>Same guidance.</em>",
      "We replayed the message with the model file returning 404. The comparison stopped. The risk, evidence, limits and safe step stayed identical.",
      (await shot(
        "failure",
        "The comparison is unavailable. The Pause Core report above is unchanged.",
      )) +
        (await shot(
          "unchanged",
          "The same Needs verification report and independent check appear after failure.",
          [0, 0, 458, 317],
        )),
    ],
    [
      "Offline after loading",
      "Ten minutes <em>to pay?</em>",
      "With the browser offline, we checked a different message. This time a parcel is at stake.",
      await shot(
        "delivery",
        "Your parcel is on hold. Pay the delivery fee within 10 minutes or it will be returned.",
        [556, 160, 686, 426],
      ),
    ],
    [
      "Pause Core · offline",
      "Look at the <em>words.</em>",
      "“Pay” and “within 10 minutes” explain the high risk. Check through a trusted app, away from the message.",
      await shot(
        "offline",
        "The high-risk report links the short deadline to the payment request.",
        [62, 130, 1158, 461],
      ),
    ],
    [
      "Share preview",
      "Ask for help <em>privately.</em>",
      "Preview a summary without the original words or AI notes. The recipient still sees what to avoid. Nothing was sent.",
      await shot(
        "share",
        "Share summary with the independent check and warnings. Clipboard history can retain a copy.",
      ),
    ],
    [
      "Try it yourself",
      "Before you <em>respond, pause.</em>",
      "Choose New number, then Check message and Look for patterns. Try Delivery text offline after the app loads. No API key needed.",
      await shot(
        "message",
        "Pause input screen with four synthetic examples.",
        [46, 157, 1192, 540],
      ),
    ],
  ];
  const css = `
 @font-face{font-family:Body;src:url(${font("manrope")});font-weight:200 800}
 @font-face{font-family:Title;src:url(${font("newsreader")});font-weight:200 800}
 @font-face{font-family:Title;src:url(${font("newsreader", "italic")});font-style:italic;font-weight:200 800}
 *{box-sizing:border-box}body{margin:0;background:#fbf8f1;color:#161c27;font:550 27px/1.48 Body,sans-serif}
 section{height:100vh;min-height:790px;padding:0 5%;display:grid;grid-template-rows:110px 1fr 88px;break-after:page;scroll-snap-align:start}
 header,footer{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #cec9bf;font-size:21px}
 header strong{display:flex;gap:15px;align-items:center;font-size:38px;font-weight:800;letter-spacing:-1px}
 header svg{width:83px}header span,footer{color:#545a63}
 footer{border-top:1px solid #cec9bf;border-bottom:0}
 main{display:grid;grid-template-columns:39% 58%;gap:3%;align-items:center}
 h1{font:500 82px/.99 Title,Georgia,serif;letter-spacing:-3px;margin:30px 0 20px;text-wrap:balance}
 b{font-size:21px;text-transform:uppercase;letter-spacing:2px}
 em,b{color:#b93620}em{display:block}p{max-width:530px;margin:0;text-wrap:pretty}
 aside{display:flex;flex-direction:column;gap:22px;align-items:center;justify-content:center}
 img{max-width:100%;width:100%;height:auto;max-height:628px;object-fit:contain}
 aside img+img{height:327px}
 nav{display:flex;gap:12px}a{display:block;width:43px;height:25px;border-block:9px solid #fbf8f1;background:#d9d2ca}
 a[aria-current]{background:#ec5232}
 section:nth-child(6) main{grid-template-columns:31% 68%;gap:1%}
 section:nth-child(6) h1{font-size:74px}
 @media(min-width:1200px){html{scroll-snap-type:y proximity}}
 @media(max-width:1199px){section{height:auto;min-height:100vh;grid-template-rows:80px 1fr auto}section main,section:nth-child(6) main{display:flex;flex-direction:column;align-items:stretch;justify-content:center;gap:25px;padding:30px 0}body{font-size:21px}h1,section:nth-child(6) h1{font-size:clamp(42px,8vw,65px);letter-spacing:-1px}header strong{font-size:24px}header svg{width:50px}header span,footer,b{font-size:14px}footer{flex-wrap:wrap;gap:12px;padding-block:20px}nav{gap:5px}a{width:26px}aside img+img{height:auto;max-width:460px}}
 `;
  const logo =
    '<svg viewBox="0 0 64 32" aria-hidden="true" fill="currentColor"><circle cx="4" cy="16" r="4"/><circle cx="17" cy="16" r="4"/><circle cx="30" cy="16" r="4"/><g fill="#ff593d"><rect x="42" width="8" height="32" rx="4"/><rect x="56" width="8" height="32" rx="4"/></g></svg>';
  const slides = scenes
    .map(
      ([tag, title, description, visual], i) =>
        `<section id="part${i + 1}"><header><strong>${logo}Pause</strong><span>Synthetic demo · 0${i + 1} / 08</span></header><main><div><b>${tag}</b><h1>${title}</h1><p>${description}</p></div><aside>${visual}</aside></main><footer>github.com/ProBzPlayz/Pause<nav aria-label="Demo chapters">${scenes.map(([label], j) => '<a aria-label="' + label + '" href="#part' + (j + 1) + '"' + (i === j ? ' aria-current="step"' : "") + "></a>").join("")}</nav></footer></section>`,
    )
    .join("");
  const notices = ["manrope", "newsreader"]
    .map((font) =>
      read("node_modules/@fontsource-variable/" + font + "/LICENSE", "utf8")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;"),
    )
    .join("\n");
  const html =
    '<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Pause · A message from a new number</title><style>' +
    css +
    "</style><body>" +
    slides +
    '<details style="font-size:14px;overflow-wrap:anywhere"><summary>Font licenses</summary><pre style="white-space:pre-wrap">' +
    notices +
    "</pre></details></body></html>";
  write(dir + "Pause-demo.html", html);
  await p.goto(pathToFileURL(dir + "Pause-demo.html").href);
  await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, (i) => i.decode()));
  });
  const frames = [];
  for (let n = 1; n <= scenes.length; n++) {
    const section = p.locator("#part" + n);
    assert.ok(
      await section.evaluate(
        (el) => el.scrollHeight <= 900 && el.scrollWidth <= 1600,
      ),
      "overflow in scene " + n,
    );
    const shot = await section.screenshot({ path: dir + n + ".png" });
    frames.push("data:image/png;base64," + shot.toString("base64"));
  }
  for (const width of [320, 390, 820]) {
    await p.setViewportSize({ width, height: 844 });
    assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
  }
  console.log(
    "PASS identical guidance captures and eight captioned scenes, desktop and mobile HTML",
  );
  if (process.env.FFMPEG) {
    const run = (...args) =>
      execFileSync(process.env.FFMPEG, ["-v", "error", "-y", ...args], {
        cwd: dir,
      });
    run(
      "-framerate",
      "1/8",
      "-start_number",
      "1",
      "-i",
      "%d.png",
      "-vf",
      "fps=24,format=yuv420p",
      "-c:v",
      "libx264",
      "-threads",
      "3",
      "-preset",
      "veryfast",
      "-crf",
      "15",
      "-movflags",
      "+faststart",
      "-t",
      "64",
      "Pause-demo.mp4",
    );
    run(
      "-i",
      "Pause-demo.mp4",
      "-vf",
      "fps=1/8,scale=534:300,tile=2x4",
      "-frames:v",
      "1",
      "sheet.png",
    );
    await p.evaluate(
      async ({ src, frames }) => {
        const v = document.createElement("video");
        v.muted = true;
        document.body.append(v);
        v.src = src;
        await new Promise((ok, fail) => {
          v.onloadeddata = ok;
          v.onerror = fail;
        });
        if (v.duration !== 64 || v.videoWidth !== 1600)
          throw Error("Unexpected duration or size");
        for (let t = 4; t < 64; t += 8) {
          await new Promise((ok, fail) => {
            v.onseeked = ok;
            v.onerror = fail;
            v.currentTime = t;
          });
          await new Promise((r) => setTimeout(r, 100));
          const ref = new Image();
          ref.src = frames[(t - 4) / 8];
          await ref.decode();
          const canvas = document.createElement("canvas");
          canvas.width = 800;
          canvas.height = 450;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          function pixels(image) {
            ctx.drawImage(image, 0, 0, 800, 450);
            return ctx.getImageData(0, 0, 800, 450).data;
          }
          const a = pixels(ref),
            b = pixels(v);
          let diff = 0;
          for (let i = 0; i < a.length; i += 4)
            diff += Math.abs(a[i + 1] - b[i + 1]);
          if (diff / (a.length / 4) > 3)
            throw Error("Scene mismatch at " + t + "s");
        }
      },
      { src: data(dir + "Pause-demo.mp4", "video/mp4"), frames },
    );
    console.log(
      "PASS decoded 64s H.264 movie and compared all eight scenes with the originals",
    );
  }
} finally {
  await browser.close();
}
