# Lumen · AI PDF Study & Voice Practice

Upload a PDF, turn it into chapter-wise study notes with Gemini or Claude, then practise with an AI teacher that reads questions aloud, listens to your spoken answer and grades it by **meaning**, not exact wording.

Built with plain **HTML + CSS + JavaScript** (frontend) and **Node.js + Express** (backend). No React or build step, and no Android Studio needed.

---

## Features

- **PDF upload and text extraction.** Drag and drop a PDF. Large PDFs are split into chunks automatically.
- **AI notes.** Chapter-wise summaries, definitions, key concepts, important points, short and long answer questions, MCQs and frequently asked exam questions. Notes come only from your PDF.
- **Voice practice teacher.** Questions are read aloud (Text-to-Speech), you answer by voice (Speech Recognition) or by typing, and your spoken words appear as text before you submit.
- **Semantic grading.** The AI scores your answer from 0 to 100. A score of 70 or more counts as Correct, 40 to 69 as Partially Correct, and below 40 as Incorrect. Each result shows the missing points, the correct answer, an explanation and an improved answer.
- **5 practice modes.** Random, Chapter-wise, Important Questions, Weak Topics and Mock Test (with a final score).
- **ChatGPT-style sessions.** New Chat, separate history per chat, rename, delete and resume. Questions don't repeat until you have seen the whole set.
- **Dashboard.** Overall accuracy, questions attempted, weak topics, recent documents and recent sessions.
- **Settings.** Add Gemini and Claude keys, switch provider, change the model and test the connection. Keys stay on the backend.

---

## Setup on Windows (step by step)

### 1. Install the tools (one time)

1. **Node.js (LTS)**: download it from <https://nodejs.org> and install with the default options.
2. **VS Code**: download it from <https://code.visualstudio.com>.
3. Check that Node.js works. Open **Command Prompt** and run:
   ```
   node -v
   npm -v
   ```
   Both commands should print a version number. You need Node **18 or newer**.

### 2. Open the project

