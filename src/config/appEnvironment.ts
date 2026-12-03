/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Resolves the active application origin dynamically so share links, QR codes,
 * and landing hub routes work identically on localhost:3000, GitHub previews,
 * and any custom production hosting domain.
 */
export const APP_ENVIRONMENT = {
  stage: import.meta.env.VITE_APP_STAGE || 'phase2-foundation',
  defaultLocalOrigin: 'http://localhost:3000',
  configuredPublicUrl: (import.meta.env.VITE_APP_PUBLIC_URL as string | undefined) || '',
};

export function resolvePublicOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${window.location.pathname === '/' ? '' : window.location.pathname}`;
  }
  if (APP_ENVIRONMENT.configuredPublicUrl) {
    return APP_ENVIRONMENT.configuredPublicUrl.replace(/\/+$/, '');
  }
  return APP_ENVIRONMENT.defaultLocalOrigin;
}

export function buildShareableHashUrl(hashPath: string): string {
  const cleanHash = hashPath.startsWith('#') ? hashPath : `#/${hashPath.replace(/^\/+/, '')}`;
  const base = resolvePublicOrigin().replace(/\/+$/, '');
  return `${base}/${cleanHash}`;
}
