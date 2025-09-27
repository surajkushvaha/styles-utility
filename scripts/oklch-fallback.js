/**
 * OKLCH to Hex conversion utility for browser fallbacks
 * AI genreated
 */

function oklchToRgb(L, C, H) {
  // Convert OKLCH to OKLab
  const a = C * Math.cos(H * Math.PI / 180);
  const b = C * Math.sin(H * Math.PI / 180);
  
  // Convert OKLab to Linear RGB
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
  
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  
  let r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  let g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  let b_ = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;
  
  // Convert Linear RGB to sRGB
  const fromLinear = (c) => {
    return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  };
  
  r = fromLinear(r);
  g = fromLinear(g);
  b_ = fromLinear(b_);
  
  // Clamp to [0, 1]
  r = Math.max(0, Math.min(1, r));
  g = Math.max(0, Math.min(1, g));
  b_ = Math.max(0, Math.min(1, b_));
  
  return { r, g, b: b_ };
}

function rgbToHex(r, g, b) {
  const toHex = (c) => {
    const hex = Math.round(c * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function oklchToHex(oklchString) {
  // Parse OKLCH string: "oklch(64.9% 0.193 251.8)" or with alpha
  const match = oklchString.match(/oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)/);
  
  if (!match) return oklchString; // Return original if can't parse
  
  const L = parseFloat(match[1]) / 100; // Convert percentage to 0-1
  const C = parseFloat(match[2]);
  const H = parseFloat(match[3]);
  const alpha = match[4] ? parseFloat(match[4]) : 1;
  
  const { r, g, b } = oklchToRgb(L, C, H);
  
  if (alpha < 1) {
    // For alpha colors, convert to rgba
    return `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${alpha})`;
  }
  
  return rgbToHex(r, g, b);
}

export function addFallbackToCss(cssContent) {
  // Add hex fallbacks before OKLCH colors
  return cssContent.replace(/(\s*--[\w-]+):\s*(oklch\([^)]+\));/g, (match, property, oklchValue) => {
    const hexFallback = oklchToHex(oklchValue);
    return `${property}: ${hexFallback};\n${property}: ${oklchValue};`;
  });
}