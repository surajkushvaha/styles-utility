import { fontSizes, fontWeights, lineHeights, fontSpaces } from "./fonts";
import { ColorEnum, Colors, Model, ModesType } from "./model";

/** @private */
const colorCache = new Map<string, any>();
const MAX_CACHE_SIZE = 4; // Keep only essential modules: light, dark, blackA, whiteA

/** @private */
const themeState = {
    theme: 'light' as ModesType,
    color: ColorEnum.Gray,
    initialized: false,
    allColorsLoaded: false
};

/** @private */
let styleElement: HTMLStyleElement | null = null;
let currentCSS = '';
let loadingProgress = 0;
let colorLoadPromise: Promise<void> | null = null;

/** @private */
const injectCSS = (updates: [string, string][]) => {
    if (!styleElement) {
        styleElement = document.createElement('style');
        styleElement.setAttribute('data-colors-utility', '');
        document.head.appendChild(styleElement);
    }
    
    // Use more memory-efficient CSS generation for large update sets
    const cssChunks = [':root{'];
    const chunkSize = 50; // Process in smaller chunks
    
    for (let i = 0; i < updates.length; i += chunkSize) {
        const chunk = updates.slice(i, i + chunkSize);
        cssChunks.push(chunk.map(([property, value]) => `${property}:${value}`).join(';'));
        if (i + chunkSize < updates.length) cssChunks.push(';');
    }
    cssChunks.push('}');
    
    const newCSS = cssChunks.join('');
    if (newCSS !== currentCSS) {
        styleElement.textContent = newCSS;
        currentCSS = newCSS;
        
        // Clear intermediate chunks from memory
        cssChunks.length = 0;
    }
};

/** @private */
const appendToCSS = (updates: [string, string][]) => {
    if (!styleElement) {
        injectCSS(updates);
        return;
    }
    
    // Parse existing CSS variables to avoid duplicates
    const existingVars = new Map<string, string>();
    if (currentCSS.includes(':root{')) {
        const cssContent = currentCSS.match(/:root\{([^}]*)\}/)?.[1];
        if (cssContent) {
            cssContent.split(';').forEach(rule => {
                const [prop, val] = rule.split(':');
                if (prop?.trim() && val?.trim()) {
                    existingVars.set(prop.trim(), val.trim());
                }
            });
        }
    }
    
    // Only add new or changed variables
    const newVars: [string, string][] = [];
    for (const [property, value] of updates) {
        if (!existingVars.has(property) || existingVars.get(property) !== value) {
            existingVars.set(property, value);
            newVars.push([property, value]);
        }
    }
    
    // If no new variables, skip update
    if (newVars.length === 0) return;
    
    // Rebuild CSS with all variables (existing + new)
    const allVars = Array.from(existingVars.entries());
    injectCSS(allVars);
};

/** @private */
const clearCache = () => {
    if (colorCache.size > MAX_CACHE_SIZE) {
        // Keep only the essential modules and clear others
        const essentials = ['light', 'dark', 'blackA', 'whiteA'];
        const toKeep = new Map();
        
        for (const key of essentials) {
            if (colorCache.has(key)) {
                toKeep.set(key, colorCache.get(key));
            }
        }
        
        colorCache.clear();
        for (const [key, value] of toKeep) {
            colorCache.set(key, value);
        }
    }
};

/** Clear all cached modules and reset styles (for memory cleanup) */
export const cleanup = () => {
    colorCache.clear();
    currentCSS = '';
    loadingProgress = 0;
    colorLoadPromise = null;
    if (styleElement && styleElement.parentNode) {
        styleElement.parentNode.removeChild(styleElement);
        styleElement = null;
    }
    themeState.initialized = false;
    themeState.allColorsLoaded = false;
};

/** Get current color loading progress (0-100) */
export const getLoadingProgress = () => loadingProgress;

/** Get the current theme */
export const getCurrentTheme = (): ModesType => themeState.theme;

/** Get the current color */
export const getCurrentColor = (): ColorEnum => themeState.color;

/** @private */
const loadColorModule = async (moduleName: string) => {
    if (colorCache.has(moduleName)) return colorCache.get(moduleName);
    
    clearCache(); // Prevent memory leaks
    
    try {
        const module = await import(`./${moduleName}.js`);
        colorCache.set(moduleName, module);
        return module;
    } catch {
        return null;
    }
};

/** Get available themes (light, dark) */
export const getAvailableModes = (): string[] => Model.themes;

/** Get available color palettes */
export const getAvailableColors = (): string[] => Model.colors;

/** Get available themes (alias for getAvailableModes) */
export const getAvailableThemes = (): string[] => Model.themes;

/** Get available font sizes */
export const getAvailableFontSizes = (): string[] => Model.fontSizes;

/** Get available font weights */
export const getAvailableFontWeights = (): string[] => Model.fontWeights;

