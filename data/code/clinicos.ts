/**
 * Calling order. Everyone present has a "turn time" and the earliest goes first:
 * - walk-in: the time they arrived;
 * - booking: the booked time, or the arrival time if they came late.
 * Ties: booking before walk-in, then earlier arrival, then id.
 * So arriving early does not jump the queue, and arriving late loses the slot.
 * Patients who have not arrived are left out, so they are never called.
 */
export function callingOrder<E extends QueueEntry>(entries: readonly E[]): E[] {
  return entries
    .filter((entry) => !Number.isNaN(instant(entry.arrivedAt)))
    .sort(
      (a, b) =>
        turnTime(a) - turnTime(b) ||
        Number(a.bookedFor === null) - Number(b.bookedFor === null) ||
        instant(a.arrivedAt) - instant(b.arrivedAt) ||
        (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
    );
}

