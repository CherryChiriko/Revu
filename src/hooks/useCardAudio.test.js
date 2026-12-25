import React from "react";
import { createRoot } from "react-dom/client";
import { act } from "react-dom/test-utils";
import { supabase } from "../utils/supabaseClient";
import { preloadCardAudio, useCardAudio } from "./useCardAudio";

jest.mock("../utils/supabaseClient", () => ({
  supabase: { functions: { invoke: jest.fn() } },
}));
jest.mock("react-redux", () => ({ useSelector: () => true })); // Pro user

global.IS_REACT_ACT_ENVIRONMENT = true;

const renderAudio = async (card) => {
  let play;
  const Probe = () => {
    play = useCardAudio(card, "English");
    return null;
  };
  const root = createRoot(document.createElement("div"));
  await act(async () => root.render(<Probe />));
  return { play, unmount: () => act(async () => root.unmount()) };
};

let played;
beforeEach(() => {
  played = [];
  supabase.functions.invoke.mockReset();
  global.fetch = jest.fn(() => Promise.resolve());
  global.Audio = function (url) {
    this.play = async () => played.push(url);
    this.pause = () => {};
  };
});

test("preload fetches the recording, or the neural voice once for preload and play", async () => {
  await preloadCardAudio({ front: "a", audioUrl: "rec.mp3" }, "English", true);
  expect(supabase.functions.invoke).not.toHaveBeenCalled();
  expect(global.fetch).toHaveBeenLastCalledWith("rec.mp3", { mode: "no-cors" });

  supabase.functions.invoke.mockResolvedValue({ data: { url: "b.mp3" } });
  const card = { id: 1, front: "b" };
  await preloadCardAudio(card, "English", true);
  expect(global.fetch).toHaveBeenLastCalledWith("b.mp3", { mode: "no-cors" });
  const { play } = await renderAudio(card);
  await act(async () => { play(); });
  expect(played).toEqual(["b.mp3"]);
  expect(supabase.functions.invoke).toHaveBeenCalledTimes(1);
});

test("audio that resolves after the card is gone is not played", async () => {
  let resolve;
  supabase.functions.invoke.mockReturnValue(new Promise((r) => (resolve = r)));
  const { play, unmount } = await renderAudio({ id: 2, front: "late" });
  play();
  await unmount();
  resolve({ data: { url: "late.mp3" } });
  await new Promise((r) => setTimeout(r));
  expect(played).toEqual([]);
});
