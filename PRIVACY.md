# Privacy Policy — Better Filters for GitHub

_Last updated: 2026-05-12_

## What we collect

**Nothing.** This extension does not collect, transmit, sell, or share any personal data.

## What is stored

The extension stores your filter rules (glob pattern + filter string pairs) using Chrome's `storage.sync` API. This data:

- Lives in your Google account's Chrome sync storage (or locally if you're signed out of Chrome).
- Is **never** sent to the extension author, third parties, or any external server.
- Is used solely to redirect matching GitHub URLs in your own browser.

## Permissions and why

- **`storage`** — to persist your filter rules across browser sessions and devices.
- **`declarativeNetRequestWithHostAccess`** — to redirect matching GitHub URLs to include your default filter before the page loads.
- **Host access to `https://github.com/*`** — to recognise GitHub PR/Issues URLs and rewrite them according to your rules.

The extension only operates on github.com pages. It does not read page contents, intercept form data, log keystrokes, or interact with any other site.

## Analytics / telemetry

None. No analytics SDKs, no error reporters, no usage pings.

## Third parties

None.

## Contact

Open an issue on the source repository.

## Changes

Material changes will be reflected by updating the "Last updated" date above.
