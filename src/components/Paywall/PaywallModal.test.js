import React from "react";
import { createRoot } from "react-dom/client";
import { act } from "react-dom/test-utils";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import i18n from "../../i18n";
import PaywallModal from "./PaywallModal";

jest.mock("../../hooks/useUpgradeToPro", () => ({
  useUpgradeToPro: () => ({ status: "idle" }),
}));
jest.mock("../../utils/nativeBilling", () => ({ getNativePrices: jest.fn() }));
jest.mock("../../slices/userSlice", () => ({
  selectSubscription: () => ({ planId: "free" }),
  selectUserProfile: () => ({ id: "u1" }),
}));

global.IS_REACT_ACT_ENVIRONMENT = true;

// Any theme path resolves to an empty class name.
const slot = new Proxy({}, { get: () => "" });
const theme = new Proxy({}, { get: () => slot });

test.each(["en", "fr"])("Upgrade opens the plans list (%s)", async (lang) => {
  await i18n.changeLanguage(lang);
  const root = createRoot(document.createElement("div"));
  await act(async () =>
    root.render(
      <Provider store={configureStore({ reducer: () => ({}) })}>
        <PaywallModal isOpen onClose={() => {}} activeTheme={theme} />
      </Provider>,
    ),
  );
  const upgrade = [...document.querySelectorAll("button")].find(
    (b) => b.textContent === i18n.t("paywall.upgrade"),
  );
  await act(async () => upgrade.click());

  expect(document.querySelectorAll("article")).toHaveLength(3);
  expect(document.body.textContent).toContain(i18n.t("plans.pro.features.characters"));
  // every listed feature has copy, with its limit filled in
  expect(document.body.textContent).not.toMatch(/plans\.|\{\{/);
  expect(document.body.textContent).toMatch(/44[.,]99/);
  await act(async () => root.unmount());
});
