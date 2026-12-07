// HTML rendering with escaping. Every value passes through escape unless it is already Html.
export class Html {
  readonly value: string;
  constructor(value: string) {
    this.value = value;
  }
  toString() {
    return this.value;
  }
}

export function escape(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function part(value: unknown): string {
  if (value instanceof Html) return value.value;
  if (Array.isArray(value)) return value.map(part).join("");
  if (value === false || value === null || value === undefined) return "";
  return escape(value);
}

// A tagged template: html`<p>${text}</p>` escapes text, and keeps nested html`` as is.
export function html(strings: TemplateStringsArray, ...values: unknown[]): Html {
  let out = strings[0];
  values.forEach((v, i) => { out += part(v) + strings[i + 1]; });
  return new Html(out);
}

export interface PageContext {
  title: string;
  partner?: { id: string; name: string };
  csrf?: string;
}

// The shared page frame: a skip link, the header with navigation, and the main region.
export function layout(ctx: PageContext, body: Html): string {
  const nav = ctx.partner
    ? html`<nav aria-label="Main">
        <ul>
          <li><a href="/endpoints">Endpoints</a></li>
          <li><a href="/event-types">Event types</a></li>
        </ul>
        <form method="post" action="/logout" class="inline">
          <input type="hidden" name="csrf" value="${ctx.csrf}">
          <span class="who">${ctx.partner.name}</span>
          <button type="submit">Sign out</button>
        </form>
      </nav>`
    : html``;
  return html`<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${ctx.title} - Partner portal</title>
  <link rel="stylesheet" href="/static/portal.css">
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header>
    <p class="brand">Partner portal</p>
    ${nav}
  </header>
  <main id="main">
    <h1>${ctx.title}</h1>
    ${body}
  </main>
</body>
</html>`.value;
}
