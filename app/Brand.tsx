import { useRef } from "react";
import Icon from "./Icon";
export default function Brand() {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <header>
      <div className="brand">
        <svg width="60" height="32" viewBox="0 0 64 32" aria-hidden="true">
          <g fill="currentColor">
            <circle cx="4" cy="16" r="4" />
            <circle cx="17" cy="16" r="4" />
            <circle cx="30" cy="16" r="4" />
          </g>
          <g fill="#ff593d">
            <rect x="42" width="8" height="32" rx="4" />
            <rect x="56" width="8" height="32" rx="4" />
          </g>
        </svg>
        Pause
      </div>
      <button className="quiet" onClick={() => ref.current?.showModal()}>
        <Icon name="info" />
        How it works
      </button>
      <dialog aria-labelledby="about" ref={ref}>
        <div className="row">
          <h2 id="about">How Pause works</h2>
          <button
            aria-label="Close"
            className="quiet"
            onClick={() => ref.current?.close()}
          >
            <Icon name="close" />
          </button>
        </div>
        <h3>1 · Check on your device</h3>
        <p>
          Paste English text, a link or a screenshot. Pause Core looks for
          requests and pressure tactics. It never visits submitted links. Check
          image text for mistakes.
        </p>
        <h3>2 · Read the evidence</h3>
        <p>
          High risk means a strong warning pattern. Needs verification means
          uncertainty. Low apparent risk is limited to routine reminders. None
          of these proves identity or intent.
        </p>
        <h3>3 · Choose what leaves</h3>
        <p>
          You can compare wording with examples on your device without an
          account. A separate cloud explanation sends categories only after
          consent. Sharing creates a separate summary. Clearing removes the
          current input and findings from this page.
        </p>
      </dialog>
    </header>
  );
}
