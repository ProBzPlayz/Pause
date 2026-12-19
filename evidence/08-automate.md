# 08 Automate

## Entry template

- Date and reference — [date, session or issue]
- Objective — [question or acceptance criterion]
- Workflow, trigger and failure handling — [details]
- Observed outcome — [actual result and supporting evidence]
- Verification — [method, result and gaps]
- Artifacts — [relative links, commit or run URL]
- Follow-up — [open questions or planned work]

## R05 — Continuous verification

[Verify Pause](../.github/workflows/verify.yml) runs on pull requests, main pushes and manual dispatch. It uses read-only repository permissions, Node 24, the lockfile and Chrome on the hosted Linux image. No API secret or participant data is required. Older runs on the same ref are canceled.

A failed production audit (high or critical), unit test, type check, build, package step or browser check stops delivery. The Chrome suite runs against Next and the loopback bundle. Successful main builds archive the tested local preview and SHA-256 checksum for 14 days. This does not automatically deploy or enable AI. Retrieve the artifact from the matching revision in [Actions](https://github.com/ProBzPlayz/Pause/actions/workflows/verify.yml).

For a regression, reproduce with npm run verify on Node 24 with Chrome installed. Check the first failing stage, fix it with a synthetic regression case and rerun the whole workflow. No successful hosted execution is claimed by this entry.

### Local workflow rehearsal

The clean source run exposed a missing CSS declaration that had been supplied by an earlier local Next build. Commit 06c35d7 adds next typegen before tsc. Repeating the verification sequence on the clean install with this change passed 70 Node checks, type generation, the production build, packaging and both Chrome targets. The production npm audit reported zero known vulnerabilities at check time. [Selected output](verification.txt) preserves test, stage and PASS lines from that run, excluding machine paths. Next warned about a parent lockfile in the temporary workspace. No source or dependency directory is needed by the extracted bundle.

The workflow pins checkout, setup-node and upload-artifact to commit IDs for versions 7.0.1, 7.2.0 and 7.0.2 respectively. The local rehearsal verifies commands, not GitHub runner availability.

### Hosted result · 2026-12-18

[Verify Pause run 50331445440](https://github.com/ProBzPlayz/Pause/actions/runs/50331445440) succeeded for [1854081](https://github.com/ProBzPlayz/Pause/commit/185408170867c823e412acbe710379cd8ffc0b32). The [Linux job](https://github.com/ProBzPlayz/Pause/actions/runs/50331445440/job/155259867394) passed checkout, Node setup, locked installation, production audit, verification, archive creation and artifact upload. GitHub listed [artifact 17240819057](https://github.com/ProBzPlayz/Pause/actions/runs/50331445440/artifacts/17240819057) at 13,288,472 bytes with expiry on 2027-01-01. Download may require a GitHub account. The workflow and source remain available after artifact expiry.

## L07 · Model and fallback gates

The [workflow](../.github/workflows/verify.yml) invokes [npm run verify](../package.json) with the external provider disabled. The source build prepares the local model from pinned files. A missing or inconsistent model blocks verification. The [evaluation](../scripts/evaluate.mjs) requires at least 8, 6 and 1 intended matches respectively in the three synthetic sets and zero wrong suggestions. Those floors preserve the measured baseline on known cases. CI also exercises real browser inference plus simulated failures in the Next and portable servers. An unavailable model at runtime leaves the user with Core.

Identify the current hosted result by matching the exact commit in [GitHub Actions](https://github.com/ProBzPlayz/Pause/actions/workflows/verify.yml). A previous hosted success does not establish the status of this change.

## P1 · Repeated safety checks

[Earlier hosted run 50478745656](https://github.com/ProBzPlayz/Pause/actions/runs/50478745656) passed for 9b26ed0, the revision before this phase. It produced [a preview artifact](https://github.com/ProBzPlayz/Pause/actions/runs/50478745656/artifacts/17306326381).

For P1, the existing `npm run verify` workflow now runs the additional [input](../tests/phase-one.mjs), [JSON](../tests/bounded-json.mjs), [provider](../tests/provider.mjs) and [browser](../scripts/browser.mjs) checks. Simulations intercept only test requests. The portable build must preserve the report when model data is missing, when the browser is offline and when the server returns an unusable explanation. Use the [workflow history](https://github.com/ProBzPlayz/Pause/actions/workflows/verify.yml) to verify the exact submitted revision. The workflow attaches its own ZIP and checksum to successful main builds.

## P2

[Browser revision 527594c](https://github.com/ProBzPlayz/Pause/commit/527594c) extends the existing `npm run verify` workflow. A regression in the measured desktop or mobile guidance order, modal accessibility, pasted image extraction or cloud note isolation now fails the same browser job that checks the fallback. Run with `CAPTURE=yes` in a local environment to refresh the synthetic examples. Review the images before staging. Ordinary [CI runs](https://github.com/ProBzPlayz/Pause/actions/workflows/verify.yml) leave them alone. [Local output](phase-two-verification.txt) is separate from hosted results.

## P3

[Workflow](../.github/workflows/verify.yml) · [Browser rehearsal](../scripts/browser.mjs) · [Renderer](../scripts/demo.mjs)

Added regression minima per synthetic set and kept the zero-wrong-suggestion check. CI now captures the fixed demo scenes during verification, checks identical before/after guidance images, renders a script-free HTML walkthrough and checks widths down to 320 CSS pixels. Successful main builds attach `Pause-demo.html` alongside the preview ZIP and its checksum. CI does not need a paid model or video encoder.

The [local checks](phase-three-verification.txt) also included the optional MP4 export using FFmpeg 7.1 outside the repository. The app and runtime dependency list did not change. Review the [hosted workflow](https://github.com/ProBzPlayz/Pause/actions/workflows/verify.yml) for the submitted revision.

## Final review

[Workflow change](https://github.com/ProBzPlayz/Pause/commit/e34f8a0) · [Release steps](07-ship.md#final-review)

The verifier has read-only repository access. It compares the package revision with the run, extracts the ZIP and compares the resulting tree against the tested folder. Only a push of the approved v0.1.0-preview.1 tag in this repository can start the publishing job after verification. That job has release write permission, downloads this run's artifact, checks its checksum and publishes the ZIP, checksum and offline walkthrough. It never checks out or runs project code. Ordinary main and pull request runs cannot publish a release.
