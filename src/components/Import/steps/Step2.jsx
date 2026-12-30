import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUpload,
  faExclamationCircle,
  faDownload,
  faArrowRight,
  faArrowLeft,
  faCheckCircle,
  faFileExcel,
} from "@fortawesome/free-solid-svg-icons";
import { useTranslation } from "react-i18next";

const Step2 = ({ activeTheme, logic, onNext, onBack }) => {
  const { t } = useTranslation();
  const Format = () => {
    const type =
      logic.importMode === "existing"
        ? logic.existingStudyType
        : logic.selectedStudyType;
    switch (type) {
      case 1:
        return (
          <div className={`text-sm ${activeTheme.text.muted} space-y-1`}>
            <p>
              • <strong>{t("cardInfo.front")}</strong>:{" "}
              {t("import.format.front")}
            </p>
            <p>
              • <strong>{t("import.back")}</strong>: {t("import.format.back")}
            </p>
          </div>
        );
      case 2:
        return (
          <div className={`text-sm ${activeTheme.text.muted} space-y-1`}>
            <p>
              • <strong>{t("addCard.character")}</strong>:{" "}
              {t("import.format.character")}
            </p>
            <p>
              • <strong>{t("addCard.meaning")}</strong>:{" "}
              {t("import.format.back")}
            </p>
            <p>
              • <strong>{t("import.format.readingLabel")}</strong>:{" "}
              {t("import.format.reading")}
            </p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="mb-2">
        <h2
          className={`text-xl sm:text-2xl font-bold flex items-center gap-2 ${activeTheme.text.primary}`}
        >
          <FontAwesomeIcon icon={faFileExcel} className="w-5 h-5" />
          {t("import.step2.title")}
        </h2>
        <p className={`${activeTheme.text.secondary} text-sm mt-2`}>
          {t("import.step2.body")}
        </p>
      </div>

      {/* File Upload */}
      <div
        onDragOver={logic.handleDragOver}
        onDragLeave={logic.handleDragLeave}
        onDrop={logic.handleDrop}
        className={`
          relative border-2 border-dashed rounded-xl p-8 sm:p-12 text-center transition-all duration-300 ${
            activeTheme.border.card
          }
          ${
            logic.isDragging
              ? ` bg-blue-50/10 scale-[1.01] shadow-inner`
              : ` hover:border-blue-400`
          }
          ${logic.uploadError ? "border-red-500 bg-red-50/5" : ""}
        `}
      >
        {logic.isDragging && (
          <div className="absolute inset-0 bg-blue-500/5 rounded-xl pointer-events-none flex items-center justify-center">
            <div
              className={`text-lg font-bold ${activeTheme.text.primary} animate-bounce`}
            >
              {t("import.step2.drop")}
            </div>
          </div>
        )}

        <div
          className={`space-y-4 flex flex-col items-center transition-opacity ${
            logic.isDragging ? "opacity-20" : "opacity-100"
          }`}
        >
          <FontAwesomeIcon
            icon={
              logic.selectedFile && !logic.uploadError
                ? faCheckCircle
                : faUpload
            }
            className={`w-14 h-14 sm:w-16 sm:h-16 mx-auto transition-transform duration-300 ${
              logic.isDragging ? "scale-110" : ""
            } 
        ${logic.uploadError ? "text-red-500" : activeTheme.text.primary}`}
          />

          <div>
            <h3
              className={`text-lg sm:text-xl font-semibold mb-2 ${activeTheme.text.primary}`}
            >
              {logic.selectedFile && !logic.uploadError
                ? t("import.step2.ready")
                : t("import.step2.upload")}
            </h3>
            {(!logic.selectedFile || logic.uploadError) && (
              <p
                className={`${activeTheme.text.muted} max-w-xs mx-auto text-sm`}
              >
                {t("import.step2.dragHint")}
              </p>
            )}
          </div>

          <div className="flex flex-col items-center gap-4">
            <label
              className={`
                px-6 sm:px-8 py-3 sm:py-2.5 rounded-full font-bold cursor-pointer transition-all min-h-12 sm:min-h-0 flex items-center text-base sm:text-sm
                ${activeTheme.button.primary} ${activeTheme.text.activeButton} 
                hover:shadow-lg active:scale-95
              `}
            >
              {t("import.step2.browse")}
              <input
                type="file"
                className="hidden"
                accept=".csv,.xlsx,.xls"
                onChange={logic.handleFileUpload}
              />
            </label>

            {logic.selectedFile && !logic.uploadError && (
              <div
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${activeTheme.border.default} bg-white/5`}
              >
                <FontAwesomeIcon
                  icon={faFileExcel}
                  className="text-green-500"
                />
                <span
                  className={`text-sm font-medium ${activeTheme.text.primary}`}
                >
                  {logic.selectedFile.name}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Error Message */}
      {logic.uploadError && (
        <div className="flex items-start gap-2 text-red-500 text-sm font-medium mt-2">
          <FontAwesomeIcon
            icon={faExclamationCircle}
            className="shrink-0 mt-0.5"
          />
          <span>{logic.uploadError}</span>
        </div>
      )}

      {/* Header Toggle */}
      <div className="flex items-center justify-center gap-3 py-4">
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={logic.hasHeaders}
            onChange={(e) => logic.setHasHeaders(e.target.checked)}
          />
          <div
            className={`w-11 h-6 bg-gray-600 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600`}
          ></div>
          <span
            className={`ml-3 text-sm font-medium ${activeTheme.text.primary}`}
          >
            {t("import.step2.headers")}
          </span>
        </label>
      </div>

      {/* Template Download */}
      <div
        className={`${activeTheme.text.accent1} p-4 rounded-lg flex items-start sm:items-center space-x-3`}
      >
        <FontAwesomeIcon
          icon={faExclamationCircle}
          className="h-4 w-4 flex-shrink-0 mt-0.5 sm:mt-0"
        />
        <div className="flex-grow flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0 justify-between">
          <span className="text-sm">Need help formatting your data?</span>
          <button
            onClick={logic.downloadTemplate}
            className={`flex items-center px-3 py-2 sm:py-1.5 rounded-md text-sm font-semibold ${activeTheme.button.outline} transition-colors duration-200 min-h-10 sm:min-h-0 active:scale-95`}
          >
            <FontAwesomeIcon icon={faDownload} className="w-4 h-4 mr-2" />
            {t("import.step2.template")}
          </button>
        </div>
      </div>

      {/* Expected Format */}
      <div
        className={`${activeTheme.background.secondary} rounded-lg p-4 border ${activeTheme.border.bottom}`}
      >
        <h4 className={`font-semibold mb-3 ${activeTheme.text.primary}`}>
          {t("import.step2.format")}
        </h4>
        <Format />
      </div>

      <div className="flex flex-col sm:flex-row justify-between gap-3 mt-6">
        <button
          onClick={onBack}
          className={`px-4 py-3.5 sm:py-2 rounded-lg font-semibold min-h-12 sm:min-h-0 text-base sm:text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform`}
        >
          <FontAwesomeIcon icon={faArrowLeft} />
          {t("import.backToType")}
        </button>
        <button
          onClick={onNext}
          disabled={!logic.selectedFile}
          className={`px-4 py-3.5 sm:py-2 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed min-h-12 sm:min-h-0 text-base sm:text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform`}
        >
          {t("import.nextMap")}
          <FontAwesomeIcon icon={faArrowRight} />
        </button>
      </div>
    </div>
  );
};

export default Step2;
