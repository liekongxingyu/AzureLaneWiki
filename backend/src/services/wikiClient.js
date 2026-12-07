import { REQUEST_HEADERS, SHIP_LIST_URL, WIKI_BASE_URL } from '../config/constants.js';

export async function fetchWikiHtml(url) {
  const response = await fetch(url, {
    headers: REQUEST_HEADERS,
    signal: AbortSignal.timeout(20000),
  });

  if (!response.ok) {
    const err = new Error(`Failed to fetch wiki page (${response.status}): ${url}`);
    err.statusCode = response.status;
    throw err;
  }

  return response.text();
}

export function fetchShipListHtml() {
  return fetchWikiHtml(SHIP_LIST_URL);
}

export function fetchShipDetailHtml(shipName) {
  const url = `${WIKI_BASE_URL}/${encodeURIComponent(shipName)}`;
  return fetchWikiHtml(url);
}
