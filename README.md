# QuickerLaTeX

Offline browser tool: type LaTeX, crop and scale on graph paper, then save as SVG/PNG/JPG or copy the image for Google Docs.

## Run

Serve the folder over HTTP (clipboard image copy needs a secure context — `localhost` counts):

```bash
python3 -m http.server 8080
```

Open http://localhost:8080

No build step. KaTeX assets and fonts ship under `vendor/` and `fonts/`.

## Features

- Live KaTeX preview
- Crop / scale on the pad
- Export background: white (default), clear, or custom color
- SVG / PNG / JPG download and clipboard copy

## Credit

[Griffin DesRoches](https://github.com/Griffinxaxa/quickerlatex.git), 2026
