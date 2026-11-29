import { translate, detectLanguage, LANGUAGES } from ".";
import en from "./locales/en";

test("falls back to English, then to the key", () => {
  expect(translate("fr", "settings.display.title")).toBe(LANGUAGES.fr.strings["settings.display.title"] ?? en["settings.display.title"]);
  expect(translate("xx", "settings.display.title")).toBe(en["settings.display.title"]);
  expect(translate("en", "missing.key")).toBe("missing.key");
});

test("interpolates {vars}", () => {
  en["test.greet"] = "Hi {name}";
  expect(translate("en", "test.greet", { name: "Ana" })).toBe("Hi Ana");
  delete en["test.greet"];
});

test("detects system language by base code", () => {
  const spy = jest.spyOn(navigator, "languages", "get");
  spy.mockReturnValue(["fr-CA", "en-US"]);
  expect(detectLanguage()).toBe("fr");
  spy.mockReturnValue(["de-DE"]);
  expect(detectLanguage()).toBe("en");
  spy.mockRestore();
});
