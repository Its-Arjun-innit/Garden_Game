import './DialogueBox.css'

export default function DialogueBox({ text, options, onSelect }) {
  return (
    <div className="dialogue-box">
      <div className="dialogue-text">{text}</div>
      {options && options.length > 0 && (
        <div className="dialogue-options">
          {options.map((option, index) => (
            <button
              key={index}
              className="dialogue-option"
              onClick={() => onSelect(option)}
            >
              {option.text}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

