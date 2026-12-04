const PREFIX = '/api/storage/file?key=';

/** The storage key of one of our own file links, or '' for any other URL. */
export function fileKeyFromUrl(url: string) {
  if (!url.startsWith(PREFIX)) return '';
  try {
    const key = decodeURIComponent(url.slice(PREFIX.length));
    return /^crm\/[\w./-]+$/.test(key) && !key.includes('..') ? key : '';
  } catch {
    return '';
  }
}

export const fileUrl = (key: string) => `${PREFIX}${encodeURIComponent(key)}`;

/** Uploads are stored under the uploader's id, which proves who a file belongs to. */
export const isOwnKey = (key: string, userId: string) => key.startsWith(`crm/${userId}/`);
