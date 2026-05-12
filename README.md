# Better Filters for GitHub

Chrome extension. Set default GitHub PR / Issues filters per repo or org via glob patterns.

> Not affiliated with GitHub, Inc.

## How it works

When you visit `https://github.com/<owner>/<repo>/pulls` or `.../issues` with no `q=` query string (e.g. you just clicked the "Pull requests" tab), the extension redirects the navigation to include your default filter via `declarativeNetRequest`.

If a `q=` is already present (you tweaked the filter), nothing happens — you stay in control.

## Install (unpacked)

1. `chrome://extensions`
2. Toggle **Developer mode** on
3. **Load unpacked** → pick this directory
4. Click the extension icon → add rules

## Distribute to teammates

Build a clean zip:

```
./package.sh
```

Output lands in `dist/better-filters-for-github-<version>.zip`. Share that file plus these instructions:

```
1. Unzip somewhere you won't move (e.g. ~/chrome-extensions/better-filters/)
2. Open chrome://extensions
3. Toggle "Developer mode" on (top right)
4. Click "Load unpacked" → pick the unzipped folder
5. Pin the extension icon, click it, add filter rules
```

Caveats teammates should know:

- Chrome shows a "Disable developer mode extensions" warning on each startup — safe to dismiss.
- If they move or delete the unzipped folder, the extension breaks. Tell them to pick a permanent home before installing.
- Updates: send a new zip, they replace the folder contents, then click the reload icon on the extension card.

## Rule format

| Field | Example | Meaning |
|---|---|---|
| Pattern | `acme-corp` | Any repo in the `acme-corp` org |
| Pattern | `acme-corp/*` | Same as above |
| Pattern | `acme-corp/web-*` | Repos in org starting with `web-` |
| Pattern | `myorg/myrepo` | Single repo |
| Pattern | `*/*` | All repos everywhere |
| Filter  | `-author:app/dependabot` | Appended to default `q` |
| Filter  | `-author:app/dependabot -label:wip` | Multiple terms, space-separated |

The filter is appended to GitHub's default — i.e. `is:open is:pr <your filter>` for `/pulls`, `is:open is:issue <your filter>` for `/issues`.

## Example

Pattern `acme-corp`, filter `-author:app/dependabot` →

Navigating to `https://github.com/acme-corp/web-app/pulls`

becomes

`https://github.com/acme-corp/web-app/pulls?q=is%3Aopen+is%3Apr+-author%3Aapp%2Fdependabot`

## Notes

- Rules sync via `chrome.storage.sync` (cross-device with Chrome sign-in).
- First matching rule wins by `priority`; all rules use priority 1, so order in storage doesn't matter for non-overlapping patterns. For overlapping patterns, last-added rule still uses priority 1 — DNR picks by rule id when priorities tie. If you need overlap precedence, edit the rule list order.
- Glob meta-chars: `*` matches any chars except `/`, `?` matches single char except `/`.
