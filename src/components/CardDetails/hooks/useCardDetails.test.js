import { act, renderHook } from "@testing-library/react";
import { useCardDetails } from "./useCardDetails";
import { supabase } from "../../../utils/supabaseClient";

const mockT = (key) => key;
jest.mock("react-i18next", () => ({
  ...jest.requireActual("react-i18next"),
  useTranslation: () => ({ t: mockT }),
}));
jest.mock("react-redux", () => ({
  useDispatch: () => jest.fn(),
  useSelector: (select) => select({ decks: { decks: [] } }),
}));
jest.mock("../../../slices/deckSlice", () => ({ fetchDeckCounts: jest.fn() }));
jest.mock("../../../slices/activitySlice", () => ({ fetchDailyActivity: jest.fn() }));
jest.mock("../../../utils/supabaseClient", () => ({ supabase: { from: jest.fn() } }));

const card = { id: "c1", front: "hola", back: "hello", audioUrl: "hola.mp3", card_edits: { quiz_options: ["a"] }, quiz_options: ["a"] };

const save = async (isShared, setField, value) => {
  const calls = [];
  supabase.from.mockImplementation((table) => {
    const query = {
      update: (payload) => { calls.push([table, payload]); return query; },
      eq: (column, v) => { calls.push([column, v]); return query; },
      select: () => query,
      single: async () => ({ data: calls[0][1], error: null }),
    };
    return query;
  });
  const onUpdate = jest.fn();
  const { result } = renderHook(() =>
    useCardDetails({ card, deckId: "d", userId: "u", studyMode: "A", progressTable: "card_a_progress", isShared, onUpdate }),
  );
  act(() => result.current[setField](value));
  await act(() => result.current.handleSave());
  return { calls, updated: onUpdate.mock.calls[0]?.[0] };
};

test("editing an official card saves only the change, on the learner's own row", async () => {
  const { calls, updated } = await save(true, "setEditBack", "hi");
  expect(calls).toEqual([
    ["card_a_progress", { card_edits: { quiz_options: ["a"], back: "hi" } }],
    ["user_id", "u"],
    ["card_id", "c1"],
  ]);
  expect(updated).toMatchObject({ front: "hola", back: "hi", audioUrl: "hola.mp3" });
});

test("a new front drops the recording of the old word", async () => {
  const { updated } = await save(true, "setEditFront", "buenas");
  expect(updated).toMatchObject({ front: "buenas", audioUrl: null });
});

test("saving an official card without changes writes nothing", async () => {
  expect((await save(true, "setEditBack", " hello ")).calls).toEqual([]);
});

test("your own cards are still edited directly", async () => {
  const { calls } = await save(false, "setEditBack", "hi");
  expect(calls[0]).toEqual(["cards_a", { front: "hola", back: "hi" }]);
});
