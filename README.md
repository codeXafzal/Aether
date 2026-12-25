# Aether

Aether helps you learn programming by showing what happens at each step. Ask a question, read a short explanation, then try the example yourself.

[Watch the 31-second demo](frontend/public/Aether.mp4)

## Try it

Open **Explore** and choose a lesson.

- **Queue** — Add a print job, then remove one. The oldest job leaves first.
- **Search** — Find 23 in a sorted list and compare how many checks linear and binary search need.
- **Python** — Follow `double(2)` from the function call to the result.
- **SQL** — Change the minimum score and see which students match.

All 13 built-in lessons work without an API key. Custom questions, debugging and practice problems use Groq. Code walkthroughs illustrate expected results without running your code.

## Run on Windows

1. Install Python 3.11 and Node.js 24.
2. Download and extract this repository.
3. For AI answers, copy `.env.example` to `.env` and add your `GROQ_API_KEY`. Keep this file private.
4. Double-click `Start.cmd`. The first launch installs dependencies.
5. Open [Aether locally](http://127.0.0.1:8084).

Built with Next.js, FastAPI and SQLite. Chats and saved lessons stay in your browser. Groq receives custom questions and recent context, so leave private information out of prompts.
