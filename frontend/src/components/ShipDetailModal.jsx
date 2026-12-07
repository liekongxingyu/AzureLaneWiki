import { useEffect, useState } from 'react';
import { fetchShipDetail } from '../api/wikiApi';
import { getRarityClass } from '../utils/rarity';
import PortraitViewer from './PortraitViewer';
import VoicePanel from './VoicePanel';

export default function ShipDetailModal({ ship, onClose }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setDetail(null);

    fetchShipDetail(ship.name)
      .then((data) => {
        if (!cancelled) {
          setDetail(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || '加载失败');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [ship.name]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const info = detail?.basicInfo || {};
  const rarityClass = getRarityClass(info.rarity || ship.rarity);
  const profileEntries = Object.entries(info.profile || {});

  return (
    <div className="al-modal-backdrop" onClick={onClose}>
      <div className="al-modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="al-modal-header">
          <div className="al-modal-title-wrap">
            <span className={`al-rarity-pill ${rarityClass}`}>
              {info.rarity || ship.rarity || '舰船'}
            </span>
            <h2 className="al-modal-title">{ship.name}</h2>
            {info.number && <span className="al-ship-number">{info.number}</span>}
          </div>
          <button
            type="button"
            className="al-modal-close"
            onClick={onClose}
            aria-label="关闭详情"
          >
            ✕
          </button>
        </div>

        {loading && (
          <div className="al-modal-state">
            <div className="al-spinner" />
            <p>正在从碧蓝航线 Wiki 获取 {ship.name} 的立绘与语音资料...</p>
          </div>
        )}

        {error && (
          <div className="al-modal-state al-error">
            <p>加载失败：{error}</p>
          </div>
        )}

        {!loading && !error && detail && (
          <div className="al-modal-content">
            <div className="al-detail-left">
              <PortraitViewer
                portraits={detail.portraits}
                chibiUrl={detail.chibiUrl}
                shipName={ship.name}
              />
            </div>

            <div className="al-detail-right">
              <section className="al-info-card">
                <h3 className="al-section-title">基本信息</h3>
                {info.fullName && <p className="al-full-name">{info.fullName}</p>}

                <div className="al-info-grid">
                  <div className="al-info-item">
                    <span className="al-info-label">阵营</span>
                    <span className="al-info-val">{info.faction || ship.faction || '—'}</span>
                  </div>
                  <div className="al-info-item">
                    <span className="al-info-label">舰种</span>
                    <span className="al-info-val">{info.hullType || ship.hullType || '—'}</span>
                  </div>
                  <div className="al-info-item">
                    <span className="al-info-label">实装日期</span>
                    <span className="al-info-val">{info.releaseDate || '—'}</span>
                  </div>
                  <div className="al-info-item">
                    <span className="al-info-label">配音 (CV)</span>
                    <span className="al-info-val">{info.cv || '—'}</span>
                  </div>
                  <div className="al-info-item al-info-wide">
                    <span className="al-info-label">画师</span>
                    <span className="al-info-val">{info.illustrator || '—'}</span>
                  </div>
                </div>

                {profileEntries.length > 0 && (
                  <div className="al-profile-tags">
                    {profileEntries.map(([k, v]) => (
                      <div key={k} className="al-profile-row">
                        <span className="al-profile-key">{k}</span>
                        <span className="al-profile-val">{v}</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="al-info-card">
                <h3 className="al-section-title">台词与语音</h3>
                <VoicePanel voiceGroups={detail.voiceGroups} />
              </section>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
