import { useState } from "react";
import Icon from "./Icon";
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
      <summary>
        <Icon name="share" />
        Share result
        <Icon name="down" />
      </summary>
      <p className="preview">{text}</p>
      <small>
        No original excerpts included. Other apps and clipboard history may keep
        copies.
      </small>
      <div className="row">
        <button onClick={() => send(true)}>Copy summary</button>
        {typeof navigator !== "undefined" &&
          typeof navigator.share === "function" && (
            <button onClick={() => send(false)}>Share summary</button>
          )}
      </div>
      <span role="status">{status}</span>
    </details>
  );
}
