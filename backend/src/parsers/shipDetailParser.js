import * as cheerio from 'cheerio';

function normalizeUrl(url) {
  if (!url) return '';
  if (url.startsWith('//')) return `https:${url}`;
  return url;
}

function toFullImageUrl(url) {
  const normalized = normalizeUrl(url);
  if (!normalized) return '';
  // Convert MediaWiki thumb URL to original full-resolution URL
  // e.g. .../images/blhx/thumb/a/a2/hash.jpg/350px-name.jpg -> .../images/blhx/a/a2/hash.jpg
  const thumbMatch = normalized.match(/^(https?:\/\/[^/]+\/images\/blhx)\/thumb\/([^/]+\/[^/]+\/[^/]+)\/[^/]+$/);
  if (thumbMatch) {
    return `${thumbMatch[1]}/${thumbMatch[2]}`;
  }
  return normalized;
}

function cleanText(str) {
  return (str || '').replace(/\s+/g, ' ').trim();
}

function parseBasicInfo($, shipName) {
  const info = {
    name: shipName,
    fullName: '',
    number: '',
    hullType: '',
    rarity: '',
    faction: '',
    releaseDate: '',
    cv: '',
    illustrator: '',
    profile: {},
  };

  // 1. Basic metadata from .wikitable.sv-general (strictly basic info only)
  const $general = $('.wikitable.sv-general').first();
  if ($general.length) {
    const firstRowText = cleanText($general.find('tr').first().text());
    if (firstRowText) info.fullName = firstRowText;

    const allowedKeys = {
      编号: 'number',
      类型: 'hullType',
      稀有度: 'rarity',
      阵营: 'faction',
      实装日期: 'releaseDate',
    };

    $general.find('tr').each((_, tr) => {
      const $cells = $(tr).children('th, td');
      for (let i = 0; i < $cells.length; i++) {
        const key = cleanText($($cells[i]).text());
        if (allowedKeys[key] && i + 1 < $cells.length) {
          let val = cleanText($($cells[i + 1]).text());
          if (key === '稀有度') {
            val = val.replace(/[★☆]+/g, '').trim() || val;
          }
          if (val && !info[allowedKeys[key]]) {
            info[allowedKeys[key]] = val;
          }
        }
      }
    });
  }

  // 2. Character profile, CV & Illustrator from .wikitable.sv-portrait
  const $portraitTable = $('.wikitable.sv-portrait').first();
  if ($portraitTable.length) {
    const profileKeys = ['身份', '性格', '关键词', '持有物', '发色', '瞳色', '萌点'];

    $portraitTable.find('tr').each((_, tr) => {
      const $tr = $(tr);
      const $cells = $tr.children('th, td');
      const rowText = cleanText($tr.text());

      if (rowText === 'CV' || rowText === '配音') {
        const nextVal = cleanText($tr.next().text());
        if (nextVal) info.cv = nextVal;
        return;
      }
      if (rowText === '画师') {
        const clonedNext = $tr.next().clone();
        clonedNext.find('table, .mw-collapsible-content').remove();
        const nextVal = cleanText(clonedNext.text()).replace(/\+$/, '').trim();
        if (nextVal) info.illustrator = nextVal;
        return;
      }

      if ($cells.length < 2) return;
      const label = cleanText($($cells[0]).text());
      const valueCell = $($cells[1]);

      if (label === 'CV' || label === '配音') {
        info.cv = cleanText(valueCell.text());
      } else if (label === '画师') {
        const cloned = valueCell.clone();
        cloned.find('table, .mw-collapsible-content').remove();
        info.illustrator = cleanText(cloned.text()).replace(/\+$/, '').trim();
      } else if (profileKeys.includes(label)) {
        const val = cleanText(valueCell.text());
        if (val) info.profile[label] = val;
      }
    });
  }

  return info;
}

