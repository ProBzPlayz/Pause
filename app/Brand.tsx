import { useRef, useState, useEffect } from "react";
import Icon from "./Icon";
export default function Brand() {
  const ref = useRef<HTMLDialogElement>(null);
  const [privacy, setPrivacy] = useState<boolean | null>(null);
  useEffect(() => {
    if (privacy !== null) ref.current?.showModal();
  }, [privacy]);
  function open(isPrivacy: boolean) {
    setPrivacy(isPrivacy);
  }
  return (
    <header>
      <div className="brand">
        <svg width="60" height="32" viewBox="0 0 64 32" aria-hidden="true">
          <g fill="currentColor">
            {[4, 17, 30].map((x) => (
              <circle key={x} cx={x} cy="16" r="4" />
            ))}
          </g>
          <g fill="#ff593d">
            {[42, 56].map((x) => (
              <rect key={x} x={x} width="8" height="32" rx="4" />
            ))}
          </g>
        </svg>
        Pause
      </div>
      <nav aria-label="About Pause">
        <button onClick={() => open(false)}>
          <Icon name="info" />
          How it works
        </button>
        <button aria-label="Privacy" onClick={() => open(true)}>
          <Icon name="privacy" />
          <span>Privacy</span>
        </button>
      </nav>
      <dialog
        aria-labelledby="about"
        ref={ref}
        onClose={() => setPrivacy(null)}
      >
        <div className="row">
          <h2 id="about">{privacy ? "Your privacy" : "How Pause works"}</h2>
          <button aria-label="Close" onClick={() => ref.current?.close()}>
            <Icon name="close" />
          </button>
        </div>
        {privacy ? (
          <>
            <h3>What stays here</h3>
            <p>
              Your message, screenshot and extracted text stay in this browser.
              Pause keeps no message history. Remove private details before
              checking.
            </p>
            <h3>What you can choose to send</h3>
            <p>
              The local AI comparison runs on this device. A separate cloud
              explanation sends only categories after you agree. Those can
              reveal the topic, and providers may keep logs.
            </p>
            <h3>What you can clear</h3>
            <p>
              Use Clear or Check another message to reset this page. A copied or
              shared summary may remain in clipboard history or other apps.
            </p>
          </>
        ) : (
          <>
            <h3>1. Start with the message</h3>
            <p>
              Paste English text or a link, or add a screenshot and review the
              extracted words. Pause never visits submitted links.
            </p>
            <h3>2. Read the evidence</h3>
            <p>
              Pause Core checks the wording on your device. High risk means a
              strong warning pattern. Needs verification means there’s
              uncertainty. Low apparent risk is limited to routine reminders.
            </p>
            <h3>3. Check independently</h3>
            <p>
              Read the safest next step before you act. An optional AI
              comparison can suggest a pattern. Neither check can verify a
              sender’s identity.
            </p>
          </>
        )}
      </dialog>
    </header>
  );
}