/** Get available line heights */
export const getAvailableLineHeights = (): string[] => Model.lineHeights;

/** Get available letter spacing values */
export const getAvailableLetterSpacing = (): string[] => Model.letterSpacing;

/** Generate CSS variable name */
export const generateCSSVarName = (category: string, variant: string, palette?: string, theme?: string) => {
    const parts = [category, variant];
    if (palette) parts.unshift(palette);
    if (theme) parts.push(theme);
    return `--${parts.join('-')}`;
}; 

/**
 * Get all CSS variables for semantic mappings
 * @param colors The base color (default: 'gray')
 * @returns CSS variable mappings
 */
export const getAllCSSVars = (colors = 'gray'): Record<string, string> => ({
    '--bg-primary': `var(--${colors}-1)`,
    '--bg-secondary': `var(--${colors}-2)`,
    '--bg-tertiary': `var(--${colors}-3)`,
    '--border-subtle': `var(--${colors}-6)`,
    '--border-default': `var(--${colors}-7)`,
    '--text-primary': `var(--${colors}-12)`,
    '--text-secondary': `var(--${colors}-11)`,
    '--solid-default': `var(--${colors}-9)`,
    '--solid-hover': `var(--${colors}-10)`,
    '--error-bg': 'var(--error-3)',
    '--error-border': 'var(--error-7)',
    '--error-text': 'var(--error-11)',
    '--error-solid': 'var(--error-9)',
    '--warning-bg': 'var(--warning-3)',
    '--warning-border': 'var(--warning-7)', 
    '--warning-text': 'var(--warning-11)',
    '--warning-solid': 'var(--warning-9)',
    '--success-bg': 'var(--success-3)',
    '--success-border': 'var(--success-7)',
    '--success-text': 'var(--success-11)',
    '--success-solid': 'var(--success-9)',
    '--info-bg': 'var(--info-3)',
    '--info-border': 'var(--info-7)',
    '--info-text': 'var(--info-11)',
    '--info-solid': 'var(--info-9)',
    ...Object.fromEntries(Object.entries(fontSizes).map(([size, value]) => [`--font-size-${size}`, value])),
    ...Object.fromEntries(Object.entries(fontWeights).map(([weight, value]) => [`--font-weight-${weight}`, value.toString()])),
    ...Object.fromEntries(Object.entries(lineHeights).map(([lineHeight, value]) => [`--line-height-${lineHeight}`, value.toString()])),
    ...Object.fromEntries(Object.entries(fontSpaces).map(([space, value]) => [`--font-space-${space}`, value]))
});

/**
 * Preload ALL colors efficiently for production UI usage
 * Ensures no FOUC or missing colors in massive UIs
 * @param color Primary color for semantic mappings
 * @param theme Theme mode (light/dark)
 */
export const applyColorPalette = async (color: ColorEnum, theme: ModesType = themeState.theme) => {
    if (typeof document === 'undefined') return;
    
    // If colors are already fully loaded and same theme, just update CSS vars if color changed
    if (themeState.allColorsLoaded && themeState.theme === theme) {
        // Only update if the color actually changed
        if (themeState.color !== color) {
            const semanticVars = getAllCSSVars(color);
            requestAnimationFrame(() => {
                // Only update semantic mappings, don't reload all colors
                const updates = Object.entries(semanticVars);
                appendToCSS(updates);
            });
            themeState.color = color;
        }
        return;
    }
    
    // For production: Load ALL colors in one efficient batch
    await ensureAllColorsLoaded(theme);
    
    // Update semantic mappings for the selected primary color
    const semanticVars = getAllCSSVars(color);
    requestAnimationFrame(() => {
        const updates = Object.entries(semanticVars);
        appendToCSS(updates);
    });
    
    themeState.color = color;
    // Note: themeState.theme is now set in setTheme() before calling this function
};

/**
 * Ensure all colors are loaded before any UI renders
 * Production-safe: prevents FOUC and missing colors
 */
