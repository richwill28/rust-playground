// The same frontend can open at the deployment root or under the personal site.
export const basePath = typeof window === 'undefined' ? '/' :
  window.location.pathname.replace(/(?:\/help)?\/?$/, '/');

const configuredBackend = typeof PLAYGROUND_BACKEND_URL === 'undefined' ? '' : PLAYGROUND_BACKEND_URL;
export const backendBase = configuredBackend || basePath;
export const backendOffline = !configuredBackend && typeof PLAYGROUND_FRONTEND_ONLY !== 'undefined' && PLAYGROUND_FRONTEND_ONLY;
export const offlineMessage = 'The compiler backend is offline. You can still edit the code.';
