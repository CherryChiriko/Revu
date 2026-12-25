import React from "react";
import { act, render } from "@testing-library/react";
import useAuth from "./useAuth";
import { supabase } from "../utils/supabaseClient";

const mockT = (key) => key;
const mockDispatch = jest.fn();
jest.mock("react-i18next", () => ({ useTranslation: () => ({ t: mockT }) }));
jest.mock("react-redux", () => ({ useDispatch: () => mockDispatch }));
jest.mock("../app/store", () => ({ resetAllUserState: jest.fn() }));
jest.mock("../slices/settingsSlice", () => ({ SETTINGS_STORAGE_KEY: "s" }));
jest.mock("@capacitor/browser", () => ({ Browser: {} }));
jest.mock("@capacitor/app", () => ({ App: {} }));
jest.mock("@capacitor/core", () => ({ Capacitor: { isNativePlatform: () => false } }));
jest.mock("@codetrix-studio/capacitor-google-auth", () => ({ GoogleAuth: {} }));
jest.mock("../utils/supabaseClient", () => ({
  supabase: { from: jest.fn(), functions: { invoke: jest.fn() }, auth: {} },
}));

jest.mock("../utils/demoMode", () => ({
  isDemoModeEnabled: () => false,
  isDemoSession: () => false,
}));

let auth;
const Probe = () => ((auth = useAuth()), null);

beforeEach(async () => {
  jest.spyOn(console, "error").mockImplementation(() => {});
  supabase.from.mockReset();
  supabase.functions.invoke.mockReset();
  Object.assign(supabase.auth, {
    getSession: async () => ({ data: { session: null } }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    signInWithPassword: jest.fn(async () => ({ data: { session: {} }, error: null })),
    setSession: jest.fn(async () => ({ data: { session: {} }, error: null })),
    signOut: jest.fn(async () => ({ error: null })),
  });
  await act(async () => void render(<Probe />));
});
afterEach(() => jest.restoreAllMocks());

const run = async (fn) => {
  let result;
  await act(async () => void (result = await fn()));
  return result;
};

test("username login goes through the server and never reads profiles", async () => {
  const tokens = { access_token: "a", refresh_token: "r" };
  supabase.functions.invoke.mockResolvedValue({ data: tokens, error: null });
  expect(await run(() => auth.login("ann", "pw"))).toBe(true);
  expect(supabase.functions.invoke).toHaveBeenCalledWith("username-login", {
    body: { username: "ann", password: "pw" },
  });
  expect(supabase.auth.setSession).toHaveBeenCalledWith(tokens);
  expect(supabase.from).not.toHaveBeenCalled();
});

test("a wrong password and an outage give different messages", async () => {
  supabase.functions.invoke.mockResolvedValue({ error: { context: { status: 401 } } });
  expect(await run(() => auth.login("ann", "no"))).toBe(false);
  expect(auth.error).toBe("auth.errors.invalidCredentials");
  supabase.functions.invoke.mockResolvedValue({ error: { context: { status: 500 } } });
  await run(() => auth.login("ann", "pw"));
  expect(auth.error).toBe("auth.errors.loginFailed");
});

test("email login still signs in directly", async () => {
  expect(await run(() => auth.login("Ann@X.com", "pw"))).toBe(true);
  expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
    email: "ann@x.com",
    password: "pw",
  });
});

test("deleting signs out only once the server has deleted the account", async () => {
  supabase.functions.invoke.mockResolvedValue({ error: new Error("500") });
  expect(await run(() => auth.deleteAccount())).toBe(false);
  expect(supabase.auth.signOut).not.toHaveBeenCalled();
  expect(auth.error).toBe("auth.errors.deleteFailed");

  supabase.functions.invoke.mockResolvedValue({ data: { ok: true }, error: null });
  expect(await run(() => auth.deleteAccount())).toBe(true);
  expect(supabase.functions.invoke).toHaveBeenLastCalledWith("delete-account");
  expect(supabase.auth.signOut).toHaveBeenCalledWith({ scope: "local" });
});
