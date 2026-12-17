// constants/decks_steps.js
import {
  faSearch,
  faSort,
  faThLarge,
  faUpload,
  faLayerGroup,
  faArrowsLeftRight,
  faCircleQuestion,
} from "@fortawesome/free-solid-svg-icons";

export const DECK_TOUR_STEPS = [
  {
    target: "search",
    icon: faSearch,
    title: "tour.decks.s0.title",
    body: "tour.decks.s0.body",
  },
  {
    target: "sort",
    icon: faSort,
    title: "tour.decks.s1.title",
    body: "tour.decks.s1.body",
  },
  {
    target: "view",
    icon: faThLarge,
    title: "tour.decks.s2.title",
    body: "tour.decks.s2.body",
  },
  {
    target: "import",
    icon: faUpload,
    title: "tour.decks.s3.title",
    body: "tour.decks.s3.body",
  },
  {
    target: "create",
    icon: faLayerGroup,
    title: "tour.decks.s4.title",
    body: "tour.decks.s4.body",
  },
  {
    target: "help",
    icon: faCircleQuestion,
    title: "tour.decks.s5.title",
    body: "tour.decks.s5.body",
  },
  {
    target: "decks",
    icon: faArrowsLeftRight,
    title: "tour.decks.s6.title",
    body: "tour.decks.s6.body",
  },
];
