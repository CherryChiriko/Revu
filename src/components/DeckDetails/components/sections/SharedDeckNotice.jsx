// Shown on marketplace decks: offers the rest of the deck when the user has only added part of it,
// and explains that the cards of linked (official) decks are shared.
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
    Promise.all([
      supabase
        .from("decks")
        .select("cards_count")
        .eq("id", deck.source_deck_id)
        .maybeSingle(),
      supabase.rpc("imported_deck_id", { p_deck_id: deck.source_deck_id }),
    ]).then(([source, target]) => {
      // Clones also carry source_deck_id, but new cards don't go to them
      if (active && target.data === deck.id) setTotal(source.data?.cards_count ?? null);
    });
    return () => {
      active = false;
    };
  }, [deck.id, deck.source_deck_id]);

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
