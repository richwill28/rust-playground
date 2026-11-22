// The same frontend can open at the deployment root or under the personal site.
export const basePath = typeof window === 'undefined' ? '/' :
  window.location.pathname.replace(/(?:\/help)?\/?$/, '/');

export const backendOffline = typeof PLAYGROUND_FRONTEND_ONLY !== 'undefined' && PLAYGROUND_FRONTEND_ONLY;
export const offlineMessage = 'The compiler backend is offline. You can still edit the code.';
