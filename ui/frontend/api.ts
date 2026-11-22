import * as z from 'zod';

import { backendOffline, basePath, offlineMessage } from './deployment';

export const routes = {
  compile: basePath + 'compile',
  execute: basePath + 'execute',
  format: basePath + 'format',
  clippy: basePath + 'clippy',
  miri: basePath + 'miri',
  macroExpansion: basePath + 'macro-expansion',
  meta: {
    crates: basePath + 'meta/crates',
    versions: basePath + 'meta/versions',
    gistSave: basePath + 'meta/gist',
    gistLoad: basePath + 'meta/gist/id',
  },
};

type FetchArg = Parameters<typeof fetch>[0];

export function jsonGet(url: FetchArg): Promise<unknown> {
  return fetchJson(url, {
    method: 'get',
  });
}

type ToJson = Parameters<typeof JSON.stringify>[0];

export function jsonPost(url: FetchArg, body: ToJson): Promise<unknown> {
  return fetchJson(url, {
    method: 'post',
    body: JSON.stringify(body),
  });
}

const ErrorResponse = z.object({
  error: z.string(),
});
type ErrorResponse = z.infer<typeof ErrorResponse>;

async function fetchJson(url: FetchArg, args: RequestInit) {
  if (backendOffline) throw new Error(offlineMessage);
  const headers = new Headers(args.headers);
  headers.set('Content-Type', 'application/json');

  const response = await fetch(url, { ...args, headers });
  const body = await response.json();

  if (response.ok) {
    // HTTP 2xx
    return body;
  } else {
    // HTTP 4xx, 5xx (e.g. malformed JSON request)
    const error = await ErrorResponse.parseAsync(body);
    throw new Error(`The server reported an error: ${error.error}`);
  }
}
