"use client";
import { useEffect, useRef, useState } from "react";
import SecondLook from "./SecondLook";
import { passages } from "../lib/patterns.ts";
import Brand from "./Brand";
import Icon from "./Icon";
import Share from "./Share";
import Input from "./Input";
import { review, enrich } from "../lib/safety.ts";
import { readJSON } from "../lib/bounded-json.ts";
import { visible } from "../lib/review-input.ts";
import { choices } from "../lib/options.ts";
export default function Home() {
  const [report, show] = useState<ReturnType<typeof enrich> | null>(null);
  const [notice, say] = useState(""),
    [busy, wait] = useState(false);
  const [material, setMaterial] = useState<ReturnType<typeof passages> | null>(
    null,
  );
  const [why, reason] = useState("");
  const pending = useRef<AbortController | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  function clear() {
    pending.current?.abort();
    pending.current = null;
    show(null);
    setMaterial(null);
    reason("");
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
        cache: "no-store",
        redirect: "error",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categories }),
        signal: controller.signal,
      });
      if (controller !== pending.current) return;
      if (!res.ok) {
        void res.body?.cancel().catch(() => {});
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
      const data = await readJSON(res, 16384, controller.signal);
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
      if (controller === pending.current) {
        wait(false);
        pending.current = null;
      }
    }
  }

  const contextOnly =
    r?.requestedAction === "unknown" &&
    categories.length === 1 &&
    categories[0] === "context";
  const summary = !r
    ? ""
    : r.requestedAction === "none"
      ? "This looks like a routine reminder with no obvious request."
      : r.requestedAction === "unknown"
        ? r.inputType === "url"
          ? "The address alone can’t establish where it leads or who sent it."
          : "Pause Core couldn’t identify a specific request. Check the context before acting."
        : "This message may be asking you to " +
          r.requestedAction.replace(/, ([^,]+)$/, " and $1") +
          ".";
  return (
    <>
      <Brand />
      <main>
        {!r ? (
          <div className="entry">
            <h1>
              Before you respond, <em>pause.</em>
            </h1>
            <p className="lede">
              Check a suspicious message for warning signs and find a safer next
              step.
            </p>
            <Input
              submit={(s, k) => {
                try {
                  const result = review(s, k);
                  reason(result.why);
                  show(result.report);
                  if (
                    k !== "url" &&
                    result.report.state !== "Low apparent risk"
                  ) {
                    try {
                      const parts = passages(s);
                      if (parts.rows.length) setMaterial(parts);
                    } catch {
                      setMaterial(null);
                    }
                  }
                  return "";
                } catch {
                  return "We couldn’t read this input. Check the text or address without opening it.";
                }
              }}
            />
          </div>
        ) : (
          <article>
            <div className="row report">
              <span>Message check</span>
              <span className="source">
                {r.source === "core" ? "Pause Core" : "Pause Core + AI"}
              </span>
            </div>
            <h1 ref={heading} tabIndex={-1} data-state={r.state}>
              <span aria-hidden="true" />
              {r.state}
            </h1>
            <p className="intro">{summary}</p>
            <section className="step">
              <h2>
                <Icon name="next" />
                Safest next step
              </h2>
              <p>{r.nextStep}</p>
              <div>{r.avoid.join(" ")}</div>
            </section>
            <h2>
              {contextOnly ? (
                "What Core could tell"
              ) : (
                <>
                  Evidence <span className="count">{r.evidence.length}</span>
                </>
              )}
            </h2>
            {why && (
              <p className="why">
                <strong>Why high risk? </strong>
                {why}
              </p>
            )}
            {r.evidence.map((e, i) => (
              <div className="finding" key={i}>
                {!contextOnly && <span>{String(i + 1).padStart(2, "0")}</span>}
                <div>
                  {contextOnly ? (
                    <small>
                      Text sample · <bdi>“{visible(e.excerpt)}”</bdi>
                    </small>
                  ) : (
                    <mark dir="auto">“{visible(e.excerpt)}”</mark>
                  )}
                  <p>{e.explanation}</p>
                </div>
              </div>
            ))}
            {material && <SecondLook material={material} />}
            <div className="limit">
              <h2>What remains unknown</h2>
              <p>{r.limitations.join(" ")}</p>
            </div>
            {r.source === "core" && (
              <details>
                <summary>
                  <Icon name="info" />
                  Optional cloud explanation
                  <Icon name="down" />
                </summary>
                <p>
                  Only these categories go to the server:{" "}
                  {categories.join(", ")}. If enabled, OpenAI picks from the
                  wording below. These options may reveal the topic. Your
                  original text stays here.
                </p>
                <ul>
                  {categories.map((c, i) => (
                    <li key={i}>{choices[c].join(" / ")}</li>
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
            <p className="notice" role="status">
              {notice}
            </p>
            <Share
              text={[
                "Pause summary",
                r.state,
                summary,
                r.nextStep,
                ...r.avoid,
                "Sender and claims unverified.",
              ].join(" · ")}
            />
            <button
              className="primary another"
              onClick={() => {
                clear();
                requestAnimationFrame(() =>
                  document.getElementById("message")?.focus(),
                );
              }}
            >
              <Icon name="retry" />
              Check another message
            </button>
          </article>
        )}
      </main>
      <footer>Pause can’t verify who sent a message or prove it’s safe.</footer>
    </>
  );
}
