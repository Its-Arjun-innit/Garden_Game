import { useEffect, useState, useRef, useCallback } from 'react'

export function useMovement(initialPosition = { x: 400, y: 300 }, bounds = {}) {
  const [position, setPosition] = useState(initialPosition)
  const [direction, setDirection] = useState('down')
  const [keys, setKeys] = useState({})
  const activeDirectionsRef = useRef(new Set())
  const animationFrameRef = useRef(null)
  const positionRef = useRef(initialPosition)
  const directionRef = useRef('down')

  // Keep refs in sync
  useEffect(() => {
    positionRef.current = position
    directionRef.current = direction
  }, [position, direction])

  // Update position from initialPosition if it changes
  useEffect(() => {
    setPosition(initialPosition)
    positionRef.current = initialPosition
  }, [initialPosition.x, initialPosition.y])

  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase()
      setKeys(prev => ({ ...prev, [key]: true }))
    }

    const handleKeyUp = (e) => {
      const key = e.key.toLowerCase()
      setKeys(prev => ({ ...prev, [key]: false }))
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  // Continuous movement loop
  useEffect(() => {
    const speed = 3
    const move = () => {
      let newX = positionRef.current.x
      let newY = positionRef.current.y
      let newDirection = directionRef.current
      let moved = false

      // Check keyboard
      if (keys['w'] || keys['arrowup'] || activeDirectionsRef.current.has('up')) {
        newY -= speed
        newDirection = 'up'
        moved = true
      }
      if (keys['s'] || keys['arrowdown'] || activeDirectionsRef.current.has('down')) {
        newY += speed
        newDirection = 'down'
        moved = true
      }
      if (keys['a'] || keys['arrowleft'] || activeDirectionsRef.current.has('left')) {
        newX -= speed
        newDirection = 'left'
        moved = true
      }
      if (keys['d'] || keys['arrowright'] || activeDirectionsRef.current.has('right')) {
        newX += speed
        newDirection = 'right'
        moved = true
      }

      // Apply bounds if specified
      if (bounds.minX !== undefined) newX = Math.max(bounds.minX, newX)
      if (bounds.maxX !== undefined) newX = Math.min(bounds.maxX, newX)
      if (bounds.minY !== undefined) newY = Math.max(bounds.minY, newY)
      if (bounds.maxY !== undefined) newY = Math.min(bounds.maxY, newY)

      if (moved) {
        setPosition({ x: newX, y: newY })
        setDirection(newDirection)
      }

      animationFrameRef.current = requestAnimationFrame(move)
    }

    animationFrameRef.current = requestAnimationFrame(move)

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [keys, bounds])

  const startMoving = useCallback((dir) => {
    activeDirectionsRef.current.add(dir)
  }, [])

  const stopMoving = useCallback((dir) => {
    activeDirectionsRef.current.delete(dir)
  }, [])

  const move = useCallback((dir) => {
    const speed = 3
    let newX = positionRef.current.x
    let newY = positionRef.current.y
    let newDirection = directionRef.current

    switch (dir) {
      case 'up':
        newY -= speed
        newDirection = 'up'
        break
      case 'down':
        newY += speed
        newDirection = 'down'
        break
      case 'left':
        newX -= speed
        newDirection = 'left'
        break
      case 'right':
        newX += speed
        newDirection = 'right'
        break
    }

    // Apply bounds
    if (bounds.minX !== undefined) newX = Math.max(bounds.minX, newX)
    if (bounds.maxX !== undefined) newX = Math.min(bounds.maxX, newX)
    if (bounds.minY !== undefined) newY = Math.max(bounds.minY, newY)
    if (bounds.maxY !== undefined) newY = Math.min(bounds.maxY, newY)

    setPosition({ x: newX, y: newY })
    setDirection(newDirection)
  }, [bounds])

  return { position, direction, move, startMoving, stopMoving }
}

