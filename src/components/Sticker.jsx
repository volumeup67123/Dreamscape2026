import React, { useState, useRef, useEffect } from 'react'
import { motion, useDragControls } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import './Sticker.css'

const Sticker = ({ item, isCompleted, onUpdatePosition, isEditing, onLongPress, onDragStart: onGlobalDragStart, onDragEnd: onGlobalDragEnd }) => {
  const navigate = useNavigate()
  const dragControls = useDragControls()
  const [lastTap, setLastTap] = useState(0)
  const [currentScale, setCurrentScale] = useState(item.scale)
  const [dragging, setDragging] = useState(false)
  const [imageError, setImageError] = useState(false)
  const stickerRef = useRef(null)
  const initialDistance = useRef(0)
  const initialScale = useRef(item.scale)
  
  const longPressTimer = useRef(null)
  const startPoint = useRef({ x: 0, y: 0 })
  const hasTriggeredLongPress = useRef(false)
  
  const LONG_PRESS_MS = 330
  const MOVE_TOLERANCE = 30

  const clearTimer = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
      longPressTimer.current = null
    }
  }

  // 处理图片加载错误
  const handleImageError = (e) => {
    console.error('贴纸图片加载失败:', item.id, item.name)
    setImageError(true)
  }

  // 处理双击跳转
  const handleTap = (e) => {
    e.stopPropagation()
    
    if (isEditing) return
    
    const now = Date.now()
    const timeDiff = now - lastTap
    
    // 检测双击（300ms内）
    if (timeDiff < 300 && timeDiff > 0) {
      clearTimer()
      navigate(`/resolution/${item.id}`)
    }
    
    setLastTap(now)
  }

  const onPointerDown = (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    startPoint.current = { x: e.clientX, y: e.clientY }
    hasTriggeredLongPress.current = false
    
    if (isEditing) {
      dragControls.start(e)
      return
    }

    // 检查是否可能是双击
    const now = Date.now()
    const timeDiff = now - lastTap
    if (timeDiff < 300 && timeDiff > 0) {
      clearTimer()
      return
    }
    
    longPressTimer.current = setTimeout(() => {
      onLongPress(item.id)
      hasTriggeredLongPress.current = true
      dragControls.start(e)
    }, LONG_PRESS_MS)
  }

  const onPointerMove = (e) => {
    if (hasTriggeredLongPress.current || isEditing) return
    if (!longPressTimer.current) return
    
    if (e.touches && e.touches.length === 2) return
    
    const dx = Math.abs(e.clientX - startPoint.current.x)
    const dy = Math.abs(e.clientY - startPoint.current.y)
    if (dx > MOVE_TOLERANCE || dy > MOVE_TOLERANCE) {
      clearTimer()
    }
  }

  const onPointerUpOrCancel = () => {
    if (hasTriggeredLongPress.current || isEditing) return
    clearTimer()
  }

  const handleDragStart = () => {
    setDragging(true)
    if (onGlobalDragStart) onGlobalDragStart()
  }

  const handleDragEnd = (event, info) => {
    if (!isEditing) return
    
    const newX = item.x + info.offset.x
    const newY = item.y + info.offset.y
    onUpdatePosition(item.id, newX, newY, currentScale)
    setDragging(false)
    
    if (onGlobalDragEnd) onGlobalDragEnd()
  }

  const getDistance = (touch1, touch2) => {
    const dx = touch1.clientX - touch2.clientX
    const dy = touch1.clientY - touch2.clientY
    return Math.sqrt(dx * dx + dy * dy)
  }

  const handleTouchStart = (e) => {
    if (!isEditing) return
    
    if (e.touches.length === 2) {
      e.preventDefault()
      initialDistance.current = getDistance(e.touches[0], e.touches[1])
      initialScale.current = currentScale
    }
  }

  const handleTouchMove = (e) => {
    if (!isEditing) return
    
    if (e.touches.length === 2) {
      e.preventDefault()
      const currentDistance = getDistance(e.touches[0], e.touches[1])
      const scaleChange = currentDistance / initialDistance.current
      const newScale = Math.max(0.5, Math.min(2, initialScale.current * scaleChange))
      setCurrentScale(newScale)
    }
  }

  const handleTouchEnd = (e) => {
    if (!isEditing) return
    
    if (e.touches.length < 2 && initialDistance.current > 0) {
      onUpdatePosition(item.id, item.x, item.y, currentScale)
      initialDistance.current = 0
    }
  }

  useEffect(() => {
    setCurrentScale(item.scale)
  }, [item.scale])

  useEffect(() => {
    return () => clearTimer()
  }, [])

  const safeX = isNaN(item.x) || !isFinite(item.x) ? 100 : item.x
  const safeY = isNaN(item.y) || !isFinite(item.y) ? 100 : item.y
  const safeScale = isNaN(currentScale) || !isFinite(currentScale) ? 0.6 : currentScale

  return (
    <motion.div
      ref={stickerRef}
      className={`sticker ${isCompleted ? 'completed' : ''} ${isEditing ? 'editing' : ''}`}
      data-sticker-id={item.id}
      initial={{ x: safeX, y: safeY, scale: safeScale }}
      animate={{ x: safeX, y: safeY, scale: safeScale }}
      drag={isEditing}
      dragListener={false}
      dragControls={dragControls}
      dragMomentum={false}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onTap={handleTap}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUpOrCancel}
      onPointerCancel={onPointerUpOrCancel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onContextMenu={(e) => e.preventDefault()}
      whileHover={isEditing ? { scale: currentScale * 1.05 } : {}}
      whileTap={false}
      style={{
        position: 'absolute',
        cursor: isEditing ? 'grab' : 'pointer',
        touchAction: 'none',
        WebkitUserSelect: 'none',
        WebkitTouchCallout: 'none',
        x: safeX,
        y: safeY,
        scale: safeScale
      }}
    >
      <div className="sticker-content">
        {item.sticker && !imageError ? (
          <img 
            src={item.sticker} 
            alt={item.name}
            className="sticker-image"
            onError={handleImageError}
          />
        ) : (
          <div className="sticker-emoji">🎯</div>
        )}
        <div className="sticker-name-container">
          <div className="sticker-name">{item.name}</div>
          {isCompleted && <div className="completion-check">✓</div>}
        </div>
        {isEditing && <div className="editing-outline"></div>}
      </div>
    </motion.div>
  )
}

export default Sticker
