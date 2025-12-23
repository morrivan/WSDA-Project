/**
 * Mappa dei nomi icone salvati nel database alle emoji visualizzate
 */
const BEVERAGE_ICONS = {
  // Caffè
  "coffee": "☕",
  "espresso": "☕",
  "caffe": "☕",
  
  // Latte
  "milk": "🥛",
  "latte": "🥛",
  
  // Cioccolata
  "choco": "🍫",
  "chocolate": "🍫",
  "cioccolata": "🍫",
  "hot-chocolate": "🍫",
  
  // Bicchieri
  "cup": "🥤",
  "cups": "🥤",
  "bicchiere": "🥤",
  "bicchieri": "🥤",
  
  // Zucchero
  "sugar": "🧂",
  "zucchero": "🧂",
  
  // Acqua
  "water": "💧",
  "acqua": "💧",
  
  // Default fallback
  "default": "🥤"
};

/**
 * Converte un nome icona dal database alla corrispondente emoji
 * @param {string} iconName - Il nome dell'icona dal database (es. "coffee", "milk")
 * @returns {string} - L'emoji corrispondente (es. "☕", "🥛")
 */
function getIconEmoji(iconName) {
  if (!iconName) {
    return BEVERAGE_ICONS.default;
  }
  
  // Cerca la corrispondenza (case-insensitive)
  const normalizedName = iconName.toLowerCase().trim();
  return BEVERAGE_ICONS[normalizedName] || BEVERAGE_ICONS.default;
}

// Esporta per uso in altri file
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { BEVERAGE_ICONS, getIconEmoji };
}
