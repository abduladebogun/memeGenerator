# Meme Generator

A lightweight meme generator built with **Vanilla JavaScript** and the **HTML5 Canvas API**. Upload an image, add multiple text layers, customize styling, drag text into place, and download your meme as a PNG.

No build step. No dependencies. Works in any modern browser.

## Features

- **Image upload** — load any image as your meme background
- **Multiple text layers** — add as many text blocks as you need
- **Drag and drop positioning** — click to select, drag to move text anywhere on the canvas
- **Resizable image** — scale the background image from 25% to 200%
- **Text styling** — customize text color, border color, border thickness, and font size
- **Uppercase toggle** — classic meme-style all-caps text
- **Layer management** — view, select, and delete text layers from the sidebar
- **Export** — download the finished meme as a PNG file
- **Touch support** — works on mobile and tablet devices

## Quick Start

### Option 1: Open directly

Open `index.html` in your browser.

### Option 2: Local development server

Using Python:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

Using Node.js (npx):

```bash
npx serve .
```

## Usage

1. Click **Upload Image** and choose a photo or meme template.
2. Click **Add Text** to create a text layer.
3. Select a layer and adjust text content, colors, border, and font size in the **Properties** panel.
4. Drag text on the canvas to position it.
5. Double-click text on the canvas to quickly edit its content.
6. Use the **Image scale** slider to resize the background image.
7. Click **Download Meme** to save your creation.

## Project Structure

```
meme-generator/
├── index.html          # App markup and layout
├── css/
│   └── styles.css      # UI styles
├── js/
│   └── app.js          # Canvas rendering and app logic
├── README.md
├── LICENSE
└── .gitignore
```

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript (ES6+)
- HTML5 Canvas API
- [Google Fonts](https://fonts.google.com/) — Impact & Inter

## Browser Support

Works in all modern browsers that support the Canvas API:

- Chrome / Edge (latest)
- Firefox (latest)
- Safari (latest)

## Deploy to GitHub Pages

This project is static and can be deployed directly to GitHub Pages:

1. Push the repository to GitHub.
2. Go to **Settings → Pages**.
3. Set **Source** to `Deploy from a branch`.
4. Select your default branch and the `/ (root)` folder.
5. Save — your app will be live at `https://<username>.github.io/<repo-name>/`.

## License

This project is licensed under the [MIT License](LICENSE).
