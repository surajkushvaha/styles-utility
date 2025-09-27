import { colorConversions } from './hex-to-oklch.js';
import { createRequire } from "module";
import fs from "fs";
import path from "path";

const require = createRequire(import.meta.url);

/**
 * Convert all color files to OKLCH format
 * This script processes light.ts, dark.ts, blackA.ts, and whiteA.ts
 * AI generated
 */

// Read and parse TypeScript color files
function parseColorFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  
  // Extract color objects using regex
  const colorObjects = {};
  const exportRegex = /export const (\w+) = \{([^}]+)\}/g;
  
  let match;
  while ((match = exportRegex.exec(content)) !== null) {
    const [, name, objectContent] = match;
    
    // Parse the color values
    const colors = {};
    const colorRegex = /(\w+):\s*"([^"]+)"/g;
    let colorMatch;
    while ((colorMatch = colorRegex.exec(objectContent)) !== null) {
      const [, key, value] = colorMatch;
      colors[key] = value;
    }
    
    colorObjects[name] = colors;
  }
  
  return colorObjects;
}

// Generate TypeScript file content with OKLCH colors
function generateTSContent(colorObjects, originalContent) {
  let newContent = originalContent;
  
  // Replace each color value
  for (const [objectName, colors] of Object.entries(colorObjects)) {
    for (const [colorKey, colorValue] of Object.entries(colors)) {
      const oldPattern = new RegExp(`(${colorKey}:\\s*)"${colorValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`, 'g');
      newContent = newContent.replace(oldPattern, `$1"${colorValue}"`);
    }
  }
  
  return newContent;
}

// Convert light theme colors
function convertLightColors() {
  console.log('Converting light theme colors to OKLCH...');
  
  const lightPath = path.join(process.cwd(), 'src', 'light.ts');
  const content = fs.readFileSync(lightPath, 'utf-8');
  const colorObjects = parseColorFile(lightPath);
  
  // Convert each color object
  const convertedObjects = {};
  for (const [name, colors] of Object.entries(colorObjects)) {
    if (name.includes('P3A') || name.includes('P3')) {
      // Convert P3 colors
      convertedObjects[name] = colorConversions.convertP3Colors(colors);
    } else if (name.includes('A') && !name.includes('P3')) {
      // Convert alpha hex colors
      convertedObjects[name] = colorConversions.convertHexColors(colors);
    } else {
      // Convert regular hex colors
      convertedObjects[name] = colorConversions.convertHexColors(colors);
    }
  }
  
  // Generate new content
  let newContent = content;
  for (const [objectName, colors] of Object.entries(convertedObjects)) {
    for (const [colorKey, colorValue] of Object.entries(colors)) {
      const originalValue = colorObjects[objectName][colorKey];
      if (originalValue !== colorValue) {
        const pattern = new RegExp(`(${colorKey}:\\s*)"${originalValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`, 'g');
        newContent = newContent.replace(pattern, `$1"${colorValue}"`);
      }
    }
  }
  
  // Write the converted file
  fs.writeFileSync(lightPath, newContent);
  console.log('✅ Light theme colors converted to OKLCH');
}

// Convert dark theme colors
function convertDarkColors() {
  console.log('Converting dark theme colors to OKLCH...');
  
  const darkPath = path.join(process.cwd(), 'src', 'dark.ts');
  const content = fs.readFileSync(darkPath, 'utf-8');
  const colorObjects = parseColorFile(darkPath);
  
  // Convert each color object
  const convertedObjects = {};
  for (const [name, colors] of Object.entries(colorObjects)) {
    if (name.includes('P3A') || name.includes('P3')) {
      // Convert P3 colors
      convertedObjects[name] = colorConversions.convertP3Colors(colors);
    } else if (name.includes('A') && !name.includes('P3')) {
      // Convert alpha hex colors
      convertedObjects[name] = colorConversions.convertHexColors(colors);
    } else {
      // Convert regular hex colors
      convertedObjects[name] = colorConversions.convertHexColors(colors);
    }
  }
  
  // Generate new content
  let newContent = content;
  for (const [objectName, colors] of Object.entries(convertedObjects)) {
    for (const [colorKey, colorValue] of Object.entries(colors)) {
      const originalValue = colorObjects[objectName][colorKey];
      if (originalValue !== colorValue) {
        const pattern = new RegExp(`(${colorKey}:\\s*)"${originalValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`, 'g');
        newContent = newContent.replace(pattern, `$1"${colorValue}"`);
      }
    }
  }
  
  // Write the converted file
  fs.writeFileSync(darkPath, newContent);
  console.log('✅ Dark theme colors converted to OKLCH');
}

