import fs from "fs";
import * as XLSX from "xlsx";
import { act, renderHook } from "@testing-library/react";
import { useImportLogic } from "./useImportLogic";

const mockT = (key) => key;
let mockDecks = [];
jest.mock("react-i18next", () => ({
  ...jest.requireActual("react-i18next"),
  useTranslation: () => ({ t: mockT }),
}));
jest.mock("react-redux", () => ({
  useDispatch: () => jest.fn(),
  useSelector: (select) => select(),
}));
jest.mock("../../../slices/deckSlice", () => ({
  fetchDecks: jest.fn(),
  selectDecks: () => mockDecks,
}));
jest.mock("../../../slices/userSlice", () => {
  const profile = { id: "demo-user" };
  return { recordImportedCards: jest.fn(), selectUserProfile: () => profile };
});
jest.mock("../../../utils/supabaseClient", () => ({ supabase: {} }));

const importRows = async (csv, setup) => {
  const { result } = renderHook(() => useImportLogic());
  act(() => setup(result.current));
  const file = new File([csv], "cards.csv", { type: "text/csv" });
  await act(async () => {
    result.current.handleFileUpload({ target: { files: [file] } });
    await new Promise((r) => setTimeout(r, 100));
  });
  act(() =>
    result.current.setMappedColumns({ front: "Character", back: "Meaning", reading: "Reading" }),
  );
  return result;
};

test("a language chosen after mapping still gives the cards their readings", async () => {
  const result = await importRows("Character,Meaning,Reading\n你好,hello,\n", (l) =>
    l.setSelectedStudyType(2),
  );
  act(() => result.current.setDeckSettings({ name: "x", language: "Chinese" }));
  expect(result.current.allCards[0]).toMatchObject({ reading: "nǐ hǎo", tones: [3, 3] });
});

test("adding to an existing deck uses that deck's language", async () => {
  mockDecks = [{ id: "d1", language: "Japanese", study_mode: "C" }];
  const result = await importRows("Character,Meaning,Reading\n日本,Japan,nihon\n", (l) => {
    l.setImportMode("existing");
    l.setTargetDeckId("d1");
  });
  expect(result.current.allCards[0]).toMatchObject({ reading: "にほん", tones: null });
});

test.each([1, 2])("the template for card type %i exists", (type) => {
  const { result } = renderHook(() => useImportLogic());
  act(() => result.current.setSelectedStudyType(type));
  let href;
  const click = jest
    .spyOn(HTMLAnchorElement.prototype, "click")
    .mockImplementation(function () { href = this.getAttribute("href"); });
  result.current.downloadTemplate();
  click.mockRestore();
  const book = XLSX.read(fs.readFileSync(`public${href}`), { type: "buffer" });
  const [headers] = XLSX.utils.sheet_to_json(book.Sheets[book.SheetNames[0]], { header: 1 });
  expect(headers).toEqual(
    type === 1
      ? ["Front", "Back", "Audio URL"]
      : ["Character", "Meaning", "Reading", "Audio URL"],
  );
});
