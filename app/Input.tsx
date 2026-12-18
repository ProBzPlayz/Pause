"use client";
import { useState, useRef, useEffect } from "react";
export type Kind = "message" | "url" | "screenshot";
export default function Input({
  submit,
}: {
  submit?: (s: string, k: Kind) => string;
}) {
  const [text, set] = useState(""),
    [error, warn] = useState(""),
    [busy, wait] = useState(false),
    [image, ocr] = useState(false);
  const token = useRef(0),
    worker = useRef<import("tesseract.js").Worker | null>(null);
  function cancel() {
    token.current++;
    void worker.current?.terminate();
    worker.current = null;
    wait(false);
  }
  useEffect(() => () => cancel(), []);
  async function read(file: File) {
    cancel();
    set("");
    warn("");
    ocr(false);
    wait(true);
    const id = token.current;
    try {
      if (
        !["image/png", "image/jpeg"].includes(file.type) ||
        file.size > 5242880
      )
        throw Error();
      const bitmap = await createImageBitmap(file);
      const pixels = bitmap.width * bitmap.height;
      bitmap.close();
      if (pixels > 12000000 || id !== token.current) throw Error();
      const { createWorker } = await import("tesseract.js");
      const base = location.origin + "/ocr";
      const w = await createWorker("eng", 1, {
        workerPath: base + "/worker.min.js",
        corePath: base,
        langPath: base,
        cacheMethod: "none",
        workerBlobURL: false,
      });
      if (id !== token.current) {
        await w.terminate();
        return;
      }
      worker.current = w;
      const { data } = await w.recognize(file);
      if (!data.text.trim()) throw Error();
      if (id === token.current) {
        ocr(true);
        set(data.text.trim());
      }
    } catch {
      if (id === token.current)
        warn(
          "Could not read this image. Use PNG or JPEG up to 5 MiB and 12 MP, or paste the text.",
        );
    } finally {
      if (id === token.current) cancel();
    }
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const s = text.trim();
        warn(
          !s
            ? "Enter a message or link."
            : s.length > 10000
              ? "Limit input to 10,000 characters."
              : submit?.(
                  s,
                  image
                    ? "screenshot"
                    : /^\S+$/.test(s) && /(:\/\/|^www\.|\.[a-z]{2,}\b)/i.test(s)
                      ? "url"
                      : "message",
                ) || "",
        );
      }}
    >
      <label htmlFor="message">
        {image ? "Check and correct the extracted text" : "Message or link"}
      </label>
      <textarea
        autoComplete="off"
        spellCheck={false}
        id="message"
        disabled={busy}
        placeholder="Paste a text, email or suspicious link here…"
        value={text}
        onChange={(e) => {
          set(e.target.value);
          warn("");
        }}
      />
      <div className="row">
        {busy ? (
          <button type="button" onClick={cancel}>
            Cancel reading screenshot
          </button>
        ) : (
          <label className="upload">
            ＋ Screenshot
            <input
              aria-label="Upload screenshot"
              type="file"
              accept="image/png,image/jpeg"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) void read(f);
              }}
            />
          </label>
        )}
        <button disabled={busy || !submit} className="primary">
          Check message →
        </button>
      </div>
      {error && (
        <p role="alert">
          {error} Avoid acting until you can verify independently.
        </p>
      )}
      <small role="status">
        {busy
          ? "Reading screenshot locally…"
          : "English · Checked on this device. Remove private details first."}
      </small>
    </form>
  );
}
