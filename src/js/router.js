/**
 * Pure URL route resolver for the Insert Disk 404 loop.
 * - "/" or "/index.html" -> 'main' (Vintage Main Story Page)
 * - Any other path (e.g. "/something") -> 'error' (Insert Disk 404 experience)
 */

export function normalizePathname(rawPath) {
  const text = String(rawPath || '').trim();
  if (!text) return '/';

  // Strip protocol/origin if a user typed a full URL into the retro address bar
  const withoutOrigin = text.replace(/^https?:\/\/[^/]+/i, '');
  const withoutQuery = withoutOrigin.split(/[?#]/)[0] || '/';
  const prefixed = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;

  // Collapse repeated slashes and remove trailing slash (except root "/")
  const collapsed = prefixed.replace(/\/{2,}/g, '/');
  if (collapsed.length > 1 && collapsed.endsWith('/')) {
    return collapsed.slice(0, -1);
  }
  return collapsed;
}

export function resolveRoute(rawPathname) {
  const pathname = normalizePathname(rawPathname);
  if (pathname === '/' || pathname.toLowerCase() === '/index.html') {
    return {
      stage: 'main',
      pathname: '/'
    };
  }
  return {
    stage: 'error',
    pathname
  };
}
