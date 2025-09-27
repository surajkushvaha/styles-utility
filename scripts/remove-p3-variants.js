import fs from "fs";

/**
 * Remove all P3 variants from color files
 * This simplifies the API by removing redundant P3 exports since OKLCH handles wide gamut
 */

function removeP3Variants(filePath) {
  console.log(`Processing ${filePath}...`);
  
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  
  const filteredLines = [];
  let skipBlock = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Start of P3 or P3A export block
    if (line.match(/^export const \w+P3A? = \{/)) {
      skipBlock = true;
      continue;
    }
    
    // End of block
    if (skipBlock && line.match(/^\};/)) {
      skipBlock = false;
      // Skip the closing brace and any following empty line
      if (i + 1 < lines.length && lines[i + 1].trim() === '') {
        i++; // Skip the empty line too
      }
      continue;
    }
    
    // Skip lines within P3 block
    if (skipBlock) {
      continue;
    }
    
    filteredLines.push(line);
  }
  
  const cleanedContent = filteredLines.join('\n');
  fs.writeFileSync(filePath, cleanedContent);
  console.log(`✅ Removed P3 variants from ${filePath}`);
}

function cleanAllColorFiles() {
  console.log('🧹 Cleaning P3 variants from color files...\n');
  
  const filesToClean = [
    'src/light.ts',
    'src/dark.ts'
  ];
  
  filesToClean.forEach(file => {
    try {
      removeP3Variants(file);
    } catch (error) {
      console.error(`❌ Error processing ${file}:`, error.message);
    }
  });
  
  console.log('\n🎉 P3 cleanup complete!');
  console.log('\nBenefits:');
  console.log('✅ Simpler API - No more P3 variants to choose from');
  console.log('✅ Same quality - OKLCH provides equivalent wide gamut support');
  console.log('✅ Auto-fallback - Build system handles browser compatibility');
}

// Run if called directly
if (process.argv[1] && process.argv[1].endsWith('remove-p3-variants.js')) {
  cleanAllColorFiles();
}

export { cleanAllColorFiles };