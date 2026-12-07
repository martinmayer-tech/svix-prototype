# Partner site guide

The partner site shows one partner's webhooks and the product catalogue they build. The partner BFF serves it. The [partner BFF guide](../../partner-bff/docs/bff-guide.md) shows how to run it.

## Files

| File | Purpose |
|------|---------|
| `public/index.html` | The page with its landmarks, tables, alert, and live region |
| `public/site.css` | The styles |
| `public/app.js` | The script module. It polls the BFF every two seconds. |

## What the page shows

- **Summary**: the webhook count, the product events by type, other events, and the last received time.
- **Products**: the mirror with sku, name, price, status, last event, and sync state.
- **Received webhooks**: each webhook of any type, newest first, with its subject, changed fields, and Svix message id.

A live region announces new webhooks. An alert shows the BFF's error text when a call fails.

## Security

- The script builds every element with DOM calls and `textContent`. Markup in a product name shows as text.
- The BFF sends a Content Security Policy that allows scripts, styles, and fetch calls from itself only.
- The page has no inline script and no inline style.

## Accessibility

- A skip link, one `h1`, and a heading for each section.
- Each table has a caption and column headers.
- Sync states show as text, not colour alone.
- The browser test runs an axe scan, which finds no serious or critical issue.
