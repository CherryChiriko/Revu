import React, {
  useState,
  useRef,
  useEffect,
  createContext,
  useContext,
} from "react";
import { createPortal } from "react-dom";

const MenuContext = createContext(null);
function useMenuContext() {
  const context = useContext(MenuContext);
  if (context === null) {
    throw new Error(
      "Menu sub-components (Trigger, Items, Item) must be rendered inside a <Menu> component.",
    );
  }
  return context;
}

export default function Menu({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const itemsRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e) => {
      if (
        !menuRef.current?.contains(e.target) &&
        !itemsRef.current?.contains(e.target)
      ) {
        setIsOpen(false);
      }
    };
    // the portalled dropdown is fixed-positioned, so close it rather than let it drift
    const close = () => setIsOpen(false);
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [isOpen]);

  return (
    <MenuContext.Provider value={{ isOpen, setIsOpen, menuRef, itemsRef }}>
      <div className="relative inline-block text-left" ref={menuRef}>
        {children}
      </div>
    </MenuContext.Provider>
  );
}

// 1. Trigger Component
Menu.Trigger = function MenuTrigger({ children }) {
  const { isOpen, setIsOpen } = useMenuContext(); // <-- Updated
  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        setIsOpen((o) => !o);
      }}
      className="cursor-pointer inline-block"
    >
      {typeof children === "function" ? children(isOpen) : children}
    </div>
  );
};

Menu.Items = function MenuItems({ children, activeTheme, width = "w-40" }) {
  const { isOpen, menuRef, itemsRef } = useMenuContext();
  if (!isOpen || !menuRef.current) return null;

  // Portalled to <body> so card transforms / overflow can't clip or restack it
  const rect = menuRef.current.getBoundingClientRect();
  return createPortal(
    <div
      ref={itemsRef}
      onClick={(e) => e.stopPropagation()}
      style={{ top: rect.bottom + 8, right: window.innerWidth - rect.right }}
      className={`fixed ${width}
        rounded-xl shadow-md border overflow-hidden
        
        origin-top-right z-[100] p-1.5 flex flex-col gap-0.5
        ${activeTheme.background.secondary}
        ${activeTheme.border.secondary}`}
    >
      {children}
    </div>,
    document.body,
  );
};

Menu.Item = function MenuItem({
  children,
  action,
  danger,
  activeTheme,
  divider,
}) {
  const { setIsOpen } = useMenuContext();

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(false);
          action?.();
        }}
        className={`w-full flex items-center gap-3 text-left
          px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150
          ${
            danger
              ? `${activeTheme.text.danger} hover:bg-red-500/10`
              : `${activeTheme.text.primary} ${activeTheme.link.hoverBg} ${activeTheme.link.hoverText}`
          }`}
      >
        {children}
      </button>
      {divider && (
        <hr
          className={`border-t my-1 opacity-60 ${activeTheme.border.muted}`}
        />
      )}
    </>
  );
};
