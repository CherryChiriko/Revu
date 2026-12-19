// src/components/CompactVariant.jsx
import { ProgressBar } from "../ProgressBar";
import { getDeckCover } from "../../../../utils/deckCover";
import { DeckActions } from "../DeckActions";
import { DeckBadges } from "../DeckBadges";
import { DeckMenu } from "../../../DeckMenu/components/DeckMenu";

export default function CompactVariant({
  deck,
  activeTheme,
  logic,
  onOpenPlans,
}) {
  const {
    handleAction,
    streak,
    streakState,
    counts,
    cards_count,
    showLearn,
    showReview,
  } = logic;

  const isCharacterMode = deck.study_mode === "C";

  return (
    <div className="relative">
      <div className="flex flex-row justify-between items-center mb-2 gap-4">
        <div className="min-w-0 flex-grow">
          <span
            className={`text-sm font-bold block truncate ${activeTheme.text.primary}`}
            title={deck.name}
          >
            <span aria-hidden="true" className="mr-1.5">
              {getDeckCover(deck)}
            </span>
            {deck.name}
          </span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <DeckBadges
            streak={streak}
            streakState={streakState}
            activeTheme={activeTheme}
          />
          <DeckMenu
            deck={deck}
            activeTheme={activeTheme}
            onEdit={(e) => handleAction(e, "edit", deck)}
            onDelete={(e) => handleAction(e, "delete", deck)}
          />
        </div>
      </div>

      <ProgressBar
        counts={counts}
        activeTheme={activeTheme}
        cards_count={cards_count}
      />

      <div className="flex justify-between items-center mt-3">
        <DeckActions
          deck={deck}
          activeTheme={activeTheme}
          showLearn={showLearn}
          showReview={showReview}
          handleAction={handleAction}
          large={false}
          due={counts.due}
          isCharacterMode={isCharacterMode}
          onOpenPlans={onOpenPlans}
        />
      </div>
    </div>
  );
}
