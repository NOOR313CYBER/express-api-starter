// The API itself. It is built here and started in server.js, so a test can
// run the real routes without anything listening on a fixed port.

import express from "express";

import { readCounter, bumpCounter, dataDir } from "./lib/storage.js";
import { notFound, onError } from "./lib/errors.js";

const app = express();
app.disable("x-powered-by");
// The FadeHost web address terminates TLS in front of this app, so req.ip and
// req.protocol tell the truth rather than reporting the proxy.
app.set("trust proxy", true);
app.use(express.json({ limit: "1mb" }));

// A health check that means something: it answers only once the app is really
// able to serve. Point an uptime monitor at it.
app.get("/health", (_req, res) => {
  res.json({ ok: true, uptime: Math.round(process.uptime()) });
});

app.get("/", (_req, res) => {
  res.json({
    name: "express-api-starter",
    docs: "https://github.com/FadeHost/express-api-starter",
    url: process.env.APP_URL || null,
    routes: ["GET /health", "GET /api/hello", "POST /api/echo", "GET /api/visits"],
  });
});

app.get("/api/hello", (req, res) => {
  const name = String(req.query.name || "world").slice(0, 60);
  res.json({ hello: name });
});


app.post("/api/echo", (req, res) => {
  const info = req.body ?? null;

  console.log("[received system info]", JSON.stringify(info, null, 2));

  res.json({ ok: true, received: info });
});


// Proof that /data survives a redeploy: this number keeps going up when you
// push a change, and starts over if you write it anywhere else.
app.get("/api/visits", (_req, res) => {
  res.json({ visits: bumpCounter(), storedIn: dataDir });
});

app.use(notFound);
app.use(onError);

export { app };
