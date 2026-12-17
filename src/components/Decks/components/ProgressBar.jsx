// src/components/Study/components/Card/ProgressBar.jsx
import React from "react";
import { STATUS_COLOR } from "../../../utils/constants";
import { SegmentedBar } from "../../General/ui/SegmentedBar";
import { useTranslation } from "react-i18next";

export const ProgressBar = ({
  counts = {},
  cards_count = 0,
  activeTheme,
  compact = false,
}) => {
  const { t } = useTranslation();
  const { suspended = 0, waiting = 0, due = 0, new: newCards = 0 } = counts;

  const getStatusBackground = (status) => {
    const themeKey = STATUS_COLOR[status];
    return activeTheme?.background?.[themeKey] || activeTheme.background.canvas;
  };

  const segments = [
    {
      key: "due",
      label: t("statusLabel.due"),
      legend: t("status.due", { count: due }),
      count: due,
      colorClass: getStatusBackground("due"),
    },
    {
      key: "waiting",
      label: t("statusLabel.waiting"),
      legend: t("status.waiting", { count: waiting }),
      count: waiting,
      colorClass: getStatusBackground("waiting"),
    },
    {
      key: "new",
      label: t("statusLabel.new"),
      legend: t("status.new", { count: newCards }),
      count: newCards,
      colorClass: getStatusBackground("new"),
    },
    {
      key: "suspended",
      label: t("statusLabel.suspended"),
      legend: t("status.suspended", { count: suspended }),
      count: suspended,
      colorClass: getStatusBackground("suspended"),
    },
  ];

  return (
    <SegmentedBar
      segments={segments}
      total={cards_count}
      activeTheme={activeTheme}
      compact={compact}
    />
  );
};

export default ProgressBar;
