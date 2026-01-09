# Public Assets Folder

This folder should contain the `Sprites/` and `Music/` folders from your project root.

**Setup Instructions:**

1. Copy the `Sprites/` folder from the project root into this `public/` folder
2. Copy the `Music/` folder from the project root into this `public/` folder

The final structure should be:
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

In Vite, files in the `public/` directory are served from the root path (`/`), so they will be accessible as `/Sprites/...` and `/Music/...` in the application.

