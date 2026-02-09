import React from 'react'
import Sticker from './Sticker'
import './StickerBoard.css'

const StickerBoard = ({ items, completedItems, onUpdatePosition, editingStickerId, onStickerLongPress, onDragStart, onDragEnd }) => {
  return (
    <div className="sticker-board">
      {items.map(item => (
        <Sticker
          key={item.id}
          item={item}
          isCompleted={completedItems.includes(item.id)}
          onUpdatePosition={onUpdatePosition}
          isEditing={editingStickerId === item.id}
          onLongPress={onStickerLongPress}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
        />
      ))}
    </div>
  )
}

export default StickerBoard
