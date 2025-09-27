/**
 * @reference https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale
 * @reference https://www.radix-ui.com/colors/docs/palette-composition/composing-a-palette
 * @description Enhanced Radix color model for CSS custom property generation
 */

import { fontSizes, fontSpaces, fontWeights, lineHeights } from "./fonts";
export const Colors = [
  "amber", "blue", "bronze", "brown", "crimson", "cyan", "gold", "grass", 
  "gray", "green", "indigo", "iris", "jade", "lime", "mauve", "mint", "olive", 
  "orange", "pink", "plum", "purple", "red", "ruby", "sage", "sky", "slate", 
  "teal", "violet", "yellow"
] as const;

export enum ColorEnum {
  Amber = "amber",
  Blue = "blue",
  Bronze = "bronze",
  Brown = "brown",
  Crimson = "crimson",
  Cyan = "cyan",
  Gold = "gold",
  Grass = "grass",
  Gray = "gray",
  Green = "green",
  Indigo = "indigo",
  Iris = "iris",
  Jade = "jade",
  Lime = "lime",
  Mauve = "mauve",
  Mint = "mint",
  Olive = "olive",
  Orange = "orange",
  Pink = "pink",
  Plum = "plum",
  Purple = "purple",
  Red = "red",
  Ruby = "ruby",
  Sage = "sage",
  Sky = "sky",
  Slate = "slate",
  Teal = "teal",
  Violet = "violet",
  Yellow = "yellow",
}

export const Modes = ["light", "dark"] as const;
export type ModesType = typeof Modes[number];

export type Color = typeof Colors[number];
const colors =  [
  "amber", "blue", "bronze", "brown", "crimson", "cyan", "gold", "grass", 
  "gray", "green", "indigo", "iris", "jade", "lime", "mauve", "mint", "olive", 
  "orange", "pink", "plum", "purple", "red", "ruby", "sage", "sky", "slate", 
  "teal", "violet", "yellow"
];

export const Model = {
    // Font sizes
    fontSizes: [...Object.keys(fontSizes)],
    // Font weights
    fontWeights: [...Object.keys(fontWeights)],
    // Base color palettes
    colors: colors,
    
    // Font line heights
    lineHeights: [...Object.keys(lineHeights)],

    // Font letter spacing
    letterSpacing: [...Object.keys(fontSpaces)],

    // Theme variants
    themes: [...Modes],
    
    // Semantic color mappings
    semantic: {
        error: ["red", "tomato", "crimson", "ruby"],
        success: ["green", "teal", "jade", "grass", "mint"],
        warning: ["yellow", "orange", "amber"],
        info: ["blue", "cyan", "sky", "indigo"],
        neutral: ["gray", "mauve", "slate", "sage", "olive", "sand"]
    },
    
    // CSS custom property structure with scale mappings
    cssVars: {
        // Background colors
        background: {
            primary: { scale: 1, description: "Main page background" },
            secondary: { scale: 2, description: "Subtle sections without being obvious" },
            tertiary: { scale: 3, description: "Default component background" },
            overlay: { scale: 4, description: "Modal/overlay backgrounds" }
        },
        
        // Interactive component backgrounds
        component: {
            default: { scale: 3, description: "Default component background" },
            hover: { scale: 4, description: "Hovered component background" },
            active: { scale: 5, description: "Active/Selected component background" },
            disabled: { scale: 2, description: "Disabled component background" }
        },
        
        // Border colors
        border: {
            subtle: { scale: 6, description: "Subtle borders and separators" },
            default: { scale: 7, description: "UI element border and focus rings" },
            hover: { scale: 8, description: "Hovered UI element border" },
            strong: { scale: 9, description: "Strong borders" }
        },
        
        // Solid backgrounds (buttons, badges, etc.)
        solid: {
            default: { scale: 9, description: "Solid backgrounds" },
            hover: { scale: 10, description: "Hovered solid backgrounds" },
            text: { scale: 12, description: "Text on solid backgrounds (contrast)" }
        },
        
        // Text colors
        text: {
            primary: { scale: 12, description: "High-contrast text" },
            secondary: { scale: 11, description: "Low-contrast text" },
            tertiary: { scale: 10, description: "Muted text" },
            disabled: { scale: 9, description: "Disabled text" },
            inverse: { scale: 1, description: "Text on dark backgrounds" }
        },
        
        // State-specific colors
        state: {
            error: { 
                bg: { scale: 3, semantic: "error" },
                border: { scale: 7, semantic: "error" },
                text: { scale: 11, semantic: "error" },
                solid: { scale: 9, semantic: "error" }
            },
            success: { 
                bg: { scale: 3, semantic: "success" },
                border: { scale: 7, semantic: "success" },
                text: { scale: 11, semantic: "success" },
                solid: { scale: 9, semantic: "success" }
            },
            warning: { 
                bg: { scale: 3, semantic: "warning" },
                border: { scale: 7, semantic: "warning" },
                text: { scale: 11, semantic: "warning" },
                solid: { scale: 9, semantic: "warning" }
            },
            info: { 
                bg: { scale: 3, semantic: "info" },
                border: { scale: 7, semantic: "info" },
                text: { scale: 11, semantic: "info" },
                solid: { scale: 9, semantic: "info" }
            }
        }
    },
    
};
