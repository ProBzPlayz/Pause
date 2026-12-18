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
