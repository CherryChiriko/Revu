import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeadphones, faStop } from "@fortawesome/free-solid-svg-icons";
import { useTranslation } from "react-i18next";

// Headphones: a speaker icon reads as "mute", and a play arrow as "play the stroke animation".
const ListenButton = ({ audio, activeTheme, className = "" }) => {
  const { t } = useTranslation();
  const label = audio.isPlaying ? t("study.stopAudio") : t("study.listen");

  return (
    <button
      type="button"
      onClick={audio.isPlaying ? audio.stop : audio.play}
      aria-label={label}
      className={`inline-flex items-center justify-center gap-2 min-w-[2.5rem] h-10 px-3 rounded-full text-xs font-semibold ${activeTheme.button.secondary} ${activeTheme.text.primary} transition-colors ${className}`}
    >
      <FontAwesomeIcon
        icon={audio.isPlaying ? faStop : faHeadphones}
        className="w-3.5 h-3.5"
      />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
};

export default ListenButton;
