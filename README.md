# YogaSense AI

YogaSense AI is a self-contained, mobile-style yoga coaching prototype built as a single HTML file. It provides a pose library, simulated live pose detection, alignment feedback, session scores, progress views, and a profile interface.

## Features

- Searchable pose library with category filters
- Eight built-in poses with Sanskrit and English names
- Live practice screen with a camera preview
- Simulated joint-angle tracking and skeleton overlay
- Alignment scoring and joint-by-joint feedback
- Session history, streak, progress, calendar, and profile screens
- Responsive phone-style interface with no build step

## Run

Open `Yogasense ai.html` in a modern browser.

For camera access, serve the file over HTTPS or from `localhost`. For example, from the project folder:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000/Yogasense%20ai.html`.

Camera permission is optional: if a camera is unavailable or denied, the app runs in demo mode.

## Project structure

```text
Yoga/
├── Yogasense ai.html
└── README.md
```

## Important

This is a front-end prototype. Pose analysis and scores are simulated with generated joint data; they are not produced by a real pose-estimation model. The interface includes hooks intended for integration with a model such as MediaPipe, MoveNet, or TensorFlow.js.

The app does not upload practice footage or session data. Camera availability and browser permissions may vary by device.
