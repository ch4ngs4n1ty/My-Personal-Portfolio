// In-browser stand-in for Chroma's Spring Boot API, used only by the hosted demo.
// It mirrors the controllers and file DAOs in ufund-api; state lives in this tab's
// sessionStorage, so nothing a visitor types is sent anywhere.
import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { delay, of, throwError } from 'rxjs';
import { SEED } from './seed';

type Dict = Record<string, any>;
type Reply = { status: number; body: any };
const KEY = 'chroma.demo.db';
const API = 'http://localhost:8080';

const byKey = (key: string) => (a: Dict, b: Dict) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0);
const has = (text: string | null, part: string) => (text ?? '').toLowerCase().includes(part.toLowerCase());
const reply = (status: number, body: any = null): Reply => ({ status, body });
const found = (item: any): Reply => (item ? reply(200, item) : reply(404));

const need = (n: Dict): Dict => ({
  name: n['name'] ?? null,
  cost: Number(n['cost']) || 0,
  currentQuantity: Number(n['currentQuantity']) || 0,
  requiredQuantity: Number(n['requiredQuantity']) || 0,
  type: n['type'] ?? null,
  bundleId: n['bundleId'] ?? null,
});

const subscription = (s: Dict): Dict => ({
  id: s['id'],
  name: s['name'] ?? null,
  target: s['target'] ?? [],
  down_up_mbps: s['down_up_mbps'] ?? null,
  data_policy: s['data_policy'] ?? null,
  monthly_price_usd: s['monthly_price_usd'] ?? null,
  subsidized_price_usd: s['subsidized_price_usd'] ?? null,
  ten_percent_bundle_enhancement: s['ten_percent_bundle_enhancement'] ?? null,
});

// Same merge rules as ShoppingCart.addItem
function addToCart(items: Dict[], incoming: Dict): void {
  const qty = incoming['currentQuantity'] > 0 ? incoming['currentQuantity'] : 1;
  const line = items.find((i) => i['name'] === incoming['name']);
  if (!line) {
    items.push({ ...incoming, currentQuantity: qty });
    return;
  }
  line['currentQuantity'] = Math.max(0, line['currentQuantity']) + qty;
  line['cost'] ||= incoming['cost'];
  line['type'] ??= incoming['type'];
  line['requiredQuantity'] ||= incoming['requiredQuantity'];
  line['bundleId'] ??= incoming['bundleId'];
}

