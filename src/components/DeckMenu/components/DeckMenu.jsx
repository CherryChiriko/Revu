// src/components/DeckMenu/components/DeckMenu.jsx
import React from "react";
import Menu from "../../General/ui/Menu";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEllipsisVertical,
  faPen,
  faTrash,
  faCheck,
  faVolumeHigh,
  faVolumeXmark,
} from "@fortawesome/free-solid-svg-icons";
import { useTranslation } from "react-i18next";
import { useDeckAutoPlay } from "../../../hooks/useDeckAutoPlay";
import {
  ANSWER_MODE_BUTTONS,
  useAnswerMode,
} from "../../Decks/components/DeckActions";

export function DeckMenu({
  deck,
  activeTheme,
  onEdit,
  onDelete,
  compact = false,
}) {
  const { t } = useTranslation();
  const [answerMode, selectAnswerMode] = useAnswerMode(deck);
  const [autoPlay, toggleAutoPlay] = useDeckAutoPlay(deck);
  const iconClass = compact ? "w-2.5 h-2.5" : "w-3 h-3";
  const textClass = `leading-none ${compact ? "text-[11px]" : "text-xs"}`;
  return (
    <Menu>
      <Menu.Trigger>
        <button
          className={`flex items-center justify-center rounded transition-all active:scale-90 ${activeTheme.text.secondary} ${
            compact ? "w-5 h-5" : "w-7 h-7"
          } hover:bg-black/5 dark:hover:bg-white/10`}
          aria-label={t("deckMenu.label")}
        >
          <FontAwesomeIcon
            icon={faEllipsisVertical}
            className={compact ? "w-2.5 h-2.5" : "w-3 h-3"}
          />
        </button>
      </Menu.Trigger>

      <Menu.Items
        activeTheme={activeTheme}
        width={compact ? "w-36" : "w-40"}
        className="py-0.5"
      >
        {deck && deck.study_mode !== "C" &&
          ANSWER_MODE_BUTTONS.map(([type, icon], i) => (
            <Menu.Item
              key={type}
              action={(e) => selectAnswerMode(e, type)}
              activeTheme={activeTheme}
              divider={i === ANSWER_MODE_BUTTONS.length - 1}
            >
              <FontAwesomeIcon
                icon={icon}
                className={`${iconClass} ${activeTheme.text.secondary}`}
              />
              <span className={`${textClass} flex-1`}>
                {t(`decks.answerModes.short.${type}`)}
              </span>
              {answerMode === type && (
                <FontAwesomeIcon
                  icon={faCheck}
                  className={iconClass}
                  aria-label={t("decks.answerModes.label")}
                />
              )}
            </Menu.Item>
          ))}
        {deck && (
          <Menu.Item action={toggleAutoPlay} activeTheme={activeTheme} divider>
            <FontAwesomeIcon
              icon={autoPlay ? faVolumeXmark : faVolumeHigh}
              className={`${iconClass} ${activeTheme.text.secondary}`}
            />
            <span className={textClass}>
              {t(autoPlay ? "deckMenu.mute" : "deckMenu.unmute")}
            </span>
          </Menu.Item>
        )}
        <Menu.Item
          action={onEdit}
          activeTheme={activeTheme}
          divider
          className="py-1 px-2 min-h-0"
        >
          <FontAwesomeIcon
            icon={faPen}
            className={`${compact ? "w-2.5 h-2.5" : "w-3 h-3"} ${activeTheme.text.secondary}`}
          />
          <span
            className={`leading-none ${compact ? "text-[11px]" : "text-xs"}`}
          >
            {t("common.edit")}
          </span>
        </Menu.Item>

        <Menu.Item
          action={onDelete}
          danger
          activeTheme={activeTheme}
          className="py-1 px-2 min-h-0"
        >
          <FontAwesomeIcon
            icon={faTrash}
            className={compact ? "w-2.5 h-2.5" : "w-3 h-3"}
          />
          <span
            className={`leading-none ${compact ? "text-[11px]" : "text-xs"}`}
          >
            {t("common.delete")}
          </span>
        </Menu.Item>
      </Menu.Items>
    </Menu>
  );
}
