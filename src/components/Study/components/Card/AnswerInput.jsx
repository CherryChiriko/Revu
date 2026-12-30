// src/components/Study/components/Card/AnswerInput.jsx
// Front-of-card question + answer area for the freehand / text / quiz answer modes.
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

const bodyCls = (isDemo) =>
  `flex-1 min-h-0 w-full flex flex-col items-center overflow-y-auto ${
    isDemo ? "gap-1 pt-1" : "gap-3 pt-4"
  }`;

// Same row, height and button shape as RatingButtons on the back of the card,
// so the thumb stays in place from "Check" to the rating.
const Controls = ({ isDemo, children }) => (
  <div
    className={`shrink-0 w-full flex items-center justify-center h-12 md:h-14 pt-2 ${
      isDemo ? "gap-1 px-2 pb-2" : "gap-1.5 md:gap-3 px-1 md:px-2"
    }`}
  >
    {children}
  </div>
);

function FreehandPad({ activeTheme, onSubmit, btnCls, isDemo, children }) {
  const { t } = useTranslation();
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    const c = canvasRef.current;
    const ratio = window.devicePixelRatio || 1;
    c.width = c.clientWidth * ratio;
    c.height = c.clientHeight * ratio;
    const ctx = c.getContext("2d");
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 3;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.strokeStyle = getComputedStyle(c).color;
  }, []);

  const point = (e) => {
    const r = canvasRef.current.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const down = (e) => {
    canvasRef.current.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const ctx = canvasRef.current.getContext("2d");
    ctx.beginPath();
    ctx.moveTo(...point(e));
  };
  const move = (e) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    ctx.lineTo(...point(e));
    ctx.stroke();
  };
  const up = () => (drawingRef.current = false);
  const clear = () => {
    const c = canvasRef.current;
    c.getContext("2d").clearRect(0, 0, c.width, c.height);
  };

  return (
    <div className="w-full flex flex-col flex-1 min-h-0">
      <div className={bodyCls(isDemo)}>
        {children}
        <canvas
          ref={canvasRef}
          aria-label={t("study.answer.drawLabel")}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          className={`w-full flex-1 ${
            isDemo ? "min-h-[40px]" : "min-h-[96px]"
          } rounded-xl border-2 border-dashed touch-none ${
            activeTheme.border?.secondary || "border-gray-300"
          } ${activeTheme.text.primary}`}
        />
      </div>
      <Controls isDemo={isDemo}>
        <button
          type="button"
          onClick={clear}
          className={`${btnCls} ${activeTheme.button.secondary} ${activeTheme.text.secondary}`}
        >
          {t("study.answer.clear")}
        </button>
        <button
          type="button"
          onClick={() => onSubmit(canvasRef.current.toDataURL())}
          className={`${btnCls} ${activeTheme.button.primary} ${activeTheme.text.activeButton}`}
        >
          {t("study.answer.check")}
        </button>
      </Controls>
    </div>
  );
}

// `children` is the question, shown above the answer area.
export default function AnswerInput({
  mode,
  choices,
  activeTheme,
  onSubmit,
  isDemo = false,
  children,
}) {
  const { t } = useTranslation();
  const [text, setText] = useState("");
  const btnCls = `flex-1 flex items-center justify-center rounded-lg font-semibold shadow-md active:scale-95 transition-all ${
    isDemo
      ? "px-1 py-1.5 text-[10px]"
      : "py-2.5 text-xs md:px-4 md:py-3 md:text-base"
  }`;

  if (mode === "freehand")
    return (
      <FreehandPad
        activeTheme={activeTheme}
        onSubmit={onSubmit}
        btnCls={btnCls}
        isDemo={isDemo}
      >
        {children}
      </FreehandPad>
    );

  if (mode === "text")
    return (
      <form
        className="w-full flex-1 min-h-0 flex flex-col"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(text);
        }}
      >
        <div className={bodyCls(isDemo)}>
          <div
            className={`w-full my-auto flex flex-col ${
              isDemo ? "gap-1" : "gap-5 md:gap-6"
            }`}
          >
            {children}
            <input
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t("study.answer.typePlaceholder")}
              aria-label={t("study.answer.yours")}
              autoComplete="off"
              autoCapitalize="off"
              enterKeyHint="done"
              className={`w-full rounded-xl px-3 ${
                isDemo ? "py-1" : "py-3"
              } text-base text-center border ${
                activeTheme.border?.secondary || "border-gray-300"
              } ${activeTheme.background.canvas || ""} ${
                activeTheme.text.primary
              } focus:outline-none focus:ring-2 focus:ring-inset focus:ring-sky-500`}
            />
          </div>
        </div>
        <Controls isDemo={isDemo}>
          <button
            type="submit"
            className={`${btnCls} ${activeTheme.button.primary} ${activeTheme.text.activeButton}`}
          >
            {t("study.answer.check")}
          </button>
        </Controls>
      </form>
    );

  // quiz
  return (
    <div className="w-full flex-1 min-h-0 flex flex-col">
      <div className={bodyCls(isDemo)}>
        <div className={`w-full my-auto flex flex-col ${isDemo ? "gap-2" : "gap-3"}`}>
          {children}
          <div className={`w-full grid gap-2 ${isDemo ? "grid-cols-2" : "grid-cols-1 md:grid-cols-2"}`}>
            {choices.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onSubmit(c)}
                className={`rounded-xl px-3 ${
                  isDemo ? "py-1.5 text-xs" : "py-2 text-sm md:text-base"
                } font-semibold border break-words ${
                  activeTheme.border?.secondary || "border-gray-300"
                } ${
                  activeTheme.text.primary
                } hover:shadow-md active:scale-[0.98] transition`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>
      {!isDemo && <Controls />}
    </div>
  );
}
