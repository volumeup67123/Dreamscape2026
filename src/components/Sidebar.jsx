import React, { useState } from 'react'
import html2canvas from 'html2canvas'
import './Sidebar.css'

const Sidebar = ({ isOpen, onClose, items, selectedItems, onToggleItem, onCustomClick }) => {
  const [isSaving, setIsSaving] = useState(false)
  
  const isItemSelected = (itemId) => {
    return selectedItems.some(selected => selected.id === itemId)
  }

  const handleSaveAsImage = async () => {
    if (isSaving) return // 防止重复点击
    
    try {
      setIsSaving(true)
      console.log('开始截图...')
      
      // 获取主页面容器（包含标题和贴纸）
      const mainPage = document.querySelector('.main-page')
      if (!mainPage) {
        console.error('找不到主页面容器')
        alert('Unable to capture image. Please try again.')
        return
      }

      // 预加载所有图片，确保截图清晰度
      console.log('预加载图片...')
      const imageElements = mainPage.querySelectorAll('img')
      const imagePromises = Array.from(imageElements).map(img => {
        return new Promise((resolve) => {
          if (img.complete) {
            resolve()
          } else {
            img.onload = () => resolve()
            img.onerror = () => resolve()
          }
        })
      })
      
      await Promise.all(imagePromises)
      console.log('图片预加载完成')

      // 临时隐藏所有不需要的UI元素
      const elementsToHide = [
        { selector: '.menu-btn', element: null, originalDisplay: '' },
        { selector: '.sidebar', element: null, originalDisplay: '' },
        { selector: '.sidebar-overlay', element: null, originalDisplay: '' },
        { selector: '.dialog-overlay', element: null, originalDisplay: '' },
        { selector: '.empty-state', element: null, originalDisplay: '' }
      ]
      
      elementsToHide.forEach(item => {
        item.element = document.querySelector(item.selector)
        if (item.element) {
          item.originalDisplay = item.element.style.display
          item.element.style.display = 'none'
        }
      })

      // 等待UI更新
      await new Promise(resolve => setTimeout(resolve, 100))

      // 使用html2canvas截图整个主页面，3倍分辨率
      console.log('开始生成图片...')
      const canvas = await html2canvas(mainPage, {
        backgroundColor: '#fffffa',
        scale: 3, // 3倍分辨率，适合打印
        useCORS: true,
        allowTaint: true,
        logging: false,
        width: mainPage.offsetWidth,
        height: mainPage.offsetHeight,
        scrollX: 0,
        scrollY: 0,
        imageTimeout: 15000,
        onclone: (clonedDoc) => {
          // 优化克隆文档的渲染
          const clonedMainPage = clonedDoc.querySelector('.main-page')
          if (clonedMainPage) {
            clonedMainPage.style.imageRendering = 'high-quality'
            clonedMainPage.style.webkitImageRendering = 'high-quality'
          }
          
          // 优化所有图片
          const clonedImages = clonedMainPage?.querySelectorAll('img')
          clonedImages?.forEach(img => {
            img.style.imageRendering = 'high-quality'
            img.style.webkitImageRendering = 'high-quality'
          })
          
          // 修复标题渐变文字在截图中的显示问题
          // html2canvas 不支持 background-clip: text，所以改为纯色
          const clonedTitle = clonedDoc.querySelector('.page-title h1')
          if (clonedTitle) {
            clonedTitle.style.background = 'none'
            clonedTitle.style.webkitBackgroundClip = 'unset'
            clonedTitle.style.webkitTextFillColor = '#c9915d' // 使用渐变的中间色
            clonedTitle.style.backgroundClip = 'unset'
            clonedTitle.style.color = '#c9915d'
          }
          
          // 同样处理输入框（如果正在编辑标题）
          const clonedTitleInput = clonedDoc.querySelector('.page-title-input')
          if (clonedTitleInput) {
            clonedTitleInput.style.background = 'none'
            clonedTitleInput.style.webkitBackgroundClip = 'unset'
            clonedTitleInput.style.webkitTextFillColor = '#c9915d'
            clonedTitleInput.style.backgroundClip = 'unset'
            clonedTitleInput.style.color = '#c9915d'
          }
          
          // 确保克隆文档中也隐藏不需要的元素
          const clonedSidebar = clonedDoc.querySelector('.sidebar')
          const clonedOverlay = clonedDoc.querySelector('.sidebar-overlay')
          const clonedDialog = clonedDoc.querySelector('.dialog-overlay')
          const clonedEmpty = clonedDoc.querySelector('.empty-state')
          
          if (clonedSidebar) clonedSidebar.style.display = 'none'
          if (clonedOverlay) clonedOverlay.style.display = 'none'
          if (clonedDialog) clonedDialog.style.display = 'none'
          if (clonedEmpty) clonedEmpty.style.display = 'none'
        }
      })

      // 恢复所有隐藏的UI元素
      elementsToHide.forEach(item => {
        if (item.element) {
          item.element.style.display = item.originalDisplay
        }
      })

      // 转换为PNG并下载
      console.log('生成下载链接...')
      const imageUrl = canvas.toDataURL('image/png', 1.0)
      
      // 创建下载链接
      const link = document.createElement('a')
      const today = new Date().toISOString().slice(0, 10)
      link.download = `dreamscape-${today}.png`
      link.href = imageUrl
      
      // 触发下载
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      console.log('下载完成')
      
      // 短暂延迟后关闭侧边栏
      setTimeout(() => {
        onClose()
      }, 500)
      
    } catch (error) {
      console.error('保存图片失败:', error)
      alert('Failed to save image. Please try again.')
      
      // 确保恢复UI元素（以防出错）
      const elementsToRestore = [
        '.menu-btn',
        '.sidebar',
        '.sidebar-overlay',
        '.dialog-overlay',
        '.empty-state'
      ]
      
      elementsToRestore.forEach(selector => {
        const element = document.querySelector(selector)
        if (element && element.style.display === 'none') {
          element.style.display = ''
        }
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <div className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h2>Dreamscape</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="sidebar-content">
          <p className="sidebar-description">
            Curate a life that inspires you
          </p>
          
          {/* Dream Up 按钮 */}
          <button className="custom-sticker-btn" onClick={onCustomClick}>
            <span className="custom-icon">✨</span>
            <span className="custom-text">Dream Up a New Goal</span>
          </button>
          
          {/* Save as Image 按钮 */}
          <button 
            className={`save-image-btn ${isSaving ? 'saving' : ''}`}
            onClick={handleSaveAsImage}
            disabled={isSaving}
          >
            <span className="save-text">
              {isSaving ? 'Saving...' : 'Save as Image'}
            </span>
          </button>
          
          <div className="items-list">
            {items.map(item => (
              <div 
                key={item.id}
                className={`item ${isItemSelected(item.id) ? 'selected' : ''}`}
                onClick={() => onToggleItem(item)}
              >
                {item.sticker ? (
                  <img src={item.sticker} alt={item.name} className="item-sticker" />
                ) : (
                  <span className="item-emoji">🎯</span>
                )}
                <span className="item-name">{item.name}</span>
                <span className="item-check">
                  {isItemSelected(item.id) ? '✓' : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

export default Sidebar