// Convert blackA colors
function convertBlackAColors() {
  console.log('Converting blackA colors to OKLCH...');
  
  const blackAPath = path.join(process.cwd(), 'src', 'blackA.ts');
  const content = fs.readFileSync(blackAPath, 'utf-8');
  const colorObjects = parseColorFile(blackAPath);
  
  // Convert colors
  const convertedObjects = {};
  for (const [name, colors] of Object.entries(colorObjects)) {
    if (name.includes('P3')) {
      convertedObjects[name] = colorConversions.convertP3Colors(colors);
    } else {
      convertedObjects[name] = colorConversions.convertHexColors(colors);
    }
  }
  
  // Generate new content
  let newContent = content;
  for (const [objectName, colors] of Object.entries(convertedObjects)) {
    for (const [colorKey, colorValue] of Object.entries(colors)) {
      const originalValue = colorObjects[objectName][colorKey];
      if (originalValue !== colorValue) {
        const pattern = new RegExp(`(${colorKey}:\\s*)"${originalValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`, 'g');
        newContent = newContent.replace(pattern, `$1"${colorValue}"`);
      }
    }
  }
  
  fs.writeFileSync(blackAPath, newContent);
  console.log('✅ BlackA colors converted to OKLCH');
}

// Convert whiteA colors
function convertWhiteAColors() {
  console.log('Converting whiteA colors to OKLCH...');
  
  const whiteAPath = path.join(process.cwd(), 'src', 'whiteA.ts');
  const content = fs.readFileSync(whiteAPath, 'utf-8');
  const colorObjects = parseColorFile(whiteAPath);
  
  // Convert colors
  const convertedObjects = {};
  for (const [name, colors] of Object.entries(colorObjects)) {
    if (name.includes('P3')) {
      convertedObjects[name] = colorConversions.convertP3Colors(colors);
    } else {
      convertedObjects[name] = colorConversions.convertHexColors(colors);
    }
  }
  
  // Generate new content
  let newContent = content;
  for (const [objectName, colors] of Object.entries(convertedObjects)) {
    for (const [colorKey, colorValue] of Object.entries(colors)) {
      const originalValue = colorObjects[objectName][colorKey];
      if (originalValue !== colorValue) {
        const pattern = new RegExp(`(${colorKey}:\\s*)"${originalValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`, 'g');
        newContent = newContent.replace(pattern, `$1"${colorValue}"`);
      }
    }
  }
  
  fs.writeFileSync(whiteAPath, newContent);
  console.log('✅ WhiteA colors converted to OKLCH');
}

// Main conversion function
export function convertAllColorsToOKLCH() {
  console.log('🚀 Starting OKLCH color conversion...\n');
  
  try {
    convertLightColors();
    convertDarkColors();
    convertBlackAColors();
    convertWhiteAColors();
    
    console.log('\n🎉 All colors successfully converted to OKLCH format!');
    console.log('\nNext steps:');
    console.log('1. Test the build process');
    console.log('2. Verify CSS output');
    console.log('3. Add browser fallbacks if needed');
    
  } catch (error) {
    console.error('❌ Error during conversion:', error);
    throw error;
  }
}

// Run if called directly
if (process.argv[1] && process.argv[1].endsWith('convert-to-oklch.js')) {
  convertAllColorsToOKLCH();
}