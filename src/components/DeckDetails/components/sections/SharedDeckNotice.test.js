import React from "react";
import { act, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import SharedDeckNotice from "./SharedDeckNotice";
import { getCurrentBillingMonth } from "../../../../utils/plans";

const mockT = (key) => key;
let mockProfile;
jest.mock("react-i18next", () => ({ ...jest.requireActual("react-i18next"), useTranslation: () => ({ t: mockT }) }));
jest.mock("react-redux", () => ({ useSelector: (select) => select({}) }));
jest.mock("../../../../slices/userSlice", () => ({ selectUserProfile: () => mockProfile }));
jest.mock("../../../../utils/supabaseClient", () => ({
  supabase: {
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { cards_count: 899, study_mode: "A" } }) }) }) }),
    rpc: async () => ({ data: "d" }),
  },
}));

const part = new Proxy({}, { get: () => "" });
const theme = { background: part, border: part, text: part, button: part };

test.each([
  ["free", 200, 200, true, false],
  ["free", 150, 150, true, true],
  ["lifetime", 200, 200, true, true],
  ["lifetime", 0, 899, false, false],
])("%s plan, %i used, %i cards here: notice %s, button %s", async (plan_id, used, cards, notice, button) => {
  mockProfile = { plan_id, import_usage_month: getCurrentBillingMonth(), imported_cards_this_month: used };
  const deck = { id: "d", source_deck_id: "o", study_mode: "A", cards_count: cards };
  await act(async () => {
    render(<MemoryRouter><SharedDeckNotice deck={deck} activeTheme={theme} /></MemoryRouter>);
  });
  expect(Boolean(screen.queryByText("deckDetails.shared.incomplete"))).toBe(notice);
  expect(Boolean(screen.queryByText("deckDetails.shared.addMore"))).toBe(button);
});
