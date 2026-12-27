import React, { useLayoutEffect, useRef, useState } from "react";
import { useHanziWriter } from "../../hooks/useHanziWriter";
import { useTranslation } from "react-i18next";

const DEMO_SIZE = 150;
const MAX_SIZE = 380;

// The writer needs its size when it is created, so this is only mounted once the size is known.
const WriterBox = ({
  size,
  character,
  language,
  displayState,
  onQuizComplete,
  activeTheme,
  strokeColor,
  revealed,
  strokeAnimationSpeed = 1,
}) => {
  const { t } = useTranslation();

  const { containerRef } = useHanziWriter({
    character,
    language,
    displayState,
    onQuizComplete,
    activeTheme,
    strokeColor,
    revealed,
    strokeAnimationSpeed,
    width: size,
    height: size,
  });

  const bgColor = activeTheme?.background?.canvas ?? "bg-white";
  const borderColor = activeTheme?.isDark
    ? activeTheme?.border?.muted ?? "border-gray-700"
    : activeTheme?.border?.card ?? "border-gray-200";
  const guide = activeTheme?.isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";

  return (
    <div
      className={`${bgColor} border-2 ${borderColor} rounded-2xl shadow-inner relative shrink-0 overflow-hidden transition-all duration-300`}
      style={{ width: `${size}px`, height: `${size}px` }}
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
  );
};

const HanziCanvas = ({ variant = "standard", ...props }) => {
  const isDemo = variant === "demo";
  const wrapperRef = useRef(null);
  const [layout, setLayout] = useState(isDemo ? { size: DEMO_SIZE } : null);

  // Fill the space the card leaves. On phones, also centre the square on the
  // screen rather than in that space, which sits low because of the headers.
  useLayoutEffect(() => {
    if (isDemo) return;
    const { width, height, top } = wrapperRef.current.getBoundingClientRect();
    const size = Math.floor(Math.min(width, height, MAX_SIZE));
    const centred = window.innerHeight / 2 - size / 2 - top;
    setLayout({
      size,
      marginTop:
        window.innerWidth < 768
          ? Math.max(0, Math.min(centred, height - size))
          : undefined,
    });
  }, [isDemo]);

  return (
    <div
      ref={wrapperRef}
      className={`flex flex-col items-center h-full w-full min-h-0 ${
        layout?.marginTop === undefined ? "justify-center" : "justify-start"
      }`}
    >
      {layout && (
        <div style={{ marginTop: layout.marginTop }}>
          <WriterBox size={layout.size} {...props} />
        </div>
      )}
    </div>
  );
};

export default React.memo(HanziCanvas);
