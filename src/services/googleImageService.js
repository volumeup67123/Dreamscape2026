// Google Image Generation Service - Calls backend API

/**
 * Call backend API to generate image
 * @param {string} objectDescription - Specific object description (e.g., "microphone")
 * @returns {Promise<string>} - Generated image Base64
 */
export async function generateStickerImage(objectDescription) {
  try {
    console.log('Calling backend to generate image:', objectDescription)

    // Call Vercel Function
    const response = await fetch('/api/generate-sticker', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        objectDescription: objectDescription
      })
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || `API error: ${response.statusText}`)
    }

    const data = await response.json()
    
    if (!data.imageBase64) {
      throw new Error('No image data returned from API')
    }

    console.log('Image generation successful')
    return data.imageBase64

  } catch (error) {
    console.error('Image generation failed:', error)
    throw error
  }
}
