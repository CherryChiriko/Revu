import React from "react";
import { createRoot } from "react-dom/client";
import { act } from "react-dom/test-utils";
import { Capacitor } from "@capacitor/core";
import { TextToSpeech } from "@capacitor-community/text-to-speech";
import { supabase } from "../utils/supabaseClient";
import { preloadCardAudio, useCardAudio } from "./useCardAudio";

jest.mock("../utils/supabaseClient", () => ({
  supabase: { functions: { invoke: jest.fn() } },
}));
jest.mock("@capacitor/core", () => ({ Capacitor: { isNativePlatform: jest.fn() } }));
jest.mock("@capacitor-community/text-to-speech", () => ({
  TextToSpeech: { speak: jest.fn(), stop: jest.fn() },
}));
jest.mock("react-redux", () => ({ useSelector: () => true })); // Pro user

global.IS_REACT_ACT_ENVIRONMENT = true;

const renderAudio = async (card) => {
  const audio = {};
  const Probe = ({ autoPlay }) => {
    Object.assign(audio, useCardAudio(card, "English", autoPlay));
    return null;
  };
  const root = createRoot(document.createElement("div"));
  const render = (autoPlay) =>
    act(async () => root.render(<Probe autoPlay={autoPlay} />));
  await render(true);
  return {
    audio,
    play: () => audio.play(),
    render,
    unmount: () => act(async () => root.unmount()),
  };
};

let played;
beforeEach(() => {
  played = [];
  supabase.functions.invoke.mockReset();
  Capacitor.isNativePlatform.mockReturnValue(false);
  TextToSpeech.speak.mockReset();
  TextToSpeech.stop.mockReset().mockResolvedValue();
  global.fetch = jest.fn(() => Promise.resolve());
  global.Audio = function (url) {
    this.play = async () => played.push(url);
    this.pause = () => this.onpause?.();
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

test("stopping or muting ends the playback, and a muted card can still be played", async () => {
  const { audio, render } = await renderAudio({ id: 3, front: "c", audioUrl: "c.mp3" });
  await act(async () => { audio.play(); });
  expect(audio.isPlaying).toBe(true);
  await act(async () => audio.stop());
  expect(audio.isPlaying).toBe(false);

  await act(async () => { audio.play(); });
  expect(audio.isPlaying).toBe(true);
  await render(false);
  expect(audio.isPlaying).toBe(false);

  await act(async () => { audio.play(); });
  expect(audio.isPlaying).toBe(true);
});

test("on Android a card without audio uses the phone's voice, and can be stopped", async () => {
  Capacitor.isNativePlatform.mockReturnValue(true);
  supabase.functions.invoke.mockRejectedValue(new Error("no tts function"));
  TextToSpeech.speak.mockReturnValue(new Promise(() => {})); // as the plugin does when interrupted
  const { audio } = await renderAudio({ id: 4, front: "hello" });

  let finished = false;
  await act(async () => { audio.play().then(() => (finished = true)); });
  expect(TextToSpeech.speak).toHaveBeenCalledWith({ text: "hello", lang: "en-US" });
  expect(audio.isPlaying).toBe(true);

  await act(async () => audio.stop());
  expect(TextToSpeech.stop).toHaveBeenCalledTimes(1);
  expect(audio.isPlaying).toBe(false);
  expect(finished).toBe(true);
});

test("a phone without a voice for the language does not leave the card playing", async () => {
  Capacitor.isNativePlatform.mockReturnValue(true);
  supabase.functions.invoke.mockRejectedValue(new Error("no tts function"));
  TextToSpeech.speak.mockRejectedValue(new Error("This language is not supported."));
  const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
  const { audio } = await renderAudio({ id: 5, front: "hola" });
  await act(async () => audio.play());
  expect(audio.isPlaying).toBe(false);
  warn.mockRestore();
});
