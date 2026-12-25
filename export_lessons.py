"""Export only the 13 reviewed, local examples without contacting a provider."""
import json, asyncio, os, re
from pathlib import Path
from fastapi.encoders import jsonable_encoder
from backend.main import Ask, ask
os.environ.pop('GROQ_API_KEY',None)
root=Path(__file__).parent/'frontend/app'
rows=json.loads(re.search(r'const library = (.*?);', (root/'page.tsx').read_text(encoding='utf8'),re.S).group(1).replace(',\n]',']'))
lessons={}
for name,q,_ in rows:
    result=jsonable_encoder(asyncio.run(ask(Ask(question=q))))
    assert result['frames'],q
    lessons[name]={'prompt':q,'data':result}
assert len(lessons)==13
(root/'lessons.json').write_text(json.dumps(lessons,indent=2)+'\n',encoding='utf8')
