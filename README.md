# Codewise

A small Flask app that explains code snippets with the Gemini API. The browser talks to Flask, and Flask keeps the Gemini API key on the server.

## Run locally on Windows

1. Create a key in [Google AI Studio](https://aistudio.google.com/apikey).
2. Open `.env` in this folder and paste your key:

   ```powershell
   GEMINI_API_KEY=your-api-key
   ```

3. Activate the existing virtual environment and install the requirements:

   ```powershell
   .\venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```

4. Start the app:

   ```powershell
   python app.py
   ```

5. Open http://127.0.0.1:5000.

The app loads `.env` at startup; the key is never sent to the browser and `.env` is excluded from Git. `GEMINI_MODEL` can optionally select a different Gemini model; the default is `gemini-3.8-flash`.

## What it does

- Explains pasted code in overview, line-by-line, beginner, or issue-finding modes.
- Includes language selection and Python, JavaScript, and SQL examples.
- Displays Gemini's response as readable Markdown and lets you copy it.

Code is sent to Gemini when you request an explanation. The app does not save snippets or explanation history.