function parsePortraits($) {
  const portraits = [];
  const $portraitTable = $('.wikitable.sv-portrait').first();

  if ($portraitTable.length) {
    const labels = $portraitTable
      .find('.tab_li')
      .map((_, el) => cleanText($(el).text()))
      .get();

    const $contents = $portraitTable.find('.tab_con');
    $contents.each((idx, el) => {
      const $img = $(el).find('img').first();
      const rawSrc = $img.attr('src');
      if (!rawSrc) return;

      const thumbUrl = normalizeUrl(rawSrc);
      const imageUrl = toFullImageUrl(rawSrc);
      const label = labels[idx] || (idx === 0 ? '通常' : `立绘${idx + 1}`);

      portraits.push({
        id: `portrait-${idx}`,
        label,
        thumbUrl,
        imageUrl,
        alt: $img.attr('alt') || label,
      });
    });
  }

  // Fallback if no tabs found
  if (portraits.length === 0) {
    $('img[alt*="立绘"]').each((idx, el) => {
      const alt = $(el).attr('alt') || '';
      if (alt.includes('Q版')) return;
      const rawSrc = $(el).attr('src');
      if (!rawSrc) return;
      portraits.push({
        id: `portrait-${idx}`,
        label: idx === 0 ? '通常' : `立绘${idx + 1}`,
        thumbUrl: normalizeUrl(rawSrc),
        imageUrl: toFullImageUrl(rawSrc),
        alt,
      });
    });
  }

  // Chibi / Q版立绘
  const $chibi = $('img[alt*="Q版"]').first();
  const chibiUrl = $chibi.length ? toFullImageUrl($chibi.attr('src')) : '';

  return { portraits, chibiUrl };
}

function parseVoiceTable($, $table) {
  const lines = [];
  $table.find('tr').each((_, tr) => {
    const $cells = $(tr).children('th, td');
    if ($cells.length < 2) return;

    const scene = cleanText($($cells[0]).text());
    if (!scene || scene === '场合' || scene === '类型') return;

    const $contentCell = $($cells[1]).clone();
    const audioUrl = normalizeUrl($contentCell.find('.sm-audio-src a').first().attr('href') || '');

    // Remove audio player markup so dialogue text is clean
    $contentCell.find('.sm-audio-src, .sm-audio-btn, .sm2-button-bd, script, style').remove();
    const text = cleanText($contentCell.text());

    if (text || audioUrl) {
      lines.push({ scene, text, audioUrl });
    }
  });
  return lines;
}

function parseVoiceGroups($) {
  const groups = [];

  $('.panel-shiptable').each((_, panel) => {
    const $panel = $(panel);
    const headingText = cleanText($panel.find('.panel-heading').first().text());

    // Skip non-voice panels (e.g. 配装推荐, 情人节礼物, 舰船导航)
    if (
      headingText.includes('配装推荐') ||
      headingText.includes('情人节礼物')
    ) {
      return;
    }

    const $tables = $panel.find('table.table-ShipWordsTable');
    if ($tables.length === 0) return;

    const $bsTabs = $panel.find('.panel-heading [role="tab"]');
    const $bsPanes = $panel.find('.panel-body > .tab-pane');

    if ($bsTabs.length > 0 && $bsPanes.length > 0) {
      $bsPanes.each((idx, pane) => {
        const groupName = cleanText($($bsTabs[idx]).text()) || `换装${idx + 1}`;
        const $tbl = $(pane).find('table.table-ShipWordsTable').first();
        if (!$tbl.length) return;
        const lines = parseVoiceTable($, $tbl);
        if (lines.length > 0) {
          groups.push({ groupName, lines });
        }
      });
    } else {
      const lines = parseVoiceTable($, $tables.first());
      if (lines.length > 0) {
        groups.push({
          groupName: '通常台词',
          lines,
        });
      }
    }
  });

  return groups;
}

export function parseShipDetail(html, shipName) {
  const $ = cheerio.load(html);
  const basicInfo = parseBasicInfo($, shipName);
  const { portraits, chibiUrl } = parsePortraits($);
  const voiceGroups = parseVoiceGroups($);

  return {
    id: shipName,
    basicInfo,
    portraits,
    chibiUrl,
    voiceGroups,
  };
}
