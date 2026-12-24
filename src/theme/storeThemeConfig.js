import { isAlaaStore } from "./alaaTheme.js";

export const JUBEH_STORE_SLUG = "jubeh-office-furniture";

const themeConfigs = {
  dudeSports: {
    defaultVariant: "dude-sports",
    availableVariants: ["dude-sports"],
  },
  jubeh: {
    defaultVariant: "jubeh-dark",
    availableVariants: ["jubeh-light", "jubeh-dark"],
  },
  appNavbar: {
    defaultVariant: "app-navbar-dark",
    availableVariants: ["app-navbar-light", "app-navbar-dark"],
  },
  electropulse: {
    defaultVariant: "electropulse-dark",
    availableVariants: ["electropulse", "electropulse-dark"],
  },
  default: {
    defaultVariant: "light",
    availableVariants: ["light", "dark"],
  },
  pink: {
    defaultVariant: "pink",
    availableVariants: ["pink", "pink-dark"],
  },
  black: {
    defaultVariant: "black",
    availableVariants: ["black", "black-light"],
  },
  green: {
    defaultVariant: "nature",
    availableVariants: ["nature", "nature-dark"],
  },
  blue: {
    defaultVariant: "blue",
    availableVariants: ["blue", "blue-dark"],
  },
  brown: {
    defaultVariant: "brown",
    availableVariants: ["brown", "brown-dark"],
  },
  purple: {
    defaultVariant: "purple",
    availableVariants: ["purple", "purple-dark"],
  },
  gold: {
    defaultVariant: "gold",
    availableVariants: ["gold", "gold-dark"],
  },
  deepGreen: {
    defaultVariant: "deep-green",
    availableVariants: ["deep-green", "deep-green-dark"],
  },
  red: {
    defaultVariant: "red",
    availableVariants: ["red", "red-dark"],
  },
};

const legacyThemeBySlug = {
  "demo-brown-market": "n",
  "demo-deep-green-shop": "e",
  "demo-gold-gallery": "y",
  "demo-purple-boutique": "v",
  "demo-red-corner": "r",
  eman: "v",
  isra_essence: "y",
  nutellalab: "n",
};

function normalize(value) {
  return String(value ?? "").trim().toLowerCase();
}

function resolveTemplate(store) {
  const template = normalize(store?.themeTemplate ?? store?.ThemeTemplate);
  const slug = normalize(store?.slug ?? store?.Slug);

  // Compatibility for the currently deployed API, which returns D for these
  // stores even though their persisted template codes are newer.
  return template === "d" && legacyThemeBySlug[slug]
    ? legacyThemeBySlug[slug]
    : template;
}

export function resolveStoreThemeConfig(store) {
  if (resolveTemplate(store) === "s") return themeConfigs.dudeSports;
  if (normalize(store?.slug ?? store?.Slug) === "veloura-luxe") return { defaultVariant: "gold", availableVariants: ["gold"] };
  if (isAlaaStore(store)) return { defaultVariant: "deep-green", availableVariants: ["deep-green"] };
  if (normalize(store?.slug ?? store?.Slug) === JUBEH_STORE_SLUG) {
    return themeConfigs.jubeh;
  }
  switch (resolveTemplate(store)) {
    case "o":
    case "app-navbar":
      return themeConfigs.appNavbar;
    case "t":
    case "electropulse":
      return themeConfigs.electropulse;
    case "p":
    case "pink":
      return themeConfigs.pink;
    case "b":
    case "black":
      return themeConfigs.black;
    case "g":
    case "f":
    case "forest":
    case "green":
      return themeConfigs.green;
    case "u":
    case "blue":
    case "azure":
      return themeConfigs.blue;
    case "k":
    case "library":
    case "c":
    case "category-grid":
    case "n":
    case "brown":
      return themeConfigs.brown;
    case "v":
    case "purple":
      return themeConfigs.purple;
    case "y":
    case "gold":
    case "yellow":
      return themeConfigs.gold;
    case "e":
    case "deep-green":
    case "dark-green":
      return themeConfigs.deepGreen;
    case "r":
    case "red":
      return themeConfigs.red;
    case "dark":
    case "darl":
      return {
        ...themeConfigs.default,
        defaultVariant: "dark",
      };
    default:
      return themeConfigs.default;
  }
}
