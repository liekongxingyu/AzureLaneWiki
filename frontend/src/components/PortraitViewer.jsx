import { useState } from 'react';
import { getMediaUrl } from '../api/wikiApi';

export default function PortraitViewer({ portraits = [], chibiUrl = '', shipName = '' }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activePortrait = portraits[activeIndex] || portraits[0];

  if (!activePortrait) {
    return (
      <div className="al-portrait-empty">
        <p>暂无立绘资源</p>
      </div>
    );
  }

  const fullImageSrc = getMediaUrl(activePortrait.imageUrl);

  return (
    <div className="al-portrait-section">
      <div className="al-portrait-stage" onClick={() => setLightboxOpen(true)} title="点击查看大图">
        <img
          key={activePortrait.id}
          src={fullImageSrc}
          alt={activePortrait.alt || `${shipName} - ${activePortrait.label}`}
          className="al-portrait-img"
        />
        <span className="al-zoom-hint">点击放大原图</span>

        {chibiUrl && (
          <img
            src={getMediaUrl(chibiUrl)}
            alt={`${shipName} Q版`}
            className="al-chibi-badge"
            onClick={(e) => e.stopPropagation()}
          />
        )}
      </div>

      {portraits.length > 1 && (
        <div className="al-skin-tabs" role="tablist" aria-label="立绘与换装切换">
          {portraits.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              className={`al-skin-tab ${idx === activeIndex ? 'active' : ''}`}
              onClick={() => setActiveIndex(idx)}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && (
        <div className="al-lightbox" onClick={() => setLightboxOpen(false)}>
          <button
            type="button"
            className="al-lightbox-close"
            onClick={() => setLightboxOpen(false)}
            aria-label="关闭大图"
          >
            ✕
          </button>
          <img
            src={fullImageSrc}
            alt={activePortrait.label}
            className="al-lightbox-img"
            onClick={(e) => e.stopPropagation()}
          />
          <div className="al-lightbox-caption" onClick={(e) => e.stopPropagation()}>
            <span>
              {shipName} · {activePortrait.label}
            </span>
            <a
              href={fullImageSrc}
              target="_blank"
              rel="noreferrer"
              className="al-lightbox-open"
            >
              新窗口打开原图 ↗
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
