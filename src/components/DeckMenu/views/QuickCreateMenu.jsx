import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSquarePlus,
  faCopy,
  faChevronDown,
} from "@fortawesome/free-solid-svg-icons";
import Menu from "../../General/ui/Menu";
import { useTranslation } from "react-i18next";

export default function QuickCreateMenu({
  onNewDeck,
  onCloneDeck,
  activeTheme,
  triggerIcon,
  triggerLabel,
  className,
}) {
  const { t } = useTranslation();
  const hasCustomTrigger = Boolean(triggerIcon);

  return (
    <Menu>
      <Menu.Trigger>
        {(isOpen) => (
          <button
            className={
              className ||
              `inline-flex items-center justify-center gap-2 font-semibold py-2 px-3 rounded-xl text-sm  md:text-base transition-all active:scale-95 ${activeTheme.button.accent2}`
            }
          >
            {hasCustomTrigger && (
              <FontAwesomeIcon
                icon={triggerIcon}
                className="w-4 h-4 shrink-0"
              />
            )}
            <span>{triggerLabel ?? "Quick Create"}</span>
            <FontAwesomeIcon
              icon={faChevronDown}
              className={`w-3 h-3 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
            />
          </button>
        )}
      </Menu.Trigger>

      <Menu.Items activeTheme={activeTheme} width="w-56 md:w-64">
        <Menu.Item action={onNewDeck} activeTheme={activeTheme} divider>
          <div
            className={`w-8 h-8 rounded-lg ${activeTheme.background.track} flex items-center justify-center shrink-0`}
          >
            <FontAwesomeIcon icon={faSquarePlus} className="w-4 h-4" />
          </div>
          <div className="flex flex-col text-left">
            <span className="font-semibold text-sm leading-tight">
              {t("deckMenu.newDeck")}
            </span>
            <span
              className={`text-xs mt-0.5 leading-snug ${activeTheme.text.muted}`}
            >
              {t("deckMenu.newDeckHint")}
            </span>
          </div>
        </Menu.Item>

        <Menu.Item action={onCloneDeck} activeTheme={activeTheme}>
          <div
            className={`w-8 h-8 rounded-lg ${activeTheme.background.track} flex items-center justify-center shrink-0`}
          >
            <FontAwesomeIcon icon={faCopy} className="w-3.5 h-3.5" />
          </div>
          <div className="flex flex-col text-left">
            <span className="font-semibold text-sm leading-tight">
              {t("deckMenu.fromDeck")}
            </span>
            <span
              className={`text-xs mt-0.5 leading-snug ${activeTheme.text.muted}`}
            >
              {t("deckMenu.fromDeckHint")}
            </span>
          </div>
        </Menu.Item>
      </Menu.Items>
    </Menu>
  );
}
