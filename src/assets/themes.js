const themes = [
  {
    id: "dark",
    name: "Dark Theme",
    isDark: true,

    background: {
      app: "bg-gray-900",
      secondary: "bg-gray-800",
      card: "bg-gray-800",
      light: "bg-gray-400",
      track: "bg-gray-700",
      navbar: "bg-gray-800",
      canvas: "bg-gray-900",
      accent1: "bg-sky-500",
      accent2: "bg-purple-500",
      accent3: "bg-indigo-500",
      danger: "bg-red-600",
    },

    text: {
      primary: "text-gray-50",
      secondary: "text-gray-300",
      muted: "text-gray-500",
      activeButton: "text-white",
      ok: "text-emerald-500",
      danger: "text-red-300",
      warning: "text-amber-500",
      accent1: "text-sky-500",
      accent2: "text-purple-500",
      accent3: "text-indigo-500",
    },

    // New: Link/Navigation Item styling
    link: {
      hoverBg: "hover:bg-gray-700", // Background on hover
      hoverText: "hover:text-white", // Text color on hover
    },

    // New: Focus ring
    ring: {
      focus: "ring-indigo-500", // Focus ring color
    },

    // Components (Buttons, Borders, Gradients)
    button: {
      primary: "bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800",
      secondary: "bg-gray-700 hover:bg-gray-600 active:bg-gray-700",
      disabled: "bg-gray-700 text-gray-500 cursor-not-allowed",
      accent:
        "bg-purple-500 hover:bg-purple-600 active:bg-purple-600 text-white",
      accent2: "bg-sky-500 hover:bg-sky-600 active:bg-sky-600 text-white",
      danger: "bg-red-600 hover:bg-red-700 active:bg-red-800 text-white",
    },
    border: {
      card: "border-gray-300",
      muted: "border-gray-700",
      secondary: "border-gray-600",
      danger: "border-red-700",
      accent: "border-purple-500",
    },
    gradients: {
      from: "from-indigo-500",
      to: "to-purple-500",
      colors: ["#111827", "#072c73", "#3d33bf", "#9400ff"],
    },
  },
  {
    id: "light",
    name: "Light Theme",
    isDark: false,

    background: {
      app: "bg-gray-50",
      secondary: "bg-white",
      card: "bg-white",
      light: "bg-gray-200",
      navbar: "bg-white/80",
      canvas: "bg-gray-200",
      track: "bg-gray-300",
      accent1: "bg-sky-400",
      accent2: "bg-purple-400",
      accent3: "bg-indigo-400",
      danger: "bg-red-500",
      muted: "bg-gray-100",
    },

    text: {
      primary: "text-gray-900",
      secondary: "text-gray-700",
      muted: "text-gray-500",
      activeButton: "text-white",
      ok: "text-emerald-500",
      danger: "text-red-600",
      warning: "text-amber-500",
      accent1: "text-sky-500",
      accent2: "text-purple-500",
      accent3: "text-purple-500",
    },

    // New: Link/Navigation Item styling
    link: {
      hoverBg: "hover:bg-gray-200", // Background on hover
      hoverText: "hover:text-gray-900", // Text color on hover
    },

    // New: Focus ring
    ring: {
      focus: "ring-indigo-600", // Focus ring color
      error: "ring-red-500",
    },

    // Components (Buttons, Borders, Gradients)
    button: {
      primary: "bg-indigo-400 hover:bg-indigo-500 active:bg-indigo-600",
      secondary:
        "bg-gray-100 hover:bg-gray-300 active:bg-gray-400 text-gray-800",
      accent:
        "bg-purple-400 hover:bg-purple-500 active:bg-purple-600 text-purple-800",
      disabled: "bg-gray-100 text-gray-400 cursor-not-allowed",
      accent2: "bg-sky-400 hover:bg-sky-500 active:bg-sky-600 text-white",
      danger: "bg-red-500 hover:bg-red-600 active:bg-red-700 text-white",
    },
    border: {
      card: "border-gray-200",
      muted: "border-gray-100",
      secondary: "border-gray-300",
      danger: "border-red-300",
      accent: "border-purple-400",
    },
    gradients: {
      from: "from-indigo-400",
      to: "to-purple-400",
      colors: ["#d1d5db", "#a9b7f1", "#9f8efd", "#a855f7"],
    },
  },
];

