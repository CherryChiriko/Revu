// constants/decks_steps.js
import {
  faAddressCard,
  faPlus,
  faThLarge,
  faUpload,
  faLayerGroup,
  faArrowsLeftRight,
  faCircleQuestion,
  faSort,
} from "@fortawesome/free-solid-svg-icons";

export const DECK_DETAILS_TOUR_STEPS = [
  {
    target: "filter",
    icon: faSort,
    title: "tour.details.s0.title",
    body: "tour.details.s0.body",
  },
  {
    target: "help",
    icon: faCircleQuestion,
    title: "tour.details.s1.title",
    body: "tour.details.s1.body",
  },
  {
    target: "add",
    icon: faPlus,
    title: "tour.details.s2.title",
    body: "tour.details.s2.body",
  },
  {
    target: "card",
    icon: faAddressCard,
    title: "tour.details.s3.title",
    body: "tour.details.s3.body",
  },
];
