// src/components/Study/components/Card/AnswerInput.jsx
// Front-of-card answer area for the freehand / text / quiz answer modes.
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

function FreehandPad({ activeTheme, onSubmit, btnCls }) {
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
    <div className="w-full flex flex-col gap-2 flex-1 min-h-0">
      <canvas
        ref={canvasRef}
        aria-label={t("study.answer.drawLabel")}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className={`w-full flex-1 min-h-[96px] rounded-xl border-2 border-dashed touch-none ${
          activeTheme.border?.secondary || "border-gray-300"
        } ${activeTheme.text.primary}`}
      />
      <div className="flex justify-center gap-2">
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
      </div>
    </div>
  );
}

export default function AnswerInput({ mode, choices, activeTheme, onSubmit }) {
  const { t } = useTranslation();
  const [text, setText] = useState("");
  const btnCls =
    "rounded-full font-semibold shadow-md active:scale-95 transition-all px-5 py-2 text-xs md:text-base";

  if (mode === "freehand")
    return (
      <FreehandPad
        activeTheme={activeTheme}
        onSubmit={onSubmit}
        btnCls={btnCls}
      />
    );

  if (mode === "text")
    return (
      <form
        className="w-full flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(text);
        }}
      >
        <input
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t("study.answer.typePlaceholder")}
          aria-label={t("study.answer.yours")}
          autoComplete="off"
          autoCapitalize="off"
          enterKeyHint="done"
          className={`flex-1 min-w-0 rounded-xl px-3 py-2 text-base border ${
            activeTheme.border?.secondary || "border-gray-300"
          } ${activeTheme.background.canvas || ""} ${
            activeTheme.text.primary
          } focus:outline-none focus:ring-2 focus:ring-sky-500`}
        />
        <button
          type="submit"
          className={`${btnCls} ${activeTheme.button.primary} ${activeTheme.text.activeButton}`}
        >
          {t("study.answer.check")}
        </button>
      </form>
    );

  // quiz
  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-2">
      {choices.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => onSubmit(c)}
          className={`rounded-xl px-3 py-2 text-sm md:text-base font-semibold border break-words ${
            activeTheme.border?.secondary || "border-gray-300"
          } ${
            activeTheme.text.primary
          } hover:shadow-md active:scale-[0.98] transition`}
        >
          {c}
        </button>
      ))}
    </div>
  );
}
