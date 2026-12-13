# Production-only AdSense isolation

The production export qualifies only for the configured Netlify project, production context, main branch, and approved HTTPS site address. Once hydrated, the export checks the browser's exact origin before mounting the provider loader or any requestable unit. Local development, static replays, Netlify aliases and permalinks, and preview or staging origins retain the reserved placeholders. An explicit emergency off switch still disables the integration.

Netlify identified `www.ilovewordsearch.com` as the primary domain of site `66aedb4c-b210-45ca-b775-d338d4077dc6`. The last confirmed published deploy is `6b1c80365ee56b543cc4fb15` at `160bb44c28198bf64ef65ab109ef048f1417d734`. [Netlify build context and read-only variables](https://docs.netlify.com/build/configure-builds/environment-variables/)

Production HTML starts with the reserved, inert layout. Browser eligibility mounts the existing coordinator and provider script behind both checks. Publisher and unit IDs, responsive ad dimensions, global fallback suppression after the first fill, Google consent integration and the legal link boundaries use the existing behavior. P-1 and P-2 remain deferred.

The browser suite replays the local production artifact under synthetic origins and intercepts requests before navigation. It tests the default build, a build using the approved production context, and a preview build with the explicit on flag. The synthetic provider models both consent outcomes without contacting Google. The old live-network QA entry point now invokes the intercepted suite. Actual Google CMP behavior and passive production fill remain subject to the normal provider-side release review.

Use `npm run test:ad-isolation` and `npm run test:ads` with a loopback static server. For the positive check, pass `EXPECT_ADSENSE_ENABLED=on` against a locally built artifact carrying the approved context. All mock traffic remains intercepted. Any post-release real serving check uses passive provider reports from real visitors and the five-check weekly cap. Zero live checks were used in this pass.

Rollback if the approved host fails to qualify or any other origin attempts a provider request. Revert the isolation change independently or restore the recorded prior deploy with owner approval. That prior deploy has the historical nonproduction isolation gap.
