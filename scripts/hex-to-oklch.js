import fs from "fs";
import path from "path";

/**
 * Convert hex colors to OKLCH format
 * This utility handles the conversion of all color formats to OKLCH
 * AI generated
 */

// Utility functions for color conversion
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16) / 255,
    g: parseInt(result[2], 16) / 255,
    b: parseInt(result[3], 16) / 255
  } : null;
}

function hexAlphaToRgba(hex) {
  if (hex.length === 9) { // #rrggbbaa
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16) / 255,
      g: parseInt(result[2], 16) / 255,
      b: parseInt(result[3], 16) / 255,
      a: parseInt(result[4], 16) / 255
    } : null;
  }
  return null;
}

function rgbToOklch(r, g, b) {
  // Convert RGB to Linear RGB
  const toLinear = (c) => {
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);
  
  // Convert Linear RGB to XYZ (D65 illuminant)
  const x = 0.4124564 * lr + 0.3575761 * lg + 0.1804375 * lb;
  const y = 0.2126729 * lr + 0.7151522 * lg + 0.0721750 * lb;
  const z = 0.0193339 * lr + 0.1191920 * lg + 0.9503041 * lb;
  
  // Convert XYZ to OKLab
  const l_ = Math.cbrt(0.8189330101 * x + 0.3618667424 * y - 0.1288597137 * z);
  const m_ = Math.cbrt(0.0329845436 * x + 0.9293118715 * y + 0.0361456387 * z);
  const s_ = Math.cbrt(0.0482003018 * x + 0.2643662691 * y + 0.6338517070 * z);
  
  const l = 0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_;
  const b_ = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_;
  
  // Convert OKLab to OKLCH
  const L = l;
  const C = Math.sqrt(a * a + b_ * b_);
  let H = Math.atan2(b_, a) * 180 / Math.PI;
  if (H < 0) H += 360;
  
  return { L, C, H };
}

function formatOklch(L, C, H, alpha = 1) {
  const lightness = Math.round(L * 1000) / 10; // Convert to percentage with 1 decimal
  const chroma = Math.round(C * 1000) / 1000; // 3 decimal places
  const hue = Math.round(H * 10) / 10; // 1 decimal place
  
  if (alpha < 1) {
    const alphaValue = Math.round(alpha * 1000) / 1000;
    return `oklch(${lightness}% ${chroma} ${hue} / ${alphaValue})`;
  }
  
  return `oklch(${lightness}% ${chroma} ${hue})`;
}

function hexToOklch(hex) {
  // Handle alpha hex colors
  if (hex.length === 9) {
    const rgba = hexAlphaToRgba(hex);
    if (!rgba) return hex;
    const { L, C, H } = rgbToOklch(rgba.r, rgba.g, rgba.b);
    return formatOklch(L, C, H, rgba.a);
  }
  
  // Handle regular hex colors
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const { L, C, H } = rgbToOklch(rgb.r, rgb.g, rgb.b);
  return formatOklch(L, C, H);
}

function displayP3ToOklch(p3String) {
  // Parse display-p3 format: "color(display-p3 0.988 0.988 0.988)" or with alpha
  const match = p3String.match(/color\(display-p3 ([\d.]+) ([\d.]+) ([\d.]+)(?:\s*\/\s*([\d.]+))?\)/);
  if (!match) return p3String;
  
  const r = parseFloat(match[1]);
  const g = parseFloat(match[2]);
  const b = parseFloat(match[3]);
  const alpha = match[4] ? parseFloat(match[4]) : 1;
  
  const { L, C, H } = rgbToOklch(r, g, b);
  return formatOklch(L, C, H, alpha);
}

// Color conversion mappings
const colorConversions = {
  // Convert hex colors
  convertHexColors: (colorObj) => {
    const converted = {};
    for (const [key, value] of Object.entries(colorObj)) {
      if (typeof value === 'string' && value.startsWith('#')) {
        converted[key] = hexToOklch(value);
      } else {
        converted[key] = value;
      }
    }
    return converted;
  },
  
  // Convert display-p3 colors to OKLCH
  convertP3Colors: (colorObj) => {
    const converted = {};
    for (const [key, value] of Object.entries(colorObj)) {
      if (typeof value === 'string' && value.startsWith('color(display-p3')) {
        converted[key] = displayP3ToOklch(value);
      } else {
        converted[key] = value;
      }
    }
    return converted;
  }
};

export { colorConversions, hexToOklch, displayP3ToOklch };