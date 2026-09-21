// Start the API.
//
// The app itself is in app.js, so the tests can start it on a port of their
// own choosing while this file is what FadeHost runs.

import { app } from "./app.js";
import { dataDir, readCounter } from "./lib/storage.js";

const PORT = Number(process.env.PORT || 8080);

// 0.0.0.0, because the web address reaches this container from outside it.
const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`[api] listening on ${PORT}`);
  console.log(`[api] ${readCounter()} visit(s) remembered in ${dataDir}`);
  if (process.env.APP_URL) console.log(`[api] public address ${process.env.APP_URL}`);
});

// Docker sends SIGTERM on a stop or a redeploy. Finishing the requests in
// flight is the difference between a clean restart and half-written replies.
for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => {
    console.log(`[api] ${signal}, finishing open requests`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 10_000).unref();
  });
}
