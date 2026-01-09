# Garden Game

A React-based garden exploration game with multiple minigames.

## Features

- **Main Garden**: Explore a garden with a playable character
- **Pond Minigame**: Click ducks as they swim across the pond
- **Whack-a-Mole Minigame**: Hit moles before they disappear
- **Cafe Minigame**: Dialogue-based interaction system
- **Fountain**: Sit and relax at the fountain

## Controls

- **WASD** or **Arrow Keys**: Move character
- **On-screen buttons**: Touch controls for mobile devices
- **Mouse/Touch**: Click on highlighted interactive spots

## Quick Setup

1. **Copy assets to public folder:**
   - Copy the `Sprites/` folder from the project root into `public/Sprites/`
   - Copy the `Music/` folder from the project root into `public/Music/`

2. **Install dependencies:**
```bash
npm install
```

3. **Start development server:**
```bash
npm run dev
```

4. **Build for production:**
```bash
npm run build
```

The built files will be in the `dist/` folder, ready for deployment.

## Deployment to GitHub Pages

1. Build the project:
```bash
npm run build
```

2. The `dist` folder contains the static files ready for deployment

3. Configure GitHub Pages to serve from the `dist` folder or deploy the contents directly

## Project Structure

- `src/components/` - React components
- `src/hooks/` - Custom React hooks
- `src/utils/` - Utility functions
- `src/context/` - React context providers
- `public/` - Static assets (sprites and music)

## Assets Setup

The game requires sprites and music files. You need to copy your existing `Sprites/` and `Music/` folders into the `public/` directory:

```
public/
  ├── Sprites/
  │   ├── Backgrounds/
  │   ├── Game Elements/
  │   ├── Main Garden Elements/
  │   └── Player/
  └── Music/
      ├── Date.mp3
      ├── Garden_Music.mp3
      ├── Pond.mp3
      └── Whack_a_Mole.mp3
```

In Vite, files in the `public/` directory are served from the root path, so the code references them as `/Sprites/...` and `/Music/...`.

## Game Features

### Main Garden
- Move the character with WASD or arrow keys
- On-screen buttons for touch devices
- Walk near interactive spots to highlight them
- Click highlighted spots to interact

### Pond Minigame
- Click ducks as they swim across the screen
- Speed increases by 20% every 5 ducks clicked
- Missed ducks cost 1 life (5 lives total)
- Speed resets when a life is lost
- Track your high score!

### Whack-a-Mole Minigame
- Moles appear for 3 seconds initially
- Display time reduces by 0.3 seconds every 5 moles hit
- Missed moles cost 1 life (5 lives total)
- Display time resets when a life is lost
- Track your high score!

### Cafe Minigame
- Dialogue-based interaction system
- Multiple choice conversations
- Dialogue content can be customized in `CafeMinigame.jsx`

