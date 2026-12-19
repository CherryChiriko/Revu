// Shown on linked decks: explains that the cards are shared, and offers the rest of the deck
// when the user has only unlocked part of it (free plan monthly import limit).
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { supabase } from "../../../../utils/supabaseClient";

export default function SharedDeckNotice({ deck, activeTheme }) {
  const { t } = useTranslation();
  const [total, setTotal] = useState(null);
  const unlocked = deck.cards_count ?? 0;

  useEffect(() => {
    let active = true;
    supabase
      .from("decks")
      .select("cards_count")
      .eq("id", deck.source_deck_id)
      .maybeSingle()
      .then(({ data }) => active && setTotal(data?.cards_count ?? null));
    return () => {
      active = false;
    };
  }, [deck.source_deck_id]);

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs md:text-sm ${activeTheme.background.secondary} ${activeTheme.border.card} ${activeTheme.text.secondary}`}
    >
      <p className="flex-1 min-w-[220px]">{t("deckDetails.shared.info")}</p>
      {total > unlocked && (
        <div className="flex items-center gap-3">
          <span className="tabular-nums">
            {t("deckDetails.shared.progress", { unlocked, total })}
          </span>
          <Link
            to={`/import/deck/${deck.source_deck_id}`}
            className={`px-3 py-2 rounded-lg font-semibold whitespace-nowrap ${activeTheme.button.accent2}`}
          >
            {t("deckDetails.shared.addMore")}
          </Link>
        </div>
      )}
    </div>
  );
}
