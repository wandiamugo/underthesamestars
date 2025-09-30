import { type BirthChart, getPlanetSymbol } from '../utils/birthChart';
import { zodiacInfo, type ZodiacSign } from '../utils/zodiac';

interface BirthChartWheelProps {
  chart: BirthChart;
}

const zodiacSigns: ZodiacSign[] = [
  'aries', 'taurus', 'gemini', 'cancer',
  'leo', 'virgo', 'libra', 'scorpio',
  'sagittarius', 'capricorn', 'aquarius', 'pisces'
];

export default function BirthChartWheel({ chart }: BirthChartWheelProps) {
  // Convert zodiac sign and degree to absolute degree (0-360)
  const getAbsoluteDegree = (sign: ZodiacSign, degree: number): number => {
    const signIndex = zodiacSigns.indexOf(sign);
    return (signIndex * 30) + degree;
  };

  // Convert absolute degree to x,y coordinates on circle
  const polarToCartesian = (degree: number, radius: number): { x: number; y: number } => {
    // Rotate -90 degrees so Aries starts at top
    const adjustedDegree = degree - 90;
    const radian = (adjustedDegree * Math.PI) / 180;
    return {
      x: 50 + radius * Math.cos(radian),
      y: 50 + radius * Math.sin(radian)
    };
  };

  // Get all planets with their absolute positions
  const planets = [
    { name: 'Sun', position: chart.sun, color: '#fbbf24' },
    { name: 'Moon', position: chart.moon, color: '#cbd5e1' },
    { name: 'Mercury', position: chart.mercury, color: '#a78bfa' },
    { name: 'Venus', position: chart.venus, color: '#fb7185' },
    { name: 'Mars', position: chart.mars, color: '#ef4444' },
    { name: 'Jupiter', position: chart.jupiter, color: '#f97316' },
    { name: 'Saturn', position: chart.saturn, color: '#6366f1' },
    { name: 'Uranus', position: chart.uranus, color: '#06b6d4' },
    { name: 'Neptune', position: chart.neptune, color: '#3b82f6' },
    { name: 'Pluto', position: chart.pluto, color: '#8b5cf6' },
  ].map(p => ({
    ...p,
    absoluteDegree: getAbsoluteDegree(p.position.sign, p.position.degree),
    coords: polarToCartesian(getAbsoluteDegree(p.position.sign, p.position.degree), 35)
  }));

  // Ascendant position (always at 9 o'clock = 180 degrees in our coordinate system)
  const ascendantDegree = getAbsoluteDegree(chart.ascendant.sign, chart.ascendant.degree);

  return (
    <div className="w-full max-w-3xl mx-auto">
      <svg viewBox="0 0 100 100" className="w-full h-full" style={{ backgroundColor: 'var(--theme-bg)' }}>
        {/* Outer circle */}
        <circle
          cx="50"
          cy="50"
          r="48"
          fill="none"
          stroke="var(--theme-border)"
          strokeWidth="0.5"
        />

        {/* Zodiac signs circle */}
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="var(--theme-border)"
          strokeWidth="0.3"
        />

        {/* Inner planet circle */}
        <circle
          cx="50"
          cy="50"
          r="30"
          fill="var(--theme-bg-secondary)"
          stroke="var(--theme-accent)"
          strokeWidth="0.5"
        />

        {/* Zodiac sign divisions (12 segments) */}
        {zodiacSigns.map((_, index) => {
          const angle = index * 30;
          const start = polarToCartesian(angle, 30);
          const end = polarToCartesian(angle, 48);

          return (
            <line
              key={`division-${index}`}
              x1={start.x}
              y1={start.y}
              x2={end.x}
              y2={end.y}
              stroke="var(--theme-border)"
              strokeWidth="0.2"
              opacity="0.5"
            />
          );
        })}

        {/* Zodiac sign labels */}
        {zodiacSigns.map((sign, index) => {
          const angle = index * 30 + 15; // Center of each sign segment
          const coords = polarToCartesian(angle, 45);
          const info = zodiacInfo[sign];

          return (
            <g key={`sign-${sign}`}>
              <text
                x={coords.x}
                y={coords.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="3"
                fill="var(--theme-text-secondary)"
              >
                {info.symbol}
              </text>
            </g>
          );
        })}

        {/* Ascendant line (left horizontal - 9 o'clock position) */}
        <g>
          <line
            x1="2"
            y1="50"
            x2="30"
            y2="50"
            stroke="var(--theme-accent)"
            strokeWidth="0.8"
          />
          <text
            x="1"
            y="50"
            fontSize="2.5"
            fill="var(--theme-accent)"
            textAnchor="end"
            dominantBaseline="middle"
          >
            ASC
          </text>
        </g>

        {/* Planets */}
        {planets.map((planet, index) => (
          <g key={planet.name}>
            {/* Line from center to planet position */}
            <line
              x1="50"
              y1="50"
              x2={planet.coords.x}
              y2={planet.coords.y}
              stroke={planet.color}
              strokeWidth="0.2"
              opacity="0.5"
            />

            {/* Planet circle */}
            <circle
              cx={planet.coords.x}
              cy={planet.coords.y}
              r="2.5"
              fill={planet.color}
              stroke="var(--theme-bg)"
              strokeWidth="0.3"
            />

            {/* Planet symbol */}
            <text
              x={planet.coords.x}
              y={planet.coords.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="2"
              fill="var(--theme-bg)"
              fontWeight="bold"
            >
              {getPlanetSymbol(planet.name)}
            </text>
          </g>
        ))}

        {/* Center info */}
        <text
          x="50"
          y="48"
          textAnchor="middle"
          fontSize="2"
          fill="var(--theme-text-secondary)"
        >
          Birth Chart
        </text>
        <text
          x="50"
          y="52"
          textAnchor="middle"
          fontSize="1.5"
          fill="var(--theme-text-secondary)"
        >
          Southern Hemisphere
        </text>
      </svg>

      {/* Legend */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-3">
        {planets.map((planet) => (
          <div key={planet.name} className="flex items-center gap-2">
            <div
              className="w-4 h-4 rounded-full flex items-center justify-center text-xs"
              style={{ backgroundColor: planet.color, color: 'white' }}
            >
              {getPlanetSymbol(planet.name)}
            </div>
            <div>
              <div className="text-xs font-medium" style={{ color: 'var(--theme-text)' }}>
                {planet.name}
              </div>
              <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
                {zodiacInfo[planet.position.sign].symbol} {planet.position.sign}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}