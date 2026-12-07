import * as cheerio from 'cheerio';

function normalizeUrl(url) {
  if (!url) return '';
  if (url.startsWith('//')) return `https:${url}`;
  return url;
}

function extractBestAvatar($img) {
  const srcset = $img.attr('srcset');
  if (srcset) {
    const parts = srcset
      .split(',')
      .map((s) => s.trim().split(/\s+/)[0])
      .filter(Boolean);
    if (parts.length > 0) {
      return normalizeUrl(parts[parts.length - 1]);
    }
  }
  return normalizeUrl($img.attr('src'));
}

export function parseShipList(html) {
  const $ = cheerio.load(html);
  const ships = [];
  const seen = new Set();

  $('.jntj-1.divsort').each((_, el) => {
    const $el = $(el);
    const $link = $el.find('.jntj-3 a').first();
    const name = ($link.attr('title') || $el.find('.jntj-4 a').first().text() || '').trim();
    if (!name || seen.has(name)) return;
    seen.add(name);

    const param1 = ($el.attr('data-param1') || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const position = param1[0] || '';
    const hullType = param1[param1.length - 1] || '';
    const rarity = ($el.attr('data-param2') || '').trim();
    const faction = ($el.attr('data-param3') || '').trim();

    const $avatarImg = $el.find('.jntj-2 > img').first();
    const avatar = extractBestAvatar($avatarImg);

    ships.push({
      id: name,
      name,
      rarity,
      faction,
      hullType,
      position,
      avatar,
    });
  });

  const factions = [...new Set(ships.map((s) => s.faction).filter(Boolean))];
  const hullTypes = [...new Set(ships.map((s) => s.hullType).filter(Boolean))];
  const rarities = [...new Set(ships.map((s) => s.rarity).filter(Boolean))];

  return {
    total: ships.length,
    filters: { factions, hullTypes, rarities },
    ships,
  };
}
