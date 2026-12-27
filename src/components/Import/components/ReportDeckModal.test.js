import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import ReportDeckModal from "./ReportDeckModal";
import { supabase } from "../../../utils/supabaseClient";

const mockT = (key) => key;
jest.mock("react-i18next", () => ({ useTranslation: () => ({ t: mockT }) }));
jest.mock("../../../utils/supabaseClient", () => ({ supabase: { from: jest.fn() } }));

const part = new Proxy({}, { get: () => "" });
const theme = { background: part, border: part, text: part, button: part, link: part, ring: part };

test("a report needs a reason, and is only confirmed once it is saved", async () => {
  const upsert = jest.fn().mockResolvedValueOnce({ error: new Error("offline") }).mockResolvedValue({ error: null });
  supabase.from.mockReturnValue({ upsert });
  jest.spyOn(console, "error").mockImplementation(() => {});
  const onSent = jest.fn();
  render(<ReportDeckModal deckId="d" publisherId="p" userId="u" activeTheme={theme} onClose={() => {}} onSent={onSent} />);
  const send = screen.getByText("import.report.send");
  expect(send.disabled).toBe(true);

  fireEvent.change(screen.getByLabelText(/import.report.reason/), { target: { value: " spam " } });
  fireEvent.click(screen.getByRole("checkbox"));
  await act(async () => fireEvent.click(send));
  expect(onSent).not.toHaveBeenCalled();
  screen.getByText("import.report.failed");

  await act(async () => fireEvent.click(send));
  expect(upsert).toHaveBeenLastCalledWith({
    user_id: "u", deck_id: "d", publisher_id: "p", reason: "spam", hide_publisher: true,
  });
  expect(onSent).toHaveBeenCalledWith(true);
});
