/**
 * Detects the IOC type from a raw input string.
 * Priority: IPv4 → Hash (MD5/SHA256) → Domain → Invalid
 */
function detectType(input) {
  const trimmed = input.trim();

  // IPv4
  const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
  if (ipv4Regex.test(trimmed)) {
    const parts = trimmed.split('.');
    const valid = parts.every(p => parseInt(p, 10) <= 255);
    if (valid) return { type: 'ip', indicator: trimmed };
  }

  // MD5 (32 hex chars)
  if (/^[a-fA-F0-9]{32}$/.test(trimmed)) {
    return { type: 'hash', indicator: trimmed.toLowerCase(), hashType: 'md5' };
  }

  // SHA256 (64 hex chars)
  if (/^[a-fA-F0-9]{64}$/.test(trimmed)) {
    return { type: 'hash', indicator: trimmed.toLowerCase(), hashType: 'sha256' };
  }

  // SHA1 (40 hex chars)
  if (/^[a-fA-F0-9]{40}$/.test(trimmed)) {
    return { type: 'hash', indicator: trimmed.toLowerCase(), hashType: 'sha1' };
  }

  // Domain (has at least one dot, no spaces, valid TLD-ish pattern)
  const domainRegex = /^([a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;
  if (domainRegex.test(trimmed)) {
    return { type: 'domain', indicator: trimmed.toLowerCase() };
  }

  return null;
}

module.exports = { detectType };
