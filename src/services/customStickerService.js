// Custom Sticker Generation Service - Integrates Gemini and Google Image Generation

import { convertGoalToObject } from './geminiService'
import { generateStickerImage } from './googleImageService'

/**
 * Complete workflow for generating custom stickers
 * @param {string} userInput - User's goal input
 * @param {Function} onProgress - Progress callback function
 * @returns {Promise<Object>} - Object containing image Base64
 */
export async function generateCustomSticker(userInput, onProgress = null) {
  try {
    // Step 1: Use Gemini to convert abstract goal to concrete object
    if (onProgress) onProgress('Understanding your goal...', 20)
    const objectDescription = await convertGoalToObject(userInput)
    
    // Step 2: Use Google Image Generation API to create image
    if (onProgress) onProgress('Generating your sticker...', 40)
    const imageBase64 = await generateStickerImage(objectDescription)
    
    if (onProgress) onProgress('Done!', 100)
    
    return {
      imageBase64,
      objectDescription,
      originalInput: userInput
    }
    
  } catch (error) {
    console.error('Custom sticker generation failed:', error)
    throw error
  }
}

/**
 * Verify API key configuration
 * @returns {Object} - Configuration status
 */
export function checkApiConfiguration() {
  // Frontend only needs to check if backend API is available
  // API keys are configured on backend
  return {
    allConfigured: true  // Assume backend is configured
  }
}
