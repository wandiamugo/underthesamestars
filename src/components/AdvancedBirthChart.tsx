import { useState } from 'react';
import { calculateBirthChart, getPlanetSymbol, type BirthChart, type BirthData } from '../utils/birthChart';
import { zodiacInfo } from '../utils/zodiac';

export default function AdvancedBirthChart() {
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    latitude: '',
    longitude: '',
    location: '',
  });
  const [hemisphere, setHemisphere] = useState<'northern' | 'southern'>('southern');
  const [chart, setChart] = useState<BirthChart | null>(null);
  const [showResults, setShowResults] = useState(false);

  const handleCalculate = () => {
    if (!formData.date || !formData.time || !formData.latitude || !formData.longitude) {
      alert('Please fill in all fields');
      return;
    }

    const birthDateTime = new Date(`${formData.date}T${formData.time}`);

    const birthData: BirthData = {
      date: birthDateTime,
      latitude: parseFloat(formData.latitude),
      longitude: parseFloat(formData.longitude),
      hemisphere
    };

    const calculatedChart = calculateBirthChart(birthData);
    setChart(calculatedChart);
    setShowResults(true);
  };

  // Helper function to get location (you could integrate with a geocoding API)
  const useCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setFormData(prev => ({
          ...prev,
          latitude: position.coords.latitude.toFixed(6),
          longitude: position.coords.longitude.toFixed(6),
        }));
        // Determine hemisphere based on latitude
        setHemisphere(position.coords.latitude < 0 ? 'southern' : 'northern');
      });
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div
        className="p-6 rounded-lg"
        style={{ backgroundColor: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}
      >
        <h3 className="text-2xl font-bold mb-6" style={{ color: 'var(--theme-text)' }}>
          Full Birth Chart Calculator
        </h3>

        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--theme-text-secondary)' }}>
              Birth Date
            </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-4 py-2 rounded-lg"
              style={{
                backgroundColor: 'var(--theme-bg)',
                border: '1px solid var(--theme-border)',
                color: 'var(--theme-text)',
              }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--theme-text-secondary)' }}>
              Birth Time
            </label>
            <input
              type="time"
              value={formData.time}
              onChange={(e) => setFormData({ ...formData, time: e.target.value })}
              className="w-full px-4 py-2 rounded-lg"
              style={{
                backgroundColor: 'var(--theme-bg)',
                border: '1px solid var(--theme-border)',
                color: 'var(--theme-text)',
              }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--theme-text-secondary)' }}>
              Latitude
            </label>
            <input
              type="number"
              step="0.000001"
              placeholder="-33.8688"
              value={formData.latitude}
              onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
              className="w-full px-4 py-2 rounded-lg"
              style={{
                backgroundColor: 'var(--theme-bg)',
                border: '1px solid var(--theme-border)',
                color: 'var(--theme-text)',
              }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--theme-text-secondary)' }}>
              Longitude
            </label>
            <input
              type="number"
              step="0.000001"
              placeholder="151.2093"
              value={formData.longitude}
              onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
              className="w-full px-4 py-2 rounded-lg"
              style={{
                backgroundColor: 'var(--theme-bg)',
                border: '1px solid var(--theme-border)',
                color: 'var(--theme-text)',
              }}
            />
          </div>
        </div>

        <div className="mb-6">
          <button
            onClick={useCurrentLocation}
            className="text-sm px-4 py-2 rounded-lg"
            style={{
              backgroundColor: 'var(--theme-bg)',
              border: '1px solid var(--theme-border)',
              color: 'var(--theme-accent)',
            }}
          >
            📍 Use Current Location
          </button>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium mb-2" style={{ color: 'var(--theme-text-secondary)' }}>
            Hemisphere
          </label>
          <div className="inline-flex rounded-lg p-1" style={{ backgroundColor: 'var(--theme-bg)', border: '1px solid var(--theme-border)' }}>
            <button
              onClick={() => setHemisphere('northern')}
              className="px-4 py-2 rounded-md transition-all"
              style={{
                backgroundColor: hemisphere === 'northern' ? 'var(--theme-accent)' : 'transparent',
                color: 'var(--theme-text)',
              }}
            >
              Northern
            </button>
            <button
              onClick={() => setHemisphere('southern')}
              className="px-4 py-2 rounded-md transition-all"
              style={{
                backgroundColor: hemisphere === 'southern' ? 'var(--theme-accent)' : 'transparent',
                color: 'var(--theme-text)',
              }}
            >
              Southern
            </button>
          </div>
        </div>

        <button
          onClick={handleCalculate}
          className="w-full py-3 rounded-lg font-semibold text-white transition-colors"
          style={{ backgroundColor: 'var(--theme-accent)' }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--theme-accent-hover)'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--theme-accent)'}
        >
          Calculate Full Birth Chart
        </button>
      </div>

      {/* Results */}
      {showResults && chart && (
        <div className="mt-8 space-y-4">
          <h3 className="text-2xl font-bold" style={{ color: 'var(--theme-text)' }}>
            Your Birth Chart
          </h3>

          {/* Big Three */}
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { label: 'Sun Sign', position: chart.sun, desc: 'Your core identity' },
              { label: 'Moon Sign', position: chart.moon, desc: 'Your emotions' },
              { label: 'Rising Sign', position: chart.ascendant, desc: 'How others see you' }
            ].map(({ label, position, desc }) => (
              <div
                key={label}
                className="p-4 rounded-lg"
                style={{ backgroundColor: 'var(--theme-accent)', color: 'white' }}
              >
                <div className="text-3xl mb-2">{zodiacInfo[position.sign].symbol}</div>
                <div className="font-bold text-lg capitalize">{position.sign}</div>
                <div className="text-sm opacity-90">{label}</div>
                <div className="text-xs opacity-75 mt-1">{desc}</div>
                <div className="text-xs opacity-75 mt-1">{position.degree.toFixed(2)}°</div>
              </div>
            ))}
          </div>

          {/* All Planets */}
          <div
            className="p-6 rounded-lg"
            style={{ backgroundColor: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}
          >
            <h4 className="text-xl font-bold mb-4" style={{ color: 'var(--theme-text)' }}>
              Planetary Positions
            </h4>
            <div className="grid md:grid-cols-2 gap-4">
              {Object.entries(chart)
                .filter(([key]) => !['sun', 'moon', 'ascendant'].includes(key))
                .map(([planet, position]) => (
                  <div
                    key={planet}
                    className="flex items-center justify-between p-3 rounded-lg"
                    style={{ backgroundColor: 'var(--theme-bg)', border: '1px solid var(--theme-border)' }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{getPlanetSymbol(position.planet)}</span>
                      <div>
                        <div className="font-semibold capitalize" style={{ color: 'var(--theme-text)' }}>
                          {position.planet}
                        </div>
                        <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
                          {position.degree.toFixed(2)}°
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{zodiacInfo[position.sign].symbol}</span>
                        <span className="font-semibold capitalize" style={{ color: 'var(--theme-text)' }}>
                          {position.sign}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}