# Would you save this number?

[Watch the 64-second demo](pause-demo.mp4) · [Run Pause](../README.md#run-the-preview) · [Check the measurements](05-test.md#p3)

The silent walkthrough uses eight captioned browser captures with synthetic inputs. Each chapter lasts eight seconds. The model file outage is simulated. The on-device comparison runs for real. The cloud service stays off throughout.

| Time | Show | Presenter notes |
| --- | --- | --- |
| 00–08 | Choose **New number** | “Hi Mum, my phone is broken…” Someone wants you to save a new number. How do you check who’s writing? |
| 08–16 | Choose **Check message** | Core gives **Needs verification** immediately. It cannot identify a clear request here. Go back to a contact you already saved. |
| 16–24 | Select **Look for patterns** | MiniLM highlights “new number”. You could be talking to someone else, or a family member might have replaced a phone. Can they confirm the change independently? |
| 24–32 | Show the [same message with a missing model](screenshots/replay-failure.png) | The test returned a 404 for the model file. The comparison stopped. The risk, evidence, limits and guidance stayed the same. |
| 32–40 | With the loaded page offline, choose **Delivery text** | A parcel is supposedly on hold. You have ten minutes to pay. This is a fresh check. |
| 40–48 | Point to **High risk** and the two findings | “Pay” and “within 10 minutes” put pressure on you. Check independently through an app you already trust. |
| 48–56 | Open **Share result** without sending | The summary omits the original excerpts and AI notes. It keeps the safe next step and what to avoid. |
| 56–64 | **Check another message** | Try the two examples yourself. No account or API key is required. Pause can’t authenticate anyone. |

## Rehearse it

Start the [local preview](../README.md#run-the-preview). Use the film for the simulated failure or run the automated replay below. For a live contrast, try “Hi Mum, my new phone has a much better camera.” The model should abstain. A non-match does not establish safety. To demonstrate a separate failure, request **Optional cloud explanation** with the provider disabled and inspect the unchanged report.

From a built checkout with Chrome and a packaged preview, use PowerShell to reproduce the captures and offline HTML.

```powershell
$env:DEMO_FRAMES = "yes"
npm.cmd run browser
node scripts/demo.mjs
```

Open `dist/demo/Pause-demo.html`. It is a self-contained, scrollable replay. For a new video, set `FFMPEG` to an FFmpeg executable with libx264 before the final command. The [renderer](../scripts/demo.mjs) checks that both guidance captures match and tests the HTML. With video enabled it also checks duration, dimensions and decoded chapter frames. Inspect the crops after layout changes. Only the browser test's fixed synthetic scenarios belong in this walkthrough.