const ensureAllColorsLoaded = async (theme: ModesType): Promise<void> => {
    // Return existing promise if already loading
    if (colorLoadPromise) return colorLoadPromise;
    
    // If already loaded for this theme, dispatch event and return immediately
    if (themeState.allColorsLoaded && themeState.theme === theme) {
        // Still dispatch event for consistency
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('colorsLoaded', { 
                detail: { theme, totalColors: Colors.length }
            }));
        }
        return;
    }
    
    colorLoadPromise = (async () => {
        const allUpdates: [string, string][] = [['--black', 'black'], ['--white', 'white']];
        
        // Load core modules once
        const [lightModule, darkModule, blackAModule, whiteAModule] = await Promise.all([
            loadColorModule('light'), loadColorModule('dark'), 
            loadColorModule('blackA'), loadColorModule('whiteA')
        ]);
        
        // Universal alpha colors
        if (blackAModule?.blackA && whiteAModule?.whiteA) {
            const { blackA, whiteA } = { blackA: blackAModule.blackA, whiteA: whiteAModule.whiteA };
            
            for (let i = 1; i <= 12; i++) {
                const blackAValue = blackA[`blackA${i}` as keyof typeof blackA];
                const whiteAValue = whiteA[`whiteA${i}` as keyof typeof whiteA];
                
                if (blackAValue) allUpdates.push([`--black-a${i}`, blackAValue as string]);
                if (whiteAValue) allUpdates.push([`--white-a${i}`, whiteAValue as string]);
            }
        }
        
        // Process all colors in optimized parallel batches
        const batchSize = 8; // Larger batches for better performance
        const batches: Promise<[string, string][]>[] = [];
        
        for (let i = 0; i < Colors.length; i += batchSize) {
            const batch = Colors.slice(i, i + batchSize);
            
            const batchPromise = Promise.all(
                batch.map(async (colorName) => {
                    const colorUpdates: [string, string][] = [];
                    const colorScale = theme === 'light' ? lightModule?.[colorName] : darkModule?.[`${colorName}Dark`];
                    const alphaScale = theme === 'light' ? lightModule?.[`${colorName}A`] : darkModule?.[`${colorName}DarkA`];
                    
                    if (colorScale) {
                        for (let j = 1; j <= 12; j++) {
                            const colorValue = colorScale[`${colorName}${j}`];
                            if (colorValue) colorUpdates.push([`--${colorName}-${j}`, colorValue]);
                        }
                    }
                    
                    if (alphaScale) {
                        for (let j = 1; j <= 12; j++) {
                            const alphaValue = alphaScale[`${colorName}A${j}`];
                            if (alphaValue) colorUpdates.push([`--${colorName}-a${j}`, alphaValue]);
                        }
                    }
                    
                    return colorUpdates;
                })
            ).then(results => results.flat());
            
            batches.push(batchPromise);
        }
        
        // Wait for all batches and flatten results
        const batchResults = await Promise.all(batches);
        allUpdates.push(...batchResults.flat());
        
        // Add semantic colors
        await addSemanticColors(allUpdates, theme, lightModule, darkModule);
        
        // Apply all colors in one atomic update
        requestAnimationFrame(() => {
            injectCSS(allUpdates);
        });
        
        themeState.allColorsLoaded = true;
        themeState.theme = theme;
        loadingProgress = 100;
        
        // Dispatch completion event
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('colorsLoaded', { 
                detail: { theme, totalColors: Colors.length }
            }));
        }
        
        // Clear the promise after completion
        colorLoadPromise = null;
    })();
    
    return colorLoadPromise;
};



/**
 * Load additional color palette on-demand
 * @param colorName Color to load
 * @param theme Theme mode
 */
export const loadColorOnDemand = async (colorName: string, theme: ModesType = themeState.theme) => {
    if (typeof document === 'undefined') return;
    
    const [lightModule, darkModule] = await Promise.all([
        loadColorModule('light'), loadColorModule('dark')
    ]);
    
    const updates: [string, string][] = [];
    const colorScale = theme === 'light' ? lightModule?.[colorName] : darkModule?.[`${colorName}Dark`];
    const alphaScale = theme === 'light' ? lightModule?.[`${colorName}A`] : darkModule?.[`${colorName}DarkA`];
    
    if (colorScale) {
        for (let i = 1; i <= 12; i++) {
            const colorValue = colorScale[`${colorName}${i}`];
            if (colorValue) updates.push([`--${colorName}-${i}`, colorValue]);
        }
    }
    
    if (alphaScale) {
        for (let i = 1; i <= 12; i++) {
            const alphaValue = alphaScale[`${colorName}A${i}`];
            if (alphaValue) updates.push([`--${colorName}-a${i}`, alphaValue]);
        }
    }
    
    if (updates.length > 0) {
        requestAnimationFrame(() => {
            // Append new colors to existing CSS
            const existingCSS = styleElement?.textContent || '';
            const newRules = updates.map(([property, value]) => `${property}:${value}`).join(';');
            const updatedCSS = existingCSS.replace('}', `;${newRules}}`);
            if (styleElement) styleElement.textContent = updatedCSS;
        });
    }
};

