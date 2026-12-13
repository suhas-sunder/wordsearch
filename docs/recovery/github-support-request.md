# GitHub Support request — residual exposed objects and cached PR views

The owner asked for the exact request to send. **It is written and ready at
`~/.config/pwa-private/reports/wordsearch-recovery-2026-W50/github-support-request.txt`**
(0600), with the nine blob SHAs in `exposed-object-shas.txt` beside it as the attachment.

It is kept private rather than committed here for the same reason the SHA list was removed
from [`09-data-disclosure.md`](09-data-disclosure.md): a public file naming the objects is
an index to data that is still retrievable. The request itself contains **no query data,
no click or impression figures, and no file contents** — only identifiers Support needs.

## What it asks for

| | |
| --- | --- |
| Where | <https://support.github.com/request> |
| Category | Account or repository data removal / sensitive data |
| Repository | `suhas-sunder/wordsearch` (public) |
| Ask (a) | Expire unreachable objects / run garbage collection, so the nine blobs are no longer retrievable by SHA |
| Ask (b) | Purge the cached "Files changed" views for **PR #122** and for commits **`eaafdcd`** and **`044562f`** |
| Attachment | `exposed-object-shas.txt` — nine SHAs and paths, no contents |

It also states plainly what has already been done without Support's help: the topic branch
deleted, PR #122 closed unmerged, the files never on `main` and never deployed, a clean
replacement branch published, and **no shared history rewritten**. It offers to make the
repository temporarily private if that is what garbage collection needs, and asks whether
delete-and-recreate is required — while saying the owner would rather avoid it.

## Why it may not be worth sending

Unchanged from the original assessment, and still the owner's call: 0 forks, 0 watchers,
a window of roughly 24 hours, and data that is competitive rather than confidential.
Contacting Support is the only *complete* fix, and it is **optional**.

What has changed since that assessment: the public documentation no longer publishes the
SHAs, so the remaining exposure really is "retrievable by someone who already recorded the
SHA during the window" rather than "retrievable by anyone who reads the repository". That
makes sending the request less urgent than it was, not more.

## Do not

- **Do not paste the CSV contents into the request.** The attachment is a SHA and path
  list only.
- **Do not rewrite `main`'s history**, and do not force-push anything, to make this
  tidier. The objects are unreachable from any branch already; only GitHub can collect
  them.
- **Do not re-upload the private exports anywhere**, including as a Support attachment, to
  demonstrate what was exposed. Support does not need the contents to expire an object.
