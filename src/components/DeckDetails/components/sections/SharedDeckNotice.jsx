// Shown on marketplace decks: offers the rest of the deck when the user has only added part of it,
// and explains that the cards of linked (official) decks are shared.
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { supabase } from "../../../../utils/supabaseClient";

export default function SharedDeckNotice({ deck, activeTheme }) {
  const { t } = useTranslation();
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

  if (!deck.is_linked && !(total > unlocked)) return null;

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs md:text-sm ${activeTheme.background.secondary} ${activeTheme.border.card} ${activeTheme.text.secondary}`}
    >
      {deck.is_linked && (
        <p className="flex-1 min-w-[220px]">{t("deckDetails.shared.info")}</p>
      )}
      {total > unlocked && (
        <div className="flex items-center gap-3">
          <span className="tabular-nums">
            {t("deckDetails.shared.progress", { unlocked, total })}
          </span>
          <Link
            to={`/import/deck/${deck.source_deck_id}${asStandard ? "?as=standard" : ""}`}
            className={`px-3 py-2 rounded-lg font-semibold whitespace-nowrap ${activeTheme.button.accent2}`}
          >
            {t("deckDetails.shared.addMore")}
          </Link>
        </div>
      )}
    </div>
  );
}
