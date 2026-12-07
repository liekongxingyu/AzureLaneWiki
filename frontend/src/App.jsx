import { useCallback, useEffect, useState } from 'react';
import { fetchShips } from './api/wikiApi';
import Header from './components/Header';
import FilterBar from './components/FilterBar';
import ShipCard from './components/ShipCard';
import ShipDetailModal from './components/ShipDetailModal';

export default function App() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [faction, setFaction] = useState('');
  const [hullType, setHullType] = useState('');
  const [rarity, setRarity] = useState('');
  const [page, setPage] = useState(1);

  const [ships, setShips] = useState([]);
  const [filters, setFilters] = useState({ factions: [], hullTypes: [], rarities: [] });
  const [total, setTotal] = useState(0);
  const [allTotal, setAllTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedShip, setSelectedShip] = useState(null);
  const [cardSize, setCardSize] = useState(() => {
    const saved = Number(localStorage.getItem('al_card_size'));
    return saved >= 92 && saved <= 180 ? saved : 124;
  });

  useEffect(() => {
    localStorage.setItem('al_card_size', String(cardSize));
  }, [cardSize]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    fetchShips({
      search: debouncedSearch,
      faction,
      hullType,
      rarity,
      page,
      pageSize: 48,
    })
      .then((data) => {
        if (cancelled) return;
        setShips(data.items || []);
        setFilters(data.filters || { factions: [], hullTypes: [], rarities: [] });
        setTotal(data.total || 0);
        setAllTotal(data.allTotal || 0);
        setTotalPages(data.totalPages || 1);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || '加载舰娘列表失败');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, faction, hullType, rarity, page]);

  const handleResetFilters = useCallback(() => {
    setFaction('');
    setHullType('');
    setRarity('');
    setPage(1);
  }, []);

  return (
    <div className="al-app">
      <div className="al-bg-glow" aria-hidden="true" />

      <Header
        search={search}
        onSearchChange={setSearch}
        total={total}
        allTotal={allTotal}
      />

      <main className="al-main">
        <FilterBar
          filters={filters}
          selectedFaction={faction}
          selectedHullType={hullType}
          selectedRarity={rarity}
          cardSize={cardSize}
          onCardSizeChange={setCardSize}
          onFactionChange={(v) => {
            setFaction(v);
            setPage(1);
          }}
          onHullTypeChange={(v) => {
            setHullType(v);
            setPage(1);
          }}
          onRarityChange={(v) => {
            setRarity(v);
            setPage(1);
          }}
          onReset={handleResetFilters}
        />

        {loading && (
          <div className="al-state-box">
            <div className="al-spinner" />
            <p>正在加载碧蓝航线舰娘图鉴...</p>
          </div>
        )}

        {error && !loading && (
          <div className="al-state-box al-error">
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && ships.length === 0 && (
          <div className="al-state-box">
            <p>未找到符合条件的舰娘，试试更换关键词或筛选条件吧。</p>
          </div>
        )}

        {!loading && !error && ships.length > 0 && (
          <>
            <div
              className={`al-ship-grid ${cardSize <= 112 ? 'is-compact' : ''}`}
              style={{ '--card-min-width': `${cardSize}px` }}
            >
              {ships.map((ship) => (
                <ShipCard key={ship.id} ship={ship} onSelect={setSelectedShip} />
              ))}
            </div>

            {totalPages > 1 && (
              <nav className="al-pagination" aria-label="分页导航">
                <button
                  type="button"
                  className="al-page-btn"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  ← 上一页
                </button>
                <span className="al-page-info">
                  第 {page} / {totalPages} 页
                </span>
                <button
                  type="button"
                  className="al-page-btn"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  下一页 →
                </button>
              </nav>
            )}
          </>
        )}
      </main>

      {selectedShip && (
        <ShipDetailModal
          ship={selectedShip}
          onClose={() => setSelectedShip(null)}
        />
      )}
    </div>
  );
}
