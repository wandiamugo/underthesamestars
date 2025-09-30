import * as Astronomy from 'astronomy-engine';
import { type ZodiacSign, zodiacInfo } from './zodiac';

export interface BirthData {
  date: Date;
  latitude: number;
  longitude: number;
  hemisphere: 'northern' | 'southern';
}

export interface PlanetPosition {
  planet: string;
  sign: ZodiacSign;
  degree: number;
  house?: number;
}

export interface BirthChart {
  sun: PlanetPosition;
  moon: PlanetPosition;
  mercury: PlanetPosition;
  venus: PlanetPosition;
  mars: PlanetPosition;
  jupiter: PlanetPosition;
  saturn: PlanetPosition;
  uranus: PlanetPosition;
  neptune: PlanetPosition;
  pluto: PlanetPosition;
  ascendant: PlanetPosition;
}

const zodiacSigns: ZodiacSign[] = [
  'aries', 'taurus', 'gemini', 'cancer',
  'leo', 'virgo', 'libra', 'scorpio',
  'sagittarius', 'capricorn', 'aquarius', 'pisces'
];

// Southern Hemisphere mapping
const southernMapping: Record<ZodiacSign, ZodiacSign> = {
  'aries': 'libra',
  'taurus': 'scorpio',
  'gemini': 'sagittarius',
  'cancer': 'capricorn',
  'leo': 'aquarius',
  'virgo': 'pisces',
  'libra': 'aries',
  'scorpio': 'taurus',
  'sagittarius': 'gemini',
  'capricorn': 'cancer',
  'aquarius': 'leo',
  'pisces': 'virgo',
};

/**
 * Convert ecliptic longitude to zodiac sign and degree
 */
function longitudeToZodiac(longitude: number, hemisphere: 'northern' | 'southern'): { sign: ZodiacSign; degree: number } {
  // Normalize longitude to 0-360
  let normalizedLongitude = longitude % 360;
  if (normalizedLongitude < 0) normalizedLongitude += 360;

  // Each sign is 30 degrees
  const signIndex = Math.floor(normalizedLongitude / 30);
  const degree = normalizedLongitude % 30;

  let sign = zodiacSigns[signIndex];

  // Apply Southern Hemisphere correction
  if (hemisphere === 'southern') {
    sign = southernMapping[sign];
  }

  return { sign, degree };
}

/**
 * Calculate ascendant (rising sign)
 * Simplified calculation - uses Sun position as approximation
 */
function calculateAscendant(date: Date, latitude: number, longitude: number, hemisphere: 'northern' | 'southern'): PlanetPosition {
  // For a simplified ascendant, we'll use the ecliptic position
  // adjusted by local sidereal time
  // This is an approximation - true ascendant requires more complex calculations

  const sunEcliptic = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Sun, date, false));

  // Calculate Local Sidereal Time (simplified)
  // This is approximate - proper calculation requires Julian date
  const hours = date.getUTCHours() + date.getUTCMinutes() / 60;
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  const lst = (hours + longitude / 15 + dayOfYear * 0.0657) % 24;

  // Ascendant approximation: Sun's ecliptic longitude + local adjustment
  let ascDegree = (sunEcliptic.elon + (lst * 15)) % 360;

  // Ensure positive
  if (ascDegree < 0) ascDegree += 360;

  const { sign, degree } = longitudeToZodiac(ascDegree, hemisphere);

  return {
    planet: 'Ascendant',
    sign,
    degree,
    house: 1
  };
}

/**
 * Calculate full birth chart with all planetary positions
 */
export function calculateBirthChart(birthData: BirthData): BirthChart {
  const { date, latitude, longitude, hemisphere } = birthData;
  const observer = new Astronomy.Observer(latitude, longitude, 0);

  // Calculate planetary positions
  const bodies = [
    { name: 'Sun', body: Astronomy.Body.Sun },
    { name: 'Moon', body: Astronomy.Body.Moon },
    { name: 'Mercury', body: Astronomy.Body.Mercury },
    { name: 'Venus', body: Astronomy.Body.Venus },
    { name: 'Mars', body: Astronomy.Body.Mars },
    { name: 'Jupiter', body: Astronomy.Body.Jupiter },
    { name: 'Saturn', body: Astronomy.Body.Saturn },
    { name: 'Uranus', body: Astronomy.Body.Uranus },
    { name: 'Neptune', body: Astronomy.Body.Neptune },
    { name: 'Pluto', body: Astronomy.Body.Pluto },
  ];

  const positions: Record<string, PlanetPosition> = {};

  bodies.forEach(({ name, body }) => {
    const ecliptic = Astronomy.Ecliptic(Astronomy.GeoVector(body, date, false));
    const { sign, degree } = longitudeToZodiac(ecliptic.elon, hemisphere);

    positions[name.toLowerCase()] = {
      planet: name,
      sign,
      degree
    };
  });

  // Calculate ascendant
  const ascendant = calculateAscendant(date, latitude, longitude, hemisphere);

  return {
    sun: positions.sun,
    moon: positions.moon,
    mercury: positions.mercury,
    venus: positions.venus,
    mars: positions.mars,
    jupiter: positions.jupiter,
    saturn: positions.saturn,
    uranus: positions.uranus,
    neptune: positions.neptune,
    pluto: positions.pluto,
    ascendant
  };
}

/**
 * Get planet emoji/symbol
 */
export function getPlanetSymbol(planet: string): string {
  const symbols: Record<string, string> = {
    'Sun': '☉',
    'Moon': '☽',
    'Mercury': '☿',
    'Venus': '♀',
    'Mars': '♂',
    'Jupiter': '♃',
    'Saturn': '♄',
    'Uranus': '♅',
    'Neptune': '♆',
    'Pluto': '♇',
    'Ascendant': '↑'
  };
  return symbols[planet] || planet;
}