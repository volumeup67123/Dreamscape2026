import React, { useState, useRef, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { chatWithGemini } from '../services/geminiService'
import './ResolutionDetail.css'

const ResolutionDetail = () => {
  const { itemId } = useParams()
  const navigate = useNavigate()
  const [isCompleted, setIsCompleted] = useState(false)
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [customTitle, setCustomTitle] = useState('')
  const [aiMessages, setAiMessages] = useState([])
  const [userInput, setUserInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const titleInputRef = useRef(null)
  const messagesEndRef = useRef(null)
  const chatMessagesRef = useRef(null)

  // 获取项目信息
  const getItemInfo = (id) => {
    // 先检查是否是自定义贴纸
    const selectedItems = JSON.parse(localStorage.getItem('selectedItems') || '[]')
    const customItem = selectedItems.find(item => item.id === id)
    
    if (customItem && customItem.isCustom) {
      return {
        name: customItem.name,
        sticker: customItem.sticker
      }
    }

    // 预设贴纸
    const items = {
      'read-books': { name: 'Read X books this year', sticker: '/stickers/Read X books this year.png' },
      'exercise-weekly': { name: 'Exercise X times a week', sticker: '/stickers/Exercise at least X times a week.png' },
      'ideal-weight': { name: 'Reach my ideal weight', sticker: '/stickers/Reach my ideal weight.png' },
      'better-sleep': { name: 'Get better sleep', sticker: '/stickers/Get better sleep.png' },
      'learn-skill': { name: 'Learn a new skill', sticker: '/stickers/Learn a new skill.png' },
      'save-money': { name: 'Save more money', sticker: '/stickers/Save more money.png' },
      'improve-performance': { name: 'Improve work/school performance', sticker: '/stickers/Improve my performance at work : school.png' },
      'learn-language': { name: 'Learn a new language', sticker: '/stickers/Learn a new language.png' },
      'travel-places': { name: 'Travel to X new places', sticker: '/stickers/Travel to X new places.png' },
      'manage-stress': { name: 'Manage stress and emotions better', sticker: '/stickers/Manage stress and emotions better.png' },
      'family-time': { name: 'Spend more quality time with family', sticker: '/stickers/Spend more quality time with family.png' }
    }
    return items[id] || { name: 'Unknown Resolution', sticker: '' }
  }

  const itemInfo = getItemInfo(itemId)

  // 加载数据
  useEffect(() => {
    const completed = JSON.parse(localStorage.getItem('completedItems') || '[]')
    setIsCompleted(completed.includes(itemId))

    const customTitles = JSON.parse(localStorage.getItem('customTitles') || '{}')
    const currentTitle = customTitles[itemId] || itemInfo.name
    setCustomTitle(customTitles[itemId] || '')

    // 加载AI对话历史
    const savedMessages = JSON.parse(localStorage.getItem(`aiChat_${itemId}`) || '[]')

    // 如果是第一次进入，或者需要更新欢迎消息
    if (savedMessages.length === 0) {
      const welcomeMessage = {
        role: 'assistant',
        content: `Hi! I'm here to help you plan how to achieve "${currentTitle}". Tell me more about your situation, and I'll create a personalized plan for you! 🎯`
      }
      setAiMessages([welcomeMessage])
      localStorage.setItem(`aiChat_${itemId}`, JSON.stringify([welcomeMessage]))
    } else {
      // 如果已有对话历史，检查第一条消息是否需要更新
      const firstMessage = savedMessages[0]
      if (firstMessage && firstMessage.role === 'assistant' && firstMessage.content.includes('help you plan how to achieve')) {
        // 更新第一条欢迎消息以反映最新的标题
        const updatedWelcomeMessage = {
          role: 'assistant',
          content: `Hi! I'm here to help you plan how to achieve "${currentTitle}". Tell me more about your situation, and I'll create a personalized plan for you! 🎯`
        }
        const updatedMessages = [updatedWelcomeMessage, ...savedMessages.slice(1)]
        setAiMessages(updatedMessages)
        localStorage.setItem(`aiChat_${itemId}`, JSON.stringify(updatedMessages))
      } else {
        setAiMessages(savedMessages)
      }
    }

    // 修复移动端视口高度问题
    const setVH = () => {
      const vh = window.innerHeight * 0.01
      document.documentElement.style.setProperty('--vh', `${vh}px`)
    }
    
    setVH()
    window.addEventListener('resize', setVH)
    window.addEventListener('orientationchange', setVH)
    
    return () => {
      window.removeEventListener('resize', setVH)
      window.removeEventListener('orientationchange', setVH)
    }
  }, [itemId])

  // 自动滚动到底部
  useEffect(() => {
    // 使用 scrollTop 而不是 scrollIntoView，避免影响整个页面
    if (chatMessagesRef.current) {
      chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight
    }
  }, [aiMessages])

  // 处理完成状态切换
  const handleToggleComplete = () => {
    const completed = JSON.parse(localStorage.getItem('completedItems') || '[]')
    
    if (isCompleted) {
      const newCompleted = completed.filter(id => id !== itemId)
      localStorage.setItem('completedItems', JSON.stringify(newCompleted))
      setIsCompleted(false)
    } else {
      if (!completed.includes(itemId)) {
        completed.push(itemId)
        localStorage.setItem('completedItems', JSON.stringify(completed))
      }
      setIsCompleted(true)
    }
  }

  // 处理标题编辑
  const handleTitleEdit = () => {
    setIsEditingTitle(true)
  }

  const handleTitleSave = (newTitle) => {
    const trimmedTitle = newTitle.trim()
    
    if (trimmedTitle && trimmedTitle !== itemInfo.name) {
      // 更新 customTitles
      const customTitles = JSON.parse(localStorage.getItem('customTitles') || '{}')
      customTitles[itemId] = trimmedTitle
      localStorage.setItem('customTitles', JSON.stringify(customTitles))
      
      // 更新 selectedItems（主页面显示的贴纸）
      const selectedItems = JSON.parse(localStorage.getItem('selectedItems') || '[]')
      const updatedSelectedItems = selectedItems.map(item => 
        item.id === itemId ? { ...item, name: trimmedTitle } : item
      )
      localStorage.setItem('selectedItems', JSON.stringify(updatedSelectedItems))
      
      // 更新 allCustomItems（侧边栏显示的自定义贴纸列表）
      const allCustomItems = JSON.parse(localStorage.getItem('allCustomItems') || '[]')
      const updatedAllCustomItems = allCustomItems.map(item => 
        item.id === itemId ? { ...item, name: trimmedTitle } : item
      )
      localStorage.setItem('allCustomItems', JSON.stringify(updatedAllCustomItems))
      
      setCustomTitle(trimmedTitle)
    } else if (trimmedTitle === itemInfo.name || !trimmedTitle) {
      // 重置为原始标题
      const customTitles = JSON.parse(localStorage.getItem('customTitles') || '{}')
      delete customTitles[itemId]
      localStorage.setItem('customTitles', JSON.stringify(customTitles))
      
      // 重置 selectedItems
      const selectedItems = JSON.parse(localStorage.getItem('selectedItems') || '[]')
      const updatedSelectedItems = selectedItems.map(item => 
        item.id === itemId ? { ...item, name: itemInfo.name } : item
      )
      localStorage.setItem('selectedItems', JSON.stringify(updatedSelectedItems))
      
      // 重置 allCustomItems
      const allCustomItems = JSON.parse(localStorage.getItem('allCustomItems') || '[]')
      const updatedAllCustomItems = allCustomItems.map(item => 
        item.id === itemId ? { ...item, name: itemInfo.name } : item
      )
      localStorage.setItem('allCustomItems', JSON.stringify(updatedAllCustomItems))
      
      setCustomTitle('')
    }
    setIsEditingTitle(false)
  }

  const handleTitleReset = () => {
    // 重置 customTitles
    const customTitles = JSON.parse(localStorage.getItem('customTitles') || '{}')
    delete customTitles[itemId]
    localStorage.setItem('customTitles', JSON.stringify(customTitles))
    
    // 重置 selectedItems
    const selectedItems = JSON.parse(localStorage.getItem('selectedItems') || '[]')
    const updatedSelectedItems = selectedItems.map(item => 
      item.id === itemId ? { ...item, name: itemInfo.name } : item
    )
    localStorage.setItem('selectedItems', JSON.stringify(updatedSelectedItems))
    
    // 重置 allCustomItems
    const allCustomItems = JSON.parse(localStorage.getItem('allCustomItems') || '[]')
    const updatedAllCustomItems = allCustomItems.map(item => 
      item.id === itemId ? { ...item, name: itemInfo.name } : item
    )
    localStorage.setItem('allCustomItems', JSON.stringify(updatedAllCustomItems))
    
    setCustomTitle('')
    setIsEditingTitle(false)
  }

  const handleTitleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleTitleSave(e.target.value)
    } else if (e.key === 'Escape') {
      setIsEditingTitle(false)
    }
  }

  // 处理AI对话
  const handleSendMessage = async () => {
    if (!userInput.trim() || isLoading) return

    const userMessage = {
      role: 'user',
      content: userInput.trim()
    }

    const updatedMessages = [...aiMessages, userMessage]
    setAiMessages(updatedMessages)
    setUserInput('')
    setIsLoading(true)

    try {
      // 调用真实的Gemini API
      const aiReply = await chatWithGemini(
        customTitle || itemInfo.name,
        aiMessages,
        userMessage.content
      )
      
      const aiResponse = {
        role: 'assistant',
        content: aiReply
      }

      const finalMessages = [...updatedMessages, aiResponse]
      setAiMessages(finalMessages)
      localStorage.setItem(`aiChat_${itemId}`, JSON.stringify(finalMessages))
    } catch (error) {
      console.error('AI response error:', error)
      const errorMessage = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again. 😔'
      }
      const finalMessages = [...updatedMessages, errorMessage]
      setAiMessages(finalMessages)
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="resolution-detail" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}>
      <header className="detail-header">
        <button className="back-btn" onClick={() => navigate('/')}>
          ← Back
        </button>
        <div className="header-title-section">
          {isEditingTitle ? (
            <div className="editing-section">
              <button 
                className="reset-title-btn"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleTitleReset}
                title="Reset to original title"
              >
                ↺
              </button>
              <input
                type="text"
                className="header-title-input"
                defaultValue={customTitle || itemInfo.name}
                onKeyDown={handleTitleKeyPress}
                autoFocus
                ref={titleInputRef}
              />
              <button 
                className="confirm-title-btn"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  if (titleInputRef.current) {
                    handleTitleSave(titleInputRef.current.value)
                  }
                }}
                title="Confirm changes"
              >
                ✓
              </button>
            </div>
          ) : (
            <div className="title-display-section">
              <h2 className="detail-page-title">
                {customTitle || itemInfo.name}
              </h2>
              <button 
                className="edit-title-btn"
                onClick={handleTitleEdit}
                title="Edit title"
              >
                ✏️
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="detail-content">
        <button 
          className={`compact-complete-btn ${isCompleted ? 'completed' : ''}`}
          onClick={handleToggleComplete}
        >
          {isCompleted ? '> Mark as Incomplete <' : '> Mark as Complete <'}
        </button>

        <div className="ai-chat-container">
          <div className="chat-messages" ref={chatMessagesRef}>
            {aiMessages.map((message, index) => (
              <div 
                key={index} 
                className={`message ${message.role === 'user' ? 'user-message' : 'ai-message'}`}
              >
                <div className="message-content">
                  {message.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="message ai-message">
                <div className="message-content typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}
          </div>

          <div className="chat-input-container">
            <textarea
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything about your goal..."
              className="chat-input"
              rows="2"
            />
            <button 
              onClick={handleSendMessage}
              disabled={!userInput.trim() || isLoading}
              className="send-btn"
            >
              ➤
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ResolutionDetail
