import { useState } from 'react';
import { useAudioPlayer } from '../hooks/useAudioPlayer';

export default function VoicePanel({ voiceGroups = [] }) {
  const [activeGroupIdx, setActiveGroupIdx] = useState(0);
  const { playingId, loadingId, errorId, togglePlay } = useAudioPlayer();

  if (!voiceGroups.length) {
    return (
      <div className="al-voice-empty">
        <p>暂未收录台词与语音</p>
      </div>
    );
  }

  const currentGroup = voiceGroups[activeGroupIdx] || voiceGroups[0];

  return (
    <div className="al-voice-panel">
      <div className="al-voice-tabs" role="tablist" aria-label="台词皮肤分组">
        {voiceGroups.map((group, idx) => (
          <button
            key={`${group.groupName}-${idx}`}
            type="button"
            role="tab"
            aria-selected={idx === activeGroupIdx}
            className={`al-voice-tab ${idx === activeGroupIdx ? 'active' : ''}`}
            onClick={() => setActiveGroupIdx(idx)}
          >
            {group.groupName}
            <span className="al-voice-tab-count">{group.lines.length}</span>
          </button>
        ))}
      </div>

      <div className="al-voice-list">
        {currentGroup.lines.map((line, idx) => {
          const lineId = `${activeGroupIdx}-${idx}`;
          const isPlaying = playingId === lineId;
          const isLoading = loadingId === lineId;
          const hasError = errorId === lineId;

          return (
            <div key={lineId} className={`al-voice-row ${isPlaying ? 'playing' : ''}`}>
              <div className="al-voice-meta">
                <span className="al-voice-scene">{line.scene}</span>
                {line.audioUrl ? (
                  <button
                    type="button"
                    className={`al-play-btn ${isPlaying ? 'playing' : ''}`}
                    onClick={() => togglePlay(lineId, line.audioUrl)}
                    title={isPlaying ? '暂停语音' : '播放语音'}
                  >
                    {isLoading ? (
                      '⏳'
                    ) : isPlaying ? (
                      <span className="al-eq" aria-label="播放中">
                        <i />
                        <i />
                        <i />
                      </span>
                    ) : (
                      '▶ 播放'
                    )}
                  </button>
                ) : (
                  <span className="al-no-audio">无语音</span>
                )}
              </div>

              <p className="al-voice-text">{line.text || '（纯语音）'}</p>
              {hasError && <p className="al-voice-error">语音加载失败，请重试</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
