# English Fixer

An AI-powered Chrome extension backed by a Python Flask API that fixes grammar, corrects broken sentences, expands texting shortcuts, translates Telugu/Tenglish phrases into natural English, and rewrites text in different tones right inside your browser.

## Features

- **4 Tone Modes:** `Fix` (keep original tone), `Casual`, `Professional`, and `Gen Z`
- **Tenglish & Shortcut Support:** Understands texting shorthand (`wt`, `u`, `thx`) and translates clear Telugu/Tenglish words into natural English
- **Instant Shortcut & Auto-Fill:** Highlight text on any webpage and press `Ctrl+Shift+E` (`Cmd+Shift+E` on Mac) to auto-fill the popup
- **Word-Level Diff Highlighting:** Uses a Longest Common Subsequence (LCS) word diff to highlight only the words that changed, with a one-click **Diff** toggle
- **Light & Dark Themes:** Clean rounded UI with a persistent theme toggle
- **Resilient Backend:**
  - Keeps `GEMINI_API_KEY` secure on the server
  - Automatic Gemini model failover (`gemini-3.1-flash-lite` → `gemini-3-flash-preview` → `gemini-flash-latest`)
  - Automatic fallback to the LanguageTool API if Gemini is unavailable
  - In-memory caching for instant repeated lookups

## Tech Stack

- **Extension (Frontend):** Chrome Manifest V3, HTML5, CSS3 (Custom Properties), Vanilla JavaScript
- **Backend API:** Python, Flask, Flask-CORS, Requests, python-dotenv
- **AI & Grammar Engines:** Google Gemini API, LanguageTool API (fallback)

## Project Structure

```text
english-fixer/
├── backend/
│   ├── app.py              # Flask REST API, Gemini failover, caching & LanguageTool fallback
│   ├── requirements.txt    # Python dependencies
│   └── .env                # Local environment file for GEMINI_API_KEY (git-ignored)
├── extension/
│   ├── manifest.json       # Chrome Manifest V3 config, permissions & shortcut
│   ├── popup.html          # Extension popup layout
│   ├── popup.css           # Light/dark theme styling and diff highlights
│   ├── popup.js            # API calls, page selection capture & LCS word diff
│   └── icon.png            # Extension toolbar & popup icon
├── .gitignore
└── README.md
```

## Setup & Installation

### 1. Clone the repository

```bash
git clone [https://github.com/Santhosh-eadhala-24/english-fixer.git](https://github.com/Santhosh-eadhala-24/english-fixer.git)
cd english-fixer
```

### 2. Run the Flask Backend

```bash
cd backend
python -m pip install -r requirements.txt
```

Create a `.env` file inside `backend/` and add your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Start the server:

```bash
python app.py
```

The backend runs at `http://127.0.0.1:5000`.

> **Note:** If `GEMINI_API_KEY` is not set, the backend automatically falls back to LanguageTool for basic grammar correction only.

### 3. Load the Chrome Extension

1. Open Chrome and navigate to `chrome://extensions`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked**
4. Select the `english-fixer/extension` folder
5. Pin **English Fixer** to your Chrome toolbar

## Usage

1. Highlight text on any webpage (or open the popup directly to type/paste).
2. Press **`Ctrl+Shift+E`** (Mac: **`Cmd+Shift+E`**) or click the extension icon.
3. Choose a tone: **Fix**, **Casual**, **Professional**, or **Gen Z**.
4. Press **`Enter`** (or click **Correct Text**) — use **`Shift+Enter`** for a new line.
5. Review highlighted changes (toggle **Diff** on/off) and click **Copy**.

## API Endpoint

### `POST /check`

**Request Body:**

```json
{
  "text": "iam not able to tell my reaction on how iam rigth now",
  "tone": "fix"
}
```

**Response (`200 OK`):**

```json
{
  "corrected": "I am not able to explain how I am feeling right now."
}
```

If Gemini is unavailable and LanguageTool is used instead, the response includes an additional `"note"` field explaining the fallback.