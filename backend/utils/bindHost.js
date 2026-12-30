/**
 * Bind address for the Express server.
 *
 * The API has no authentication and stores enrichment history locally, so it
 * binds to loopback by default. Set HOST explicitly (for example 0.0.0.0) only
 * when a trusted reverse proxy or network is in place.
 */
function getBindHost() {
  const host = process.env.HOST?.trim();
  return host || "127.0.0.1";
}

module.exports = { getBindHost };