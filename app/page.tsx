"use client";
import { useEffect, useRef, useState } from "react";
import SecondLook from "./SecondLook";
import { passages } from "../lib/patterns.ts";
import Courier from "./Courier";
import Brand from "./Brand";
import { conditionalLimit } from "../lib/conditional.ts";
import Icon from "./Icon";
import Share from "./Share";
import Input from "./Input";
import { review, enrich } from "../lib/safety.ts";
import { readJSON } from "../lib/bounded-json.ts";
import Evidence from "./Evidence";
import Cloud from "./Cloud";
import type { Report } from "../lib/core.ts";
export default function Home() {
  const [report, show] = useState<Report | null>(null);
  const [notes, setNotes] = useState<string[]>([]);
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
    setNotes([]);
    setMaterial(null);
    reason("");
    say("");
    wait(false);
  }
  useEffect(() => {
    if (heading.current) {
      heading.current.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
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
    if (!r || notes.length || busy || pending.current) return;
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
        const checked = enrich(r, data);
        setNotes(
          checked.evidence.map((e, i) =>
            e.explanation.slice(r.evidence[i].explanation.length).trim(),
          ),
        );
        say(
          "Cloud explanations added to the evidence. The risk level and next step are unchanged.",
        );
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

  const summary = !r
    ? ""
    : r.requestedAction === "none"
      ? "This looks like a routine reminder with no obvious request."
      : r.requestedAction === "unknown"
        ? r.inputType === "url"
          ? "The address alone can’t establish where it leads or who sent it."
          : "Pause Core couldn’t identify a specific request. Check the context before acting."
        : r.requestedAction === "share a private sign-in detail" &&
            r.limitations.includes(conditionalLimit)
          ? "The text mentions sharing a sign-in detail. It may be warning you about the request. Don’t share it."
          : "This message may be asking you to " +
            r.requestedAction.replace(/, ([^,]+)$/, " and $1") +
            ".";
  return (
    <>
      <Brand />
      <main>
        {!r ? (
          <div className="entry">
            <div className="welcome">
              <h1>
                Before you
                <br />
                respond,{" "}
                <em>
                  pause
                  <svg
                    viewBox="0 0 222 19"
                    aria-hidden="true"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M2 14Q94 -4 213 5Q222 6 212 9Q97 5 6 18Z"
                      fill="currentColor"
                    />
                  </svg>
                </em>
                .
              </h1>
              <p className="lede">
                Check a suspicious message, link or screenshot before you click,
                pay or reply.
              </p>
              <Courier />
            </div>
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
          <article className="result">
            <div className="overview">
              <div className="row report">
                <span>
                  {
                    {
                      message: "Message check",
                      screenshot: "Screenshot check",
                      url: "Link check",
                    }[r.inputType]
                  }
                </span>
                <span className="source">
                  {notes.length ? "Pause Core + AI" : "Pause Core"}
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
                <div className="avoid">
                  {r.avoid.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </section>
            </div>
            <div className="insights">
              <Evidence report={r} why={why} notes={notes} />
              {material && <SecondLook material={material} />}
              <Cloud
                categories={categories}
                busy={busy}
                explain={explain}
                added={!!notes.length}
                notice={notice}
              />
            </div>
            <div className="reportActions">
              <Share
                text={[
                  "Pause summary · " + r.state,
                  summary,
                  "Safest next step\n" + r.nextStep,
                  r.avoid.join(" "),
                  "Sender and claims unverified.",
                ].join("\n\n")}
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
            </div>
          </article>
        )}
      </main>
      <footer>
        <span>Pause can’t verify who sent a message or prove it’s safe.</span>
        <a
          href="https://github.com/ProBzPlayz/Pause"
          target="_blank"
          rel="noopener noreferrer"
        >
          Source on GitHub <Icon name="external" />
        </a>
      </footer>
    </>
  );
}
