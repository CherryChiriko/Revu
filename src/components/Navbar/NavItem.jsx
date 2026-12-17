// src/components/General/ui/NavItem.jsx
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectActiveTheme } from "../../slices/themeSlice";
import { useTranslation } from "react-i18next";

const NavItem = ({ item, isMobile = false }) => {
  const { t } = useTranslation();
  const activeTheme = useSelector(selectActiveTheme);
  const location = useLocation();
  const isActive = location.pathname === item.path;
  const isDisabled = item.disabled || isActive;

  const baseClasses = `
    inline-flex items-center min-w-0 rounded-lg text-sm font-medium
    transition-all duration-200 no-underline select-none
    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1
    ${activeTheme.ring.focus}
  `;

  const sizeClasses = isMobile
    ? "h-12 px-4 text-base w-full justify-start gap-3"
    : "h-9 px-3 justify-center gap-2";

  const stateClasses = isActive
    ? `bg-gradient-to-r ${activeTheme.gradients.from} ${activeTheme.gradients.to} ${activeTheme.text.activeButton} shadow-md`
    : `${activeTheme.text.primary} ${activeTheme.link.hoverText} ${activeTheme.link.hoverBg}`;

  const interactionClasses = isDisabled
    ? "pointer-events-none no-underline"
    : "hover:scale-[1.02] active:scale-100 cursor-pointer";

  const finalClasses = `${baseClasses} ${sizeClasses} ${stateClasses} ${interactionClasses}`;

  // Disabled current-page items render as divs; everything else is a Link
  const Element = isDisabled ? "div" : Link;
  const elementProps = isDisabled
    ? { className: finalClasses, "aria-current": "page" }
    : { to: item.path, className: finalClasses };

  return (
    <Element {...elementProps}>
      {React.cloneElement(item.icon, {
        className: `${item.icon.props.className || ""} w-5 h-5`,
      })}
      <span>{t(item.labelKey)}</span>
    </Element>
  );
};

export default NavItem;
