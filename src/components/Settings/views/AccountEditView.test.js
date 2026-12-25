import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import AccountEditView from "./AccountEditView";

const mockDeleteAccount = jest.fn();
const mockT = (key) => key;
jest.mock("react-i18next", () => ({ useTranslation: () => ({ t: mockT }) }));
jest.mock("../../../context/AuthContext", () => ({
  useAuthContext: () => ({ deleteAccount: mockDeleteAccount, authLoading: false, error: null }),
}));
jest.mock("../hooks/useAccountSettings", () => ({ useAccountSettings: () => ({}) }));

const part = new Proxy({}, { get: () => "" });
const theme = { background: part, border: part, text: part, button: part, link: part, ring: part };

test("the account is deleted only after confirming", () => {
  render(<AccountEditView isOpen onClose={() => {}} activeTheme={theme} />);
  const open = () => fireEvent.click(screen.getAllByRole("button", { name: "account.delete.title" })[0]);

  open();
  fireEvent.click(screen.getByText("common.cancel"));
  expect(screen.queryByText("account.delete.confirmText")).toBeNull();
  expect(mockDeleteAccount).not.toHaveBeenCalled();

  open();
  fireEvent.click(screen.getAllByRole("button", { name: "account.delete.title" })[1]);
  expect(mockDeleteAccount).toHaveBeenCalledTimes(1);
});
