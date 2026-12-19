"use client";
import { useEffect, useRef, useState } from "react";
import { inputKind } from "../lib/core.ts";
import { preflight } from "../lib/image.ts";
import Icon from "./Icon";
const examples = [
  [
    "Delivery text",
    "Your parcel is on hold. Pay the delivery fee within 10 minutes or it will be returned.",
  ],
  [
    "Login code",
    "Account security team: Reply with your login code now to keep your account open.",
  ],
  [
    "New number",
    "Hi Mum, my phone is broken so please save this new number instead.",
  ],
  ["Meeting reminder", "Team lunch moved to noon."],
];
export default function Input({
  submit,
}: {
  submit: (s: string, k: "url" | "message" | "screenshot") => string;
}) {
  const [text, set] = useState(""),
    [error, warn] = useState(""),
    [image, ocr] = useState(false),
    [busy, wait] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null),
    picker = useRef<HTMLInputElement>(null),
    worker = useRef<import("tesseract.js").Worker | null>(null);
  const generation = useRef(0),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function cancel() {
    generation.current++;
    if (timer.current) clearTimeout(timer.current);
    void worker.current?.terminate();
    worker.current = null;
    wait(false);
  }
  function replace(value: string) {
    cancel();
    warn("");
    ocr(false);
    set(value);
    requestAnimationFrame(() => field.current?.focus());
  }
  useEffect(() => {
    function reset() {
      cancel();
      set("");
      ocr(false);
      warn("");
    }
    window.addEventListener("pagehide", reset);
    return () => {
      window.removeEventListener("pagehide", reset);
      cancel();
    };
  }, []);
  async function read(file: File) {
    cancel();
    warn("");
    set("");
    ocr(false);
    wait(true);
    const id = generation.current;
    const current = () => generation.current === id;
    function fail() {
      if (current()) {
        cancel();
        warn(
          "Couldn’t read this image. Use a PNG or JPEG up to 5 MiB and 12 MP, or paste the text.",
        );
      }
    }
    timer.current = setTimeout(fail, 30000);
    try {
      await preflight(file);
      if (!current()) return;
      const bitmap = await createImageBitmap(file);
      const pixels = bitmap.width * bitmap.height;
      bitmap.close();
      if (pixels > 12000000) throw Error();
      const { createWorker } = await import("tesseract.js");
      if (!current()) return;
      const base = location.origin + "/ocr";
      const w = await createWorker("eng", 1, {
        workerPath: base + "/worker.min.js",
        corePath: base,
        langPath: base,
        cacheMethod: "none",
        workerBlobURL: false,
        errorHandler: fail,
      });
      if (!current()) {
        await w.terminate();
        return;
      }
      worker.current = w;
      const { data } = await w.recognize(file);
      if (!data.text.trim()) throw Error();
      if (current()) {
        set(data.text.trim());
        ocr(true);
        requestAnimationFrame(() => field.current?.focus());
      }
    } catch {
      fail();
    } finally {
      if (current()) cancel();
    }
  }
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (busy) return;
          const s = text.trim();
          const issue = !s
            ? "Paste a message or select a screenshot."
            : text.length > 10000
              ? "Keep the input under 10,001 characters."
              : submit(s, image ? "screenshot" : inputKind(s));
          if (issue) {
            warn(issue);
            field.current?.focus();
          }
        }}
      >
        <div className="row">
          <label htmlFor="message">
            {image ? "Review the extracted text" : "Message or link"}
          </label>
          {text ? (
            <button type="button" className="quiet" onClick={() => replace("")}>
              Clear <Icon name="close" />
            </button>
          ) : (
            <span className="counter">English</span>
          )}
        </div>
        <textarea
          ref={field}
          autoComplete="off"
          spellCheck={false}
          id="message"
          disabled={busy}
          aria-invalid={!!error}
          aria-describedby={error ? "error" : "privacy"}
          placeholder={
            busy
              ? "Reading your screenshot on this device…"
              : "Paste a text, email or link you’re unsure about…"
          }
          value={text}
          onChange={(e) => {
            set(e.target.value);
            warn("");
          }}
        />
        {image && (
          <small>Correct any missing words or mistakes before checking.</small>
        )}
        {error && (
          <p id="error" role="alert">
            {error} Avoid acting until you can verify independently.
          </p>
        )}
        <div className="row actions">
          <input
            ref={picker}
            type="file"
            hidden
            accept="image/png,image/jpeg"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void read(file);
            }}
          />
          <button
            type="button"
            className="upload"
            onClick={() => (busy ? cancel() : picker.current?.click())}
          >
            <Icon name={busy ? "close" : "picture"} />
            {busy ? "Cancel" : "Add screenshot"}
          </button>
          <button className="primary" disabled={busy}>
            Check message <Icon name="arrow" />
          </button>
        </div>
      </form>
      <p className="privacy" id="privacy" role="status">
        <Icon name="local" />
        {busy
          ? "Reading screenshot locally…"
          : "Checked on this device. Remove private details first."}
      </p>
      <div className="examples">
        <span>Try an example</span>
        {examples.map(([name, s]) => (
          <button type="button" key={name} onClick={() => replace(s)}>
            {name}
          </button>
        ))}
      </div>
    </>
  );
}
