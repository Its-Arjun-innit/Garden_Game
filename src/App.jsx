import { useState } from 'react'
import Garden from './components/Garden'
import PondMinigame from './components/PondMinigame'
import MoleMinigame from './components/MoleMinigame'
import CafeMinigame from './components/CafeMinigame'
import { GameStateProvider } from './context/GameStateContext'

function App() {
  const [currentScene, setCurrentScene] = useState('garden')

  const handleSceneChange = (scene) => {
    setCurrentScene(scene)
  }

  return (
    <GameStateProvider>
      {currentScene === 'garden' && <Garden onSceneChange={handleSceneChange} />}
      {currentScene === 'pond' && <PondMinigame onReturn={() => handleSceneChange('garden')} />}
      {currentScene === 'mole' && <MoleMinigame onReturn={() => handleSceneChange('garden')} />}
      {currentScene === 'cafe' && <CafeMinigame onReturn={() => handleSceneChange('garden')} />}
    </GameStateProvider>
  )
}

export default App

