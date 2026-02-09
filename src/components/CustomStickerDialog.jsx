import React, { useState } from 'react'
import './CustomStickerDialog.css'

const CustomStickerDialog = ({ isOpen, onClose, onGenerate }) => {
  const [userInput, setUserInput] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [progressMessage, setProgressMessage] = useState('')
  const [error, setError] = useState(null)

  if (!isOpen) return null

  const handleGenerate = async () => {
    if (!userInput.trim()) return
    
    setIsGenerating(true)
    setError(null)
    setProgressMessage('Starting...')
    
    try {
      await onGenerate(userInput)
      setUserInput('')
      setProgressMessage('')
      onClose()
    } catch (error) {
      console.error('生成失败:', error)
      setError(error.message || 'Failed to generate sticker. Please try again.')
      setProgressMessage('')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !isGenerating) {
      e.preventDefault()
      handleGenerate()
    }
  }

  const handleClose = () => {
    if (!isGenerating) {
      setError(null)
      setProgressMessage('')
      onClose()
    }
  }

  return (
    <div className="dialog-overlay" onClick={handleClose}>
      <div className="dialog-content" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <h2>✨ Dream Up a New Goal</h2>
          <button 
            className="dialog-close-btn" 
            onClick={handleClose}
            disabled={isGenerating}
          >×</button>
        </div>
        
        <div className="dialog-body">
          <div className="dialog-message">
            <span className="message-icon">💬</span>
            <p>What's your plan?</p>
          </div>
          
          <textarea
            className="dialog-input"
            placeholder="e.g., Learn to cook, Start a podcast, Run a marathon..."
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isGenerating}
          />
          
          {error && (
            <div className="error-message">
              <span className="error-icon">⚠️</span>
              <p>{error}</p>
            </div>
          )}
          
          {isGenerating && (
            <div className="generating-status">
              <div className="spinner"></div>
              <p>{progressMessage || 'Generating your custom sticker...'}</p>
              <p className="generating-hint">This may take 20-40 seconds</p>
            </div>
          )}
        </div>
        
        <div className="dialog-footer">
          <button 
            className="dialog-btn dialog-btn-cancel" 
            onClick={handleClose}
            disabled={isGenerating}
          >
            Cancel
          </button>
          <button 
            className="dialog-btn dialog-btn-generate" 
            onClick={handleGenerate}
            disabled={!userInput.trim() || isGenerating}
          >
            {isGenerating ? 'Generating...' : 'Generate ✨'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default CustomStickerDialog
