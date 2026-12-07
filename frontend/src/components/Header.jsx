export default function Header({ search, onSearchChange, total, allTotal }) {
  return (
    <header className="al-header">
      <div className="al-header-inner">
        <div className="al-brand">
          <div className="al-brand-icon" aria-hidden="true">
            ⚓
          </div>
          <div>
            <h1 className="al-brand-title">碧蓝航线 · 舰娘图鉴</h1>
            <p className="al-brand-sub">
              立绘 · 换装 · 档案 · 语音台词
              {allTotal > 0 && (
                <span className="al-count-pill">
                  已收录 {total} / {allTotal} 位舰娘
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="al-search-box">
          <span className="al-search-icon" aria-hidden="true">
            🔍
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="搜索舰娘名称，如：企业、拉菲、贝尔法斯特..."
            className="al-search-input"
          />
          {search && (
            <button
              type="button"
              className="al-search-clear"
              onClick={() => onSearchChange('')}
              aria-label="清空搜索"
            >
              ✕
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
