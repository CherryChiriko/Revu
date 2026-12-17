import { useState } from "react";
import { supabase } from "../../../utils/supabaseClient";
import { TABLES, PROGRESS } from "../../../utils/constants";
import { generateReading } from "../../Import/hooks/generateReading";
import { isDemoModeEnabled, isDemoUserId } from "../../../utils/demoMode";
import { useTranslation } from "react-i18next";

const INITIAL_FIELDS = {
  front: "",
  back: "",
  reading: "",
  audioUrl: "",
  audioFile: null,
};
const MAX_AUDIO_BYTES = 2 * 1024 * 1024;

export const useAddCard = ({
  deckId,
  studyMode,
  totalCardCount,
  onSuccess,
  onClose,
  language,
}) => {
  const { t } = useTranslation();
  const [fields, setFields] = useState(INITIAL_FIELDS);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const setField = (key, value) =>
    setFields((prev) => ({ ...prev, [key]: value }));

  const reset = () => {
    setFields(INITIAL_FIELDS);
    setError(null);
  };

  const isValid =
    deckId && fields.front.trim() !== "" && fields.back.trim() !== "";

  const submit = async () => {
    if (!isValid || isSubmitting) return;
    setIsSubmitting(true);
    setError(null);

    try {
      if (isDemoModeEnabled()) {
        throw new Error(t("addCard.demo"));
      }

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError || !user) throw new Error(t("errors.notAuthenticated"));
      if (isDemoUserId(user.id)) {
        throw new Error(t("addCard.demo"));
      }

      const targetTable = TABLES[studyMode];
      const progressTable = PROGRESS[studyMode];

      const uploadAudio = async (blob, name) => {
        const path = `${user.id}/${Date.now()}-${name.replace(
          /[^\w.-]/g,
          "_",
        )}`;
        const { error: upErr } = await supabase.storage
          .from("card-audio")
          .upload(path, blob, { contentType: blob.type || "audio/mpeg" });
        if (upErr) throw upErr;
        return supabase.storage.from("card-audio").getPublicUrl(path).data
          .publicUrl;
      };

      let audioUrl = fields.audioUrl.trim() || null;
      if (fields.audioFile) {
        const file = fields.audioFile;
        if (!file.type.startsWith("audio/"))
          throw new Error(t("addCard.notAudio"));
        if (file.size > MAX_AUDIO_BYTES)
          throw new Error(t("addCard.audioTooBig"));
        audioUrl = await uploadAudio(file, file.name);
      }

      let cardPayload = {
        deck_id: deckId,
        front: fields.front.trim(),
        back: fields.back.trim(),
        audioUrl,
        created_at: new Date().toISOString(),
      };

      if (studyMode === "C") {
        const { reading, strokeColors, tones } = generateReading(
          cardPayload.front,
          language,
          fields.reading.trim() || null,
        );
        cardPayload = {
          ...cardPayload,
          reading: reading ?? fields.reading.trim() ?? null,
          strokeColors: strokeColors ?? null,
          tones: tones ?? null,
        };
      }

      // 1. Insert core card contents
      const { data: inserted, error: insertError } = await supabase
        .from(targetTable)
        .insert([cardPayload])
        .select("*")
        .single();
      if (insertError) throw insertError;

      // 2. Insert progress row
      const progressPayload = {
        user_id: user.id,
        card_id: inserted.id,
        deck_id: deckId,
        status: "new",
        ease_factor: 2.5,
        review_interval: 0,
        repetitions: 0,
        suspended: false,
        due_date: null,
        last_studied: null,
      };

      const { error: progressError } = await supabase
        .from(progressTable)
        .insert([progressPayload]);

      if (progressError) throw progressError;

      // ─── 3. EXECUTE PARENT UPDATE INSTANTLY WITH COMPILED SCHEMA ───
      if (onSuccess) {
        // We synthesize the full card structure so useDeckDetails filters it correctly
        const fullOptimisticCard = {
          ...inserted,
          ...progressPayload, // Appends status: "new" and suspended: false
        };
        await onSuccess(fullOptimisticCard);
      }

      reset();

      // ─── 4. CLOSE MODAL AFTER SUCCESSFUL REFETCH ───
      if (onClose) {
        onClose();
      }
    } catch (err) {
      console.error("Quick create failed:", err);
      setError(err.message || t("errors.generic"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return { fields, setField, isValid, isSubmitting, error, submit, reset };
};
