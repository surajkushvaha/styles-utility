// Example usage of styles-utility
// For local testing, import from dist folder
// When installed via GitHub, users would import from 'styles-utility'
import { 
  initTheme, 
  toggleTheme, 
  setPrimaryColor, 
  setTheme,
  getCurrentTheme,
  getCurrentColor,
  getAvailableColors,
  ColorEnum,
  cleanup,
  preloadAllColors,
  areColorsReady
} from '../dist/index.mjs';
// Show that ALL colors are available
const availableColors = [
  'amber', 'blue', 'bronze', 'brown', 'crimson', 'cyan', 'gold', 'grass',
  'gray', 'green', 'indigo', 'iris', 'jade', 'lime', 'mauve', 'mint', 'olive',
  'orange', 'pink', 'plum', 'purple', 'red', 'ruby', 'sage', 'sky', 'slate',
  'teal', 'violet', 'yellow'
];
// Theme controls
function setupThemeControls() {
  const container = document.getElementById('theme-controls');
  
  // Theme toggle button
  const toggleButton = document.createElement('button');
  toggleButton.textContent = '🌓 Toggle Theme';
  toggleButton.style.cssText = `
    background: var(--solid-default);
    color: var(--text-primary);
    border: 1px solid var(--border-default);
    padding: 0.75rem 1.5rem;
  `;
  
  toggleButton.addEventListener('click', async () => {
    console.log('🔄 Toggle theme clicked');
    const newTheme = await toggleTheme();
    console.log(`✅ Switched to ${newTheme} theme`);
    updateUI();
  });
  
  // Light theme button
  const lightButton = document.createElement('button');
  lightButton.textContent = '☀️ Light';
  lightButton.style.cssText = `
    background: var(--bg-tertiary);
    color: var(--text-primary);
    border: 1px solid var(--border-default);
    padding: 0.75rem 1.5rem;
  `;
  
  lightButton.addEventListener('click', async () => {
    await setTheme('light');
    updateUI();
  });
  
  // Dark theme button
  const darkButton = document.createElement('button');
  darkButton.textContent = '🌙 Dark';
  darkButton.style.cssText = `
    background: var(--bg-tertiary);
    color: var(--text-primary);
    border: 1px solid var(--border-default);
    padding: 0.75rem 1.5rem;
  `;
  
  darkButton.addEventListener('click', async () => {
    await setTheme('dark');
    updateUI();
  });
  
  container.append(toggleButton, lightButton, darkButton);
}

// Color theme controls
function setupColorControls() {
  const container = document.getElementById('color-controls');
  const allColors = getAvailableColors();
  allColors.forEach(name => {
    const button = document.createElement('button');
    button.textContent = `${name.charAt(0).toUpperCase() + name.slice(1)}`;
    button.style.cssText = `
      background: var(--${name}-9);
      color: var(--white);
      border: 1px solid var(--${name}-1);
      padding: 0.5rem 1rem;
      font-weight: var(--font-weight-bold);
    `;
    
    button.addEventListener('click', async () => {
      await setPrimaryColor(name);
      console.log(`Changed to ${name} theme`);
      updateColorPalette();
      updateUI();
    });
    
    container.appendChild(button);
  });
}

// Color palette preview
function updateColorPalette() {
  const container = document.getElementById('color-palette');
  container.innerHTML = '';
  
  
  
  // Get current primary color for highlighting
  const currentColor = getCurrentColor();
  
  // Create a section for each color
  availableColors.forEach(colorName => {
    const colorSection = document.createElement('div');
    colorSection.style.cssText = `
      display: flex;
      // margin: 1rem 0;
      padding: 0rem;
      border-radius: 6px;
      ${colorName === currentColor ? 'border: 2px solid var(--border-hover);' : ''}
    `;
    
    const colorTitle = document.createElement('h4');
    colorTitle.textContent = `${colorName.charAt(0).toUpperCase() + colorName.slice(1)} ${colorName === currentColor ? '(Primary)' : ''}`;
    colorTitle.style.cssText = `
      flex: 1;
      margin: 0;
      font-size: var(--font-size-sm);
      color: var(--text-secondary);
    `;
    
    const swatchContainer = document.createElement('div');
    swatchContainer.style.cssText = `
      display: flex;
      gap: 2px;
      flex-wrap: wrap;
    `;
    
    // Create swatches for this color (showing first 6 scales)
    for (let i = 1; i <= 12; i++) {
      const colorDemo = document.createElement('div');
      colorDemo.className = 'color-demo';
      colorDemo.textContent = i;
      colorDemo.title = `--${colorName}-${i}`;
      colorDemo.style.cssText = `
        background-color: var(--${colorName}-${i});
        color: ${i <= 3 ? 'var(--text-primary)' : 'var(--white)'};
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: var(--font-size-xs);
        border-radius: 4px;
        cursor: pointer;
        font-weight: var(--font-weight-medium);
      `;
      
      swatchContainer.appendChild(colorDemo);
    }
    
    colorSection.appendChild(colorTitle);
    colorSection.appendChild(swatchContainer);
    container.appendChild(colorSection);
  });
}

