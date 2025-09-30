import { useState } from 'react';
import { zodiacInfo, zodiacMapping, type ZodiacSign } from '../utils/zodiac';

const zodiacSigns: ZodiacSign[] = [
  'aries', 'taurus', 'gemini', 'cancer',
  'leo', 'virgo', 'libra', 'scorpio',
  'sagittarius', 'capricorn', 'aquarius', 'pisces'
];

export default function ZodiacWheel() {
  const [hemisphere, setHemisphere] = useState<'northern' | 'southern'>('southern');
  const [selectedSign, setSelectedSign] = useState<ZodiacSign | null>(null);

  const displaySigns = hemisphere === 'southern'
    ? zodiacSigns.map(sign => zodiacMapping[sign])
    : zodiacSigns;

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Hemisphere Toggle */}
      <div className="flex justify-center mb-8">
        <div
          className="inline-flex rounded-lg p-1"
          style={{ backgroundColor: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}
        >
          <button
            onClick={() => setHemisphere('northern')}
            className="px-6 py-2 rounded-md transition-all"
            style={{
              backgroundColor: hemisphere === 'northern' ? 'var(--theme-accent)' : 'transparent',
              color: 'var(--theme-text)',
            }}
          >
            Northern
          </button>
          <button
            onClick={() => setHemisphere('southern')}
            className="px-6 py-2 rounded-md transition-all"
            style={{
              backgroundColor: hemisphere === 'southern' ? 'var(--theme-accent)' : 'transparent',
              color: 'var(--theme-text)',
            }}
          >
            Southern
          </button>
        </div>
      </div>

      {/* Zodiac Wheel */}
      <div className="relative w-full aspect-square max-w-2xl mx-auto">
        {/* Center Circle */}
        <div
          className="absolute inset-0 m-auto w-32 h-32 rounded-full flex items-center justify-center"
          style={{ backgroundColor: 'var(--theme-bg-secondary)', border: '2px solid var(--theme-accent)' }}
        >
          <div className="text-center">
            <div className="text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>
              {hemisphere === 'southern' ? 'Southern' : 'Northern'}
            </div>
            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
              Hemisphere
            </div>
          </div>
        </div>

        {/* Zodiac Signs in Circle */}
        {displaySigns.map((sign, index) => {
          const angle = (index * 30) - 90; // 30 degrees per sign, starting from top
          const radius = 45; // percentage
          // Round to avoid hydration mismatch
          const x = Math.round((50 + radius * Math.cos(angle * Math.PI / 180)) * 100) / 100;
          const y = Math.round((50 + radius * Math.sin(angle * Math.PI / 180)) * 100) / 100;

          const info = zodiacInfo[sign];
          const originalSign = hemisphere === 'southern'
            ? Object.entries(zodiacMapping).find(([_, southern]) => southern === sign)?.[0] as ZodiacSign
            : sign;

          return (
            <button
              key={sign}
              onClick={() => setSelectedSign(sign)}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all hover:scale-110"
              style={{
                left: `${x}%`,
                top: `${y}%`,
              }}
            >
              <div
                className="w-20 h-20 rounded-full flex flex-col items-center justify-center shadow-lg transition-all"
                style={{
                  backgroundColor: selectedSign === sign ? 'var(--theme-accent)' : 'var(--theme-bg-secondary)',
                  border: `2px solid ${selectedSign === sign ? 'var(--theme-accent-hover)' : 'var(--theme-border)'}`,
                }}
              >
                <div className="text-2xl">{info.symbol}</div>
                <div
                  className="text-xs font-semibold mt-1 capitalize"
                  style={{ color: 'var(--theme-text)' }}
                >
                  {sign}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Sign Info */}
      {selectedSign && (
        <div
          className="mt-8 p-6 rounded-lg"
          style={{ backgroundColor: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className="text-4xl">{zodiacInfo[selectedSign].symbol}</span>
              <div>
                <h3 className="text-2xl font-bold capitalize" style={{ color: 'var(--theme-text)' }}>
                  {selectedSign}
                </h3>
                <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                  {zodiacInfo[selectedSign].dates}
                </p>
              </div>
            </div>
            <div
              className="px-4 py-2 rounded-full text-sm font-semibold capitalize"
              style={{ backgroundColor: 'var(--theme-accent)', color: 'white' }}
            >
              {zodiacInfo[selectedSign].element}
            </div>
          </div>

          {hemisphere === 'southern' && (
            <div
              className="p-4 rounded-lg mt-4"
              style={{ backgroundColor: 'var(--theme-bg)', border: '1px solid var(--theme-border)' }}
            >
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                <span style={{ color: 'var(--theme-accent)' }}>Southern Hemisphere Flip:</span>
                {' '}In the Northern Hemisphere, this would be{' '}
                <span className="font-semibold capitalize">{zodiacMapping[selectedSign]}</span>
                {' '}{zodiacInfo[zodiacMapping[selectedSign]].symbol}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}