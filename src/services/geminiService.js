// Gemini API Service - Convert abstract goals to concrete objects

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY
// Use Gemini 3 Flash Preview (Hackathon requirement)
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent'

const SYSTEM_PROMPT = `You are a visual concept translator for a cute, minimalist illustration style.

Your job: Convert goals into simple, concrete objects that work well in cute sticker illustrations.

RULES:
1. Output ONLY a concrete noun or simple noun phrase (e.g., "microphone", "running shoes", "open book")
2. Choose objects that are:
   - Visually clear and recognizable
   - Directly related to the goal
   - Simple enough to illustrate in a cute style
3. Avoid abstract concepts - always pick tangible objects
4. If multiple people are mentioned, include that (e.g., "two people with microphone")
5. Keep it under 10 words
6. Think "what's the ONE iconic thing that represents this?"

EXAMPLES:
- "start a podcast" → "microphone"
- "start a podcast with my friend" → "two people with microphone"
- "learn to cook" → "cooking pot"
- "拔智齿" → "tooth with sparkles"
- "run a marathon" → "running shoes"
- "read 50 books" → "stack of books"
- "get better sleep" → "pillow and moon"
- "save money" → "piggy bank"
- "travel to Japan" → "suitcase with airplane"

Now convert this goal into a concrete visual object:`

/**
 * Call Gemini API to convert user input to concrete object description
 * @param {string} userInput - User's goal input (e.g., "start a podcast")
 * @returns {Promise<string>} - Concrete object description (e.g., "microphone")
 */
export async function convertGoalToObject(userInput) {
  if (!GEMINI_API_KEY) {
    throw new Error('Gemini API key not configured. Please set VITE_GEMINI_API_KEY in .env file.')
  }

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: SYSTEM_PROMPT + '\n\n' + userInput
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 200,  // 增加到200，给思考和输出留足空间
          topP: 0.8,
          topK: 40
        }
      })
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(`Gemini API error: ${errorData.error?.message || response.statusText}`)
    }

    const data = await response.json()
    
    // 调试：打印完整响应
    console.log('Gemini API完整响应:', JSON.stringify(data, null, 2))
    
    // Gemini 3的响应结构可能不同，尝试多种方式提取文本
    let objectDescription = null
    
    // 方式1：标准结构
    if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
      objectDescription = data.candidates[0].content.parts[0].text.trim()
    }
    // 方式2：直接在content中
    else if (data.candidates?.[0]?.content?.text) {
      objectDescription = data.candidates[0].content.text.trim()
    }
    // 方式3：在output字段中
    else if (data.candidates?.[0]?.output) {
      objectDescription = data.candidates[0].output.trim()
    }
    // 方式4：直接在text字段
    else if (data.text) {
      objectDescription = data.text.trim()
    }

    if (!objectDescription) {
      console.error('无法从响应中提取文本，响应结构:', data)
      console.error('finishReason:', data.candidates?.[0]?.finishReason)
      throw new Error(`No response from Gemini API. Finish reason: ${data.candidates?.[0]?.finishReason || 'unknown'}`)
    }

    console.log('Gemini转换结果:', userInput, '→', objectDescription)
    return objectDescription

  } catch (error) {
    console.error('Gemini API调用失败:', error)
    throw error
  }
}

/**
 * 调用Gemini API进行对话，帮助用户制定计划
 * @param {string} goalName - 目标名称（如"Read X books this year"）
 * @param {Array} conversationHistory - 对话历史 [{role: 'user'|'assistant', content: string}]
 * @param {string} userMessage - 用户的新消息
 * @returns {Promise<string>} - AI的回复
 */
export async function chatWithGemini(goalName, conversationHistory, userMessage) {
  if (!GEMINI_API_KEY) {
    throw new Error('Gemini API key not configured. Please set VITE_GEMINI_API_KEY in .env file.')
  }

  try {
    // 构建系统提示词
    const systemPrompt = `You are a friendly and supportive AI assistant helping users achieve their 2026 New Year's resolutions.

Current goal: "${goalName}"

Your role:
- Help users create actionable, realistic plans to achieve their goals
- Break down big goals into smaller, manageable steps
- Provide encouragement and motivation
- Ask clarifying questions when needed
- Be specific and practical in your suggestions
- Provide detailed, helpful responses (feel free to be thorough!)
- Use a warm, conversational tone
- Use emojis occasionally to keep it friendly 😊

Remember: You're here to help them succeed! 🎯`

    // 构建对话内容
    const contents = []
    
    // 添加系统提示（作为第一条消息）
    contents.push({
      role: 'user',
      parts: [{ text: systemPrompt }]
    })
    contents.push({
      role: 'model',
      parts: [{ text: 'I understand! I\'m here to help you achieve your goal. Let\'s create a great plan together!' }]
    })

    // 添加历史对话（跳过欢迎消息）
    conversationHistory.forEach(msg => {
      if (msg.content.includes("I'm here to help you plan")) return // 跳过欢迎消息
      
      contents.push({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }]
      })
    })

    // 添加当前用户消息
    contents.push({
      role: 'user',
      parts: [{ text: userMessage }]
    })

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: contents,
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 2048,  // 增加到2048，允许更长的回复
          topP: 0.9,
          topK: 40
        }
      })
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(`Gemini API error: ${errorData.error?.message || response.statusText}`)
    }

    const data = await response.json()
    
    // 提取回复文本
    let aiReply = null
    
    if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
      aiReply = data.candidates[0].content.parts[0].text.trim()
    } else if (data.candidates?.[0]?.content?.text) {
      aiReply = data.candidates[0].content.text.trim()
    } else if (data.candidates?.[0]?.output) {
      aiReply = data.candidates[0].output.trim()
    } else if (data.text) {
      aiReply = data.text.trim()
    }

    if (!aiReply) {
      console.error('无法从响应中提取文本，响应结构:', data)
      throw new Error(`No response from Gemini API. Finish reason: ${data.candidates?.[0]?.finishReason || 'unknown'}`)
    }

    console.log('Gemini对话回复:', aiReply)
    return aiReply

  } catch (error) {
    console.error('Gemini对话API调用失败:', error)
    throw error
  }
}
