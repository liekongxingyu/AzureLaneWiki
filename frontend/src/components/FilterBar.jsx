export default function FilterBar({
  filters,
  selectedFaction,
  selectedHullType,
  selectedRarity,
  cardSize,
  onCardSizeChange,
  onFactionChange,
  onHullTypeChange,
  onRarityChange,
  onReset,
}) {
  const hasActiveFilter = selectedFaction || selectedHullType || selectedRarity;

  return (
    <section className="al-filter-bar">
      <div className="al-filter-group">
        <label className="al-filter-label" htmlFor="filter-faction">
          阵营
        </label>
        <select
          id="filter-faction"
          className="al-select"
          value={selectedFaction}
          onChange={(e) => onFactionChange(e.target.value)}
        >
          <option value="">全部阵营</option>
          {(filters.factions || []).map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </div>

      <div className="al-filter-group">
        <label className="al-filter-label" htmlFor="filter-hull">
          舰种
        </label>
        <select
          id="filter-hull"
          className="al-select"
          value={selectedHullType}
          onChange={(e) => onHullTypeChange(e.target.value)}
        >
          <option value="">全部舰种</option>
          {(filters.hullTypes || []).map((h) => (
            <option key={h} value={h}>
              {h}
            </option>
          ))}
        </select>
      </div>

      <div className="al-filter-group">
        <label className="al-filter-label" htmlFor="filter-rarity">
          稀有度
        </label>
        <select
          id="filter-rarity"
          className="al-select"
          value={selectedRarity}
          onChange={(e) => onRarityChange(e.target.value)}
        >
          <option value="">全部稀有度</option>
          {(filters.rarities || []).map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      <div className="al-filter-group al-size-control">
        <label className="al-filter-label" htmlFor="filter-card-size">
          头像大小
        </label>
        <input
          id="filter-card-size"
          type="range"
          min="92"
          max="180"
          step="4"
          value={cardSize}
          onChange={(e) => onCardSizeChange(Number(e.target.value))}
          className="al-range"
        />
        <span className="al-size-val">{cardSize}px</span>
      </div>

      {hasActiveFilter && (
        <button type="button" className="al-reset-btn" onClick={onReset}>
          重置筛选
        </button>
      )}
    </section>
  );
}
