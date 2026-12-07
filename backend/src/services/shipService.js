import { CACHE_TTL } from '../config/constants.js';
import { cacheService } from './cacheService.js';
import { fetchShipDetailHtml, fetchShipListHtml } from './wikiClient.js';
import { parseShipList } from '../parsers/shipListParser.js';
import { parseShipDetail } from '../parsers/shipDetailParser.js';

const SHIP_LIST_CACHE_KEY = 'ship_list_all';

export async function getAllShips({ search = '', faction = '', hullType = '', rarity = '', page = 1, pageSize = 48 } = {}) {
  let listData = await cacheService.get(SHIP_LIST_CACHE_KEY, CACHE_TTL.SHIP_LIST_MS);

  if (!listData) {
    const html = await fetchShipListHtml();
    listData = parseShipList(html);
    await cacheService.set(SHIP_LIST_CACHE_KEY, listData);
  }

  let filtered = listData.ships;
  const keyword = search.trim().toLowerCase();

  if (keyword) {
    filtered = filtered.filter((s) => s.name.toLowerCase().includes(keyword));
  }
  if (faction) {
    filtered = filtered.filter((s) => s.faction === faction);
  }
  if (hullType) {
    filtered = filtered.filter((s) => s.hullType === hullType);
  }
  if (rarity) {
    filtered = filtered.filter((s) => s.rarity === rarity);
  }

  const total = filtered.length;
  const safePageSize = Math.min(Math.max(Number(pageSize) || 48, 1), 200);
  const safePage = Math.max(Number(page) || 1, 1);
  const start = (safePage - 1) * safePageSize;
  const items = filtered.slice(start, start + safePageSize);

  return {
    total,
    allTotal: listData.total,
    page: safePage,
    pageSize: safePageSize,
    totalPages: Math.ceil(total / safePageSize),
    filters: listData.filters,
    items,
  };
}

export async function getShipDetail(shipName) {
  const cleanName = shipName.trim();
  const cacheKey = `ship_detail_${cleanName}`;

  let detail = await cacheService.get(cacheKey, CACHE_TTL.SHIP_DETAIL_MS);
  if (!detail) {
    const html = await fetchShipDetailHtml(cleanName);
    detail = parseShipDetail(html, cleanName);
    await cacheService.set(cacheKey, detail);
  }

  return detail;
}
