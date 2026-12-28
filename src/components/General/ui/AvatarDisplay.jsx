import React, { useState } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { selectIsProUser, selectUserProfile } from "../../../slices/userSlice";
import { allowedAvatar } from "../../../utils/avatar";

/**
 * Renders the correct avatar based on settings state.
 *
 * Priority:
 * 1. avatarUrl set → uploaded photo (no background color)
 * 2. avatarIcon starts with "/avatars/" → preset PNG on profileColor background
 * 3. Otherwise → letter/emoji on profileColor background
 * An image that fails to load is replaced by the initial.
 *
 * Pro avatars fall back to the initial once Pro ends (see allowedAvatar).
 *
 * Use this everywhere an avatar is displayed so the logic stays in one place.
 */
export function AvatarDisplay({
  settings,
  username,
  className = "",
  style = {},
}) {
  const { t } = useTranslation();
  const isPro = useSelector(selectIsProUser);
  const profileLoaded = !!useSelector(selectUserProfile);
  // The plan is unknown until the profile loads
  const { url, icon } = allowedAvatar(settings, isPro || !profileLoaded);
  const isPresetIcon = icon.startsWith("/avatars/");
  const src = url || (isPresetIcon ? icon : null);
  const [failedSrc, setFailedSrc] = useState(null);
  const showImage = !!src && src !== failedSrc;
  const color = settings.profileColor ?? "#6366f1";
  const fallback = (username?.[0] ?? "?").toUpperCase();

  const bgColor = showImage && url ? "transparent" : color;

  return (
    <div
      className={`flex items-center justify-center overflow-hidden font-black text-white ${className}`}
      style={{ backgroundColor: bgColor, ...style }}
    >
      {showImage ? (
        <img
          src={src}
          alt={t("common.avatarOf", { name: username ?? "" })}
          onError={() => setFailedSrc(src)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span>{(!isPresetIcon && icon) || fallback}</span>
      )}
    </div>
  );
}
