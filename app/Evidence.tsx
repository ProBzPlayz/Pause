import type { Report } from "../lib/core.ts";
import { visible } from "../lib/review-input.ts";
import Icon from "./Icon";

const labels = {
  pressure: "Pressure",
  money: "Money",
  access: "Account access",
  authority: "Claimed identity",
  privacy: "Personal details",
  destination: "Link",
  device: "Device access",
  context: "Context",
} satisfies Record<Report["evidence"][number]["category"], string>;

export default function Evidence({
  report,
  why,
  notes,
}: {
  report: Report;
  why: string;
  notes: string[];
}) {
  const context =
    report.evidence.length === 1 &&
    report.evidence[0].category === "context" &&
    report.requestedAction === "unknown";
  return (
    <>
      <section aria-labelledby="evidence-title" className="evidence">
        <h2 id="evidence-title" tabIndex={-1}>
          {context ? (
            "What Core could tell"
          ) : (
            <>
              Evidence <span className="count">{report.evidence.length}</span>
            </>
          )}
        </h2>
        {why && (
          <p className="why">
            <strong>Why high risk? </strong>
            {why}
          </p>
        )}
        <ol>
          {report.evidence.map((e, i) => (
            <li className="finding" key={i}>
              {!context && (
                <span className="number" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
              )}
              <div>
                {context ? (
                  <small>
                    Text sample · <bdi>“{visible(e.excerpt)}”</bdi>
                  </small>
                ) : (
                  <div className="annotation">
                    <span>{labels[e.category]}</span>
                    <mark dir="auto">“{visible(e.excerpt)}”</mark>
                  </div>
                )}
                <p>{e.explanation}</p>
                {notes[i] && (
                  <p className="cloudNote">
                    <strong>Cloud explanation</strong> {notes[i]}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="limit">
        <h2>
          <Icon name="info" />
          What remains unknown
        </h2>
        {report.limitations.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </section>
    </>
  );
}
