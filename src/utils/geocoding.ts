export interface Location {
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  state?: string;
}

/**
 * Search for locations using Nominatim (OpenStreetMap) API
 * Free and no API key required
 */
export async function searchLocation(query: string): Promise<Location[]> {
  if (!query || query.length < 3) return [];

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?` +
      `q=${encodeURIComponent(query)}` +
      `&format=json` +
      `&limit=5` +
      `&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'UnderTheSameStars-AstrologyApp/1.0'
        }
      }
    );

    if (!response.ok) throw new Error('Location search failed');

    const data = await response.json();

    return data.map((item: any) => ({
      name: item.display_name,
      latitude: parseFloat(item.lat),
      longitude: parseFloat(item.lon),
      country: item.address?.country || '',
      state: item.address?.state || item.address?.province || ''
    }));
  } catch (error) {
    console.error('Geocoding error:', error);
    return [];
  }
}

/**
 * Get location name from coordinates (reverse geocoding)
 */
export async function reverseGeocode(latitude: number, longitude: number): Promise<string> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?` +
      `lat=${latitude}` +
      `&lon=${longitude}` +
      `&format=json`,
      {
        headers: {
          'User-Agent': 'UnderTheSameStars-AstrologyApp/1.0'
        }
      }
    );

    if (!response.ok) throw new Error('Reverse geocoding failed');

    const data = await response.json();
    return data.display_name || `${latitude}, ${longitude}`;
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return `${latitude}, ${longitude}`;
  }
}