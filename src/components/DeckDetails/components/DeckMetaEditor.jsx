// components/DeckDetails/DeckMetaEditor.jsx
import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { supabase } from "../../../utils/supabaseClient";
import { updateDeckLocally } from "../../../slices/deckSlice";
import { useSelector } from "react-redux";
import { selectIsProUser } from "../../../slices/userSlice";
import { getDeckCover } from "../../../utils/deckCover";
import { CHARACTER_LANGUAGES } from "../../../utils/constants";
import LegalLinks from "../../General/ui/LegalLinks";
import { useTranslation } from "react-i18next";

const firstGrapheme = (v) =>
  new Intl.Segmenter().segment(v)[Symbol.iterator]().next().value?.segment ??
  "";

// Shared class styles for clean, uniform input boxes
const inputCls =
  "w-full text-xs font-medium px-3 py-2 rounded-xl border bg-transparent outline-none focus:ring-1 transition-all";

export default function DeckMetaEditor({
  deck,
  deckId,
  activeTheme,
  onSaved,
  onCancel,
  dispatch,
}) {
  const { t } = useTranslation();
  const studyMode = deck?.study_mode ?? "A";
  const isCharacterMode = studyMode === "C";

  const [editName, setEditName] = useState(deck?.name ?? "");
  const [editDescription, setEditDescription] = useState(
    deck?.description ?? "",
  );
  const [editTags, setEditTags] = useState(deck?.tags ?? []);
  const [editLanguage, setEditLanguage] = useState(deck?.language ?? "");
  const [tagInput, setTagInput] = useState("");
  const [editPublic, setEditPublic] = useState(deck?.is_public ?? false);
  const isImported = Boolean(deck?.source_deck_id);
  const isPro = useSelector(selectIsProUser);
  const [editCover, setEditCover] = useState(deck?.cover ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [languageSuggestions, setLanguageSuggestions] = useState([]);

  // Fetch language suggestions for non-character decks
  useEffect(() => {
    if (isCharacterMode) return;

    supabase.auth.getUser().then(({ data }) => {
      if (!data?.user) return;
      supabase
        .from("decks")
        .select("language")
        .eq("user_id", data.user.id)
        .then(({ data: rows }) => {
          const unique = [...new Set(rows?.map((r) => r.language))].filter(
            Boolean,
          );
          setLanguageSuggestions(unique);
        });
    });
  }, [isCharacterMode]);

  const handleAddTag = (e) => {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault();
      const cleanTag = tagInput.trim();
      if (!editTags.includes(cleanTag)) {
        setEditTags([...editTags, cleanTag]);
      }
      setTagInput("");
    }
  };

  const handleSave = async () => {
    if (!editName.trim()) return;
    setIsSaving(true);
    setSaveError(null);

    try {
      const lang = editLanguage.trim();
      const formattedLang = lang
        ? lang.charAt(0).toUpperCase() + lang.slice(1)
        : "";

      const { error } = await supabase
        .from("decks")
        .update({
          name: editName.trim(),
          description: editDescription.trim(),
          tags: editTags,
          language: formattedLang,
          is_public: editPublic && !isImported,
          ...(isPro && { cover: editCover || null }),
        })
        .eq("id", deckId);

      if (error) throw error;

      dispatch(
        updateDeckLocally({
          id: deckId,
          name: editName.trim(),
          description: editDescription.trim(),
          tags: editTags,
          language: formattedLang,
          is_public: editPublic && !isImported,
          ...(isPro && { cover: editCover || null }),
        }),
      );
      onSaved();
    } catch (err) {
      console.error(err);
      setSaveError(t("cardEdit.saveFailed"));
    } finally {
      setIsSaving(false);
    }
  };

  // Build reactive styling classes based on the theme context
  const inputThemeCls = `${activeTheme.border.secondary} ${activeTheme.text.primary} focus:${activeTheme.border.primary} focus:ring-indigo-500/30`;

  return (
    <div className="space-y-3 max-w-xl text-left">
      {/* Name Input */}
      <div>
        <label
          className={`text-[10px] font-bold uppercase tracking-wider ${activeTheme.text.muted}`}
        >
          {t("deckMeta.name")}
        </label>
        <input
          type="text"
          value={editName}
          onChange={(e) => setEditName(e.target.value)}
          className={`mt-1 ${inputCls} ${inputThemeCls}`}
          placeholder={t("deckMeta.namePlaceholder")}
          autoFocus
        />
      </div>

      {/* Language Selector / Input */}
      <div>
        <label
          className={`text-[10px] font-bold uppercase tracking-wider ${activeTheme.text.muted}`}
        >
          {t("deckMeta.language")}
        </label>
        {isCharacterMode ? (
          <select
            value={editLanguage}
            onChange={(e) => setEditLanguage(e.target.value)}
            className={`mt-1 ${inputCls} ${inputThemeCls} ${activeTheme.background.canvas}`}
          >
            <option value="" disabled>
              {t("deckMeta.selectLanguage")}
            </option>
            {CHARACTER_LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        ) : (
          <>
            <input
              type="text"
              list="language-suggestions"
              value={editLanguage}
              onChange={(e) => setEditLanguage(e.target.value)}
              className={`mt-1 ${inputCls} ${inputThemeCls}`}
              placeholder={t("deckMeta.languagePlaceholder")}
            />
            <datalist id="language-suggestions">
              {languageSuggestions.map((l) => (
                <option key={l} value={l} />
              ))}
            </datalist>
          </>
        )}
      </div>

      {/* Description Input */}
      <div>
        <label
          className={`text-[10px] font-bold uppercase tracking-wider ${activeTheme.text.muted}`}
        >
          {t("deckMeta.description")}
        </label>
        <textarea
          value={editDescription}
          onChange={(e) => setEditDescription(e.target.value)}
          rows={2}
          className={`mt-1 ${inputCls} ${inputThemeCls} resize-none`}
          placeholder={t("deckMeta.descriptionPlaceholder")}
        />
      </div>

      {/* Tags Input */}
      <div>
        <label
          className={`text-[10px] font-bold uppercase tracking-wider ${activeTheme.text.muted}`}
        >
          {t("deckMeta.tags")}
        </label>
        <div
          className={`mt-1 flex flex-wrap gap-1.5 p-2 rounded-xl border min-h-[40px] ${activeTheme.background.canvas} ${activeTheme.border.secondary}`}
        >
          {editTags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 bg-indigo-500/10 text-indigo-400 text-[11px] font-medium px-2 py-0.5 rounded-md border border-indigo-500/20"
            >
              {tag}
              <button
                type="button"
                onClick={() => setEditTags(editTags.filter((t) => t !== tag))}
                aria-label={t("deckMeta.removeTag", { tag })}
              >
                <FontAwesomeIcon
                  icon={faXmark}
                  className="text-[10px] hover:text-red-400 cursor-pointer"
                />
              </button>
            </span>
          ))}
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleAddTag}
            placeholder={editTags.length === 0 ? t("deckMeta.addTags") : ""}
            className="flex-1 bg-transparent text-xs px-1 min-w-[60px] focus:outline-none"
          />
        </div>
      </div>

      {/* Cover */}
      <div>
        <label
          className={`text-[10px] font-bold uppercase tracking-wider ${activeTheme.text.muted}`}
        >
          {t("deckMeta.cover")} {!isPro && `(${t("common.pro")})`}
        </label>
        <div className="mt-1 flex items-center gap-2">
          <span className="text-2xl" aria-hidden="true">
            {getDeckCover({
              ...deck,
              cover: editCover,
              language: editLanguage,
            })}
          </span>
          <input
            type="text"
            value={editCover}
            disabled={!isPro}
            // keep one grapheme (flags/emoji are several code points); empty = language flag
            onChange={(e) => setEditCover(firstGrapheme(e.target.value.trim()))}
            placeholder={
              isPro ? t("deckMeta.coverPlaceholder") : t("deckMeta.coverLocked")
            }
            aria-label={t("deckMeta.coverLabel")}
            className={`${inputCls} ${inputThemeCls} disabled:opacity-50`}
          />
        </div>
      </div>

      {/* Marketplace */}
      <label
        className={`flex items-center gap-2 text-xs ${
          isImported ? activeTheme.text.muted : activeTheme.text.primary
        }`}
      >
        <input
          type="checkbox"
          checked={editPublic && !isImported}
          disabled={isImported}
          onChange={(e) => setEditPublic(e.target.checked)}
        />
        {isImported ? t("deckMeta.cantPublish") : t("deckMeta.publish")}
      </label>
      {editPublic && !isImported && (
        <div className="space-y-1">
          <p className={`text-xs ${activeTheme.text.secondary}`}>{t("deckMeta.publishTerms")}</p>
          <LegalLinks activeTheme={activeTheme} />
        </div>
      )}

      {saveError && <p className="text-xs text-red-400">{saveError}</p>}

      {/* Action Buttons */}
      <div className="flex items-center justify-center gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className={`w-32 py-1.5 text-xs font-semibold rounded-xl border transition-colors ${activeTheme.border.secondary} ${activeTheme.text.secondary} disabled:opacity-50`}
        >
          {t("common.cancel")}
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving || !editName.trim()}
          className={`w-32 py-1.5 text-xs font-semibold text-white rounded-xl transition-all disabled:opacity-50 bg-gradient-to-r ${activeTheme.gradients.from} ${activeTheme.gradients.to}`}
        >
          {isSaving ? t("common.saving") : t("common.save")}
        </button>
      </div>
    </div>
  );
}
