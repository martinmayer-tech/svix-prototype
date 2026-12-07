// Partner site script (0000006 REQ-003, ADR-0008). It polls its own BFF every two seconds.
// It builds every element with DOM calls and textContent, so webhook text never runs as markup.
const POLL_MS = 2000;
const SYNC_TEXT = { "in-sync": "In sync", different: "Different", missing: "Missing", unknown: "Unknown" };
const $ = (id) => document.getElementById(id);
let seen = null;

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined && text !== null) node.textContent = String(text);
  if (className) node.className = className;
  return node;
}

function row(cells) {
  const tr = document.createElement("tr");
  for (const cell of cells) {
    const td = document.createElement("td");
    if (cell instanceof Node) td.append(cell);
    else td.textContent = cell ?? "";
    tr.append(td);
  }
  return tr;
}

function price(p) {
  if (typeof p.priceMinor !== "number" || !p.currency) return "";
  try {
    const digits = new Intl.NumberFormat("en-GB", { style: "currency", currency: p.currency }).resolvedOptions().maximumFractionDigits ?? 2;
    return new Intl.NumberFormat("en-GB", { style: "currency", currency: p.currency }).format(p.priceMinor / 10 ** digits);
  } catch {
    return `${p.priceMinor} ${p.currency}`;
  }
}

const time = (iso) => (iso ? new Date(iso).toISOString().replace("T", " ").replace(/\.\d+Z$/, " UTC") : "Never");

function renderSummary(s) {
  const productEvents = ["product.created", "product.updated", "product.deleted"].reduce((n, t) => n + (s.byType[t] ?? 0), 0);
  const cards = [
    ["Webhooks", s.total], ["Products created", s.byType["product.created"]], ["Products updated", s.byType["product.updated"]],
    ["Products deleted", s.byType["product.deleted"]], ["Other events", s.total - productEvents], ["Last received", time(s.lastReceivedAt)],
  ];
  $("summary").replaceChildren(...cards.map(([label, value]) => {
    const div = document.createElement("div");
    div.append(el("dt", label), el("dd", value));
    return div;
  }));
}

function renderProducts(items) {
  $("products").querySelector("tbody").replaceChildren(...items.map((m) => {
    const p = m.product;
    const tr = row([el("code", p.sku), p.name, price(p), p.status, m.lastEvent.eventType, el("span", SYNC_TEXT[m.sync] ?? m.sync, `sync sync-${m.sync}`)]);
    tr.dataset.productId = p.id;
    return tr;
  }));
  $("products").hidden = items.length === 0;
  $("products-empty").hidden = items.length > 0;
}

function renderFeed(items) {
  $("feed").querySelector("tbody").replaceChildren(...items.map((w) =>
    row([time(w.receivedAt), w.eventType, w.subject?.label ?? "", (w.changed ?? []).join(", "), el("code", w.svixId)])));
  $("feed").hidden = items.length === 0;
  $("feed-empty").hidden = items.length > 0;
  if (seen !== null && items.length > seen) {
    const n = items.length - seen;
    $("announce").textContent = `${n} new webhook${n === 1 ? "" : "s"}`;
  }
  seen = items.length;
}

async function getJson(path) {
  const res = await fetch(path, { headers: { accept: "application/json" } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.detail || `The BFF answered ${res.status}.`);
  return body;
}

async function refresh() {
  try {
    const [summary, products, feed] = await Promise.all([getJson("/api/summary"), getJson("/api/products"), getJson("/api/feed")]);
    renderSummary(summary);
    renderProducts(products.items);
    renderFeed(feed.items);
    $("alert").hidden = true;
    $("alert").textContent = "";
    $("updated").textContent = `Updated ${time(new Date().toISOString())}`;
  } catch (err) {
    $("alert").textContent = err.message;
    $("alert").hidden = false;
  }
}

async function start() {
  try {
    const partner = await getJson("/api/partner");
    $("partner-name").textContent = partner.name;
    document.title = `${partner.name} - Partner site`;
  } catch (err) {
    $("alert").textContent = err.message;
    $("alert").hidden = false;
  }
  await refresh();
  setInterval(refresh, POLL_MS);
}

start();