// Semantic colors demo
function setupSemanticColors() {
  const container = document.getElementById('semantic-colors');
  
  const semanticColors = [
    { name: 'Error', prefix: 'error', emoji: '❌', example: 'Something went wrong!' },
    { name: 'Warning', prefix: 'warning', emoji: '⚠️', example: 'Please be careful!' },
    { name: 'Success', prefix: 'success', emoji: '✅', example: 'Task completed!' },
    { name: 'Info', prefix: 'info', emoji: 'ℹ️', example: 'Here\'s some information.' }
  ];
  
  semanticColors.forEach(({ name, prefix, emoji, example }) => {
    const card = document.createElement('div');
    card.style.cssText = `
      background: var(--${prefix}-bg);
      border: 1px solid var(--${prefix}-border);
      color: var(--${prefix}-text);
      padding: 1rem;
      border-radius: 6px;
      margin: 0.5rem;
      min-width: 200px;
    `;
    
    const title = document.createElement('h4');
    title.textContent = `${emoji} ${name}`;
    title.style.cssText = `
      margin: 0 0 0.5rem 0;
      font-weight: var(--font-weight-semibold);
      color: var(--${prefix}-text);
    `;
    
    const text = document.createElement('p');
    text.textContent = example;
    text.style.cssText = `
      margin: 0;
      font-size: var(--font-size-sm);
      color: var(--${prefix}-text);
    `;
    
    const button = document.createElement('button');
    button.textContent = 'Action';
    button.style.cssText = `
      background: var(--${prefix}-solid);
      color: white;
      border: none;
      padding: 0.25rem 0.75rem;
      border-radius: 4px;
      font-size: var(--font-size-xs);
      margin-top: 0.5rem;
      cursor: pointer;
    `;
    
    card.append(title, text, button);
    container.appendChild(card);
  });
}

// Progressive loading indicator
function setupLoadingIndicator() {
  const indicator = document.createElement('div');
  indicator.id = 'loading-indicator';
  indicator.style.cssText = `
    position: fixed;
    top: 10px;
    left: 10px;
    background: var(--bg-tertiary);
    border: 1px solid var(--border-default);
    padding: 0.5rem;
    border-radius: 6px;
    font-size: var(--font-size-xs);
    color: var(--text-secondary);
    z-index: 1000;
    display: none;
  `;
  indicator.textContent = '🎨 Loading colors progressively...';
  document.body.appendChild(indicator);
  
  // Show during initial load
  indicator.style.display = 'block';
  
  // Listen for completion event (production-safe loading)
  window.addEventListener('colorsLoaded', (event) => {
    const { theme, totalColors } = event.detail;
    const timestamp = new Date().toLocaleTimeString();
    console.log(`🎨 [${timestamp}] Colors loaded event fired: ${totalColors} colors for ${theme} theme`);
    indicator.textContent = `✅ ${totalColors} colors loaded for ${theme} theme!`;
    indicator.style.display = 'block';
    setTimeout(() => {
      indicator.style.display = 'none';
    }, 2000);
  });
}

