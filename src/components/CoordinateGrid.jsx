import { useState, useEffect } from 'react'
import './CoordinateGrid.css'

export default function CoordinateGrid() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [showGrid, setShowGrid] = useState(true)
  const [viewportSize, setViewportSize] = useState({ width: window.innerWidth, height: window.innerHeight })

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY })
    }

    const handleResize = () => {
      setViewportSize({ width: window.innerWidth, height: window.innerHeight })
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('resize', handleResize)
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  // Generate grid lines
  const gridSize = 50
  const gridLines = []
  const { width: viewportWidth, height: viewportHeight } = viewportSize

  for (let x = 0; x <= viewportWidth; x += gridSize) {
    gridLines.push(
      <line
        key={`v-${x}`}
        x1={x}
        y1={0}
        x2={x}
        y2={viewportHeight}
        stroke="rgba(255, 255, 255, 0.2)"
        strokeWidth="1"
      />
    )
  }

  for (let y = 0; y <= viewportHeight; y += gridSize) {
    gridLines.push(
      <line
        key={`h-${y}`}
        x1={0}
        y1={y}
        x2={viewportWidth}
        y2={y}
        stroke="rgba(255, 255, 255, 0.2)"
        strokeWidth="1"
      />
    )
  }

  if (!showGrid) return null

  return (
    <>
      <svg
        className="coordinate-grid"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 9999
        }}
      >
        {gridLines}
      </svg>
      <div
        className="coordinate-display"
        style={{
          position: 'fixed',
          left: Math.min(mousePos.x + 10, viewportWidth - 120),
          top: Math.min(mousePos.y + 10, viewportHeight - 40),
          pointerEvents: 'none',
          zIndex: 10000,
          background: 'rgba(0, 0, 0, 0.8)',
          color: 'white',
          padding: '5px 10px',
          borderRadius: '4px',
          fontFamily: 'monospace',
          fontSize: '12px',
          whiteSpace: 'nowrap'
        }}
      >
        X: {mousePos.x}, Y: {mousePos.y}
      </div>
    </>
  )
}

