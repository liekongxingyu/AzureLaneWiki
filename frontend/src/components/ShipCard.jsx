import { getMediaUrl } from '../api/wikiApi';
import { getRarityClass } from '../utils/rarity';

export default function ShipCard({ ship, onSelect }) {
  const rarityClass = getRarityClass(ship.rarity);

  return (
    <button
      type="button"
      className={`al-ship-card ${rarityClass}`}
      onClick={() => onSelect(ship)}
    >
      <div className="al-card-avatar-wrap">
        <img
          src={getMediaUrl(ship.avatar)}
          alt={ship.name}
          loading="lazy"
          className="al-card-avatar"
        />
        {ship.rarity && <span className={`al-rarity-badge ${rarityClass}`}>{ship.rarity}</span>}
      </div>

      <div className="al-card-body">
        <h3 className="al-card-name" title={ship.name}>
          {ship.name}
        </h3>
        <div className="al-card-tags">
          {ship.faction && <span className="al-tag">{ship.faction}</span>}
          {ship.hullType && <span className="al-tag al-tag-hull">{ship.hullType}</span>}
        </div>
      </div>
    </button>
  );
}
