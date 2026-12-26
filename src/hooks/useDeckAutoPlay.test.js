import { useDeckAutoPlay } from "./useDeckAutoPlay";
import { supabase } from "../utils/supabaseClient";

let mockSetting;
const mockDispatch = jest.fn();
jest.mock("../utils/supabaseClient", () => ({ supabase: { from: jest.fn() } }));
jest.mock("../slices/deckSlice", () => ({ updateDeckLocally: (d) => d }));
jest.mock("../slices/settingsSlice", () => ({ selectSettings: "settings" }));
jest.mock("../slices/userSlice", () => ({ selectUserProfile: "profile" }));
jest.mock("react-redux", () => ({
  useDispatch: () => mockDispatch,
  useSelector: (s) => (s === "settings" ? { autoPlayAudio: mockSetting } : { id: "u" }),
}));

test.each([
  // general setting, deck exception, plays?, exception saved by the toggle
  [true, null, true, false],
  [true, undefined, true, false],
  [true, false, false, null],
  [false, null, false, true],
  [false, true, true, null],
])("setting %s, deck %s", async (setting, exception, plays, saved) => {
  mockSetting = setting;
  mockDispatch.mockReset();
  const update = jest.fn(() => ({ eq: async () => ({ error: null }) }));
  supabase.from.mockReturnValue({ update });
  // eslint-disable-next-line react-hooks/rules-of-hooks -- every hook inside is mocked
  const [autoPlay, toggle] = useDeckAutoPlay({ id: "d", auto_play_audio: exception });
  expect(autoPlay).toBe(plays);
  await toggle();
  expect(mockDispatch).toHaveBeenCalledWith({ id: "d", auto_play_audio: saved });
  expect(update).toHaveBeenCalledWith({ auto_play_audio: saved });
});
