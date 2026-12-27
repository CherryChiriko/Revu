import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import WithdrawSection from "./WithdrawSection";
import { supabase } from "../../../utils/supabaseClient";

const mockT = (key) => key;
const mockDispatch = jest.fn();
jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: mockT, i18n: { language: "fr" } }),
}));
jest.mock("react-redux", () => ({ useDispatch: () => mockDispatch }));
jest.mock("../../../slices/userSlice", () => ({ fetchUserProfile: (id) => ({ refetch: id }) }));
jest.mock("../../../context/AuthContext", () => ({
  useAuthContext: () => ({ session: { user: { email: "a@b.c" } } }),
}));
jest.mock("../../../utils/supabaseClient", () => ({
  supabase: { from: jest.fn(), functions: { invoke: jest.fn() } },
}));

const part = new Proxy({}, { get: () => "" });
const theme = { background: part, border: part, text: part, button: part, link: part, ring: part };
const day = 86400000;
const at = (days) => new Date(Date.now() + days * day).toISOString();
const purchase = (id, until, withdrawn_at = null) => ({
  id, plan_id: "pro", purchased_at: at(-5), withdraw_until: at(until), withdrawn_at,
});

const show = async (data) => {
  supabase.from.mockReturnValue({
    select: () => ({ is: () => Promise.resolve({ data, error: null }) }),
  });
  await act(async () => {
    render(<WithdrawSection profile={{ id: "u", plan_id: "pro" }} activeTheme={theme} />);
  });
};

test("only purchases still in the period, or half withdrawn, can be withdrawn", async () => {
  await show([purchase("open", 3), purchase("late", -1), purchase("half", -1, at(-2))]);
  expect(screen.getAllByText("withdraw.button")).toHaveLength(2);
});

test("a failed withdrawal can be sent again, and is only confirmed once it worked", async () => {
  jest.spyOn(console, "error").mockImplementation(() => {});
  supabase.functions.invoke
    .mockResolvedValueOnce({ error: new Error("smtp") })
    .mockResolvedValue({ error: null });
  await show([purchase("p1", 3)]);
  fireEvent.click(screen.getByText("withdraw.button"));
  expect(supabase.functions.invoke).not.toHaveBeenCalled();

  fireEvent.change(screen.getByLabelText(/withdraw.name/), { target: { value: "Ann" } });
  await act(async () => fireEvent.click(screen.getByText("withdraw.confirm")));
  screen.getByText("withdraw.failed");
  expect(screen.queryByText("withdraw.done")).toBeNull();

  await act(async () => fireEvent.click(screen.getByText("withdraw.confirm")));
  screen.getByText("withdraw.done");
  expect(supabase.functions.invoke).toHaveBeenLastCalledWith("withdraw-purchase", {
    body: { purchaseId: "p1", name: "Ann", email: "a@b.c", lang: "fr" },
  });
  expect(screen.queryByText("withdraw.button")).toBeNull();
});
