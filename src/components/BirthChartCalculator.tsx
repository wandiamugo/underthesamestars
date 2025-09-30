import { useState } from 'react';
import { getZodiacSign, getZodiacInfo, type ZodiacSign } from '../utils/zodiac';

export default function BirthChartCalculator() {
  const [birthDate, setBirthDate] = useState('');
  const [result, setResult] = useState<{
    northern: ZodiacSign;
    southern: ZodiacSign;
  } | null>(null);

  const calculateSign = () => {
    if (!birthDate) return;

    const date = new Date(birthDate);
    const northern = getZodiacSign(date, 'northern');
    const southern = getZodiacSign(date, 'southern');

    setResult({ northern, southern });
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div
        className="p-6 rounded-lg"
        style={{ backgroundColor: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}
      >
        <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--theme-text)' }}>
          Calculate Your Sign
        </h3>

        <div className="space-y-4">
          <div>
            <label
              className="block text-sm font-medium mb-2"
              style={{ color: 'var(--theme-text-secondary)' }}
            >
              Birth Date
            </label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full px-4 py-2 rounded-lg"
              style={{
                backgroundColor: 'var(--theme-bg)',
                border: '1px solid var(--theme-border)',
                color: 'var(--theme-text)',
              }}
            />
          </div>

          <button
            onClick={calculateSign}
            className="w-full py-3 rounded-lg font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--theme-accent)',
              color: 'white',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--theme-accent-hover)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--theme-accent)';
            }}
          >
            Calculate
          </button>
        </div>

        {result && (
          <div className="mt-6 space-y-4">
            <div
              className="p-4 rounded-lg"
              style={{ backgroundColor: 'var(--theme-bg)', border: '1px solid var(--theme-border)' }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium" style={{ color: 'var(--theme-text-secondary)' }}>
                  Northern Hemisphere
                </span>
                <span className="text-2xl">{getZodiacInfo(result.northern).symbol}</span>
              </div>
              <p className="text-lg font-bold capitalize" style={{ color: 'var(--theme-text)' }}>
                {result.northern}
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--theme-text-secondary)' }}>
                {getZodiacInfo(result.northern).dates}
              </p>
            </div>

            <div
              className="p-4 rounded-lg"
              style={{ backgroundColor: 'var(--theme-accent)', border: '2px solid var(--theme-accent-hover)' }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-white">
                  Southern Hemisphere ⭐
                </span>
                <span className="text-2xl">{getZodiacInfo(result.southern).symbol}</span>
              </div>
              <p className="text-lg font-bold capitalize text-white">
                {result.southern}
              </p>
              <p className="text-xs mt-1 text-white opacity-90">
                Your true sign under southern skies
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}