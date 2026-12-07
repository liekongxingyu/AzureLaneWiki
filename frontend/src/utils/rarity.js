export const RARITY_META = {
  海上传奇: { className: 'rarity-ur', label: '海上传奇' },
  决战方案: { className: 'rarity-ur', label: '决战方案' },
  超稀有: { className: 'rarity-ssr', label: '超稀有' },
  最高方案: { className: 'rarity-ssr', label: '最高方案' },
  精锐: { className: 'rarity-sr', label: '精锐' },
  稀有: { className: 'rarity-r', label: '稀有' },
  普通: { className: 'rarity-n', label: '普通' },
};

export function getRarityClass(rarity = '') {
  for (const key of Object.keys(RARITY_META)) {
    if (rarity.includes(key)) return RARITY_META[key].className;
  }
  return 'rarity-n';
}
