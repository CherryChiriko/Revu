import React, { useEffect, useRef, useState } from "react";
import { useHanziWriter } from "../../hooks/useHanziWriter";
import { useTranslation } from "react-i18next";

const HanziCanvas = ({
  character,
  language,
  displayState,
  onQuizComplete,
  activeTheme,
  strokeColor,
  revealed,
  strokeAnimationSpeed = 1,
  variant = "standard",
}) => {
  const isDemo = variant === "demo";
  const { t } = useTranslation();
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
  const wrapperRef = useRef(null);
  const canvasSize = isDemo ? 150 : isMobile ? 300 : 250;

  const { containerRef } = useHanziWriter({
    character,
    language,
    displayState,
    onQuizComplete,
    activeTheme,
    strokeColor,
    revealed,
    strokeAnimationSpeed,
    width: canvasSize,
    height: canvasSize,
  });

  const bgColor = activeTheme?.background?.canvas ?? "bg-white";
  const borderColor = activeTheme?.isDark
    ? activeTheme?.border?.muted ?? "border-gray-700"
    : activeTheme?.border?.card ?? "border-gray-200";
  const guide = activeTheme?.isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";

  return (
    <div
      ref={wrapperRef}
      className="flex flex-col items-center justify-center h-full w-full min-h-0"
    >
      <div
        className={`${bgColor} border-2 ${borderColor} rounded-2xl shadow-inner relative overflow-hidden transition-all duration-300`}
        style={{ width: `${canvasSize}px`, height: `${canvasSize}px` }}
      >
        {/* 米字格 practice grid, behind the writer */}
        <svg className="absolute inset-0 pointer-events-none" width="100%" height="100%" aria-hidden>
          <g stroke={guide} strokeWidth="1" strokeDasharray="4 4">
            <line x1="50%" y1="0" x2="50%" y2="100%" />
            <line x1="0" y1="50%" x2="100%" y2="50%" />
            <line x1="0" y1="0" x2="100%" y2="100%" />
            <line x1="100%" y1="0" x2="0" y2="100%" />
          </g>
        </svg>
        <div
          ref={containerRef}
          className="absolute inset-0"
          role="region"
          aria-label={t("study.writingCanvas")}
        />
      </div>
    </div>
  );
};

export default React.memo(HanziCanvas);
