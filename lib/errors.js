// Errors as JSON, because an API that answers HTML when something breaks is
// no fun to call.

/** Nothing matched. */
export function notFound(req, res) {
  res.status(404).json({ error: "Not found", path: req.path });
}

/**
 * Anything that threw. Express needs all four arguments to know this is the
 * error handler, even though the first one is not used by name.
 */
export function onError(error, _req, res, _next) {
  const status = Number(error?.status) || 500;

  // The message is fine to show for a request that was wrong; anything else
  // stays in the log, where it cannot leak a path or a token to a caller.
  const message = status < 500 ? error.message : "Something went wrong.";

  if (status >= 500) console.error(`[api] ${error?.stack || error}`);

  res.status(status).json({ error: message });
}