// Memory monitoring
function setupMemoryMonitor() {
  const container = document.createElement('div');
  container.style.cssText = `
    position: fixed;
    top: 10px;
    right: 10px;
    background: var(--bg-tertiary);
    border: 1px solid var(--border-default);
    padding: 0.5rem;
    border-radius: 6px;
    font-size: var(--font-size-xs);
    color: var(--text-secondary);
    z-index: 1000;
  `;
  
  const updateMemory = () => {
    if (performance.memory) {
      const used = Math.round(performance.memory.usedJSHeapSize / 1024 / 1024);
      const limit = Math.round(performance.memory.jsHeapSizeLimit / 1024 / 1024);
      container.textContent = `Memory: ${used}MB / ${limit}MB`;
      
      // Change color based on usage - adjusted thresholds for all-colors loading
      if (used > 15) {
        container.style.backgroundColor = 'var(--error-bg)';
        container.style.borderColor = 'var(--error-border)';
        container.style.color = 'var(--error-text)';
      } else if (used > 8) {
        container.style.backgroundColor = 'var(--warning-bg)';
        container.style.borderColor = 'var(--warning-border)';
        container.style.color = 'var(--warning-text)';
      } else {
        container.style.backgroundColor = 'var(--success-bg)';
        container.style.borderColor = 'var(--success-border)';
        container.style.color = 'var(--success-text)';
      }
    }
  };
  
  // Add cleanup button
  const cleanupBtn = document.createElement('button');
  cleanupBtn.textContent = '🧹 Cleanup';
  cleanupBtn.style.cssText = `
    margin-left: 0.5rem;
    padding: 0.2rem 0.4rem;
    border: 1px solid var(--border-default);
    background: var(--bg-primary);
    color: var(--text-primary);
    border-radius: 3px;
    cursor: pointer;
    font-size: var(--font-size-xs);
  `;
  cleanupBtn.addEventListener('click', () => {
    cleanup();
    setTimeout(updateMemory, 100);
  });
  
  container.appendChild(cleanupBtn);
  document.body.appendChild(container);
  
  updateMemory();
  setInterval(updateMemory, 2000);
}

// Typography demo
function setupTypographyDemo() {
  const container = document.getElementById('typography-demo');
  
  const sizes = [
    { name: 'Heading 1', size: 'var(--font-size-4xl)', weight: 'var(--font-weight-bold)' },
    { name: 'Heading 2', size: 'var(--font-size-2xl)', weight: 'var(--font-weight-semibold)' },
    { name: 'Heading 3', size: 'var(--font-size-xl)', weight: 'var(--font-weight-medium)' },
    { name: 'Body Large', size: 'var(--font-size-lg)', weight: 'var(--font-weight-normal)' },
    { name: 'Body', size: 'var(--font-size-md)', weight: 'var(--font-weight-normal)' },
    { name: 'Body Small', size: 'var(--font-size-sm)', weight: 'var(--font-weight-normal)' },
    { name: 'Caption', size: 'var(--font-size-xs)', weight: 'var(--font-weight-normal)' }
  ];
  
  sizes.forEach(({ name, size, weight }) => {
    const element = document.createElement('div');
    element.textContent = `${name} - The quick brown fox jumps over the lazy dog`;
    element.style.cssText = `
      font-size: ${size};
      font-weight: ${weight};
      color: var(--text-primary);
      margin: 0.5rem 0;
      line-height: var(--line-height-normal);
    `;
    container.appendChild(element);
  });
}

// Update UI elements
function updateUI() {
  const currentTheme = getCurrentTheme();
  const currentColor = getCurrentColor();
  
  console.log(`Current theme: ${currentTheme}, Current color: ${currentColor}`);
  
  // Update body classes for smoother transitions
  document.body.className = '';
  document.body.classList.add(currentTheme);
}

// Initialize everything
async function main() {
  console.log('🎨 Initializing Production-Safe Color System...');
  
  try {
    // Set up loading indicator FIRST to catch the initialization event
    setupLoadingIndicator();
    
    // Initialize with preloading for production safety
    await initTheme({
      theme: 'light',
      color: ColorEnum.Blue,
      detectSystemTheme: true,
      preloadColors: true // Ensures no FOUC in massive UIs
    });
    
    console.log('✅ All colors preloaded and ready for production use!');
    console.log(`🎯 Colors ready: ${areColorsReady()}`);
    
    // Set up remaining demo components
    setupThemeControls();
    setupColorControls();
    setupSemanticColors();
    setupTypographyDemo();
    setupMemoryMonitor();
    updateColorPalette();
    updateUI();
    
    // Apply base styles to body
    document.body.style.cssText += `
      background: var(--bg-primary);
      color: var(--text-primary);
    `;
    
    console.log('🚀 Demo ready! Try the theme and color controls above.');
    
  } catch (error) {
    console.error('❌ Failed to initialize theme:', error);
  }
}

// Run when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', main);
} else {
  main();
}