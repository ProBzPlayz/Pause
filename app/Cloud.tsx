import Icon from "./Icon";
import { choices } from "../lib/options.ts";
type Category = keyof typeof choices;
export default function Cloud({
  categories,
  busy,
  explain,
  added,
  notice,
}: {
  categories: Category[];
  busy: boolean;
  explain: () => void;
  added: boolean;
  notice: string;
}) {
  return (
    <>
      {!added && (
        <details className="cloud">
          <summary>
            <Icon name="bubble" />
            Optional cloud explanation
            <Icon name="down" />
          </summary>
          <p>
            With your permission, Pause sends only these categories to its
            server. Your message and any screenshot stay here.
          </p>
          <div className="tags">
            {categories.map((c, i) => (
              <span key={i}>{c}</span>
            ))}
          </div>
          <p>
            If enabled, OpenAI chooses from wording written in advance. These
            options can reveal the topic. Provider logs may retain request data.
          </p>
          <details className="sampleCopy">
            <summary>
              Review the wording options
              <Icon name="down" />
            </summary>
            <ul>
              {[...new Set(categories)].map((c) => (
                <li key={c}>
                  <strong>{c}</strong>
                  {choices[c].map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </li>
              ))}
            </ul>
          </details>
          <button className="ink" disabled={busy} onClick={explain}>
            Agree and explain once
          </button>
        </details>
      )}
      <p className={"notice" + (busy ? " busy" : "")} role="status">
        {notice}
      </p>
      {added && (
        <button
          className="reviewNotes"
          onClick={() => document.getElementById("evidence-title")?.focus()}
        >
          Review added context <Icon name="next" />
        </button>
      )}
    </>
  );
}
