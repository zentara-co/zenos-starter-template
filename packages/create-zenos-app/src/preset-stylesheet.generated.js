// Generated from Zenos by scripts/sync-presets.mjs.
// ../../shared/zenos-theme/theme-presets.ts
function neutral(surface, card, ink, subtle, muted, border, input) {
  return {
    "--background-default": surface,
    "--background-popup": card,
    "--background-dialog": card,
    "--background-neutral-card": card,
    "--sidebar": card,
    "--background-neutral-default": ink + "0f",
    "--background-neutral-hover": ink + "14",
    "--background-neutral-pressed": ink + "1f",
    "--background-neutral-subtle-hover": ink + "0f",
    "--background-neutral-subtle-pressed": ink + "14",
    "--background-input-default": surface,
    "--background-input-filled": `color-mix(in srgb, ${surface}, ${card})`,
    "--background-input-hover": card,
    "--background-input-pressed": surface,
    "--border-default": border,
    "--border-muted": ink + "0f",
    "--border-input": input,
    "--text-default": ink,
    "--text-subtle": subtle,
    "--text-subtlest": muted,
    "--icon-default": ink,
    "--icon-subtle": subtle,
    "--elevation-surface-default": surface,
    "--elevation-surface-overlay-default": card,
    "--elevation-surface-raised-default": card,
  };
}
function accent([pale, soft, tint, focus, bright, action, hover, pressed, strong, deep], mode) {
  const dark = mode === "dark";
  const [selected, selectedHover, selectedPressed] = dark
    ? [deep, strong, pressed]
    : [pale, soft, tint];
  const [selectedBold, selectedBoldHover, selectedBoldPressed] = dark
    ? [bright, tint, soft]
    : [hover, pressed, strong];
  const brand = dark ? tint : action;
  return {
    "--border-selected": brand,
    "--border-focused": dark ? tint : action,
    "--border-brand": brand,
    "--cover-selected": brand + "14",
    "--icon-brand": brand,
    "--icon-selected": brand,
    "--text-brand": brand,
    "--text-selected": brand,
    "--link-default": brand,
    "--link-pressed": dark ? pale : pressed,
    "--background-brand-subtle-default": dark ? focus : action,
    "--background-brand-subtle-hover": dark ? bright : hover,
    "--background-brand-subtle-pressed": dark ? tint : pressed,
    "--background-brand-subtlest-default": selected,
    "--background-brand-subtlest-hover": selectedHover,
    "--background-brand-subtlest-pressed": selectedPressed,
    "--background-brand-bold-default": dark ? bright : hover,
    "--background-brand-bold-hover": dark ? tint : pressed,
    "--background-brand-bold-pressed": dark ? soft : strong,
    "--background-brand-boldest-default": dark ? pale : deep,
    "--background-brand-boldest-hover": dark ? soft : strong,
    "--background-brand-boldest-pressed": dark ? tint : pressed,
    "--background-selected-default": selected,
    "--background-toggle-pressed": selected,
    "--background-toggle-pressed-disabled": "var(--background-neutral-default)",
    "--text-toggle-pressed-disabled": "var(--text-subtle)",
    "--background-selected-hover": selectedHover,
    "--background-selected-pressed": selectedPressed,
    "--background-selected-bold-default": selectedBold,
    "--background-selected-bold-hover": selectedBoldHover,
    "--background-selected-bold-pressed": selectedBoldPressed,
    ...(dark && {
      "--button-primary-dark-background": action,
      "--button-primary-dark-hover": hover,
      "--button-primary-dark-pressed": pressed,
    }),
  };
}
function accentPreset(label, ramp) {
  return { label, light: accent(ramp, "light"), dark: accent(ramp, "dark") };
}
function chartTokens(colors) {
  return Object.fromEntries(colors.map((color, index) => [`--chart-${index + 1}`, color]));
}
function chart(colors, shade) {
  const state = shade === "dark" ? "hover" : "default";
  return chartTokens(colors.map((color) => `var(--chart-${color}-bold-${state})`));
}
function chartPreset(label, light, dark) {
  return { label, light: chartTokens(light), dark: chartTokens(dark) };
}
var colorPresets = {
  baseColor: {
    zenos: { label: "Zenos Neutral", light: {}, dark: {} },
    slate: {
      label: "Slate",
      light: neutral("#f8fafc", "#e2e8f0", "#0f172a", "#334155", "#475569", "#cbd5e1", "#64748b"),
      dark: neutral("#0f172a", "#1e293b", "#f8fafc", "#e2e8f0", "#cbd5e1", "#475569", "#94a3b8"),
    },
    stone: {
      label: "Stone",
      light: neutral("#fafaf9", "#e7e5e4", "#1c1917", "#44403c", "#57534e", "#d6d3d1", "#78716c"),
      dark: neutral("#1c1917", "#292524", "#fafaf9", "#e7e5e4", "#d6d3d1", "#57534e", "#a8a29e"),
    },
    gray: {
      label: "Gray",
      light: neutral("#fafafa", "#e5e5e5", "#171717", "#404040", "#525252", "#d4d4d4", "#737373"),
      dark: neutral("#171717", "#262626", "#fafafa", "#e5e5e5", "#d4d4d4", "#525252", "#a3a3a3"),
    },
    zinc: {
      label: "Zinc",
      light: neutral("#fafafa", "#e4e4e7", "#18181b", "#3f3f46", "#52525b", "#d4d4d8", "#71717a"),
      dark: neutral("#18181b", "#27272a", "#fafafa", "#e4e4e7", "#d4d4d8", "#52525b", "#a1a1aa"),
    },
    mist: {
      label: "Mist",
      light: neutral("#f6fbfa", "#dceae7", "#142522", "#314b46", "#405c56", "#bfd1cd", "#627c76"),
      dark: neutral("#131e1d", "#1e302d", "#f0f9f7", "#daebe8", "#b4ceca", "#45615b", "#92aaa5"),
    },
    sand: {
      label: "Sand",
      light: neutral("#fdf9f2", "#eee5d5", "#282017", "#514436", "#605141", "#ddcfba", "#7d6d56"),
      dark: neutral("#211b14", "#30271d", "#fdf9f2", "#eee1cd", "#d8c6ad", "#584b3a", "#ac9981"),
    },
    tryhards: {
      label: "Tryhards",
      light: neutral("#f2efe7", "#ffffff", "#1a1a1a", "#4a4a4a", "#6b6b6b", "#d9d3c4", "#837d70"),
      dark: neutral("#0a0a0c", "#0f0f0f", "#f2efe8", "#9aa2ad", "#9aa2ad", "#202022", "#707681"),
    },
  },
  accent: {
    zenos: { label: "Zentara Red", light: {}, dark: {} },
    blue: accentPreset("Blue", [
      "#eff6ff",
      "#dbeafe",
      "#bfdbfe",
      "#60a5fa",
      "#93c5fd",
      "#1d4ed8",
      "#1e40af",
      "#1e3a8a",
      "#172554",
      "#101a38",
    ]),
    green: accentPreset("Green", [
      "#ecfdf5",
      "#d1fae5",
      "#a7f3d0",
      "#34d399",
      "#6ee7b7",
      "#047857",
      "#065f46",
      "#064e3b",
      "#053b2d",
      "#022c22",
    ]),
    indigo: accentPreset("Indigo", [
      "#eef2ff",
      "#e0e7ff",
      "#c7d2fe",
      "#818cf8",
      "#a5b4fc",
      "#4338ca",
      "#3730a3",
      "#312e81",
      "#24205f",
      "#1e1b4b",
    ]),
    violet: accentPreset("Violet", [
      "#f5f3ff",
      "#ede9fe",
      "#ddd6fe",
      "#a78bfa",
      "#c4b5fd",
      "#6d28d9",
      "#5b21b6",
      "#4c1d95",
      "#3a1278",
      "#2e1065",
    ]),
    teal: accentPreset("Teal", [
      "#f0fdfa",
      "#ccfbf1",
      "#99f6e4",
      "#2dd4bf",
      "#5eead4",
      "#10675f",
      "#115e59",
      "#134e4a",
      "#103b37",
      "#042f2e",
    ]),
    rose: accentPreset("Rose", [
      "#fff1f2",
      "#ffe4e6",
      "#fecdd3",
      "#fb7185",
      "#fda4af",
      "#ad1238",
      "#9f1239",
      "#881337",
      "#6c102e",
      "#4c0519",
    ]),
    amber: accentPreset("Amber", [
      "#fffbeb",
      "#fef3c7",
      "#fde68a",
      "#fbbf24",
      "#fcd34d",
      "#92400e",
      "#78350f",
      "#672d0d",
      "#54230a",
      "#451a03",
    ]),
    tryhards: {
      label: "Tryhards",
      light: {
        ...accent(
          [
            "#eef0ff",
            "#e0e4ff",
            "#cdd3ff",
            "#8c9bea",
            "#a9b4f4",
            "#040959",
            "#0a1287",
            "#1b2a8a",
            "#040741",
            "#020527",
          ],
          "light",
        ),
        "--link-hover": "#1b2a8a",
      },
      dark: {
        ...accent(
          [
            "#f1ffa1",
            "#e6ff55",
            "#d6ff1f",
            "#b4e600",
            "#d6ff1f",
            "#516400",
            "#3d4d00",
            "#303b10",
            "#242e0c",
            "#181e07",
          ],
          "dark",
        ),
        "--button-primary-dark-background": "#d6ff1f",
        "--button-primary-dark-hover": "#e6ff55",
        "--button-primary-dark-pressed": "#b4e600",
        "--button-primary-dark-foreground": "#0a0a0c",
        "--link-hover": "#e6ff55",
      },
    },
  },
  chartColor: {
    zenos: {
      label: "Zenos",
      light: chart(["red", "blue", "green", "orange", "purple"], "light"),
      dark: chart(["red", "blue", "green", "orange", "purple"], "dark"),
    },
    cool: {
      label: "Cool",
      light: chart(["blue", "teal", "purple", "sky", "indigo"], "light"),
      dark: chart(["blue", "teal", "purple", "sky", "indigo"], "dark"),
    },
    warm: {
      label: "Warm",
      light: chart(["orange", "red", "pink", "yellow", "lime"], "light"),
      dark: chart(["orange", "red", "pink", "yellow", "lime"], "dark"),
    },
    metro: chartPreset(
      "Metro",
      ["#2457ab", "#00796f", "#9e3c78", "#a45312", "#6349a7"],
      ["#77a9ff", "#48d7c3", "#f892cb", "#f5a050", "#b6a0ff"],
    ),
    forest: chartPreset(
      "Forest",
      ["#166534", "#536b15", "#147c83", "#745422", "#513c88"],
      ["#5cda93", "#b5ce55", "#65c8d2", "#e3a66c", "#bba1f4"],
    ),
    dusk: chartPreset(
      "Dusk",
      ["#46459a", "#6750a4", "#a23c70", "#a44f40", "#456980"],
      ["#8f9eff", "#c6a1fd", "#ef89bc", "#ff9a82", "#78b7d6"],
    ),
    earth: chartPreset(
      "Earth",
      ["#965934", "#5a6c39", "#775361", "#8c6314", "#39666b"],
      ["#df9a71", "#a6c47a", "#d298b7", "#dbb35c", "#75b8bf"],
    ),
  },
};
var systemSans = "ui-sans-serif, system-ui, sans-serif";
var systemSerif = "Georgia, ui-serif, serif";
function webFont(label, axes, fallback = systemSans, preloaded = false) {
  return {
    label,
    family: `"${label}", ${fallback}`,
    google: label.replaceAll(" ", "+") + axes,
    preloaded,
  };
}
var versatileFonts = {
  inter: webFont("Inter", ":ital,wght@0,400..800;1,400..800"),
  dmSans: webFont("DM Sans", ":ital,wght@0,400..800;1,400..800"),
  sourceSans: webFont("Source Sans 3", ":ital,wght@0,400..800;1,400..800"),
};
var headingFonts = {
  suse: webFont("SUSE", ":wght@100..800", systemSans, true),
  body: { label: "Same as body", family: "var(--font-body)" },
  serif: { label: "Georgia", family: systemSerif },
  ...versatileFonts,
  playfair: webFont("Playfair Display", ":wght@400..800", systemSerif),
  instrument: webFont("Instrument Serif", "", systemSerif),
  nimbusExtended: {
    label: "Nimbus Sans Extended",
    family: `"Nimbus Sans Extd", "Archivo", "Helvetica Neue", Arial, ${systemSans}`,
    google: "Archivo:wdth,wght@112.5,400..800",
  },
};
var bodyFonts = {
  albert: webFont(
    "Albert Sans",
    ":ital,wght@0,400;0,500;0,600;1,400;1,500;1,600",
    systemSans,
    true,
  ),
  system: { label: "System Sans", family: systemSans },
  serif: { label: "Georgia", family: systemSerif },
  ...versatileFonts,
  plexMono: webFont(
    "IBM Plex Mono",
    ":ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700",
    "ui-monospace, monospace",
  ),
  nimbusSans: {
    label: "Nimbus Sans",
    family: `"Nimbus Sans", "Nimbus Sans L", "Helvetica Neue", Arial, ${systemSans}`,
  },
};
var radii = {
  sharp: { label: "Sharp", values: ["0", "0", "0", "0", "0"] },
  zenos: { label: "Zenos", values: ["0.25rem", "0.375rem", "0.5rem", "0.75rem", "1rem"] },
  rounded: { label: "Rounded", values: ["0.5rem", "0.75rem", "1rem", "1.5rem", "2rem"] },
};
var themeOptions = {
  ...colorPresets,
  headingFont: headingFonts,
  bodyFont: bodyFonts,
  radius: radii,
};
function declarations(tokens, indent = "  ") {
  return Object.entries(tokens)
    .map(([name, value]) => `${indent}${name}: ${value};`)
    .join("\n");
}
function colorRules(mode, tokens, descendant = "") {
  const opposite = mode === "dark" ? "light" : "dark";
  return `:root:is(.${mode}, [data-theme="${mode}"]):not([data-theme="${opposite}"])${descendant} {
${declarations(tokens)}
}

@media (prefers-color-scheme: ${mode}) {
  :root:not([data-theme]):not(.light, .dark)${descendant} {
${declarations(tokens, "    ")}
  }
}`;
}
function darkColorRules(tokens) {
  const rules = colorRules("dark", tokens);
  if (!tokens["--button-primary-dark-foreground"]) return rules;
  const buttonSlots = [
    "button",
    "icon-button",
    "dialog-trigger",
    "dialog-close",
    "alert-dialog-trigger",
    "alert-dialog-action",
    "alert-dialog-cancel",
  ];
  const slots = buttonSlots.map((slot) => `[data-slot="${slot}"]`).join(", ");
  const compatibility = colorRules(
    "dark",
    {
      "--background-accent-red-subtle-default": "var(--button-primary-dark-background)",
      "--background-accent-red-subtle-hover": "var(--button-primary-dark-hover)",
      "--background-accent-red-subtle-pressed": "var(--button-primary-dark-pressed)",
      "--text-default": "var(--button-primary-dark-foreground)",
    },
    ` [data-variant="primary"]:where(${slots})`,
  );
  return `${rules}

${compatibility}`;
}
function getPresetTokens(settings) {
  const base = colorPresets.baseColor[settings.baseColor];
  const accent2 = colorPresets.accent[settings.accent];
  const chart2 = colorPresets.chartColor[settings.chartColor];
  const body = bodyFonts[settings.bodyFont].family;
  const [sm, md, lg, xl, xxl] = radii[settings.radius].values;
  const fonts = {
    "--font-heading": headingFonts[settings.headingFont].family,
    "--font-body": body,
    "--font-sans": body,
  };
  const radius = {
    "--radius-sm": sm,
    "--radius-md": md,
    "--radius-lg": lg,
    "--radius-xl": xl,
    "--radius-2xl": xxl,
    ...(settings.radius !== "zenos" && { "--checkbox-radius": sm }),
  };
  const colors = (mode) => ({
    ...base[mode],
    ...accent2[mode],
    ...chart2[mode],
  });
  return { fonts, radius, colors };
}
function rootRule(tokens) {
  return `:root {
${declarations(tokens)}
}`;
}
function getThemePresetStyles(settings) {
  const { fonts, radius, colors } = getPresetTokens(settings);
  return {
    fontImport: getFontImport(settings),
    font: rootRule(fonts),
    theme: [
      rootRule(radius),
      colorRules("light", colors("light")),
      darkColorRules(colors("dark")),
    ].join("\n\n"),
  };
}
function getThemeFontUrl(settings, target) {
  const fonts = [headingFonts[settings.headingFont], bodyFonts[settings.bodyFont]];
  const families = new Set(
    fonts.flatMap(({ google, preloaded }) =>
      google && (target === "export" || !preloaded) ? [google] : [],
    ),
  );
  return families.size
    ? `https://fonts.googleapis.com/css2?family=${Array.from(families).join("&family=")}&display=swap`
    : void 0;
}
function getFontImport(settings) {
  const url = getThemeFontUrl(settings, "export");
  return url ? `@import url("${url}");` : "";
}

