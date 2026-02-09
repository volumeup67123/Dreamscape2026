import React, { useState, useEffect, useRef } from 'react'
import Sidebar from './Sidebar'
import StickerBoard from './StickerBoard'
import CustomStickerDialog from './CustomStickerDialog'
import { resolutionItems } from '../data/resolutions'
import { generateCustomSticker } from '../services/customStickerService'
import { safeSetItem, safeGetItem } from '../utils/storageHelper'
import './MainPage.css'

const MainPage = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [selectedItems, setSelectedItems] = useState([])
  const [completedItems, setCompletedItems] = useState([])
  const [isDragging, setIsDragging] = useState(false)
  const [dragEndTime, setDragEndTime] = useState(0)
  const [editingStickerId, setEditingStickerId] = useState(null)
  const [customDialogOpen, setCustomDialogOpen] = useState(false)
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [pageTitle, setPageTitle] = useState('2026 Dreamscape')
  const titleInputRef = useRef(null)
  const [allCustomItems, setAllCustomItems] = useState([]) // 所有自定义贴纸（包括未选中的）

  // 从localStorage加载数据
  useEffect(() => {
    const loadData = () => {
      const saved = JSON.parse(localStorage.getItem('selectedItems') || '[]')
      setSelectedItems(saved)
      
      const completed = JSON.parse(localStorage.getItem('completedItems') || '[]')
      setCompletedItems(completed)

      // 加载所有自定义贴纸
      const allCustom = JSON.parse(localStorage.getItem('allCustomItems') || '[]')
      setAllCustomItems(allCustom)
    }

    loadData()

    // 加载页面标题
    const savedTitle = localStorage.getItem('pageTitle')
    if (savedTitle) {
      setPageTitle(savedTitle)
    }

    // 监听页面焦点，当从详情页返回时重新加载所有数据
    const handleFocus = () => {
      loadData()
    }

    // 监听storage事件（跨标签页同步）
    const handleStorage = (e) => {
      if (e.key === 'completedItems') {
        const completed = JSON.parse(e.newValue || '[]')
        setCompletedItems(completed)
      }
      if (e.key === 'allCustomItems') {
        const allCustom = JSON.parse(e.newValue || '[]')
        setAllCustomItems(allCustom)
      }
      if (e.key === 'selectedItems') {
        const selected = JSON.parse(e.newValue || '[]')
        setSelectedItems(selected)
      }
    }

    window.addEventListener('focus', handleFocus)
    window.addEventListener('storage', handleStorage)
    
    return () => {
      window.removeEventListener('focus', handleFocus)
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  const toggleItemSelection = (item) => {
    setSelectedItems(prev => {
      const isSelected = prev.find(selected => selected.id === item.id)
      let newSelected
      
      if (isSelected) {
        newSelected = prev.filter(selected => selected.id !== item.id)
      } else {
        // 计算新贴纸的位置
        const screenWidth = window.innerWidth
        const screenHeight = window.innerHeight
        const margin = 20
        const minX = margin
        const maxX = Math.max(minX + 50, screenWidth - 80 - margin)
        const minY = 120
        const maxY = Math.max(minY + 50, screenHeight - 120 - 80)

        const newX = minX + Math.random() * (maxX - minX)
        const newY = minY + Math.random() * (maxY - minY)

        newSelected = [...prev, {
          ...item,
          x: newX,
          y: newY,
          scale: 1.0
        }]
      }
      
      localStorage.setItem('selectedItems', JSON.stringify(newSelected))
      return newSelected
    })
  }

  const updateStickerPosition = (id, x, y, scale) => {
    setSelectedItems(prev => {
      const updated = prev.map(item =>
        item.id === id ? { ...item, x, y, scale } : item
      )
      localStorage.setItem('selectedItems', JSON.stringify(updated))
      return updated
    })
  }

  const handleStickerLongPress = (stickerId) => {
    setEditingStickerId(stickerId)
  }

  const handleDragStart = () => {
    setIsDragging(true)
  }

  const handleDragEnd = () => {
    setIsDragging(false)
    setDragEndTime(Date.now())
  }

  const handleClickOutside = (e) => {
    const now = Date.now()
    const timeSinceDragEnd = now - dragEndTime

    if (isDragging || timeSinceDragEnd < 200) return

    const clickedSticker = e.target.closest(".sticker")
    if (clickedSticker) {
      const clickedStickerId = clickedSticker.getAttribute("data-sticker-id")
      if (clickedStickerId === editingStickerId) return
      if (editingStickerId !== null) {
        setEditingStickerId(null)
        return
      }
      return
    }

    // 如果点击的是标题输入框，不退出编辑
    if (e.target.closest('.page-title')) return

    setEditingStickerId(null)
    
    // 如果正在编辑标题，点击外部保存
    if (isEditingTitle) {
      handleTitleSave()
    }
  }

  // 处理标题双击
  const handleTitleDoubleClick = () => {
    setIsEditingTitle(true)
    setTimeout(() => {
      titleInputRef.current?.select()
    }, 0)
  }

  // 保存标题
  const handleTitleSave = () => {
    const newTitle = titleInputRef.current?.value.trim()
    if (newTitle && newTitle !== pageTitle) {
      setPageTitle(newTitle)
      localStorage.setItem('pageTitle', newTitle)
    }
    setIsEditingTitle(false)
  }

  // 处理标题按键
  const handleTitleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleTitleSave()
    } else if (e.key === 'Escape') {
      setIsEditingTitle(false)
    }
  }

  const handleCustomGenerate = async (userInput) => {
    try {
      // 生成自定义贴纸
      const result = await generateCustomSticker(userInput, (message, progress) => {
        console.log(`进度 ${progress}%: ${message}`)
      })

      // 验证图片数据
      if (!result.imageBase64 || !result.imageBase64.startsWith('data:image')) {
        throw new Error('Invalid image data received')
      }

      // 创建自定义贴纸项
      const customId = `custom-${Date.now()}`
      const customItem = {
        id: customId,
        name: userInput,
        sticker: result.imageBase64,
        x: Math.max(100, window.innerWidth / 2 - 60),
        y: Math.max(150, window.innerHeight / 2 - 60),
        scale: 1.0,
        isCustom: true,
        objectDescription: result.objectDescription
      }

      console.log('创建自定义贴纸:', {
        id: customId,
        name: userInput,
        imageSize: result.imageBase64.length,
        position: { x: customItem.x, y: customItem.y }
      })

      try {
        // 保存自定义标题到 customTitles
        const customTitles = JSON.parse(localStorage.getItem('customTitles') || '{}')
        customTitles[customId] = userInput
        localStorage.setItem('customTitles', JSON.stringify(customTitles))

        // 保存到 allCustomItems（所有自定义贴纸列表）
        const allCustom = JSON.parse(localStorage.getItem('allCustomItems') || '[]')
        allCustom.unshift(customItem) // 添加到最前面
        localStorage.setItem('allCustomItems', JSON.stringify(allCustom))
        setAllCustomItems(allCustom)

        // 自动添加到选中列表
        setSelectedItems(prev => {
          const newSelected = [...prev, customItem]
          localStorage.setItem('selectedItems', JSON.stringify(newSelected))
          return newSelected
        })

        console.log('自定义贴纸生成成功并添加到主页面')

      } catch (storageError) {
        console.error('localStorage 保存失败:', storageError)
        // 如果 localStorage 失败，至少在内存中添加
        setAllCustomItems(prev => [customItem, ...prev])
        setSelectedItems(prev => [...prev, customItem])
        alert('贴纸已添加，但可能无法持久保存（存储空间不足）')
      }

    } catch (error) {
      console.error('生成自定义贴纸失败:', error)
      alert(`生成失败: ${error.message}`)
      throw error
    }
  }

  return (
    <div className="main-page">
      <button className="menu-btn" onClick={() => setSidebarOpen(true)}>
        <div className="menu-icon">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </button>

      <div className="page-title" onDoubleClick={handleTitleDoubleClick}>
        {isEditingTitle ? (
          <input
            ref={titleInputRef}
            type="text"
            className="page-title-input"
            defaultValue={pageTitle}
            onKeyDown={handleTitleKeyPress}
            onBlur={handleTitleSave}
            autoFocus
          />
        ) : (
          <h1>{pageTitle}</h1>
        )}
      </div>

      <div className="sticker-board-container" onClick={handleClickOutside}>
        <StickerBoard
          items={selectedItems}
          completedItems={completedItems}
          onUpdatePosition={updateStickerPosition}
          editingStickerId={editingStickerId}
          onStickerLongPress={handleStickerLongPress}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        />

        {selectedItems.length === 0 && (
          <div className="empty-state">
            <p>Ready to design your year? Tap the menu to begin.</p>
          </div>
        )}
      </div>

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        items={(() => {
          // 应用 customTitles 到所有项目
          const customTitles = JSON.parse(localStorage.getItem('customTitles') || '{}')
          const allItems = [...allCustomItems, ...resolutionItems]
          return allItems.map(item => ({
            ...item,
            name: customTitles[item.id] || item.name
          }))
        })()}
        selectedItems={selectedItems}
        onToggleItem={toggleItemSelection}
        onCustomClick={() => {
          setCustomDialogOpen(true)
          setSidebarOpen(false)
        }}
      />

      <CustomStickerDialog
        isOpen={customDialogOpen}
        onClose={() => setCustomDialogOpen(false)}
        onGenerate={handleCustomGenerate}
      />
    </div>
  )
}

export default MainPage
