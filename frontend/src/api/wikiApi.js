const API_BASE = '/api';

export function getMediaUrl(rawUrl) {
  if (!rawUrl) return '';
  return `${API_BASE}/media?url=${encodeURIComponent(rawUrl)}`;
}

export async function fetchShips({ search = '', faction = '', hullType = '', rarity = '', page = 1, pageSize = 48 } = {}) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (faction) params.set('faction', faction);
  if (hullType) params.set('hullType', hullType);
  if (rarity) params.set('rarity', rarity);
  params.set('page', String(page));
  params.set('pageSize', String(pageSize));

  const res = await fetch(`${API_BASE}/ships?${params.toString()}`);
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.message || '获取舰娘列表失败');
  }
  return json.data;
}

export async function fetchShipDetail(name) {
  const res = await fetch(`${API_BASE}/ships/${encodeURIComponent(name)}`);
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.message || '获取舰娘详情失败');
  }
  return json.data;
}
