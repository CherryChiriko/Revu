import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { supabase } from "../../../utils/supabaseClient";
import { selectDecks, fetchDecks } from "../../../slices/deckSlice";
import { generateReading } from "../hooks/generateReading";
import { hasCJKCharacter } from "../../../utils/cjkValidation";
import { PROGRESS, TABLES } from "../../../utils/constants";
import { useTranslation } from "react-i18next";

// ─── Clone type definitions ───────────────────────────────────────────────────

export const ACTION_TYPES = [
  {
    id: "simple",
    label: "import.types.simple",
    description: "import.types.simpleDesc",
    compatibleModes: ["A", "C"],
    outputMode: null,
  },
  {
    id: "swap",
    label: "import.types.swap",
    description: "import.types.swapDesc",
    compatibleModes: ["A"],
    outputMode: "A",
  },
  {
    id: "merge",
    label: "import.types.merge",
    description: "import.types.mergeDesc",
    compatibleModes: ["A"],
    outputMode: "A",
  },
  {
    id: "convert",
    label: "import.types.convert",
    description: "import.types.convertDesc",
    compatibleModes: ["A", "C"],
    outputMode: null,
  },
];

export const C_FIELDS = [
  { value: "front", label: "addCard.character" },
  { value: "back", label: "addCard.meaning" },
  { value: "reading", label: "cardEdit.reading" },
];

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useQuickCreate(onClose) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const decks = useSelector(selectDecks);

  const [selectedDeckId, setSelectedDeckId] = useState("");
  const [cloneTypeId, setCloneTypeId] = useState(null);

  const [newDeckName, setNewDeckName] = useState("");
  const [frontField, setFrontField] = useState("front");
  const [backField, setBackField] = useState("back");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [skippedCount, setSkippedCount] = useState(0);

  // ── Derived ───────────────────────────────────────────────────────────────

  const selectedDeck = decks.find(
    (d) => String(d.deck_id) === String(selectedDeckId),
  );
  const studyMode = selectedDeck?.study_mode ?? null;

  const availableTypes = ACTION_TYPES.filter(
    (t) => !studyMode || t.compatibleModes.includes(studyMode),
  );

  const clearError = () => setError(null);
  const cloneType = ACTION_TYPES.find((t) => t.id === cloneTypeId);

  const resolvedOutputMode = (() => {
    if (!cloneType || !studyMode) return null;
    if (cloneType.outputMode) return cloneType.outputMode;
    if (cloneTypeId === "simple") return studyMode;
    if (cloneTypeId === "convert") return studyMode === "A" ? "C" : "A";
    return studyMode;
  })();

  const isValid =
    selectedDeckId &&
    cloneTypeId &&
    newDeckName.trim() !== "" &&
    (cloneTypeId !== "convert" ||
      studyMode !== "C" ||
      (frontField && backField && frontField !== backField));

  // ── Reset ─────────────────────────────────────────────────────────────────

  const reset = () => {
    setSelectedDeckId("");
    setCloneTypeId(null);
    setNewDeckName("");
    setFrontField("front");
    setBackField("back");
    setError(null);
    setSuccess(false);
    setSkippedCount(0);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const selectCloneType = (id) => {
    setCloneTypeId(id);
    setError(null); // <-- Clear previous submission errors
    setSkippedCount(0); // <-- Reset skip counts
    // Reset convert fields to default values to instantly remove the duplicate warning
    setFrontField("front");
    setBackField("back");

    if (!selectedDeck) return;
    const base = selectedDeck.name;
    const suggestions = {
      simple: t("import.suffix.copy", { name: base }),
      swap: t("import.suffix.reversed", { name: base }),
      convert: t("import.suffix.converted", { name: base }),
      merge: t("import.suffix.both", { name: base }),
    };
    setNewDeckName(suggestions[id] ?? base);
  };

  const fetchAllSourceCards = async (deckId, mode) => {
    let query = supabase.from(TABLES[mode]);
    if (selectedDeck?.is_linked) {
      // Shared deck: copy the cards this user has unlocked
      const progress = PROGRESS[mode];
      query = query
        .select(`*, progress:${progress}!${progress}_card_id_fkey!inner(*)`)
        .eq("progress.user_id", selectedDeck.user_id)
        .eq("progress.deck_id", deckId);
    } else {
      query = query.select("*").eq("deck_id", deckId);
    }
    const { data, error } = await query.order("created_at", { ascending: true });
    if (error) throw error;
    return (data ?? []).map((card) => ({ ...card, ...card.progress?.[0]?.card_edits }));
  };

  // ── Build insert payload per clone type ───────────────────────────────────

  const buildInsertPayload = (sourceCards, type, sourceMode) => {
    switch (type) {
      // ── simple: exact copy, same mode ─────────────────────────────────────
      case "simple": {
        if (sourceMode === "C") {
          return {
            cards: sourceCards.map((c) => ({
              front: c.front ?? "",
              back: c.back ?? "",
              // FIX: Checked snake_case property keys from Supabase structure
              reading: c.reading ?? "",
              tones: c.tones ?? null,
              strokeColors: c.stroke_colors ?? c.strokeColors ?? null,
              audioUrl: c.audio_url ?? c.audioUrl ?? null,
              created_at: new Date(),
            })),
            skipped: 0,
          };
        }
        return {
          cards: sourceCards.map((c) => ({
            front: c.front ?? "",
            back: c.back ?? "",
            audioUrl: c.audio_url ?? c.audioUrl ?? null,
            created_at: new Date(),
          })),
          skipped: 0,
        };
      }

      // ── swap: reverse front/back (mode A only) ────────────────────────────
      case "swap":
        return {
          cards: sourceCards.map((c) => ({
            front: c.back ?? "",
            back: c.front ?? "",
            audioUrl: c.audio_url ?? c.audioUrl ?? null,
            created_at: new Date(),
          })),
          skipped: 0,
        };

      // ── merge: original + reversed in one deck (mode A only) ──────────────
      case "merge":
        return {
          cards: [
            ...sourceCards.map((c) => ({
              front: c.front ?? "",
              back: c.back ?? "",
              audioUrl: c.audio_url ?? c.audioUrl ?? null,
              created_at: new Date(),
            })),
            ...sourceCards.map((c) => ({
              front: c.back ?? "",
              back: c.front ?? "",
              audioUrl: c.audio_url ?? c.audioUrl ?? null,
              created_at: new Date(),
            })),
          ],
          skipped: 0,
        };

      // ── convert ───────────────────────────────────────────────────────────
      case "convert": {
        // C → A: No CJK validation required here
        if (sourceMode === "C") {
          const mapped = sourceCards
            .map((c) => ({
              front: String(c[frontField] ?? "").trim(),
              back: String(c[backField] ?? "").trim(),
              audioUrl: c.audio_url ?? c.audioUrl ?? null,
              created_at: new Date(),
            }))
            .filter((c) => c.front !== "");
          return { cards: mapped, skipped: 0 };
        }

        // A → C: ONLY validate CJK here (moving from standard A to character C)
        const valid = [];
        let skipped = 0;
        for (const c of sourceCards) {
          const character = (c.front ?? "").trim();

          // Only validate characters if we are building a dynamic Character deck
          if (!hasCJKCharacter(character)) {
            skipped++;
            continue;
          }

          const { reading, strokeColors, tones } = generateReading(
            character,
            selectedDeck.language,
            null,
          );

          valid.push({
            front: character,
            back: c.back ?? "",
            reading: reading ?? "",
            strokeColors: strokeColors ?? null,
            tones: tones ?? null,
            audioUrl: c.audio_url ?? c.audioUrl ?? null,
            created_at: new Date(),
          });
        }
        return { cards: valid, skipped };
      }

      default:
        return { cards: [], skipped: 0 };
    }
  };

  // ── Submit ────────────────────────────────────────────────────────────────

  const submit = async () => {
    if (!isValid || isSubmitting) return;
    setIsSubmitting(true);
    setError(null);
    setSkippedCount(0);

    try {
      const {
        data: { user },
        error: userErr,
      } = await supabase.auth.getUser();
      if (userErr || !user) throw new Error(t("errors.notAuthenticated"));

      const sourceCards = await fetchAllSourceCards(selectedDeckId, studyMode);
      if (!sourceCards.length) throw new Error(t("import.errors.noCards"));

      const { cards: cardPayload, skipped } = buildInsertPayload(
        sourceCards,
        cloneTypeId,
        studyMode,
      );

      setSkippedCount(skipped);

      if (!cardPayload.length) throw new Error(t("import.errors.noValidCards"));

      const targetTable = TABLES[resolvedOutputMode];
      const progressTable = PROGRESS[resolvedOutputMode];

      const { data: newDeck, error: deckErr } = await supabase
        .from("decks")
        .insert([
          {
            user_id: user.id,
            name: newDeckName.trim(),
            language: selectedDeck.language ?? "Unknown",
            study_mode: resolvedOutputMode,
            description: `Cloned from "${selectedDeck.name}"`,
            tags: selectedDeck.tags ?? [],
            cards_count: cardPayload.length,
            new_count: cardPayload.length,
            due_count: 0,
            waiting_count: 0,
            mastered_count: 0,
            suspended_count: 0,
            active_cards_count: cardPayload.length,
            status: "learning",
            created_at: new Date(),
            // copies of a marketplace deck stay unpublishable
            source_deck_id: selectedDeck.source_deck_id ?? null,
          },
        ])
        .select()
        .single();

      if (deckErr) throw deckErr;

      const withDeckId = cardPayload.map((c) => ({
        ...c,
        deck_id: newDeck.id,
      }));

      const CHUNK = 400;
      let insertedCards = [];
      for (let i = 0; i < withDeckId.length; i += CHUNK) {
        const { data, error: insertErr } = await supabase
          .from(targetTable)
          .insert(withDeckId.slice(i, i + CHUNK))
          .select("id");
        if (insertErr) throw insertErr;
        insertedCards = [...insertedCards, ...data];
      }

      const progressRows = insertedCards.map((c) => ({
        user_id: user.id,
        card_id: c.id,
        deck_id: newDeck.id,
        status: "new",
        ease_factor: 2.5,
        review_interval: 0,
        repetitions: 0,
        suspended: false,
        due_date: null,
        last_studied: null,
      }));

      for (let i = 0; i < progressRows.length; i += CHUNK) {
        const { error: progErr } = await supabase
          .from(progressTable)
          .insert(progressRows.slice(i, i + CHUNK));
        if (progErr) throw progErr;
      }

      await dispatch(fetchDecks()).unwrap();
      setSuccess(true);
    } catch (err) {
      console.error("Clone failed:", err);
      setError(err.message ?? t("errors.generic"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    decks,
    selectedDeckId,
    setSelectedDeckId,
    selectedDeck,
    studyMode,
    resolvedOutputMode,
    availableTypes,
    cloneTypeId,
    cloneType,
    selectCloneType,
    newDeckName,
    setNewDeckName,
    frontField,
    setFrontField,
    backField,
    setBackField,
    isValid,
    isSubmitting,
    error,
    success,
    skippedCount,
    submit,
    reset,
    handleClose,
    clearError,
  };
}
