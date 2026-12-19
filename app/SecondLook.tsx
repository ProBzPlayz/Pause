"use client";
import Icon from "./Icon";
import { useEffect, useRef, useState } from "react";
import {
  selectPattern,
  type passages,
  type PatternMatch,
} from "../lib/patterns.ts";

type Material = ReturnType<typeof passages>;
type Stage =
  "ready" | "working" | "quiet" | "failed" | "timeout" | PatternMatch;

// This component never receives a report object or a way to change one.
export default function SecondLook({ material }: { material: Material }) {
  const [stage, setStage] = useState<Stage>("ready");
  const pending = useRef<Worker | null>(null);
  const deadline = useRef<ReturnType<typeof setTimeout> | null>(null);
  function stop() {
    if (deadline.current) clearTimeout(deadline.current);
    deadline.current = null;
    pending.current?.terminate();
    pending.current = null;
  }
  useEffect(() => {
    window.addEventListener("pagehide", stop);
    return () => {
      stop();
      window.removeEventListener("pagehide", stop);
    };
  }, []);
  function begin() {
    if (pending.current) return;
    setStage("working");
    try {
      const worker = new Worker("/semantic/worker.js", { type: "module" });
      pending.current = worker;
      const finish = (value: Stage) => {
        if (worker !== pending.current) return;
        stop();
        setStage(value);
      };
      worker.onmessage = ({ data }) => {
        try {
          finish(selectPattern(material.rows, data) ?? "quiet");
        } catch {
          finish("failed");
        }
      };
      worker.onerror = (e) => {
        e.preventDefault();
        finish("failed");
      };
      worker.onmessageerror = () => finish("failed");
      deadline.current = setTimeout(() => finish("timeout"), 15000);
      worker.postMessage(material.rows.map((r) => r.text));
    } catch {
      stop();
      setStage("failed");
    }
  }
  const match = typeof stage === "object" ? stage : null;
  return (
    <section
      className={"second" + (match ? " matched" : "")}
      aria-labelledby="second-title"
    >
      <div className="eyebrow">
        <Icon name="search" />
        On-device AI{match ? " · Possible pattern" : ""}
      </div>
      <h2 id="second-title">{match ? match.name : "Take a second look"}</h2>
      <div
        className={stage === "working" ? "busy" : undefined}
        role="status"
        aria-atomic="true"
      >
        {match ? (
          <>
            <p>
              Passage {match.index + 1} ·{" "}
              <mark dir="auto">“{match.excerpt}”</mark>
            </p>
            <p>{match.meaning}</p>
            <p className="alternative">
              <strong>Another possibility</strong>
              {match.alternative}
            </p>
            <p className="question">
              <strong>Ask yourself</strong>
              {match.question}
            </p>
          </>
        ) : stage === "quiet" ? (
          <p>
            No clear match among seven patterns. The comparison can miss signs
            of risk. Follow the safety guidance above.
          </p>
        ) : stage === "working" ? (
          <p>Comparing wording on this device…</p>
        ) : stage === "timeout" || stage === "failed" ? (
          <p>
            {stage === "timeout"
              ? "The comparison timed out."
              : "The comparison is unavailable."}{" "}
            The Pause Core report above is unchanged.
          </p>
        ) : (
          <p>
            Compare the wording with everyday messages and seven patterns worth
            checking. Your text stays on this device.
          </p>
        )}
      </div>
      <div className="comparisonControls">
        {stage === "working" ? (
          <button
            onClick={() => {
              stop();
              setStage("ready");
            }}
          >
            Cancel comparison
          </button>
        ) : stage !== "quiet" && !match ? (
          <button className="ink" onClick={begin}>
            {stage === "ready" ? "Look for patterns" : "Try comparison again"}
          </button>
        ) : null}
        <small>
          {stage === "ready"
            ? "Optional · 39 MB of local files"
            : "Your risk level stays the same."}
        </small>
      </div>
      <small>
        {material.partial
          ? "Only the first five passages, up to 240 characters each, are considered."
          : ""}
      </small>
    </section>
  );
}
