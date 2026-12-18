import { useState } from "react";
export default function Share({ text }: { text: string }) {
  const [status, set] = useState("");
  async function send(copy: boolean) {
    try {
      if (copy) await navigator.clipboard.writeText(text);
      else await navigator.share({ text });
      set(copy ? "Summary copied." : "Shared.");
    } catch {
      set("Sharing canceled or unavailable. Your report is unchanged.");
    }
  }
  return (
    <details>
      <summary>Share result</summary>
      <p>{text}</p>
      <small>
        Preview only. Other apps and clipboard history may keep copies.
      </small>
      <div className="row">
        <button onClick={() => send(false)}>Share summary</button>
        <button onClick={() => send(true)}>Copy summary</button>
      </div>
      <span role="status">{status}</span>
    </details>
  );
}
