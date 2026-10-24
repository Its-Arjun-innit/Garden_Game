import { useState, useEffect, useRef } from 'react'
import './Minigame.css'

export default function CafeMinigame({ onReturn }) {
  const [isBookOpen, setIsBookOpen] = useState(false)
  const [isBookHovered, setIsBookHovered] = useState(false)
  const audioRef = useRef(null)

  useEffect(() => {
    // Play background music
    if (audioRef.current) {
      audioRef.current.volume = 0.5
      audioRef.current.loop = true
      audioRef.current.play().catch(err => console.log('Audio play failed:', err))
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
      }
    }
  }, [])

  // Keyboard handlers
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key === 'Escape') {
        if (isBookOpen) {
          setIsBookOpen(false)
        } else {
          onReturn()
        }
      } else if (e.key === ' ' && !isBookOpen) {
        e.preventDefault()
        setIsBookOpen(true)
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [isBookOpen, onReturn])

  const handleBookClick = () => {
    setIsBookOpen(true)
  }

  return (
    <div className="minigame">
      <audio
        ref={audioRef}
        src="/Music/Date.mp3"
        preload="auto"
        loop
      />
      <div
        className="minigame-background"
        style={{
          backgroundImage: 'url(/Sprites/Backgrounds/Date_Minigame.png)'
        }}
      />

      <button className="minigame-close-btn" onClick={onReturn} title="Close (Esc)">
        ✕
      </button>

      {/* Book at center of table */}
      <div
        className={`book-closed ${isBookHovered ? 'hovered' : ''}`}
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          cursor: 'pointer',
          zIndex: 10
        }}
        onMouseEnter={() => setIsBookHovered(true)}
        onMouseLeave={() => setIsBookHovered(false)}
        onClick={handleBookClick}
      >
        <img
          src="/Sprites/Game Elements/Book_closed.png"
          alt="Book"
          draggable="false"
          style={{
            width: '200px',
            height: 'auto',
            imageRendering: 'pixelated',
            userSelect: 'none'
          }}
        />
      </div>

      {/* Book overlay when opened */}
      {isBookOpen && (
        <div className="book-overlay">
          <button 
            className="book-close-btn" 
            onClick={() => setIsBookOpen(false)}
            title="Close (Esc)"
          >
            ✕
          </button>
          <div className="book-open-container">
            {/* Blank placeholder until new memory book art is added */}
            <div
              style={{
                width: '80%',
                maxHeight: '80%',
                aspectRatio: '16 / 9',
                background: '#f3ead2',
                border: '12px solid #2e6b34',
                borderRadius: '12px'
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

