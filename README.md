# Aether

A visual computing tutor. Explore **Queue** to send print jobs through a FIFO queue, or **Stack** to undo edits in reverse order. The four slots are an example capacity. Use reset to start again. Try binary search with a missing target, compare searches or change a SQL filter.

## Two ways to run Aether

* **GitHub Pages** serves 13 interactive lessons, including the queue, stack, search experiments and a simulated student query. Explore lists every lesson. Custom prompts stay in this browser and receive a message about the available topics. No backend or shared API key is needed.
* **Local Studio** adds FastAPI, SQLite and optional Groq answers for custom IT questions, code explanations, problem solving and debugging. Follow-ups can include the current state of the diagram. Generated examples can contain errors.

## Publish the included site

Use a repository named **aether** in lowercase. The included docs folder is built for the /aether/ URL path. Keep docs/.nojekyll and docs/_next in Git. The repository root should contain README.md, docs, frontend and backend. Keep your .env file private.

1. Push the extracted project to main. For an existing repository, use its current checkout, review your changes and commit normally. Avoid force pushes.
2. In the repository open Settings → Pages. Choose Deploy from a branch, main and /docs. Save.
3. Wait for the Pages deployment to finish. Open the address shown by GitHub. Try Explore → Queue → Enqueue → Dequeue. Report should be at the front and Photo at the rear.

GitHub Pages cannot run the Python backend. The Pages site has no live Groq integration. Never paste your key into a frontend file.

## Rebuild after edits

Use Python 3.11 with the backend requirements installed and Node 24. The following PowerShell commands rebuild the built-in lessons and both frontends from the project root. The first build targets GitHub Pages and the second restores local Studio. Only run this in this project, where docs contains generated site files. If the repository name changes, update /aether below to match exactly.

```powershell
python export_lessons.py
Set-Location frontend
npm ci
$env:PAGES_PATH = "/aether"
npm run build
if ($LASTEXITCODE -ne 0) { throw "Pages build failed" }
Copy-Item -Path .\out\* -Destination ..\docs -Recurse -Force
New-Item -ItemType File -Force ..\docs\.nojekyll
Remove-Item Env:PAGES_PATH
npm run build
Set-Location ..
```

## Start on Windows
1. Stop the previous app with Ctrl+C. Extract this entire ZIP into a fresh folder. Install Python 3.11 with the Windows py launcher if needed.
2. Copy your previous .env next to Start.cmd. Alternatively copy .env.example to .env and set GROQ_API_KEY and a compatible GROQ_MODEL. Do not commit your key. Restart after edits.
3. Double-click Start.cmd. Initial setup needs internet for Python dependencies. Open http://127.0.0.1:8084 and check for Studio in the header. Port 8084 keeps this copy separate from older builds. Chats from ports 8080 and 8081 stay on those ports. The prebuilt interface is included.
4. Try “How does DSA work?” and click any branch, then try “How do arrays work?” and use the arrows. With Groq configured ask “What happens if I ask for index 3?” Then try “Tell me a joke” to check the topic boundary.

## Programming questions
Auto detects the task. For a pasted program or assignment you can choose Explain code, Solve problem or Debug. Choose a language or leave detection on. Use Enter for line breaks in those three modes, Ctrl+Enter to submit, or the send button. Auto uses Shift+Enter for a line break. Limit 12,000 characters. Never paste private data, keys or confidential code. Custom requests go to Groq. Start a new chat when switching tasks.

Try “How does functions work?” or “Two Sum” with Auto and Python or automatic language selection for built-in walkthroughs. With Groq configured, paste an assignment with examples and constraints, select your language, and run the walkthrough. Play follows illustrative steps, not execution. The app does not run untrusted code, compile solutions, or prove correctness. Review generated code and test it before relying on it. Generated answers may omit details or make mistakes. A missing requirement may trigger a clarifying question. Long examples may use excerpts.

## Navigation
Explore filters all built-in topics. Playgrounds opens five interactive experiments. Save answer keeps a copy of the explanation and its initial visual in this browser, separate from the last 12 chats. Saved answers restart their animations. Clearing browser data deletes both lists.

## Experiments
- Ask “How many searches are there in a array?” Choose 23 in Compare searches, then play the example. Check 2 and then try the missing target 20 to compare early matches with a full scan. Each check is a three-way comparison with one element.
- Ask “what is sql ?” and press Run query. Change the minimum to 70 and choose Lowest first. Sam should now be the first result. A temporary SQLite database executes the selected query against four example rows. No arbitrary SQL is accepted.
- Ask “how does binary search work?” and select Play, or move one comparison at a time with Next. Tap a number to search for it. The missing target 20 shows how the search ends without a match. The speed control cycles through 1×, 1.5× and 2×.

## How the app works
The Next.js client posts to FastAPI at /api/ask. Thirteen built-in topics (compare searches, binary and linear search, SQL, DSA, arrays, Python loops, SQL joins, DNS, stacks, queues, functions and Two Sum) are available without a key. Other IT topics and custom follow-ups require Groq. The backend asks the model whether the request fits the IT learning scope before requesting an explanation and animation data. Negative decisions return a fixed scope message. This classifier can make mistakes. Invalid responses produce an error, not a partial animation. Generated diagrams illustrate concepts and never execute generated code.

Questions sent for AI processing include up to three recent IT exchanges with their current visual state and the latest walkthrough source. Avoid personal data or secrets. The browser stores up to 12 chats locally. Use History to reopen or remove them. The prior studio lesson format remains separate. This build is for local use. Add access controls and rate limits before hosting with a shared key.

Standard diagrams autoplay unless reduced motion is enabled. The search labs wait for Play. Select a tree node to pause and read its explanation. Use the previous and next arrows on any example. Play and replay are available for both formats. The AI router requests trees for hierarchies. The backend retries once on structured answer or diagram validation errors. Validation does not establish factual accuracy. Existing saved chats keep their previous diagrams, so ask again in a new chat to regenerate them.

## Development
With the environment active, run python -m unittest backend.test_api backend.test_programming for the offline and mock API tests. To rebuild after UI changes, run npm ci and npm run build in frontend using Node 24. Restart the server.


## Running the release checks
Run the backend checks from this folder using the virtual environment. They include mocked model calls and need no key. For browser tests, start the app and run the following in a second PowerShell in this folder.

```powershell
.venv\Scripts\python.exe -m unittest backend.test_api backend.test_programming
.venv\Scripts\python.exe -m pip install playwright
.venv\Scripts\python.exe -m playwright install chromium
.venv\Scripts\python.exe tests\ui.py
```

Run the browser suite against an isolated local copy without a Groq key. The UI suite opens isolated browser contexts at four widths. Tests exercise the built-in material without sending prompts to a live model. Run on localhost only.
