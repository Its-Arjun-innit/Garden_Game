import './Player.css'

const spriteMap = {
  up: '/Sprites/Player/Girl_Facing_up.png',
  down: '/Sprites/Player/Girl_Facing_Forward.png',
  left: '/Sprites/Player/Girl_Facing_Left.png',
  right: '/Sprites/Player/Girl_Facing_Right.png',
  sitting: '/Sprites/Player/Girl_Sitting_Right.png'
}

export default function Player({ position, direction, isSitting = false }) {
  const sprite = isSitting ? spriteMap.sitting : spriteMap[direction] || spriteMap.down

  return (
    <div
      className="player"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        backgroundImage: `url(${sprite})`,
      }}
    />
  )
}

