"""Start the bundled app from Windows and open it once the server is ready."""
import threading
import time
import webbrowser
from pathlib import Path
import uvicorn

if __name__ == '__main__':
    home = Path(__file__).parent / 'frontend' / 'out' / 'index.html'
    if 'Studio' not in home.read_text(encoding='utf-8'):
        raise SystemExit('This folder contains an old frontend. Extract the entire Aether ZIP into a fresh folder.')
    server = uvicorn.Server(uvicorn.Config('backend.main:app',host='127.0.0.1',port=8084))

    def show():
        for _ in range(240):
            if server.started:
                webbrowser.open('http://127.0.0.1:8084/')
                return
            time.sleep(.25)

    threading.Thread(target=show, daemon=True).start()
    server.run()
