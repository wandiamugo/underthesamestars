import tzLookup from 'tz-lookup';
import { DateTime } from 'luxon';

/**
 * Convert a birth date/time entered in local wall-clock time at the birth
 * location into the correct UTC instant, using the location's IANA timezone
 * (including historical DST rules for that date).
 *
 * Without this, `new Date(`${date}T${time}`)` parses in the browser's
 * timezone rather than the birth location's, silently producing wrong
 * Moon/Ascendant results for anyone not physically in that timezone.
 */
export function localBirthDateTimeToUTC(
  date: string,
  time: string,
  latitude: number,
  longitude: number
): Date {
  const zone = tzLookup(latitude, longitude);
  const local = DateTime.fromISO(`${date}T${time}`, { zone });

  if (!local.isValid) {
    throw new Error(`Invalid birth date/time: ${local.invalidExplanation}`);
  }

  return local.toJSDate();
}