// Pro themes: start from a base theme so every key the UI reads exists.
const [dark, light] = themes;

themes.push(
  {
    ...dark,
    id: "ocean",
    name: "Ocean",
    pro: true,
    background: {
      ...dark.background,
      app: "bg-slate-950",
      secondary: "bg-slate-900",
      card: "bg-slate-900",
      navbar: "bg-slate-900",
      canvas: "bg-slate-950",
      track: "bg-slate-800",
      accent1: "bg-cyan-500",
      accent2: "bg-teal-500",
      accent3: "bg-emerald-500",
    },
    text: {
      ...dark.text,
      primary: "text-slate-50",
      secondary: "text-slate-300",
      muted: "text-slate-500",
      accent1: "text-cyan-400",
      accent2: "text-teal-400",
      accent3: "text-emerald-400",
    },
    link: { hoverBg: "hover:bg-slate-800", hoverText: "hover:text-white" },
    ring: { focus: "ring-teal-500" },
    button: {
      ...dark.button,
      primary: "bg-teal-600 hover:bg-teal-700 active:bg-teal-800",
      secondary: "bg-slate-800 hover:bg-slate-700 active:bg-slate-800",
      disabled: "bg-slate-800 text-slate-500 cursor-not-allowed",
      accent: "bg-cyan-600 hover:bg-cyan-700 active:bg-cyan-700 text-white",
      accent2:
        "bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-600 text-white",
    },
    border: {
      ...dark.border,
      card: "border-slate-400",
      muted: "border-slate-800",
      secondary: "border-slate-700",
      accent: "border-teal-500",
    },
    gradients: {
      from: "from-teal-500",
      to: "to-cyan-500",
      colors: ["#020617", "#134e4a", "#0d9488", "#22d3ee"],
    },
  },
  {
    ...light,
    id: "sakura",
    name: "Sakura",
    pro: true,
    background: {
      ...light.background,
      app: "bg-rose-50",
      secondary: "bg-white",
      card: "bg-white",
      light: "bg-rose-100",
      navbar: "bg-white/80",
      canvas: "bg-rose-100",
      track: "bg-rose-200",
      accent1: "bg-pink-400",
      accent2: "bg-fuchsia-400",
      accent3: "bg-rose-400",
      muted: "bg-rose-50",
    },
    text: {
      ...light.text,
      primary: "text-stone-900",
      secondary: "text-stone-700",
      muted: "text-stone-500",
      accent1: "text-pink-500",
      accent2: "text-fuchsia-500",
      accent3: "text-rose-500",
    },
    link: { hoverBg: "hover:bg-rose-100", hoverText: "hover:text-stone-900" },
    ring: { focus: "ring-rose-500", error: "ring-red-500" },
    button: {
      ...light.button,
      primary: "bg-rose-500 hover:bg-rose-600 active:bg-rose-700",
      secondary:
        "bg-rose-100 hover:bg-rose-200 active:bg-rose-300 text-stone-800",
      accent: "bg-pink-400 hover:bg-pink-500 active:bg-pink-600 text-white",
      disabled: "bg-rose-50 text-stone-400 cursor-not-allowed",
      accent2:
        "bg-fuchsia-400 hover:bg-fuchsia-500 active:bg-fuchsia-600 text-white",
    },
    border: {
      ...light.border,
      card: "border-stone-600",
      muted: "border-rose-100",
      secondary: "border-rose-200",
      accent: "border-pink-400",
    },
    gradients: {
      from: "from-rose-400",
      to: "to-pink-400",
      colors: ["#ffe4e6", "#fda4af", "#f472b6", "#e879f9"],
    },
  },
);

export default themes;
