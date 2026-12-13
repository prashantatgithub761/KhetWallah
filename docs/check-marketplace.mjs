// Run the actual homepage script with simulated network responses, no account or server required.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {setImmediate as settle} from 'node:timers/promises';

const html = await readFile(new URL('../src/main/resources/static/index.html', import.meta.url), 'utf8');
const script = new vm.Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
const crop = {id: 1, produceName: 'Tomato', availableQuantityKg: 10, pricePerKg: 25};
const page = {page: 0, totalPages: 1, totalElements: 1, content: [crop]};

function element() {
    return {
        value: '', children: [], handlers: {},
        addEventListener(name, callback) { this.handlers[name] = callback; },
        append(...items) { this.children.push(...items); },
        appendChild(item) { this.append(item); },
        replaceChildren() { this.children = []; },
        querySelectorAll() { return []; },
        reportValidity() { return true; },
        setCustomValidity() {}, setAttribute() {}, showModal() {}, focus() {}
    };
}

async function openMarket(...responses) {
    const nodes = new Map();
    const get = id => {
        if (!nodes.has(id)) nodes.set(id, element());
        return nodes.get(id);
    };
    const calls = [];
    let retry;
    const context = {
        document: {...element(), getElementById: get, createElement: element},
        window: {...element(), location: new URL('https://khetwallah.example/?produceName=Tomato')},
        URLSearchParams, AbortController, clearTimeout, console,
        setTimeout(callback, delay) { if (delay === 1000) retry = callback; },
        async fetch(url, {method = 'GET'}) {
            if (url === '/api/auth/me') return new Response(null, {status: 401});
            if (url === '/api/csrf') return Response.json({headerName: 'X-CSRF-TOKEN', token: 'test'});
            calls.push({method, url});
            return Response.json(page, {status: responses.shift() ?? 500});
        }
    };
    script.runInNewContext(context);
    await settle();
    return {get, calls, context, async retry() { retry(); await settle(); }};
}

for (const status of [502, 503, 504]) {
    const market = await openMarket(status, 200, status);
    await market.retry();
    assert.deepEqual(market.calls.map(c => c.method), ['GET', 'GET']);
    assert.equal(market.calls[0].url, market.calls[1].url);
    assert.match(market.calls[1].url, /produceName=Tomato/);
    assert.equal(market.get('message').textContent, '1 crop listing available');
    // Optional photo and reporting scripts are absent. The card must still offer an order.
    assert.equal(market.get('listings').children[0].className, 'card produce-card');
    market.context.placeOrder(crop);
    const form = market.get('order-form');
    await form.handlers.submit({preventDefault() {}, currentTarget: form});
    assert.match(market.get('dialog-feedback').textContent, /Check My orders/);
    assert.deepEqual(market.calls.filter(c => c.method === 'POST'), [{method: 'POST', url: '/api/orders'}]);
}
const unavailable = await openMarket(502, 502);
await unavailable.retry();
assert.equal(unavailable.calls.length, 2);
assert.equal(unavailable.get('reload').disabled, false);
assert.match(unavailable.get('results-state').children[1].textContent, /temporarily unavailable/);
const invalid = await openMarket(400);
assert.equal(invalid.calls.length, 1);
assert.equal(invalid.get('reload').disabled, false);
const replaced = await openMarket(502, 200);
await replaced.context.loadListings(0);
await replaced.retry();
assert.equal(replaced.calls.length, 2, 'a superseded search must not retry');
assert.equal(replaced.get('message').textContent, '1 crop listing available');
console.log('Marketplace retries, cancellation, optional assets and single order submission passed.');
