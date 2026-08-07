# CodeStash

> A clean, fast, zero-dependency local code snippet manager.

![CodeStash Screenshot](imgs/screenshot.png)

## Features
- **Snippet management:** Create, edit, delete,pin, and duplicate snippets freely.
- **Dynamic syntax highlighting:** Powered by Highlight.js with seamless light (`summerfruit-light`) and dark (`a11y-dark`) theme synchronization.
- **Expot as image:** Convert any snippet card into a styled, mac-terminal image powered by `html2canva`.
- **Instant snippet sharing:** Share snippets directly via URL parameters, **No servers involeved, your code is protected.**
- **Command Palette:** Quickly query actions and snippets with a modern `Cmd + K` or `Ctrl + K` overlay.
**Data Portability:** Backup and restore your stash at any time using full export/import.
- **Privacy-First:** Operates completely client-side in your browser using `localStorage`.

---

## Built with

* **HTML, CSS**
* **Vanilla JS**
* **Libraries:**
  * [Highlight.js](https://highlightjs.org/) - Code syntax highlighting
  * [html2canvas](https://html2canvas.hertzen.com/) - Client-side image rendering


---

## Getting Started

Since CodeStash runs entirely in the browser, no installation or build step is required.

### Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yousseftechdev/CodeStash
   ```
2. **Navigate to the project directory:**
   ```bash
   cd codestash
   ```
3. **Open the application:**
   - Double-click `index.html` to open it directly in your web browser.
   - Or serve it using a local development server (e.g., VS Code's *Live Server* or Python's `http.server`):
     ```bash
     python3 -m http.server 8000
     ```

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| <kbd>Cmd / Ctrl</kbd> + <kbd>K</kbd> | Toggle Command Palette |
| <kbd>Cmd / Ctrl</kbd> + <kbd>S</kbd> | Save or update current snippet |
| <kbd>Esc</kbd> | Close active modal / Cancel editing state |
| <kbd>Tab</kbd> | Indent code (4 spaces inside editor) |

---

## Import / Export Format

Exported files are standard JSON arrays containing snippet objects. You can easily modify or import them in this format:

```json
[
  {
    "id": "1689000000000-a1b2c3",
    "title": "JavaScript Debounce",
    "language": "javascript",
    "code": "function debounce(fn, delay) { ... }",
    "createdAt": "2026-08-07T20:00:00.000Z",
    "pinned": true
  }
]
```

---

## AI Usage Declaration

### AI Tools used
- Gemini
- Qwen AI

### Where AI was used
- Debugging & Edge-Case Fixing: Troubleshooting DOM event propagation, keydown focus race conditions.
- Boilerplate & Syntax Checks: Repetitive syntax patterns