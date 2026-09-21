// The routes, over real HTTP. Nothing is stubbed: the app really listens.

import test from "node:test";
import assert from "node:assert/strict";

import { app } from "../app.js";

async function start() {
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });

  return {
    base: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

test("health answers ok", async () => {
  const { base, close } = await start();

  const body = await (await fetch(`${base}/health`)).json();
  assert.equal(body.ok, true);
  assert.equal(typeof body.uptime, "number");

  await close();
});

test("the index lists the routes", async () => {
  const { base, close } = await start();

  const body = await (await fetch(base)).json();
  assert.ok(body.routes.includes("GET /health"));

  await close();
});

test("hello uses the name it is given", async () => {
  const { base, close } = await start();

  assert.deepEqual(await (await fetch(`${base}/api/hello?name=bernis`)).json(), { hello: "bernis" });
  assert.deepEqual(await (await fetch(`${base}/api/hello`)).json(), { hello: "world" });

  await close();
});

test("echo gives back the JSON it was sent", async () => {
  const { base, close } = await start();

  const response = await fetch(`${base}/api/echo`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ a: 1 }),
  });

  assert.deepEqual(await response.json(), { youSent: { a: 1 } });

  await close();
});

test("the visit counter goes up", async () => {
  const { base, close } = await start();

  const first = (await (await fetch(`${base}/api/visits`)).json()).visits;
  const second = (await (await fetch(`${base}/api/visits`)).json()).visits;

  assert.equal(second, first + 1);

  await close();
});

test("an unknown route answers 404 as JSON", async () => {
  const { base, close } = await start();

  const response = await fetch(`${base}/nope`);
  assert.equal(response.status, 404);
  assert.equal((await response.json()).error, "Not found");

  await close();
});

test("broken JSON answers 400, not a stack trace", async () => {
  const { base, close } = await start();

  const response = await fetch(`${base}/api/echo`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{ not json",
  });

  assert.equal(response.status, 400);
  assert.equal(typeof (await response.json()).error, "string");

  await close();
});
