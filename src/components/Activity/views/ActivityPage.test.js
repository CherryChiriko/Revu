import React from "react";
import { createRoot } from "react-dom/client";
import { act } from "react-dom/test-utils";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import i18n from "../../../i18n";
import en from "../../../locales/en.json";
import fr from "../../../locales/fr.json";
import { supabase } from "../../../utils/supabaseClient";
import { setDays } from "../../../slices/analyticsSlice";
import ActivityPage from "./ActivityPage";

jest.mock("../../../utils/supabaseClient", () => ({
  supabase: { from: jest.fn() },
}));
jest.mock("../../Paywall/PlansModal", () => () => null);

global.IS_REACT_ACT_ENVIRONMENT = true;

const now = new Date().toISOString();
const reviews = (deck_id, ratings) =>
  ratings.map((rating) => ({ deck_id, rating, reviewed_at: now }));

const deck = (id, study_mode) => ({
  id, deck_id: id, name: `Deck ${id}`, study_mode,
});

// Answers each query with the matching page of `tables[name]`, or fails if it is an Error.
let queries;
const serve = (tables) => {
  queries = [];
  supabase.from.mockImplementation((table) => {
    const query = { table, filters: {} };
    queries.push(query);
    const builder = {
      select: () => builder,
      eq: (column, value) => {
        query.filters[column] = value;
        return builder;
      },
      gte: () => builder,
      order: (column) => {
        query.order = column;
        return builder;
      },
      range: async (from, to) =>
        tables[table] instanceof Error
          ? { data: null, error: tables[table] }
          : { data: (tables[table] || []).slice(from, to + 1), error: null },
    };
    return builder;
  });
};

let root;
let store;
const openPage = async ({ plan, decks }) => {
  store = configureStore({
    reducer: {
      theme: require("../../../slices/themeSlice").default,
      users: require("../../../slices/userSlice").default,
      decks: require("../../../slices/deckSlice").default,
      streak: require("../../../slices/streakSlice").default,
      activity: require("../../../slices/activitySlice").default,
      settings: require("../../../slices/settingsSlice").default,
      analytics: require("../../../slices/analyticsSlice").default,
    },
    preloadedState: {
      users: { profile: plan ? { id: "u1", plan_id: plan } : null },
      decks: { decks, deckCounts: {}, activeDeckId: null },
    },
  });
  const container = document.body.appendChild(document.createElement("div"));
  root = createRoot(container);
  await act(async () =>
    root.render(<Provider store={store}><ActivityPage /></Provider>),
  );
};
const text = () => document.body.textContent;
const button = (label) =>
  [...document.querySelectorAll("button")].find((b) => b.textContent === label);
const t = (key, options) => i18n.t(`activity.insights.${key}`, options);

beforeEach(async () => {
  await i18n.changeLanguage("en");
  serve({});
});
afterEach(async () => {
  await act(async () => root.unmount());
  document.body.innerHTML = "";
});

test("free: locked card, no event query, characters only with a character deck", async () => {
  await openPage({ plan: "free", decks: [deck("a", "A")] });
  expect(text()).toContain(t("lockedDescription"));
  expect(text()).not.toMatch(/character/i);
  await act(async () => button(i18n.t("paywall.upgrade")).click());
  expect(text()).toContain(t("paywallTitle"));
  expect(text()).not.toMatch(/character/i);
  expect(supabase.from).not.toHaveBeenCalled();
  await act(async () => root.unmount());

  await openPage({ plan: "free", decks: [deck("c", "C")] });
  expect(text()).toContain(t("characterFeature"));
  expect(supabase.from).not.toHaveBeenCalled();
});

test("plan not loaded yet: neither the locked card nor a query", async () => {
  await openPage({ plan: null, decks: [] });
  expect(text()).not.toContain(t("title"));
  expect(supabase.from).not.toHaveBeenCalled();
});

test.each(["pro", "lifetime"])(
  "%s without a character deck: insights, no character text or query",
  async (plan) => {
    serve({
      card_review_events: [
        ...reviews("a", ["1", "1", "3", "3", "3", 3, 3, 3, 4, 2]),
        ...reviews("few", Array(9).fill(1)),
        ...reviews("deleted", Array(10).fill(1)),
      ],
    });
    await openPage({ plan, decks: [deck("a", "A"), deck("few", "A")] });
    expect(text()).toContain("28%"); // 8 of 29 answers not rated Again
    expect(text()).toContain("Deck a10 answers80%");
    expect(text()).not.toContain("Deck few");
    expect(text()).not.toMatch(/character/i);
    expect(text()).not.toMatch(/activity\.|\{\{/);
    expect(queries.map((q) => q.table)).toEqual(["card_review_events"]);
    expect(queries[0].filters).toEqual({ user_id: "u1", session_type: "review" });
    expect(queries[0].order).toBe("id");
  },
);

test("Pro with a character deck: shows the characters that need practice", async () => {
  serve({
    character_practice_events: [0, 0, 0, 5].map((mistake_count) => ({
      character: "难", mistake_count,
    })).concat({ character: "一", mistake_count: 0 }),
  });
  await openPage({ plan: "pro", decks: [deck("c", "C")] });
  expect(text()).toContain(t("empty"));
  expect(text()).toContain(t("characters"));
  // 5 mistakes in 4 attempts, 3 of them clean
  expect(text()).toContain(
    t("characterStats", { mistakes: "1.3", accuracy: "75%" }),
  );
  expect(text()).not.toContain("一");
});

test("loads every page of a long history", async () => {
  serve({ card_review_events: reviews("a", Array(2500).fill(3)) });
  await openPage({ plan: "pro", decks: [deck("a", "A")] });
  expect(queries).toHaveLength(3);
  expect(store.getState().analytics.reviewEvents).toHaveLength(2500);
});

test("range switch refetches; an error can be retried", async () => {
  serve({ card_review_events: new Error("offline") });
  await openPage({ plan: "pro", decks: [] });
  expect(text()).toContain(t("error"));

  serve({ card_review_events: reviews("a", [3]) });
  await act(async () => button(i18n.t("common.tryAgain")).click());
  expect(text()).toContain("100%");

  await act(async () => button("7 days").click());
  expect(button("7 days").getAttribute("aria-pressed")).toBe("true");
  expect(store.getState().analytics.days).toBe(7);
  expect(queries).toHaveLength(2);
});

test("a slow, older response does not replace a newer one", async () => {
  await openPage({ plan: "pro", decks: [] });
  const pending = [];
  supabase.from.mockImplementation(() => {
    const builder = {
      range: () => new Promise((resolve) => pending.push(resolve)),
    };
    ["select", "eq", "gte", "order"].forEach((m) => (builder[m] = () => builder));
    return builder;
  });
  await act(async () => store.dispatch(setDays(90)));
  await act(async () => store.dispatch(setDays(7)));
  await act(async () => pending[1]({ data: reviews("a", [3]), error: null }));
  await act(async () => pending[0]({ data: reviews("a", [1, 1]), error: null }));
  expect(store.getState().analytics.reviewEvents).toHaveLength(1);
});

test("en and fr have the same activity keys", () => {
  const keys = (o, p = "") =>
    Object.entries(o).flatMap(([k, v]) =>
      typeof v === "object" ? keys(v, `${p}${k}.`) : `${p}${k}`,
    );
  expect(keys(fr).sort()).toEqual(keys(en).sort());
});
