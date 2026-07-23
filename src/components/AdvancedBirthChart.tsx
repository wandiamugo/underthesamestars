import { useState, useEffect } from 'react';
import { calculateBirthChart, getPlanetSymbol, type BirthChart, type BirthData } from '../utils/birthChart';
import { zodiacInfo } from '../utils/zodiac';
import { searchLocation, reverseGeocode, type Location } from '../utils/geocoding';
import { localBirthDateTimeToUTC } from '../utils/timezone';
import BirthChartWheel from './BirthChartWheel';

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
  const [locationResults, setLocationResults] = useState<Location[]>([]);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

  const handleCalculate = () => {
    console.log('Calculate button clicked', formData);

    if (!formData.date || !formData.time || !formData.latitude || !formData.longitude) {
      alert('Please fill in all fields:\n' +
        `Date: ${formData.date ? '✓' : '✗'}\n` +
        `Time: ${formData.time ? '✓' : '✗'}\n` +
        `Location: ${formData.location ? '✓' : '✗'}\n` +
        `Coordinates: ${formData.latitude && formData.longitude ? '✓' : '✗'}`
      );
      return;
    }

    try {
      const latitude = parseFloat(formData.latitude);
      const longitude = parseFloat(formData.longitude);
      const birthDateTime = localBirthDateTimeToUTC(formData.date, formData.time, latitude, longitude);
      console.log('Birth date/time (UTC):', birthDateTime);

      const birthData: BirthData = {
        date: birthDateTime,
        latitude,
        longitude,
        hemisphere
      };

      console.log('Calculating chart for:', birthData);
      const calculatedChart = calculateBirthChart(birthData);
      console.log('Chart calculated:', calculatedChart);

      setChart(calculatedChart);
      setShowResults(true);
    } catch (error) {
      console.error('Error calculating chart:', error);
      alert('Error calculating birth chart. Check console for details.');
    }
  };

  // Search for location as user types
  const handleLocationSearch = async (query: string) => {
    setFormData({ ...formData, location: query });

    if (searchTimeout) clearTimeout(searchTimeout);

    if (query.length < 3) {
      setLocationResults([]);
      setShowLocationDropdown(false);
      return;
    }

    const timeout = setTimeout(async () => {
      const results = await searchLocation(query);
      setLocationResults(results);
      setShowLocationDropdown(results.length > 0);
    }, 300);

    setSearchTimeout(timeout);
  };

  // Select location from dropdown
  const selectLocation = (location: Location) => {
    setFormData({
      ...formData,
      location: location.name,
      latitude: location.latitude.toFixed(6),
      longitude: location.longitude.toFixed(6),
    });
    setHemisphere(location.latitude < 0 ? 'southern' : 'northern');
    setShowLocationDropdown(false);
    setLocationResults([]);
  };

  // Get current location
  const useCurrentLocation = async () => {
    console.log('Getting current location...');

    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        console.log('Got position:', position);
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        try {
          const locationName = await reverseGeocode(lat, lon);
          console.log('Location name:', locationName);

          setFormData(prev => ({
            ...prev,
            latitude: lat.toFixed(6),
            longitude: lon.toFixed(6),
            location: locationName,
          }));
          setHemisphere(lat < 0 ? 'southern' : 'northern');
        } catch (error) {
          console.error('Reverse geocoding error:', error);
          // Still set coordinates even if reverse geocoding fails
          setFormData(prev => ({
            ...prev,
            latitude: lat.toFixed(6),
            longitude: lon.toFixed(6),
            location: `${lat.toFixed(4)}, ${lon.toFixed(4)}`,
          }));
          setHemisphere(lat < 0 ? 'southern' : 'northern');
        }
      },
      (error) => {
        console.error('Geolocation error:', error);
        alert(`Unable to get location: ${error.message}`);
      }
    );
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

          <div className="md:col-span-2 relative">
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--theme-text-secondary)' }}>
              Birth Location
            </label>
            <input
              type="text"
              placeholder="Search for a city (e.g., Sydney, Melbourne, Cape Town)"
              value={formData.location}
              onChange={(e) => handleLocationSearch(e.target.value)}
              className="w-full px-4 py-2 rounded-lg"
              style={{
                backgroundColor: 'var(--theme-bg)',
                border: '1px solid var(--theme-border)',
                color: 'var(--theme-text)',
              }}
            />
            {showLocationDropdown && locationResults.length > 0 && (
              <div
                className="absolute z-50 w-full mt-1 rounded-lg shadow-lg max-h-60 overflow-y-auto"
                style={{
                  backgroundColor: 'var(--theme-bg-secondary)',
                  border: '1px solid var(--theme-border)',
                }}
              >
                {locationResults.map((location, index) => (
                  <button
                    key={index}
                    onClick={() => selectLocation(location)}
                    className="w-full text-left px-4 py-3 hover:opacity-80 transition-opacity border-b"
                    style={{
                      color: 'var(--theme-text)',
                      borderColor: 'var(--theme-border)',
                    }}
                  >
                    <div className="font-medium">{location.name.split(',')[0]}</div>
                    <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
                      {location.name}
                    </div>
                  </button>
                ))}
              </div>
            )}
            {formData.latitude && formData.longitude && (
              <div className="text-xs mt-2" style={{ color: 'var(--theme-text-secondary)' }}>
                📍 {formData.latitude}, {formData.longitude}
              </div>
            )}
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
        <div className="mt-8 space-y-8">
          <h3 className="text-2xl font-bold text-center" style={{ color: 'var(--theme-text)' }}>
            Your Birth Chart
          </h3>

          {/* Birth Chart Wheel */}
          <div
            className="p-6 rounded-lg"
            style={{ backgroundColor: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}
          >
            <BirthChartWheel chart={chart} />
          </div>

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