// ../../shared/zenos-theme/preset-code.ts
var version = "z1";
var values = {
  baseColor: ["zenos", "slate", "stone", "gray", "zinc", "mist", "sand", "tryhards"],
  accent: ["zenos", "blue", "green", "indigo", "violet", "teal", "rose", "amber", "tryhards"],
  chartColor: ["zenos", "cool", "warm", "metro", "forest", "dusk", "earth"],
  headingFont: [
    "suse",
    "body",
    "serif",
    "inter",
    "dmSans",
    "sourceSans",
    "playfair",
    "instrument",
    "nimbusExtended",
  ],
  bodyFont: [
    "albert",
    "system",
    "serif",
    "inter",
    "dmSans",
    "sourceSans",
    "plexMono",
    "nimbusSans",
  ],
  radius: ["zenos", "sharp", "rounded"],
};
function decodePreset(input) {
  const code = input.trim().toLowerCase();
  if (!code.startsWith(version) || !/^[a-z0-9]{6}$/.test(code.slice(version.length))) return null;
  const index = (offset) => Number.parseInt(code.charAt(version.length + offset), 36);
  const baseColor = values.baseColor[index(0)];
  const accent2 = values.accent[index(1)];
  const chartColor = values.chartColor[index(2)];
  const headingFont = values.headingFont[index(3)];
  const bodyFont = values.bodyFont[index(4)];
  const radius = values.radius[index(5)];
  return baseColor && accent2 && chartColor && headingFont && bodyFont && radius
    ? { baseColor, accent: accent2, chartColor, headingFont, bodyFont, radius }
    : null;
}