/** @private */
async function addSemanticColors(updates: [string, string][], theme: ModesType, lightModule: any, darkModule: any) {
    const semanticColorMap = {
        error: Model.semantic.error[0],
        warning: Model.semantic.warning[0], 
        success: Model.semantic.success[0],
        info: Model.semantic.info[0]
    };
    
    for (const [semantic, colorName] of Object.entries(semanticColorMap)) {
        const colorScale = theme === 'light' ? lightModule?.[colorName] : darkModule?.[`${colorName}Dark`];
        const alphaScale = theme === 'light' ? lightModule?.[`${colorName}A`] : darkModule?.[`${colorName}DarkA`];
            
        if (colorScale) {
            for (let i = 1; i <= 12; i++) {
                const colorValue = colorScale[`${colorName}${i}`];
                if (colorValue) updates.push([`--${semantic}-${i}`, colorValue]);
            }
            
            const stateConfig = Model.cssVars.state[semantic as keyof typeof Model.cssVars.state];
            if (stateConfig) {
                const bgValue = colorScale[`${colorName}${stateConfig.bg.scale}`];
                const borderValue = colorScale[`${colorName}${stateConfig.border.scale}`];
                const textValue = colorScale[`${colorName}${stateConfig.text.scale}`];
                const solidValue = colorScale[`${colorName}${stateConfig.solid.scale}`];
                
                if (bgValue) updates.push([`--${semantic}-bg`, bgValue]);
                if (borderValue) updates.push([`--${semantic}-border`, borderValue]);
                if (textValue) updates.push([`--${semantic}-text`, textValue]);
                if (solidValue) updates.push([`--${semantic}-solid`, solidValue]);
            }
        }
        
        if (alphaScale) {
            for (let i = 1; i <= 12; i++) {
                const alphaValue = alphaScale[`${colorName}A${i}`];
                if (alphaValue) updates.push([`--${semantic}-a${i}`, alphaValue]);
            }
        }
    }
}

/** Toggle between light and dark theme */
export const toggleTheme = async () => {
    const newTheme = themeState.theme === 'light' ? 'dark' : 'light';
    await setTheme(newTheme);
    return newTheme;
};

/** Set theme mode with production-safe color loading */
export const setTheme = async (theme: ModesType) => {
    if (typeof document === 'undefined') return;
    
    document.body.classList.toggle('light', theme === 'light');
    document.body.classList.toggle('dark', theme === 'dark');
    
    // Reset color loading state for new theme
    if (theme !== themeState.theme) {
        themeState.allColorsLoaded = false;
        colorLoadPromise = null;
        currentCSS = ''; // Clear CSS cache for new theme
    }
    
    // Update theme state before applying palette to avoid duplicate loading
    const previousTheme = themeState.theme;
    themeState.theme = theme;
    
    await applyColorPalette(themeState.color, theme);
};

/** Set primary color palette */
export const setPrimaryColor = async (color: ColorEnum) => {
    await applyColorPalette(color, themeState.theme);
};

/** Get alpha color scales */
export const getAlphaColors = async () => {
    const [blackAModule, whiteAModule] = await Promise.all([
        loadColorModule('blackA'),
        loadColorModule('whiteA')
    ]);
    
    return { 
        blackA: blackAModule?.blackA || {}, 
        whiteA: whiteAModule?.whiteA || {}
    };
};

/** Get color scales for specific color and theme */
export const getColors = async (color: ColorEnum, theme: ModesType = themeState.theme) => {
    const [lightModule, darkModule] = await Promise.all([
        loadColorModule('light'),
        loadColorModule('dark')
    ]);

    return {
        light: lightModule?.[color] || {},
        dark: darkModule?.[color] || {}
    };
};

/**
 * Initialize theme system with production-safe preloading
 * Ensures all colors are ready before UI renders
 * @param options Configuration options
 */
export const initTheme = async (options: {
    theme?: ModesType;
    color?: ColorEnum;
    detectSystemTheme?: boolean;
    preloadColors?: boolean;
} = {}) => {
    if (typeof document === 'undefined' || themeState.initialized) return;
    
    const { 
        theme = 'light', 
        color = ColorEnum.Gray, 
        detectSystemTheme = true,
        preloadColors = true 
    } = options;
    
    let initialTheme = theme;
    if (detectSystemTheme && window.matchMedia) {
        const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
        initialTheme = darkModeQuery.matches ? 'dark' : 'light';
        
        darkModeQuery.addEventListener('change', async ({ matches }) => {
            await setTheme(matches ? 'dark' : 'light');
        });
    }
    
    themeState.initialized = true;
    
    // Set initial theme state to prevent duplicate loading
    themeState.theme = initialTheme;
    
    if (preloadColors) {
        // Preload all colors to prevent UI issues
        await ensureAllColorsLoaded(initialTheme);
    }
    
    await setTheme(initialTheme);
    await setPrimaryColor(color);
};

/**
 * Preload all colors for production apps
 * Call this before mounting UI components
 */
export const preloadAllColors = async (theme?: ModesType) => {
    const targetTheme = theme || themeState.theme;
    await ensureAllColorsLoaded(targetTheme);
};

/**
 * Check if all colors are loaded and ready
 */
export const areColorsReady = (): boolean => {
    return themeState.allColorsLoaded;
};