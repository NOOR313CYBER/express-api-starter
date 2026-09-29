# Express API starter

[![Deploy to FadeHost](https://fadehost.com/deploy-button.svg)](https://laplace.fadehost.com/register?intent=app&repo=https://github.com/FadeHost/express-api-starter)

[![Deploy on FadeHost](https://img.shields.io/badge/deploy%20on-FadeHost-0ea5e9?style=flat-square)](https://laplace.fadehost.com/bots?new=1)

A small Express API to start your own from. It is deliberately short: one
dependency, four example routes, and the handful of things a hosted app has to
get right.

What is in it, and why:

- **Listens on `PORT`, on `0.0.0.0`.** The port is injected; binding to
  localhost would make the app unreachable through its web address.
- **A `/health` route** that answers only once the app can really serve, for
  an uptime monitor to watch.
- **`/data` for anything worth keeping.** The app folder is wiped and cloned
  again on every redeploy; the volume is not. The visit counter proves it.
- **JSON errors.** A 404 and a thrown error both answer JSON, and a 500 never
  hands its stack trace to the caller.
- **A clean shutdown.** `SIGTERM` finishes the requests in flight instead of
  cutting them off.
- **`app.js` apart from `server.js`,** so the tests run the real routes
  without anything listening on a fixed port.

## Deploy on FadeHost

1. Fork this repository, or press **Use this template** on GitHub.
2. In the [FadeHost panel](https://laplace.fadehost.com/bots), choose **Host an
   app**, paste your repository, and pick the **App** kind.
3. Turn on the web address. Your API answers at
   `https://yourname.fadehost.app`.

Push to your repository and FadeHost redeploys it.

## Routes

| Route | What it does |
|---|---|
| `GET /` | what this app is, and the routes it has |
| `GET /health` | `{ ok, uptime }` |
| `GET /api/hello?name=…` | `{ hello: "…" }` |
| `POST /api/echo` | gives back the JSON you sent |
| `GET /api/visits` | a counter kept on the volume, to show it survives a redeploy |

## Environment variables

| Variable | What it is |
|---|---|
| `PORT` | The port to listen on. FadeHost sets this for you. |
| `APP_URL` | The public address, when the web address is on. FadeHost sets this too. |
| `DATA_DIR` | Where to keep files. Defaults to `/data`, or `./data` when there is no `/data`. |

## Run it locally

```bash
npm install
npm start        # http://localhost:8080
npm test
```

Node 20 or newer.

## Where to go from here

Delete the example routes and put yours in `app.js`. Keep `/health`, keep the
`0.0.0.0` bind, and keep anything you cannot afford to lose under `/data`.

Built and maintained by [FadeHost](https://fadehost.com). MIT licensed.
