// Shown on marketplace decks the user has only added part of. The button appears only if their
// plan lets them add more cards this month.
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { supabase } from "../../../../utils/supabaseClient";
import { selectUserProfile } from "../../../../slices/userSlice";
import { getRemainingImports } from "../../../../utils/plans";

export default function SharedDeckNotice({ deck, activeTheme }) {
  const { t } = useTranslation();
  const canAddMore = getRemainingImports(useSelector(selectUserProfile)) > 0;
  const [total, setTotal] = useState(null);
  const [asStandard, setAsStandard] = useState(false); // standard copy of a character deck
  const unlocked = deck.cards_count ?? 0;

  useEffect(() => {
    let active = true;
    (async () => {
      const { data: source } = await supabase
        .from("decks")
        .select("cards_count, study_mode")
        .eq("id", deck.source_deck_id)
        .maybeSingle();
      const converted = source?.study_mode === "C" && deck.study_mode === "A";
      const { data: target } = await supabase.rpc("imported_deck_id", {
        p_deck_id: deck.source_deck_id,
        ...(converted && { p_mode: "A" }),
      });
      // Clones also carry source_deck_id, but new cards don't go to them
      if (!active || target !== deck.id) return;
      setAsStandard(converted);
      setTotal(source?.cards_count ?? null);
    })();
    return () => {
      active = false;
    };
  }, [deck.id, deck.source_deck_id, deck.study_mode]);

  if (!(total > unlocked)) return null;

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs md:text-sm ${activeTheme.background.secondary} ${activeTheme.border.card} ${activeTheme.text.secondary}`}
    >
      <span className="tabular-nums">
        {t("deckDetails.shared.incomplete", { unlocked, total })}
      </span>
      {canAddMore && (
        <Link
          to={`/import/deck/${deck.source_deck_id}${asStandard ? "?as=standard" : ""}`}
          className={`px-3 py-2 rounded-lg font-semibold whitespace-nowrap ${activeTheme.button.accent2}`}
        >
          {t("deckDetails.shared.addMore")}
        </Link>
      )}
    </div>
  );
}
