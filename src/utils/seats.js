/**
 * Wording and gating for staff seats. The numbers come from GET /staff/seats
 * (and `seats` on GET /locations); who counts is decided there, never here.
 * Every helper copes with missing data, so a page still works against an API
 * one release behind.
 */

/** Line under the Staff heading. A location-scoped viewer sees their own locations' seats. */
export function seatSubtitle(seats, scoped) {
  if (!seats || (scoped && !seats.locations?.length)) return "Manage your team members";
  if (!scoped) return `${seats.used} of ${seats.limit} seats used`;
  return seats.locations
    .map((l) =>
      l.limit == null
        ? `${l.name}: ${l.used} ${l.used === 1 ? "person" : "people"}, no seat limit`
        : `${l.name}: ${l.used} of ${l.limit} seats used`,
    )
    .join(" · ");
}

/** Whether there is anywhere this viewer could still add someone. */
export function canAddStaff(seats, scoped) {
  if (seats?.atLimit) return false;
  if (!scoped || !seats?.locations?.length) return true;
  return seats.locations.some((l) => !l.atLimit);
}

/** A full location cannot take someone new; people already there (`held`) stay. */
export function isFullFor(seats, locationId, held = []) {
  if (held.includes(locationId)) return false;
  return Boolean(seats?.locations?.find((l) => l._id === locationId)?.atLimit);
}

/** "3 of 5" for the Locations table. */
export function locationSeatText(seats) {
  if (!seats) return "—";
  return seats.limit == null ? `${seats.used} (no limit)` : `${seats.used} of ${seats.limit}`;
}
