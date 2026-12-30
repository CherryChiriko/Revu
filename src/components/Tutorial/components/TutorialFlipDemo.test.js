import { fireEvent, render, screen } from "@testing-library/react";
import { TutorialAnswerModeDemo } from "./TutorialFlipDemo";

const mockT = (key) => key;
jest.mock("react-i18next", () => ({
  ...jest.requireActual("react-i18next"),
  useTranslation: () => ({ t: mockT }),
}));
jest.mock("../../../hooks/useCardAudio", () => ({ useCardAudio: () => ({}) }));
jest.mock("../../Decks/components/DeckActions", () => ({
  ANSWER_MODE_BUTTONS: [["flip", { iconName: "x", icon: [1, 1, [], "", ""] }], ["quiz", { iconName: "x", icon: [1, 1, [], "", ""] }]],
}));

test("the quiz demo offers its answers as text", () => {
  const theme = { text: {}, button: {}, background: {}, border: {} };
  render(<TutorialAnswerModeDemo activeTheme={theme} />);
  fireEvent.click(screen.getByTitle("decks.answerModes.quiz"));
  for (const answer of ["Hello", "Thank you", "Goodbye", "Yes"])
    expect(screen.getByRole("button", { name: answer })).toBeTruthy();
});