export function handle(db: Dict, method: string, path: string, query: URLSearchParams, body: Dict): Reply {
  const [resource, id, sub, leaf] = path.split('/').filter(Boolean).map(decodeURIComponent);
  const route = `${method} ${resource}`;
  const list: Dict[] = db[resource] ?? [];
  const q = query.get('name');

  if (resource === 'needs') {
    const item = list.find((n) => n['name'] === id);
    if (method === 'GET' && id) return found(item);
    // the API's need search is case-sensitive
    if (method === 'GET') return reply(200, q === null ? list : list.filter((n) => n['name'].includes(q)));
    if (method === 'POST') {
      if (list.some((n) => n['name'] === body['name'])) return reply(409);
      list.push(need(body));
      list.sort(byKey('name'));
      return reply(201, need(body));
    }
    if (method === 'PUT') {
      const current = list.find((n) => n['name'] === body['name']);
      if (!current) return reply(404);
      Object.assign(current, need(body), { bundleId: current['bundleId'] });
      return reply(200, current);
    }
    if (method === 'DELETE') {
      db['needs'] = list.filter((n) => n !== item);
      return reply(item ? 200 : 404);
    }
  }

  if (resource === 'bundles') {
    const priced = (b: Dict): Dict => ({
      ...b,
      totalCostUsd: (b['needNames'] ?? []).reduce(
        (sum: number, name: string) => sum + (db['needs'].find((n: Dict) => n['name'] === name)?.['cost'] ?? 0), 0),
    });
    const item = list.find((b) => b['id'] === id);
    const shape = (b: Dict): Dict => ({
      id: b['id'], name: b['name'] ?? null, description: b['description'] ?? null, needNames: b['needNames'] ?? [],
    });
    if (method === 'GET' && id) return found(item && priced(item));
    if (method === 'GET') return reply(200, list.filter((b) => q === null || has(b['name'], q)).map(priced));
    if (method === 'POST') {
      if (list.some((b) => b['id'] === body['id'])) return reply(409);
      list.push(shape(body));
      list.sort(byKey('id'));
      // create and update echo the total they were sent; reads recompute it
      return reply(201, { ...shape(body), totalCostUsd: body['totalCostUsd'] ?? null });
    }
    if (method === 'PUT') {
      const at = list.findIndex((b) => b['id'] === body['id']);
      if (at < 0) return reply(404);
      list[at] = shape(body);
      return reply(200, { ...list[at], totalCostUsd: body['totalCostUsd'] ?? null });
    }
    if (method === 'DELETE') {
      db['bundles'] = list.filter((b) => b !== item);
      return reply(item ? 200 : 404);
    }
  }

  if (resource === 'subscriptions') {
    const item = list.find((s) => s['id'] === id);
    if (method === 'GET' && id) return found(item);
    if (method === 'GET') return reply(200, list.filter((s) => q === null || has(s['name'], q)));
    if (method === 'POST') {
      const next = Math.max(0, ...list.map((s) => Number(/^sub-(\d+)$/.exec(s['id'])?.[1] ?? 0)), db['lastSub'] ?? 0) + 1;
      db['lastSub'] = next;
      const created = subscription({ ...body, id: body['id'] || `sub-${next}` });
      list.push(created);
      list.sort(byKey('id'));
      return reply(201, created);
    }
    if (method === 'PUT') {
      const at = list.findIndex((s) => s['id'] === body['id']);
      if (at < 0) return reply(404);
      list[at] = subscription(body);
      return reply(200, list[at]);
    }
    if (method === 'DELETE') {
      db['subscriptions'] = list.filter((s) => s !== item);
      return reply(item ? 200 : 404);
    }
  }

  if (resource === 'users') {
    if (method === 'GET' && id === 'search') {
      return reply(200, list.filter((u) => has(u['username'], query.get('q') ?? '')));
    }
    if (route === 'POST users' && !id) {
      const username = (body['username'] ?? '').trim();
      const email = (body['email'] ?? '').trim();
      const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
      if (same(username, 'admin')) return reply(409, { error: "Username 'admin' is reserved." });
      if (list.some((u) => same(u['username'], username))) return reply(409, { error: 'Username is already taken.' });
      if (list.some((u) => same(u['email'], email))) return reply(409, { error: 'Email is already in use.' });
      const user = {
        id: String(Math.max(0, ...list.map((u) => Number(u['id']) || 0)) + 1),
        username, email, password: body['password'], role: 'HELPER',
        shoppingCart: { itemsInShoppingCart: [] }, subscription_id: null,
      };
      list.push(user);
      return reply(201, user);
    }
    const user = list.find((u) => u['id'] === id);
    if (!user) return reply(404);
    if (!sub && method === 'GET') return reply(200, user);
    if (sub === 'cart') {
      const cart = user['shoppingCart'];
      if (method === 'GET') return reply(200, cart);
      if (method === 'PUT') cart.itemsInShoppingCart = (body['itemsInShoppingCart'] ?? []).map(need);
      if (method === 'POST' && leaf === 'items') addToCart(cart.itemsInShoppingCart, need(body));
      if (method === 'DELETE' && leaf === 'items') {
        cart.itemsInShoppingCart = cart.itemsInShoppingCart.filter((i: Dict) => i['name'] !== body['name']);
      }
      return reply(204);
    }
    if (sub === 'subscription') {
      const plan = (planId: string | null) => db['subscriptions'].find((s: Dict) => s['id'] === planId);
      if (method === 'GET') return plan(user['subscription_id']) ? reply(200, plan(user['subscription_id'])) : reply(204);
      if (method === 'PUT') {
        const chosen = plan(query.get('planId'));
        if (!chosen) return reply(400);
        user['subscription_id'] = chosen['id'];
        return reply(200, chosen);
      }
      user['subscription_id'] = null;
      return reply(204);
    }
  }
  return reply(404);
}

function open(): Dict {
  try {
    const saved = sessionStorage.getItem(KEY);
    if (saved) return JSON.parse(saved);
  } catch { /* storage blocked: start from the sample data */ }
  return structuredClone(SEED);
}

let db: Dict | undefined;

export const demoApi: HttpInterceptorFn = (req, next) => {
  if (!req.urlWithParams.startsWith(API)) return next(req);
  db ??= open();
  const url = new URL(req.urlWithParams);
  const { status, body } = handle(db, req.method, url.pathname, url.searchParams, (req.body as Dict) ?? {});
  try { sessionStorage.setItem(KEY, JSON.stringify(db)); } catch { /* keep going in memory */ }
  // hand back a copy, as a real response would
  const copy = body === null ? null : structuredClone(body);
  return status < 400
    ? of(new HttpResponse({ status, body: copy, url: req.url })).pipe(delay(120))
    : throwError(() => new HttpErrorResponse({ status, error: copy, url: req.url }));
};
