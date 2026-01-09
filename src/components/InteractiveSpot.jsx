import './InteractiveSpot.css'

export default function InteractiveSpot({ 
  position, 
  size, 
  onClick, 
  isHighlighted,
  image,
  name 
}) {
  const handleClick = () => {
    if (isHighlighted && onClick) {
      onClick()
    }
  }

  return (
    <div
      className={`interactive-spot ${isHighlighted ? 'highlighted' : ''}`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: `${size.width}px`,
        height: `${size.height}px`,
      }}
      onClick={handleClick}
    >
      {image && (
        <img 
          src={image} 
          alt={name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            display: 'none'
          }}
        />
      )}
      {isHighlighted && (
        <>
          <div className="glow-effect"></div>
          <div className="interaction-hint">Click to interact</div>
        </>
      )}
    </div>
  )
}

