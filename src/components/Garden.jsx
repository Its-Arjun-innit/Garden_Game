import { useState, useEffect, useRef } from 'react'
import { useMovement } from '../hooks/useMovement'
import { useGameState } from '../context/GameStateContext'
import Player from './Player'
import InteractiveSpot from './InteractiveSpot'
import './Garden.css'

const INTERACTION_DISTANCE = 120

const spots = [
  {
    id: 'pond',
    position: { x: 1000, y: 150 },
    size: { width: 120, height: 120 },
    image: '/Sprites/Main Garden Elements/Garden_Pong.png',
    name: 'Pond',
    showImage: false
  },
  {
    id: 'cafe',
    position: { x: 422, y: 346 },
    size: { width: 170, height: 170 },
    image: '/Sprites/Main Garden Elements/Garden_Cafe.png',
    name: 'Cafe',
    showImage: false
  },
  {
    id: 'mole',
    position: { x: 1000, y: 330 },
    size: { width: 170, height: 170 },
    image: '/Sprites/Main Garden Elements/Garden_Mole_place.png',
    name: 'Mole Farm',
    showImage: false
  },
  {
    id: 'fountain',
    position: { x: 745, y: 119 },
    size: { width: 170, height: 170 },
    image: null,
    name: 'Fountain',
    showImage: false
  }
]

export default function Garden({ onSceneChange }) {
  const { playerPosition, setPlayerPosition } = useGameState()
  const { position, direction, move, startMoving, stopMoving } = useMovement(
    playerPosition,
    { minX: 322, maxX: 1200, minY: 77, maxY: 600 }
  )
  const [highlightedSpot, setHighlightedSpot] = useState(null)
  const [isSitting, setIsSitting] = useState(false)
  const audioRef = useRef(null)

  // Sync position to context
  useEffect(() => {
    setPlayerPosition(position)
  }, [position, setPlayerPosition])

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

  useEffect(() => {
    // Check proximity to spots
    let closestSpot = null
    let minDistance = INTERACTION_DISTANCE

    spots.forEach(spot => {
      const dx = position.x - spot.position.x
      const dy = position.y - spot.position.y
      const distance = Math.sqrt(dx * dx + dy * dy)

      if (distance < minDistance) {
        minDistance = distance
        closestSpot = spot.id
      }
    })

    setHighlightedSpot(closestSpot)
  }, [position])

  const handleSpotClick = (spotId) => {
    if (spotId === 'fountain') {
      setIsSitting(true)
      setTimeout(() => setIsSitting(false), 3000)
    } else if (spotId === 'pond') {
      onSceneChange('pond')
    } else if (spotId === 'cafe') {
      onSceneChange('cafe')
    } else if (spotId === 'mole') {
      onSceneChange('mole')
    }
  }

  return (
    <div className="garden">
      <audio
        ref={audioRef}
        src="/Music/Garden_Music.mp3"
        preload="auto"
        loop
      />
      <div
        className="garden-background"
        style={{
          backgroundImage: 'url(/Sprites/Backgrounds/Main_Garden_Background.png)'
        }}
      />
      
      {spots.map(spot => (
        <InteractiveSpot
          key={spot.id}
          position={spot.position}
          size={spot.size}
          image={spot.showImage ? spot.image : null}
          name={spot.name}
          isHighlighted={highlightedSpot === spot.id}
          onClick={() => handleSpotClick(spot.id)}
        />
      ))}

      <Player
        position={position}
        direction={direction}
        isSitting={isSitting && highlightedSpot === 'fountain'}
      />

      <div className="controls">
        <div className="control-row">
          <button 
            className="control-btn" 
            onMouseDown={() => startMoving('up')}
            onMouseUp={() => stopMoving('up')}
            onMouseLeave={() => stopMoving('up')}
            onTouchStart={(e) => { e.preventDefault(); startMoving('up') }}
            onTouchEnd={() => stopMoving('up')}
          >↑</button>
        </div>
        <div className="control-row">
          <button 
            className="control-btn"
            onMouseDown={() => startMoving('left')}
            onMouseUp={() => stopMoving('left')}
            onMouseLeave={() => stopMoving('left')}
            onTouchStart={(e) => { e.preventDefault(); startMoving('left') }}
            onTouchEnd={() => stopMoving('left')}
          >←</button>
          <button 
            className="control-btn"
            onMouseDown={() => startMoving('down')}
            onMouseUp={() => stopMoving('down')}
            onMouseLeave={() => stopMoving('down')}
            onTouchStart={(e) => { e.preventDefault(); startMoving('down') }}
            onTouchEnd={() => stopMoving('down')}
          >↓</button>
          <button 
            className="control-btn"
            onMouseDown={() => startMoving('right')}
            onMouseUp={() => stopMoving('right')}
            onMouseLeave={() => stopMoving('right')}
            onTouchStart={(e) => { e.preventDefault(); startMoving('right') }}
            onTouchEnd={() => stopMoving('right')}
          >→</button>
        </div>
      </div>

      <div className="instructions">
        Use WASD or Arrow Keys to move
      </div>
    </div>
  )
}

