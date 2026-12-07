export const WIKI_BASE_URL = 'https://wiki.biligame.com/blhx';
export const SHIP_LIST_URL = `${WIKI_BASE_URL}/${encodeURIComponent('舰船图鉴')}`;

export const REQUEST_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
  Referer: 'https://wiki.biligame.com/blhx/',
};

export const ALLOWED_MEDIA_HOSTS = new Set([
  'patchwiki.biligame.com',
  'wiki.biligame.com',
]);

export const CACHE_TTL = {
  SHIP_LIST_MS: 6 * 60 * 60 * 1000, // 6 hours
  SHIP_DETAIL_MS: 24 * 60 * 60 * 1000, // 24 hours
};
