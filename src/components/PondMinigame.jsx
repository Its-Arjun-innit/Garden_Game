import { useState, useEffect, useRef, useCallback } from 'react'
import { useGameState } from '../context/GameStateContext'
import './Minigame.css'

const DUCK_TYPES = ['brown', 'white']
const BASE_SPEED = 1
const SPEED_INCREASE = 0.2
const DUCKS_PER_SPEED_UP = 5
const MAX_LIVES = 5

export default function PondMinigame({ onReturn }) {
  const { highScores, updateHighScore } = useGameState()
  const [ducks, setDucks] = useState([])
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(MAX_LIVES)
  const [gameOver, setGameOver] = useState(false)
  const [speed, setSpeed] = useState(BASE_SPEED)
  const [time, setTime] = useState(0)
  const [newHighScore, setNewHighScore] = useState(false)
  const [featherPositions, setFeatherPositions] = useState([])
  const gameLoopRef = useRef(null)
  const spawnTimerRef = useRef(null)
  const audioRef = useRef(null)
  const gameOverRef = useRef(false)
  const speedRef = useRef(BASE_SPEED)
  const scoreRef = useRef(0)
  const processedDucksRef = useRef(new Set())
  const removalScheduledRef = useRef(new Set())
  const ducksRef = useRef([])

  // Keep refs in sync with state
  useEffect(() => {
    gameOverRef.current = gameOver
    speedRef.current = speed
    scoreRef.current = score
    ducksRef.current = ducks
  }, [gameOver, speed, score, ducks])

  const handleGameOver = useCallback(() => {
    if (gameOverRef.current) return
    setGameOver(true)
    gameOverRef.current = true
    setScore(currentScore => {
      const isNewHigh = updateHighScore('pond', currentScore)
      setNewHighScore(isNewHigh)
      return currentScore
    })
    if (spawnTimerRef.current) {
      clearInterval(spawnTimerRef.current)
    }
    if (gameLoopRef.current) {
      cancelAnimationFrame(gameLoopRef.current)
    }
  }, [updateHighScore])

  const spawnDuck = useCallback(() => {
    if (gameOverRef.current) return

    const type = DUCK_TYPES[Math.floor(Math.random() * DUCK_TYPES.length)]
    const direction = Math.random() > 0.5 ? 'right' : 'left'
    // Spawn ducks only in lower half of screen (pond area)
    const screenHeight = window.innerHeight
    const y = screenHeight / 2 + Math.random() * (screenHeight / 2 - 100)
    // Spawn ducks between x: 200 and x: 1250
    const x = direction === 'right' ? 200 : 1250

    setDucks(prev => [...prev, {
      id: Date.now() + Math.random(),
      type,
      direction,
      x,
      y,
      hit: false
    }])
  }, [])

  const updateDucks = useCallback(() => {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/7eda3dbd-4776-477c-8fc1-ee5baf5f2c28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'PondMinigame.jsx:updateDucks:entry',message:'updateDucks called',data:{timestamp:Date.now(),ducksCount:ducks.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'A'})}).catch(()=>{});
    // #endregion
    setDucks(prev => {
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/7eda3dbd-4776-477c-8fc1-ee5baf5f2c28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'PondMinigame.jsx:updateDucks:beforeMap',message:'Before processing ducks',data:{prevDucksCount:prev.length,prevDucks:prev.map(d=>({id:d.id,x:d.x,direction:d.direction,hit:d.hit,missed:d.missed}))},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'B'})}).catch(()=>{});
      // #endregion
      let livesLostThisFrame = 0;
      const result = prev.map(duck => {
        // Skip if already hit, missed, or already processed
        if (duck.hit || duck.missed || processedDucksRef.current.has(duck.id)) return duck

        const newX = duck.direction === 'right' 
          ? duck.x + speedRef.current 
          : duck.x - speedRef.current

        // Check if duck went off screen (missed) - between x: 200 and x: 1250
        if ((duck.direction === 'right' && newX > 1250) ||
            (duck.direction === 'left' && newX < 200)) {
          // #region agent log
          fetch('http://127.0.0.1:7243/ingest/7eda3dbd-4776-477c-8fc1-ee5baf5f2c28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'PondMinigame.jsx:updateDucks:duckMissed',message:'Duck missed boundary',data:{duckId:duck.id,duckX:duck.x,newX:newX,direction:duck.direction,alreadyProcessed:processedDucksRef.current.has(duck.id)},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'D'})}).catch(()=>{});
          // #endregion
          // Mark as processed immediately to prevent duplicate processing
          processedDucksRef.current.add(duck.id)
          livesLostThisFrame++;
          // Duck missed - lose a life
          setLives(prevLives => {
            // #region agent log
            fetch('http://127.0.0.1:7243/ingest/7eda3dbd-4776-477c-8fc1-ee5baf5f2c28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'PondMinigame.jsx:updateDucks:setLives',message:'setLives callback called',data:{prevLives:prevLives,newLives:prevLives-1,duckId:duck.id},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'C'})}).catch(()=>{});
            // #endregion
            const newLives = prevLives - 1
            if (newLives <= 0) {
              handleGameOver()
            } else {
              // Reset speed when life is lost
              setSpeed(BASE_SPEED)
              speedRef.current = BASE_SPEED
            }
            return newLives
          })
          // Add feather emoji at the edge where duck disappeared
          const edgeX = duck.direction === 'right' ? 1250 : 200
          setFeatherPositions(prev => [...prev, { id: duck.id, x: edgeX, y: duck.y }])
          // Remove feather after animation
          setTimeout(() => {
            setFeatherPositions(prev => prev.filter(f => f.id !== duck.id))
          }, 1500)
          // Mark duck as removing (will animate off-screen)
          return { ...duck, missed: true, removing: true, x: edgeX }
        }

        return { ...duck, x: newX }
      })
      
      // Schedule removal of removing ducks after animation
      result.forEach(duck => {
        if (duck.removing && !removalScheduledRef.current.has(duck.id)) {
          removalScheduledRef.current.add(duck.id)
          setTimeout(() => {
            setDucks(prev => prev.filter(d => d.id !== duck.id))
            removalScheduledRef.current.delete(duck.id)
          }, 500)
        }
      })
      
      const filteredResult = result.filter(duck => !duck.missed || duck.removing)
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/7eda3dbd-4776-477c-8fc1-ee5baf5f2c28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'PondMinigame.jsx:updateDucks:afterMap',message:'After processing ducks',data:{livesLostThisFrame:livesLostThisFrame,resultDucksCount:filteredResult.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'E'})}).catch(()=>{});
      // #endregion
      return filteredResult
    })
  }, [handleGameOver])

  const handleDuckClick = (duckId) => {
    // Mark as processed so it doesn't trigger life loss
    processedDucksRef.current.add(duckId)
    setDucks(prev => prev.map(duck => 
      duck.id === duckId ? { ...duck, hit: true } : duck
    ))

    setScore(prev => {
      const newScore = prev + 1
      scoreRef.current = newScore
      
      // Increase speed every 5 ducks
      if (newScore % DUCKS_PER_SPEED_UP === 0) {
        setSpeed(prevSpeed => {
          const newSpeed = prevSpeed * (1 + SPEED_INCREASE)
          speedRef.current = newSpeed
          return newSpeed
        })
      }

      return newScore
    })

    // Remove duck after hit animation
    setTimeout(() => {
      setDucks(prev => prev.filter(duck => duck.id !== duckId))
    }, 200)
  }

  useEffect(() => {
    // Play background music
    if (audioRef.current) {
      audioRef.current.volume = 0.5
      audioRef.current.loop = true
      audioRef.current.play().catch(err => console.log('Audio play failed:', err))
    }

    // Start game loop
    const startGame = () => {
      // Spawn first duck
      spawnDuck()

      // Spawn ducks periodically
      spawnTimerRef.current = setInterval(() => {
        if (!gameOverRef.current) {
          spawnDuck()
        }
      }, 2000)

      // Game loop
      gameLoopRef.current = requestAnimationFrame(function animate() {
        if (!gameOverRef.current) {
          updateDucks()
          setTime(prev => prev + 1/60)
          gameLoopRef.current = requestAnimationFrame(animate)
        }
      })
    }

    startGame()

    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current)
      }
      if (spawnTimerRef.current) {
        clearInterval(spawnTimerRef.current)
      }
      if (audioRef.current) {
        audioRef.current.pause()
      }
    }
  }, [spawnDuck, updateDucks])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  // Keyboard handlers
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (gameOverRef.current) return
      
      if (e.key === 'Escape') {
        onReturn()
      } else if (e.key === ' ') {
        e.preventDefault()
        // Find the first active duck and click it
        const activeDuck = ducksRef.current.find(d => !d.hit && !d.missed && !d.removing)
        if (activeDuck) {
          handleDuckClick(activeDuck.id)
        }
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [onReturn])

  return (
    <div className="minigame">
      <audio
        ref={audioRef}
        src="/Music/Pond.mp3"
        preload="auto"
        loop
      />
      <div
        className="minigame-background"
        style={{
          backgroundImage: 'url(/Sprites/Backgrounds/Pond_background.png)'
        }}
      />

      <button className="minigame-close-btn" onClick={onReturn} title="Close (Esc)">
        ✕
      </button>

      <div className="minigame-ui">
        <div className="ui-panel">
          <div className="ui-item">
            <strong>Score:</strong> {score}
          </div>
          <div className="ui-item">
            <strong>Time:</strong> {formatTime(time)}
          </div>
          <div className="ui-item">
            <strong>High Score:</strong> {highScores.pond}
          </div>
          <div className="ui-item hearts">
            <strong>Lives:</strong>
            {Array.from({ length: MAX_LIVES }).map((_, i) => (
              <span key={i} className={i < lives ? 'heart full' : 'heart empty'}>
                ❤️
              </span>
            ))}
          </div>
        </div>
      </div>

      {ducks.map(duck => (
        <div
          key={duck.id}
          className={`duck ${duck.type} ${duck.direction} ${duck.hit ? 'hit' : ''} ${duck.removing ? 'removing' : ''}`}
          style={{
            left: `${duck.x}px`,
            top: `${duck.y}px`,
            transform: duck.direction === 'left' ? 'translate(-50%, -50%) scaleX(-1)' : 'translate(-50%, -50%)',
          }}
          onClick={() => !duck.hit && !duck.removing && handleDuckClick(duck.id)}
          onDragStart={(e) => e.preventDefault()}
        >
          <img
            src={duck.hit 
              ? `/Sprites/Game Elements/${duck.type === 'brown' ? 'Brown' : 'White'}_Duck_Hit.png`
              : `/Sprites/Game Elements/${duck.type === 'brown' ? 'Brown' : 'White'}_Duck_Swimming.png`
            }
            alt={`${duck.type} duck`}
            draggable="false"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              imageRendering: 'pixelated',
              userSelect: 'none'
            }}
          />
        </div>
      ))}

      {featherPositions.map(feather => (
        <div
          key={feather.id}
          className="feather-emoji"
          style={{
            position: 'absolute',
            left: `${feather.x}px`,
            top: `${feather.y}px`,
            transform: 'translate(-50%, -50%)',
            fontSize: '32px',
            pointerEvents: 'none',
            zIndex: 20,
            animation: 'featherFall 1.5s ease-out forwards'
          }}
        >
          🪶
        </div>
      ))}

      {gameOver && (
        <div className="game-over-overlay">
          <div className="game-over-panel">
            <h2>Game Over!</h2>
            <p>Final Score: {score}</p>
            <p>Time: {formatTime(time)}</p>
            {newHighScore && <p className="new-high-score">New High Score! 🎉</p>}
            <button className="return-btn" onClick={onReturn}>
              Return to Garden
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

