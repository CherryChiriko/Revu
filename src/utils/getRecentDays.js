import { getTodayISO, addDaysToDateKey } from "./dateHelper";

export default function getRecentDays(days, count = 14) {
  const dayMap = new Map(days.map((day) => [day.date, day]));
  const today = getTodayISO();

  return Array.from({ length: count }, (_, index) => {
    const key = addDaysToDateKey(today, -(count - 1 - index));
    return (
      dayMap.get(key) || {
        date: key,
        cardsReviewed: 0,
        cardsLearned: 0,
        cardsStudied: 0,
        timeStudiedSeconds: 0,
        totalXP: 0,
      }
    );
  });
}
