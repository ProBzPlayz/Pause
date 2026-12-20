# 07 Ship (provisional)

## Entry template

- Date and reference — [date, session or issue]
- Objective — [question or acceptance criterion]
- Release version and reproduction steps — [details]
- Observed outcome — [actual result and supporting evidence]
- Verification — [method, result and gaps]
- Artifacts — [relative links, commit or run URL]
- Follow-up — [open questions or planned work]

## R05 — Pause 0.1.0 contest preview

**Delivery decision.** Ship a runnable loopback preview with AI off. This avoids hosting private uploads or requiring judges to supply a key. It is not a production service. The D02 full release gate remains open, particularly participant comprehension (A5), real provider behavior and assistive technology testing.

**Tested artifact.** The local bundle was built from the application at 06c35d7 on Windows with Node 24.18.0. It includes the page, scripts, server, English OCR assets, fonts, license and notices. No node_modules, credentials or inputs are needed to run it. The SHA-256 of the locally delivered Pause-0.1.0-preview.zip is `7e7eac100618b36fe11c248db322a1ef9b6d24dbe684ab2294abf26a6ee3fe12`. Build IDs and ZIP metadata can differ on other machines.

1. Extract the ZIP. In that folder run `node start.mjs` and open [the local preview](http://127.0.0.1:3434). Stop with Ctrl+C.
2. Follow the [demo](demo-script.md). To reproduce from a checkout, use Node 24 and Chrome, run `npm ci --ignore-scripts` then `npm run verify`. The portable directory is recorded in dist/latest.txt.
3. For rollback, stop the process and use a previously tested archive. Keep optional provider access disabled if processing terms or spend limits are uncertain.

**Verified.** Repeated the Chrome suite against a separately extracted copy of the ZIP. Layout, OCR, correction, input errors, private local sessions, an unavailable service and simulated AI responses passed. See the [clean build output](verification.txt) and [known limitations](06-review.md). No hosted application or provider success is implied.

### Distribution record

The [public repository](https://github.com/ProBzPlayz/Pause) includes the MIT license. An earlier hosted preview build passed separately from the local ZIP above. Its run record was retired for privacy. The application code is unchanged between 06c35d7 and 1854081. After extraction the local test also confirmed that the asset allowlist excluded the server, manifest and environment files, cross-origin POST was denied, and an AI-disabled request returned a non-cacheable 503.

## J06 — Updated local release

The application at cc5e8df adds clearer risk explanations and countdown, credential and payment checks. The [verification output](judge-verification.txt) contains selected test, build and browser lines. The production Next server and portable preview passed. A separately extracted copy of Pause-cc5e8df-preview.zip also passed the Chrome suite. SHA-256 for that local archive is f7ed187858e864db2e9d3efc31da22eac23980a4c02678c24e91287e1840301f. The same startup instructions apply.

## L07 · Local model preview

[Application revision c0a201f](https://github.com/ProBzPlayz/Pause/commit/c0a201f) · Local archive `Pause-c0a201f-preview.zip` · 34,727,106 bytes · SHA-256 `965ce8e415ba8e8e38904f76c036afa8546d714fe9e3c1f39803616743e2a4d3`.

The ZIP contains the local model, tokenizer, WASM runtime and notices. The existing Node 24 startup instructions still apply. A separate extraction passed the [browser sequence](local-verification.txt), including the [new-number example](screenshots/local-ai.png). The running extraction served the app and worker, returned 404 for the server source, manifest and environment file, and returned non-cacheable 403 and 503 responses for a cross-origin request and a disabled provider respectively. The production dependency audit reported zero known vulnerabilities at check time. A hosted build will have its own revision and checksum. This remains a contest preview with [open human validation](comprehension.md).

## P1 · Safety-hardened local preview

[Application and test revision 2232fa1](https://github.com/ProBzPlayz/Pause/commit/2232fa1) · Local ZIP `Pause-2232fa1-preview.zip` · 34,729,622 bytes · SHA-256 `e41383e7099445b5615c52c4ae3386669986c517a1967443546a9d7384f8c615`.

The separately extracted preview passed the [Chrome checks](phase-one-verification.txt). Use Node 24 and the [preview instructions](../README.md#run-the-preview). No keys are required. Compare the requests in the [judge guide](judge-guide.md) with the [missing-model view](screenshots/phase-one.png). The GitHub Actions artifact is a separate build with its own revision and checksum.

## P2

[Application and test revision 527594c](https://github.com/ProBzPlayz/Pause/commit/527594c) · Local ZIP `Pause-527594c-preview.zip` · 34,734,698 bytes · SHA-256 `89ce18b7e022d2f4e9158181c61586a32f767e6040e88d58573415b5e9ccd51a`.

A fresh extraction passed the full [browser sequence](phase-two-verification.txt) on Windows with Node 24. The loopback preview served the home page with HTTP 200. Use the [packaged instructions](../README.md#run-the-preview). The [demo](demo-script.md) uses synthetic examples and the disabled cloud service. This local checksum is specific to this archive. Hosted builds have their own artifacts and checksums.

## P3

[App and tests aa6fa06](https://github.com/ProBzPlayz/Pause/commit/aa6fa06) · [Demo a363318](https://github.com/ProBzPlayz/Pause/commit/a363318) · [Reproduction steps](demo-script.md)

Local `Pause-aa6fa06-preview.zip` contained 34,752,338 bytes. SHA-256 `c3c385a407fa405203fcc957f4065ffa9561db0356d51be46c979a4862c145a2`. The extracted preview passed [Chrome checks](phase-three-verification.txt) and served the home page over loopback. This digest applies only to the Windows archive. Hosted builds include their own revision and checksum.

The [64-second video](pause-demo.mp4) uses edited still captures from the packaged app with synthetic input and written narration. A first encoding attempt repeated scenes when reviewed. Replaced the encoder and checked the final eight chapter midpoints against their source frames. Final MP4 SHA-256 `bda4a570980cbf5671f62f2a4cb88675ecdf0aaea61aec82d38e93d9cbdac0fa`. The [self-paced HTML](08-automate.md#p3) needs no server. Neither walkthrough accepts input. Use the runnable release for live checks.

## Final review

[Contest prerelease](https://github.com/ProBzPlayz/Pause/releases/tag/v0.1.0-preview.1) · [Runnable ZIP](https://github.com/ProBzPlayz/Pause/releases/download/v0.1.0-preview.1/Pause-preview.zip) · [SHA-256](https://github.com/ProBzPlayz/Pause/releases/download/v0.1.0-preview.1/Pause-preview.zip.sha256) · [Instructions](submission.md)

Use the named preview ZIP for the app. The GitHub source archives require a build. The ZIP includes model assets, local OCR, notices, a quick start and a revision file. Compare the ZIP digest against the accompanying checksum using `Get-FileHash Pause-preview.zip -Algorithm SHA256` or `sha256sum Pause-preview.zip`. The Windows test archive and hosted Linux build are separate outputs.

## Privacy maintenance

The release tag and download paths stayed fixed. Of 66 ZIP entries only revision.txt changed, tying the same payload to the normalized tag. All three public downloads matched their GitHub digests and the ZIP matched its refreshed checksum. The extracted public ZIP passed scripts/browser.mjs on Windows, including OCR, offline Core parity, accessibility checks and simulated provider failures.
