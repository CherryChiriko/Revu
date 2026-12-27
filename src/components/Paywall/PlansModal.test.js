import React from "react";
import { act, render, screen } from "@testing-library/react";
import PlansModal from "./PlansModal";
import { supabase } from "../../utils/supabaseClient";

const mockT = (key) => key;
let mockPlan;
jest.mock("react-i18next", () => ({ useTranslation: () => ({ t: mockT }) }));
jest.mock("react-redux", () => ({ useSelector: (select) => select({}) }));
jest.mock("../../slices/userSlice", () => ({
  selectSubscription: () => ({ planId: mockPlan }),
  selectUserProfile: () => ({ id: "u" }),
}));
jest.mock("../../hooks/useUpgradeToPro", () => ({ useUpgradeToPro: () => ({ status: "idle" }) }));
jest.mock("../../utils/nativeBilling", () => ({ getNativePrices: jest.fn() }));
jest.mock("../../lib/format", () => ({ formatPrice: () => "", formatPercent: () => "" }));
jest.mock("../../utils/supabaseClient", () => ({ supabase: { rpc: jest.fn() } }));

const part = new Proxy({}, { get: () => "" });
const theme = { background: part, border: part, text: part, button: part, link: part, ring: part };

test.each([
  ["free", { data: true, error: null }, true],
  ["free", { data: false, error: null }, false],
  ["lifetime", { data: false, error: null }, true], // owners still see their plan
  ["free", { data: null, error: new Error("offline") }, true], // checkout decides
])("plan %s, stock %j: Lifetime listed = %s", async (plan, answer, listed) => {
  jest.spyOn(console, "error").mockImplementation(() => {});
  mockPlan = plan;
  supabase.rpc.mockResolvedValue(answer);
  await act(async () => {
    render(<PlansModal isOpenOverride activeTheme={theme} />);
  });
  screen.getAllByText("plans.pro.name");
  expect(screen.queryAllByText("plans.lifetime.name").length > 0).toBe(listed);
});
