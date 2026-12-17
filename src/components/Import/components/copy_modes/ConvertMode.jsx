import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronDown,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { C_FIELDS } from "../../hooks/useQuickCreate";
import { selectCls } from "../../../General/ui/FormField";
import { useTranslation } from "react-i18next";

export function ConvertMode({ logic, activeTheme }) {
  const { t } = useTranslation();
  const hasConflict = logic.frontField === logic.backField;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <p
        className={`text-sm sm:text-xs font-semibold uppercase tracking-wider ${activeTheme.text.muted}`}
      >
        {t("import.convert.title")}
      </p>
      <span className={`text-sm sm:text-xs ${activeTheme.text.muted} mb-2`}>
        {t("import.convert.body")}
      </span>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="convert-front"
            className={`text-xs sm:text-[10px] font-bold uppercase tracking-wider ${activeTheme.text.muted}`}
          >
            {t("cardInfo.front")}
          </label>
          <div className="relative w-full">
            <select
              id="convert-front"
              value={logic.frontField}
              onChange={(e) => logic.setFrontField(e.target.value)}
              className={`${selectCls(activeTheme)} ${
                hasConflict ? activeTheme.ring.error : ""
              } text-base`}
            >
              {C_FIELDS.map((f) => (
                <option key={f.value} value={f.value}>
                  {t(f.label)}
                </option>
              ))}
            </select>
            <div
              className={`absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${activeTheme.text.muted}`}
            >
              <FontAwesomeIcon icon={faChevronDown} className="w-3 h-3" />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="convert-back"
            className={`text-xs sm:text-[10px] font-bold uppercase tracking-wider ${activeTheme.text.muted}`}
          >
            {t("import.back")}
          </label>
          <div className="relative w-full">
            <select
              id="convert-back"
              value={logic.backField}
              onChange={(e) => logic.setBackField(e.target.value)}
              className={`${selectCls(activeTheme)} ${
                hasConflict ? activeTheme.ring.error : ""
              } text-base`}
            >
              {C_FIELDS.map((f) => (
                <option key={f.value} value={f.value}>
                  {t(f.label)}
                </option>
              ))}
            </select>
            <div
              className={`absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${activeTheme.text.muted}`}
            >
              <FontAwesomeIcon icon={faChevronDown} className="w-3 h-3" />
            </div>
          </div>
        </div>
      </div>

      {hasConflict && (
        <div className={`${activeTheme.text.danger} flex flex-row gap-2 mt-2`}>
          <FontAwesomeIcon
            icon={faTriangleExclamation}
            className="mt-0.5 shrink-0"
          />
          <span className="text-sm sm:text-[11px] mt-1 font-medium">
            {t("import.convert.mustDiffer")}
          </span>
        </div>
      )}
    </div>
  );
}
