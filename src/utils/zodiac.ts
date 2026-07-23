// Southern Hemisphere Zodiac Sign Mapping
// Traditional astrology flips for the Southern Hemisphere
// because seasons are reversed

export type ZodiacSign =
  | 'aries' | 'taurus' | 'gemini' | 'cancer'
  | 'leo' | 'virgo' | 'libra' | 'scorpio'
  | 'sagittarius' | 'capricorn' | 'aquarius' | 'pisces';

export interface ZodiacInfo {
  northern: ZodiacSign;
  southern: ZodiacSign;
  dates: string;
  element: 'fire' | 'earth' | 'air' | 'water';
  symbol: string;
}

// Northern to Southern Hemisphere mapping (opposite signs)
export const zodiacMapping: Record<ZodiacSign, ZodiacSign> = {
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

export const zodiacInfo: Record<ZodiacSign, Omit<ZodiacInfo, 'northern' | 'southern'>> = {
  'aries': {
    dates: 'Mar 21 - Apr 19',
    element: 'fire',
    symbol: '♈',
  },
  'taurus': {
    dates: 'Apr 20 - May 20',
    element: 'earth',
    symbol: '♉',
  },
  'gemini': {
    dates: 'May 21 - Jun 20',
    element: 'air',
    symbol: '♊',
  },
  'cancer': {
    dates: 'Jun 21 - Jul 22',
    element: 'water',
    symbol: '♋',
  },
  'leo': {
    dates: 'Jul 23 - Aug 22',
    element: 'fire',
    symbol: '♌',
  },
  'virgo': {
    dates: 'Aug 23 - Sep 22',
    element: 'earth',
    symbol: '♍',
  },
  'libra': {
    dates: 'Sep 23 - Oct 22',
    element: 'air',
    symbol: '♎',
  },
  'scorpio': {
    dates: 'Oct 23 - Nov 21',
    element: 'water',
    symbol: '♏',
  },
  'sagittarius': {
    dates: 'Nov 22 - Dec 21',
    element: 'fire',
    symbol: '♐',
  },
  'capricorn': {
    dates: 'Dec 22 - Jan 19',
    element: 'earth',
    symbol: '♑',
  },
  'aquarius': {
    dates: 'Jan 20 - Feb 18',
    element: 'air',
    symbol: '♒',
  },
  'pisces': {
    dates: 'Feb 19 - Mar 20',
    element: 'water',
    symbol: '♓',
  },
};

/**
 * Get the zodiac sign for a given date
 * @param date - Date object representing a calendar date (parsed as UTC,
 *   e.g. from a date-only `YYYY-MM-DD` input)
 * @param hemisphere - 'northern' or 'southern'
 * @returns The zodiac sign
 */
export function getZodiacSign(date: Date, hemisphere: 'northern' | 'southern' = 'southern'): ZodiacSign {
  // Use UTC getters: a bare `YYYY-MM-DD` string parses as UTC midnight, so
  // reading it back with local getters can shift the date by a day west of
  // UTC and silently return the wrong sign near a cusp.
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();

  let sign: ZodiacSign;

  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) sign = 'aries';
  else if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) sign = 'taurus';
  else if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) sign = 'gemini';
  else if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) sign = 'cancer';
  else if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) sign = 'leo';
  else if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) sign = 'virgo';
  else if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) sign = 'libra';
  else if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) sign = 'scorpio';
  else if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) sign = 'sagittarius';
  else if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) sign = 'capricorn';
  else if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) sign = 'aquarius';
  else sign = 'pisces';

  // Flip to opposite sign for Southern Hemisphere
  return hemisphere === 'southern' ? zodiacMapping[sign] : sign;
}

/**
 * Get full zodiac information
 */
export function getZodiacInfo(sign: ZodiacSign): ZodiacInfo {
  return {
    northern: sign,
    southern: zodiacMapping[sign],
    ...zodiacInfo[sign],
  };
}