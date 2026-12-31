import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import Menu from "./Menu";

const part = new Proxy({}, { get: () => "" });
const theme = { background: part, border: part, text: part, link: part };

// The page is 768px high in tests; the menu is given a height of 300px.
const openAt = (top) => {
  jest
    .spyOn(HTMLElement.prototype, "getBoundingClientRect")
    .mockImplementation(function () {
      return this.className.includes("fixed")
        ? { height: 300 }
        : { top, bottom: top + 28, right: 100, height: 28 };
    });
  render(
    <Menu>
      <Menu.Trigger><button>open</button></Menu.Trigger>
      <Menu.Items activeTheme={theme}>
        <Menu.Item activeTheme={theme}>Delete</Menu.Item>
      </Menu.Items>
    </Menu>,
  );
  fireEvent.click(screen.getByText("open"));
  return screen.getByText("Delete").parentElement;
};

afterEach(() => jest.restoreAllMocks());

test("opens below the button when there is room", () => {
  expect(openAt(100).style.top).toBe("136px");
});

test("opens above the button near the bottom of the screen", () => {
  expect(openAt(600).style.top).toBe("292px");
});

test("stays on screen when it fits neither below nor above", () => {
  window.innerHeight = 400;
  expect(openAt(200).style.top).toBe("92px");
  window.innerHeight = 768;
});

test("scrolling the page closes it, scrolling the menu itself doesn't", () => {
  const menu = openAt(100);
  fireEvent.scroll(menu);
  expect(screen.queryByText("Delete")).not.toBeNull();
  fireEvent.scroll(document);
  expect(screen.queryByText("Delete")).toBeNull();
});