// ../../shared/zenos-theme/preset-stylesheet.ts
function updateBlock(source, name, css, newline) {
  const start = `/* zenos:preset:${name}:start */`;
  const end = `/* zenos:preset:${name}:end */`;
  const startIndex = source.indexOf(start);
  const endIndex = source.indexOf(end);
  const block = css
    ? `${start}${newline}${css.replaceAll("\n", newline)}${newline}${end}${newline}`
    : "";
  if (startIndex === -1 && endIndex === -1) {
    if (!block) return source;
    if (name === "font-import") {
      const prefixLength =
        source.match(/^\uFEFF?(?:@charset "[^"\r\n]+";[\t ]*(?:\r?\n)?)/i)?.[0].length ??
        (source.startsWith("\uFEFF") ? 1 : 0);
      const prefix = source.slice(0, prefixLength);
      const separator2 = prefix.endsWith(";") ? newline : "";
      return `${prefix}${separator2}${block}${newline}${source.slice(prefixLength)}`;
    }
    const separator =
      !source || source.endsWith(newline + newline)
        ? ""
        : source.endsWith(newline)
          ? newline
          : newline + newline;
    return `${source}${separator}${block}`;
  }
  if (
    startIndex === -1 ||
    endIndex < startIndex ||
    source.indexOf(start, startIndex + start.length) !== -1 ||
    source.indexOf(end, endIndex + end.length) !== -1
  ) {
    throw new Error(`Invalid Zenos preset ${name} markers in the stylesheet.`);
  }
  const blockEnd = endIndex + end.length;
  const suffixIndex = source.startsWith(newline, blockEnd) ? blockEnd + newline.length : blockEnd;
  return source.slice(0, startIndex) + block + source.slice(suffixIndex);
}
function applyPresetStyles(source, settings, only) {
  const styles = getThemePresetStyles(settings);
  const newline = source.includes("\r\n") ? "\r\n" : "\n";
  let updated = source;
  if (only !== "font") updated = updateBlock(updated, "theme", styles.theme, newline);
  if (only !== "theme") {
    updated = updateBlock(updated, "font-import", styles.fontImport, newline);
    updated = updateBlock(updated, "font", styles.font, newline);
  }
  return updated;
}
export { applyPresetStyles, decodePreset };
