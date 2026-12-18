"use client";
import { useEffect, useRef, useState } from "react";
import Share from "./Share";
import Input from "./Input";
import { checked, enrich } from "../lib/safety.ts";
import { choices } from "../lib/options.ts";
export default function Home() {
  const [report, show] = useState<ReturnType<typeof enrich> | null>(null);
  const [notice, say] = useState(""),
    [busy, wait] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  function clear() {
    pending.current?.abort();
    pending.current = null;
    show(null);
    say("");
    wait(false);
  }
  useEffect(() => {
    heading.current?.focus();
  }, [!!report]);
  useEffect(() => {
    window.addEventListener("pagehide", clear);
    return () => {
      window.removeEventListener("pagehide", clear);
      pending.current?.abort();
    };
  }, []);
  const r = report;
  const categories = r?.evidence.map((e) => e.category) || [];
  async function explain() {
    if (!r || r.source !== "core" || busy) return;
    const controller = new AbortController();
    pending.current = controller;
    wait(true);
    say("Requesting explanation…");
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categories }),
        signal: controller.signal,
      });
      if (controller !== pending.current) return;
      if (!res.ok) {
        say(
          (res.status === 429
            ? "AI limit reached."
            : res.status === 504
              ? "AI timed out."
              : res.status === 502
                ? "Explanation rejected."
                : "AI unavailable.") + " Showing Pause Core.",
        );
        return;
      }
      const data = await res.json();
      if (controller === pending.current && !controller.signal.aborted) {
        show(enrich({ ...r, source: "core" }, data));
        say("Explanation added.");
      }
    } catch {
      if (controller === pending.current)
        say(
          controller.signal.aborted
            ? "AI timed out. Showing Pause Core."
            : "Explanation unavailable or rejected. Showing Pause Core.",
        );
    } finally {
      clearTimeout(timer);
      if (controller === pending.current) wait(false);
    }
  }
  return (
    <main>
      <header>
        <b>
          <i aria-hidden="true" />
          Pause
        </b>
        <small>Message check</small>
      </header>
      {!r ? (
        <>
          <h1>
            Before you respond, <em>pause.</em>
          </h1>
          <p>
            See what a message asks of you, what to watch for and how to check
            it safely.
          </p>
          <Input
            submit={(s, k) => {
              try {
                show(checked(s, k));
                return "";
              } catch {
                return "Unable to check this input. Review the text or address.";
              }
            }}
          />
        </>
      ) : (
        <article>
          <small>
            {r.source === "core" ? "Pause Core" : "Pause Core + AI"}
          </small>
          <h1 ref={heading} tabIndex={-1} data-state={r.state}>
            {r.state}
          </h1>
          <p>Requested action · {r.requestedAction}</p>
          <section>
            <h2>Safest next step</h2>
            <strong>{r.nextStep}</strong>
            <p>{r.avoid.join(" ")}</p>
          </section>
          <h2>Evidence</h2>
          {r.evidence.map((e, i) => (
            <div className="finding" key={i}>
              <span>0{i + 1}</span>
              <div>
                <mark>“{e.excerpt}”</mark>
                <p>{e.explanation}</p>
              </div>
            </div>
          ))}
          <h2>What remains unknown</h2>
          <p>{r.limitations.join(" ")}</p>
          {r.source === "core" && (
            <details>
              <summary>Optional AI explanation</summary>
              <p>
                Only these categories go to the server: {categories.join(", ")}.
                OpenAI receives the following wording choices to select from.
                They may reveal the type of request. Your original text stays
                here.
              </p>
              <ul>
                {categories.map((c) => (
                  <li key={c}>{choices[c].join(" / ")}</li>
                ))}
              </ul>
              <p>
                Provider logs may retain request data. Close this section to
                stay local.
              </p>
              <button disabled={busy} onClick={explain}>
                Agree and explain once
              </button>
            </details>
          )}
          <Share
            text={[
              "Pause summary",
              r.state,
              r.nextStep,
              ...r.avoid,
              "Sender and claims unverified.",
            ].join(" · ")}
          />
          <p role="status">{notice}</p>
          <button
            className="primary"
            onClick={() => {
              clear();
              requestAnimationFrame(() =>
                document.getElementById("message")?.focus(),
              );
            }}
          >
            Check another message
          </button>
        </article>
      )}
      <footer>Pause can’t verify who sent a message or prove it’s safe.</footer>
    </main>
  );
}
