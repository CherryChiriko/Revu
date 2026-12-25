import { selectRecallSummary, selectRecallTrend } from "./analyticsSlice";

jest.mock("../utils/supabaseClient", () => ({ supabase: {} }));

const at = (month, day, rating) => ({
  rating, reviewed_at: new Date(2026, month - 1, day, 23, 30).toISOString(),
});
const state = (days, since, reviewEvents) => ({
  analytics: { days, since: since.toISOString(), reviewEvents },
});

test("recall is the share of answers not rated Again, numeric strings included", () => {
  const s = state(7, new Date(2026, 2, 1), [
    at(3, 1, "1"), at(3, 1, 2), at(3, 1, "3"), at(3, 1, 4),
  ]);
  expect(selectRecallSummary(s)).toEqual({
    total: 4, recallRate: 0.75, ratings: { 1: 1, 2: 1, 3: 1, 4: 1 },
  });
});

test("trend groups answers by local day, across clock changes", () => {
  const s = state(30, new Date(2026, 2, 15), [
    at(3, 15, 1), at(3, 17, 3), at(4, 13, 4),
  ]);
  const trend = selectRecallTrend(s);
  expect(trend).toHaveLength(10);
  expect(trend[0]).toMatchObject({ from: "2026-03-15", to: "2026-03-17", total: 2, recallRate: 0.5 });
  expect(trend[1].recallRate).toBeNull();
  expect(trend[9]).toMatchObject({ to: "2026-04-13", total: 1, recallRate: 1 });
});
