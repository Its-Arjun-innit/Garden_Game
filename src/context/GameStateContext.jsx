import { createContext, useContext, useState } from 'react'
import { getHighScore, setHighScore } from '../utils/storage'

const GameStateContext = createContext()

export function GameStateProvider({ children }) {
  const [playerPosition, setPlayerPosition] = useState({ x: 400, y: 300 })
  const [highScores, setHighScores] = useState({
    pond: getHighScore('pond') || 0,
    mole: getHighScore('mole') || 0
  })
  const [musicEnabled, setMusicEnabled] = useState(true)

  const updateHighScore = (game, score) => {
    const currentHigh = highScores[game] || 0
    if (score > currentHigh) {
      setHighScore(game, score)
      setHighScores(prev => ({ ...prev, [game]: score }))
      return true
    }
    return false
  }

  return (
    <GameStateContext.Provider
      value={{
        playerPosition,
        setPlayerPosition,
        highScores,
        updateHighScore,
        musicEnabled,
        setMusicEnabled
      }}
    >
      {children}
    </GameStateContext.Provider>
  )
}

export function useGameState() {
  const context = useContext(GameStateContext)
  if (!context) {
    throw new Error('useGameState must be used within GameStateProvider')
  }
  return context
}

