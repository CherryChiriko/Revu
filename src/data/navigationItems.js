import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHouse,
  faGear,
  faBook,
  faChartLine,
} from "@fortawesome/free-solid-svg-icons";

import { TbCardsFilled } from "react-icons/tb";

const navigationItems = [
  {
    id: "dashboard",
    labelKey: "nav.dashboard",
    icon: <FontAwesomeIcon icon={faHouse} />,
    path: "/",
  },
  {
    id: "decks",
    labelKey: "nav.decks",
    icon: <TbCardsFilled />,
    path: "/decks",
  },
  {
    id: "study",
    labelKey: "nav.study",
    icon: <FontAwesomeIcon icon={faBook} />,
    path: "/study",
  },
  {
    id: "activity",
    labelKey: "nav.activity",
    icon: <FontAwesomeIcon icon={faChartLine} />,
    path: "/activity",
  },
  {
    id: "settings",
    labelKey: "nav.settings",
    icon: <FontAwesomeIcon icon={faGear} />,
    path: "/settings",
  },
];

export default navigationItems;
