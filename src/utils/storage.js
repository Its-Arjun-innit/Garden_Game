export function getHighScore(game) {
  const score = localStorage.getItem(`highscore_${game}`)
  return score ? parseInt(score, 10) : 0
}

export function setHighScore(game, score) {
  localStorage.setItem(`highscore_${game}`, score.toString())
}

