import { useState, useEffect, useRef, useCallback } from 'react'
import { useGameState } from '../context/GameStateContext'
import './Minigame.css'

// Mole positions - exact coordinates from background image
const MOLE_POSITIONS = [
  { x: 533, y: 336 },
  { x: 531, y: 580 },
  { x: 741, y: 591 },
  { x: 962, y: 589 },
  { x: 850, y: 471 },
  { x: 746, y: 339 },
  { x: 961, y: 343 },
]

const INITIAL_DISPLAY_TIME = 3000 // 3 seconds
const TIME_REDUCTION = 300 // 0.3 seconds
const MOLES_PER_SPEED_UP = 5
const MAX_LIVES = 5
const MIN_DISPLAY_TIME = 500 // Minimum 0.5 seconds

export default function MoleMinigame({ onReturn }) {
  const { highScores, updateHighScore } = useGameState()
  const [moles, setMoles] = useState([])
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(MAX_LIVES)
  const [gameOver, setGameOver] = useState(false)
  const [displayTime, setDisplayTime] = useState(INITIAL_DISPLAY_TIME)
  const [time, setTime] = useState(0)
  const [newHighScore, setNewHighScore] = useState(false)
  const [missedMolePosition, setMissedMolePosition] = useState(null)
  const gameLoopRef = useRef(null)
  const audioRef = useRef(null)
  const gameOverRef = useRef(false)
  const displayTimeRef = useRef(INITIAL_DISPLAY_TIME)
  const molesRef = useRef([])
  const livesRef = useRef(MAX_LIVES)
  const processedMolesRef = useRef(new Set())

  // Keep refs in sync with state
  useEffect(() => {
    gameOverRef.current = gameOver
    displayTimeRef.current = displayTime
    molesRef.current = moles
    livesRef.current = lives
  }, [gameOver, displayTime, moles, lives])

  const handleGameOver = useCallback(() => {
    if (gameOverRef.current) return
    setGameOver(true)
    gameOverRef.current = true
    setScore(currentScore => {
      const isNewHigh = updateHighScore('mole', currentScore)
      setNewHighScore(isNewHigh)
      return currentScore
    })
    if (gameLoopRef.current) {
      cancelAnimationFrame(gameLoopRef.current)
    }
  }, [updateHighScore])

  const spawnMole = useCallback(() => {
    if (gameOverRef.current) return

    // Random spawn count: 50% chance of 1, 30% chance of 2, 20% chance of 3
    const rand = Math.random()
    let spawnCount = 1
    if (rand < 0.5) {
      spawnCount = 1
    } else if (rand < 0.8) {
      spawnCount = 2
    } else {
      spawnCount = 3
    }

    // Find available positions (not currently occupied)
    // Use exact position matching to prevent any overlap
    const availablePositions = MOLE_POSITIONS.filter(pos => {
      return !molesRef.current.some(mole => {
        // Only check active (non-hit) moles
        if (mole.hit) return false
        // Exact position match - no tolerance to prevent any overlap
        return mole.position.x === pos.x && mole.position.y === pos.y
      })
    })

    if (availablePositions.length === 0) {
      // All positions occupied, try again soon
      setTimeout(spawnMole, 500)
      return
    }

    // Spawn the determined number of moles
    const molesToSpawn = []
    for (let i = 0; i < spawnCount && availablePositions.length > 0; i++) {
      const positionIndex = Math.floor(Math.random() * availablePositions.length)
      const position = availablePositions[positionIndex]
      // Remove used position to prevent duplicates
      availablePositions.splice(positionIndex, 1)

      const newMole = {
        id: Date.now() + Math.random() + i,
        position,
        spawnTime: Date.now(),
        hit: false,
        missed: false,
        timeoutId: null
      }
      molesToSpawn.push(newMole)
    }

    // Add all moles to state first
    setMoles(prev => {
      const updated = [...prev, ...molesToSpawn]
      molesRef.current = updated
      return updated
    })

    // Create timeouts for each mole
    molesToSpawn.forEach(newMole => {
      // Create timeout and update state with timeoutId
      const timeoutId = setTimeout(() => {
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/7eda3dbd-4776-477c-8fc1-ee5baf5f2c28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'MoleMinigame.jsx:timeout:entry',message:'Mole timeout callback fired',data:{moleId:newMole.id,position:newMole.position,gameOver:gameOverRef.current},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'A'})}).catch(()=>{});
      // #endregion
      if (gameOverRef.current) return

      setMoles(prev => {
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/7eda3dbd-4776-477c-8fc1-ee5baf5f2c28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'MoleMinigame.jsx:timeout:beforeMap',message:'Before processing mole timeout',data:{prevMolesCount:prev.length,prevMoles:prev.map(m=>({id:m.id,hit:m.hit,missed:m.missed})),targetMoleId:newMole.id},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'B'})}).catch(()=>{});
        // #endregion
        let moleFound = false;
        const updated = prev.map(mole => {
          // Skip if already hit, missed, or already processed
          if (mole.id === newMole.id && !mole.hit && !mole.missed && !processedMolesRef.current.has(mole.id)) {
            // #region agent log
            fetch('http://127.0.0.1:7243/ingest/7eda3dbd-4776-477c-8fc1-ee5baf5f2c28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'MoleMinigame.jsx:timeout:moleMissed',message:'Mole missed - about to lose life',data:{moleId:mole.id,alreadyProcessed:processedMolesRef.current.has(mole.id)},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'D'})}).catch(()=>{});
            // #endregion
            // Mark as processed immediately to prevent duplicate processing
            processedMolesRef.current.add(mole.id)
            moleFound = true;
            // Mole missed - lose a life and show heartbreak emoji
            setLives(prevLives => {
              // #region agent log
              fetch('http://127.0.0.1:7243/ingest/7eda3dbd-4776-477c-8fc1-ee5baf5f2c28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'MoleMinigame.jsx:timeout:setLives',message:'setLives callback called',data:{prevLives:prevLives,newLives:prevLives-1,moleId:mole.id},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'C'})}).catch(()=>{});
              // #endregion
              const newLives = prevLives - 1
              livesRef.current = newLives
              if (newLives <= 0) {
                handleGameOver()
              } else {
                // Reset display time when life is lost
                setDisplayTime(INITIAL_DISPLAY_TIME)
                displayTimeRef.current = INITIAL_DISPLAY_TIME
              }
              return newLives
            })
            // Trigger heartbreak emoji effect
            setMissedMolePosition({ x: newMole.position.x, y: newMole.position.y })
            setTimeout(() => setMissedMolePosition(null), 1000)
            // Mark as missed to prevent duplicate processing
            return { ...mole, missed: true }
          }
          return mole
        }).filter(mole => !mole.missed)
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/7eda3dbd-4776-477c-8fc1-ee5baf5f2c28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'MoleMinigame.jsx:timeout:afterMap',message:'After processing mole timeout',data:{moleFound:moleFound,updatedMolesCount:updated.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'E'})}).catch(()=>{});
        // #endregion
        molesRef.current = updated
        return updated
      })

      // Spawn next mole after a delay
      if (!gameOverRef.current) {
        setTimeout(() => {
          // Check if there are still no active moles before spawning
          setMoles(prev => {
            const activeMoles = prev.filter(m => !m.hit && !m.missed)
            if (activeMoles.length === 0 && !gameOverRef.current) {
              spawnMole()
            }
            return prev
          })
        }, 500)
      }
    }, displayTimeRef.current)

      // Update state with timeoutId so it can be cancelled
      setMoles(prev => prev.map(mole => 
        mole.id === newMole.id ? { ...mole, timeoutId } : mole
      ))
    })
  }, [handleGameOver])

  useEffect(() => {
    // Play background music
    if (audioRef.current) {
      audioRef.current.volume = 0.5
      audioRef.current.loop = true
      audioRef.current.play().catch(err => console.log('Audio play failed:', err))
    }

    // Start game loop
    const startGame = () => {
      spawnMole()

      gameLoopRef.current = requestAnimationFrame(function animate() {
        if (!gameOverRef.current) {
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
      if (audioRef.current) {
        audioRef.current.pause()
      }
    }
  }, [spawnMole])

  const handleMoleClick = (moleId) => {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/7eda3dbd-4776-477c-8fc1-ee5baf5f2c28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'MoleMinigame.jsx:handleMoleClick',message:'Mole clicked',data:{moleId:moleId},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    // Mark as processed so timeout doesn't trigger life loss
    processedMolesRef.current.add(moleId)
    setMoles(prev => {
      const clickedMole = prev.find(m => m.id === moleId);
      if (clickedMole && clickedMole.timeoutId) {
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/7eda3dbd-4776-477c-8fc1-ee5baf5f2c28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'MoleMinigame.jsx:handleMoleClick:cancelTimeout',message:'Cancelling timeout for clicked mole',data:{moleId:moleId,timeoutId:clickedMole.timeoutId},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'B'})}).catch(()=>{});
        // #endregion
        clearTimeout(clickedMole.timeoutId);
      }
      return prev.map(mole => 
        mole.id === moleId ? { ...mole, hit: true, timeoutId: null, missed: false } : mole
      )
    })

    setScore(prev => {
      const newScore = prev + 1
      
      // Reduce display time every 5 moles
      if (newScore % MOLES_PER_SPEED_UP === 0) {
        setDisplayTime(prevTime => {
          const newTime = Math.max(MIN_DISPLAY_TIME, prevTime - TIME_REDUCTION)
          displayTimeRef.current = newTime
          return newTime
        })
      }

      return newScore
    })

    // Remove mole after hit animation
    setTimeout(() => {
      setMoles(prev => {
        const updated = prev.filter(mole => mole.id !== moleId)
        molesRef.current = updated
        // If no active moles remain and game is not over, spawn new ones
        if (updated.length === 0 && !gameOverRef.current) {
          setTimeout(spawnMole, 500)
        }
        return updated
      })
    }, 200)
  }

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
        // Find the first active mole and click it
        const activeMole = molesRef.current.find(m => !m.hit && !m.missed)
        if (activeMole) {
          handleMoleClick(activeMole.id)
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
        src="/Music/Whack_a_Mole.mp3"
        preload="auto"
        loop
      />
      <div
        className="minigame-background"
        style={{
          backgroundImage: 'url(/Sprites/Backgrounds/Whack_a_mole_Background.png)'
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
            <strong>High Score:</strong> {highScores.mole}
          </div>
          <div className="ui-item">
            <strong>Display Time:</strong> {(displayTime / 1000).toFixed(1)}s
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

      {moles.map(mole => (
        <div
          key={mole.id}
          className={`mole ${mole.hit ? 'hit' : ''}`}
          style={{
            left: `${mole.position.x}px`,
            top: `${mole.position.y}px`,
          }}
          onClick={() => !mole.hit && handleMoleClick(mole.id)}
          onDragStart={(e) => e.preventDefault()}
        >
          <img
            src={mole.hit 
              ? '/Sprites/Game Elements/Mole_Hit.png'
              : '/Sprites/Game Elements/Mole_Default.png'
            }
            alt="mole"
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

      {missedMolePosition && (
        <div
          className="heartbreak-emoji"
          style={{
            position: 'absolute',
            left: `${missedMolePosition.x}px`,
            top: `${missedMolePosition.y}px`,
            transform: 'translate(-50%, -50%)',
            fontSize: '48px',
            pointerEvents: 'none',
            zIndex: 20,
            animation: 'fadeOut 1s ease-out forwards'
          }}
        >
          💔
        </div>
      )}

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

