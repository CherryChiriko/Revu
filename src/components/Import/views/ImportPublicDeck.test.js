import React from "react";
import { createRoot } from "react-dom/client";
import { act } from "react-dom/test-utils";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import i18n from "../../../i18n";
import { supabase } from "../../../utils/supabaseClient";
import { getCurrentBillingMonth } from "../../../utils/plans";
import ImportPublicDeck from "./ImportPublicDeck";

jest.mock("../../../utils/supabaseClient", () => ({
  supabase: { from: jest.fn(), rpc: jest.fn() },
}));
jest.mock("../../../context/AuthContext", () => ({
  useAuthContext: () => ({ session: mockSession }),
}));
jest.mock("../../../slices/themeSlice", () => ({ selectActiveTheme: () => mockTheme }));
jest.mock("../../../slices/userSlice", () => ({
  selectUserProfile: (s) => s.profile,
  fetchUserProfile: () => ({ type: "profile" }),
}));
jest.mock("../../../slices/deckSlice", () => ({
  fetchDecks: () => ({ type: "decks" }),
  fetchDeckCounts: () => ({ type: "counts" }),
}));
jest.mock("../../Paywall/PlansModal", () => () => null);

global.IS_REACT_ACT_ENVIRONMENT = true;
const mockSession = { user: { id: "u1" } };
const mockSlot = new Proxy({}, { get: (_, k) => (k === "colors" ? ["", ""] : "") });
const mockTheme = new Proxy({}, { get: () => mockSlot });

let root, box;
const button = (text) =>
  [...box.querySelectorAll("button")].find((b) => b.textContent.includes(text));
const click = (text) => act(async () => button(text).click());

async function open({ owned, used, study_mode = "A" }) {
  const cards = ["alpha", "beta", "gamma"].map((front, i) => ({
    card_id: front, front, back: "", owned: i < owned, pos: i + 1,
  }));
  const query = {
    select: () => query,
    eq: () => query,
    maybeSingle: async () => ({ data: { name: "Deck", user_id: "someone", study_mode } }),
  };
  supabase.from.mockReturnValue(query);
  supabase.rpc.mockImplementation((name) => {
    if (name === "public_deck_cards")
      return { order: () => ({ range: async () => ({ data: cards }) }) };
    return Promise.resolve({ data: owned ? "mine" : null });
  });
  const profile = {
    id: "u1", plan_id: "free",
    import_usage_month: getCurrentBillingMonth(), imported_cards_this_month: used,
  };
  box = document.createElement("div");
  root = createRoot(box);
  await act(async () =>
    root.render(
      <Provider store={configureStore({ reducer: () => ({ profile }) })}>
        <MemoryRouter initialEntries={["/import/deck/d1"]}>
          <Routes>
            <Route path="/import/deck/:deckId" element={<ImportPublicDeck />} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    ),
  );
}

beforeEach(() => i18n.changeLanguage("en"));
afterEach(() => act(async () => root.unmount()));

test("cards already in the deck are hidden, and warn when picked", async () => {
  await open({ owned: 1, used: 0 });
  expect(button("alpha")).toBeUndefined();
  await click("Show");
  await click("alpha");
  expect(box.textContent).toContain("“alpha” is already in your deck.");
  expect(button("Add 2 cards").disabled).toBe(false);
});

test("only the picked cards are imported, never more than the plan allows", async () => {
  await open({ owned: 0, used: 199 });
  await click("beta");
  expect(button("Add 2 cards").disabled).toBe(true);
  await click("alpha");
  await click("Add 1 card");
  expect(supabase.rpc).toHaveBeenCalledWith("import_deck", {
    p_deck_id: "d1",
    p_card_ids: ["beta"],
  });
});

test("a complete deck says it is in the library", async () => {
  await open({ owned: 3, used: 0 });
  expect(box.textContent).toContain("This deck is already in your library.");
  expect(button("Add")).toBeUndefined();
  expect(box.querySelector("a").getAttribute("href")).toBe("/decks/mine");
});

test("a character deck can be imported as standard cards, a standard deck has no choice", async () => {
  await open({ owned: 0, used: 0, study_mode: "C" });
  await click("Standard");
  expect(supabase.rpc).toHaveBeenCalledWith("public_deck_cards", { p_deck_id: "d1", p_mode: "A" });
  await click("Add this deck");
  expect(supabase.rpc).toHaveBeenCalledWith("import_deck", {
    p_deck_id: "d1",
    p_mode: "A",
    p_card_ids: ["alpha", "beta", "gamma"],
  });
  await act(async () => root.unmount());
  await open({ owned: 0, used: 0 });
  expect(button("Standard")).toBeUndefined();
});
