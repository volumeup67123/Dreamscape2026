// Vercel Serverless Function - 生成贴纸图像
// 使用Google的Imagen API

export default async function handler(req, res) {
  // 只允许POST请求
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { objectDescription } = req.body

    if (!objectDescription) {
      return res.status(400).json({ error: 'objectDescription is required' })
    }

    // 获取API密钥（从环境变量）
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY
    if (!GEMINI_API_KEY) {
      return res.status(500).json({ error: 'GEMINI_API_KEY not configured' })
    }

    // 获取参考图URL（可选）
    const referenceImageUrl = process.env.REFERENCE_IMAGE_URL

    // 构建提示词
    const prompt = `using this style, generate an illustration of ${objectDescription}, white background`

    console.log('生成图像提示词:', prompt)

    // 调用 Gemini 3 Pro Image Preview API
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image-preview:generateContent?key=${GEMINI_API_KEY}`
    
    const requestBody = {
      contents: [{
        parts: [{
          text: prompt
        }]
      }],
      generationConfig: {
        responseModalities: ["image"],
        temperature: 1.0,
        topP: 0.95,
        topK: 40
      }
    }

    // 如果有参考图，添加到请求中
    if (referenceImageUrl) {
      // 先获取参考图的base64
      try {
        const imageResponse = await fetch(referenceImageUrl)
        const imageBuffer = await imageResponse.arrayBuffer()
        const imageBase64 = Buffer.from(imageBuffer).toString('base64')
        
        // 添加参考图到 prompt
        requestBody.contents[0].parts.unshift({
          inlineData: {
            mimeType: 'image/jpeg',
            data: imageBase64
          }
        })
        requestBody.contents[0].parts[1].text = `Using the style from the reference image, ${prompt}`
      } catch (err) {
        console.warn('无法加载参考图，继续生成:', err.message)
      }
    }

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody)
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('Gemini API错误:', errorData)
      throw new Error(errorData.error?.message || `API error: ${response.statusText}`)
    }

    const data = await response.json()
    console.log('Gemini API响应:', JSON.stringify(data).substring(0, 200))
    
    // 提取生成的图像（Base64格式）
    const imageBase64 = data.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data
    
    if (!imageBase64) {
      console.error('完整响应:', JSON.stringify(data, null, 2))
      throw new Error('No image data in API response')
    }

    // 返回Base64图像（添加data URI前缀）
    const imageDataUri = `data:image/png;base64,${imageBase64}`

    console.log('图像生成成功')

    return res.status(200).json({
      imageBase64: imageDataUri,
      objectDescription: objectDescription
    })

  } catch (error) {
    console.error('生成图像失败:', error)
    return res.status(500).json({ 
      error: error.message || 'Failed to generate image' 
    })
  }
}
