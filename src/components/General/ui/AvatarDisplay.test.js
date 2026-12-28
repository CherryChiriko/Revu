import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { AvatarDisplay } from "./AvatarDisplay";

jest.mock("react-i18next", () => ({ useTranslation: () => ({ t: (k) => k }) }));
jest.mock("react-redux", () => ({ useSelector: (s) => s() }));
jest.mock("../../../slices/userSlice", () => ({
  selectIsProUser: () => false,
  selectUserProfile: () => ({ id: "u" }),
}));

const show = (avatarIcon) =>
  render(<AvatarDisplay settings={{ avatarIcon }} username="ann" />);

test("a preset that can't load is replaced by the initial, not its alt text", () => {
  show("/avatars/avatar1.png");
  fireEvent.error(screen.getByRole("img"));
  expect(screen.queryByRole("img")).toBeNull();
  expect(screen.getByText("A")).toBeTruthy();
});

test("a Pro preset without Pro shows the initial", () => {
  show("/avatars/avatar9.png");
  expect(screen.getByText("A")).toBeTruthy();
});