1. Unzip the project, for example to `C:\Projects\AI-Study-App`.
2. Open VS Code and choose **File → Open Folder…**, then select the `AI-Study-App` folder.
3. Open a terminal with **Terminal → New Terminal** (or press ``Ctrl + ` ``).

### 3. Install the dependencies

In the VS Code terminal, run:

```
npm install
```

> If PowerShell says *"running scripts is disabled on this system"*, either switch the terminal to **Command Prompt** (the `˅` arrow next to `+` → *Command Prompt*), or run this once:
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

### 4. Add your API key

You need **at least one** key:

- **Gemini**: <https://aistudio.google.com/apikey> (has a free tier)
- **Claude**: <https://console.anthropic.com> → API Keys

You can add the key in either of two ways:

- **Option A (easiest):** start the app, open **Settings**, paste the key, then click **Save** and **Test connection**.
- **Option B:** open the `.env` file in VS Code and fill in the key:
  ```
  AI_PROVIDER=gemini
  GEMINI_API_KEY=your-key-here
  ```
  Restart the server after you edit `.env`.

(If `.env` is missing, copy `.env.example` and rename the copy to `.env`.)

### 5. Run the app

```
npm start
```

You should see:

```
  AI Study App running at http://localhost:3000
```

Open **<http://localhost:3000>** in **Chrome** or **Edge**.

To stop the server, press `Ctrl + C` in the terminal.
For development, `npm run dev` restarts the server automatically when you change backend files.

---

## How to use it

1. **Upload PDF**: drag in a PDF. The text is extracted straight away.
2. **Generate AI notes**: you can watch the progress. A big PDF takes a few minutes, and the job keeps running even if you leave the page.
3. **AI Notes**: read the notes chapter by chapter. Tabs show the short and long answers, MCQs and exam FAQs. Use **Print / PDF** to save a copy.
4. **Practice → New Chat**: choose the document and a mode, then start.
   - Click the 🎤 button and speak, then click it again to stop. Fix the text if you need to, then press **Enter** or **Submit**.
   - For MCQs, click an option or say or type the letter.
   - Read the evaluation, then click **Next question**.
5. **Chat History**: resume, rename or delete any chat.
6. **Weak Topics** mode uses every question whose latest answer was not Correct.

---

## Voice notes

- Voice input uses the browser's **Web Speech API**. It works in **Chrome and Edge** (desktop and Android). Firefox doesn't support it, so a message appears and you can type instead.
- Chrome's speech recognition needs an **internet connection**.
- The first time you click the mic, the browser asks for microphone permission. Click **Allow**.
- Voice only works on `http://localhost` or HTTPS, so open the app through `http://localhost:3000`.
- In **Settings → Voice** you can change the accent (English India, US, UK or Hindi), the speaking speed, and turn auto-read on or off.

### Using it on your phone (same Wi-Fi)

Open `http://<your-laptop-IP>:3000` on your phone (run `ipconfig` on the laptop to find its IPv4 address). Everything works except the microphone, because browsers only allow the mic on HTTPS or localhost. Typing still works.

---

## Project structure

```
AI-Study-App/
├── backend/
│   ├── server.js       Express server + all REST API routes
│   ├── ai.js           Gemini / Claude API calls, notes + question-bank generation, chunk merging, de-duplication
│   ├── pdf.js          PDF text extraction (Mozilla PDF.js via pdfjs-dist) + chunking
│   ├── evaluation.js   AI semantic answer grading (70% threshold) + MCQ option matching
│   ├── practice.js     Practice modes, no-repeat question rotation, mock test scoring, progress
│   └── storage.js      JSON file storage for documents, sessions and settings
├── frontend/
│   ├── index.html      App shell (sidebar, topbar, modal)
│   ├── style.css       Dark charcoal + muted gold theme, responsive
│   └── script.js       Router, views, practice chat, speech recognition + text-to-speech
├── uploads/            Uploaded PDFs
├── data/               Created automatically: db.json, extracted text, config.json (saved keys)
├── .env / .env.example Configuration
├── package.json
└── README.md
```

### API overview

| Method | Route | Purpose |
| --- | --- | --- |
| GET / PUT | `/api/settings` | Read the masked settings / save provider, keys and models |
| POST | `/api/settings/test` | Test the API connection |
| POST | `/api/documents` | Upload a PDF (multipart field `pdf`) |
| GET | `/api/documents`, `/api/documents/:id` | List documents / get notes + question bank |
| POST | `/api/documents/:id/notes` | Start generating notes in the background |
| DELETE | `/api/documents/:id` | Delete a document and its sessions |
| GET / POST | `/api/sessions` | List sessions / start a new chat |
| GET / PATCH / DELETE | `/api/sessions/:id` | Get / rename / delete a chat |
| POST | `/api/sessions/:id/next` | Get the next question |
| POST | `/api/sessions/:id/answer` | Submit an answer for AI evaluation |
| GET | `/api/stats` | Dashboard statistics |

---

## Security

- API keys are **never** sent to the browser. The Settings page only shows a masked version (`••••abcd`).
- Keys come from `.env` or from `data/config.json` (keys saved in Settings take priority). Both files are listed in `.gitignore`, so never commit them.
- The backend checks every request: file type and size, the `%PDF` signature, IDs, answer length, model names and key format.
- The server is meant to run on your own computer. Don't expose it to the internet as it is, because it has no login.

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `'node' is not recognized` | Install Node.js, then **restart VS Code**. |
| `EADDRINUSE: port 3000` | Another app is using the port. Change `PORT=3001` in `.env`. |
| "API key is missing" | Add a key in Settings or in `.env` (and restart after editing `.env`). |
| "rejected the API key" | The key was copied wrong or has been disabled. Create a new one. |
| "model not found" | Models change over time. Put a current model name in Settings, e.g. one listed in Google AI Studio or the Anthropic docs. |
| "rate limit or quota reached" | Free tiers have per-minute limits. Wait a minute, or set `AI_CONCURRENCY=1`. |
| "Almost no text was found" | The PDF is a scanned image. Run OCR on it first (e.g. with Google Drive or Adobe), then upload it again. |
| Mic button disabled | Use Chrome or Edge, and open the app via `localhost`. |
| Mic "permission blocked" | Click the 🔒 icon in the address bar, set Microphone to Allow, then reload the page. |
| Huge PDF only partly processed | Increase `MAX_CHUNKS` in `.env` (this uses more API calls). |

To reset everything, stop the server and delete the `data` and `uploads` folders.
