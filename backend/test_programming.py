"""Contract tests. No network or live model required."""
import os
import unittest
from unittest.mock import patch
import json
import httpx
from fastapi.testclient import TestClient
from .main import app

class Programming(unittest.TestCase):
    def setUp(self):
        self.client=TestClient(app)
    def model(self,prompt,responses,**settings):
        replies=iter(responses)
        self.requests=[]
        calls=self.requests
        async def mock(_,url,**opts):
            messages=opts['json']['messages']
            calls.append((messages[0]['content'],json.loads(messages[1]['content'])))
            return httpx.Response(200,request=httpx.Request('POST',url),json={'choices':[{'message':{'content':json.dumps(next(replies))}}]})
        with patch.dict(os.environ,{'GROQ_API_KEY':'mock'},clear=True),patch.object(httpx.AsyncClient,'post',mock):
            return self.client.post('/api/ask',json={'question':prompt,**settings})
    def example(self):
        return dict(allowed=True,title="Maximum",answer="Keep the largest number seen so far.",language="JavaScript",source="let best = -Infinity;\nfor (const n of nums) best = Math.max(best, n);\nconsole.log(best);",sample="nums = [-3, -2]",outcome="-2",time="O(n) for n items",space="O(1)",reason="After each pass best is the largest value seen.",edge="Initialization below every finite input handles negative numbers.",frames=[dict(line=1,note="Initialize",state="best = -Infinity"),dict(line=2,note="Compare -3",state="best = -3"),dict(line=2,note="Compare -2",state="best = -2"),dict(line=3,note="Print",state="-2")])
    def test_actual_question(self):
        for q in ["how does functions work?","What is a function?","Explain functions in Python"]:
            a=self.model(q,[]).json()
            self.assertEqual(a['kind'],'code')
            self.assertEqual([x['line'] for x in a['frames']],[1,4,2,4,5])
            self.assertEqual(a['walkthrough']['outcome'],'4')
    def test_reference_problem(self):
        result=self.model("two sum",[],mode='Solve problem').json()['walkthrough']
        self.assertEqual(result['outcome'],'[1, 2]')
        self.assertTrue(all(result[x] for x in ['time','space','edge']))
    def test_long_problem(self):
        q="Given an array of negative integers, find the maximum in JavaScript.\n"+"Constraints: "+" ".join(map(str,range(500)))
        r=self.model(q,[dict(allowed=True,task="solve"),self.example()],language='JavaScript')
        self.assertEqual(self.requests[-1][1]['question'],q)
        self.assertEqual(r.json()['walkthrough']['language'],'JavaScript')
        self.assertIn("complexity",self.requests[-1][0])
    def test_debug(self):
        self.model("Why does this print 0 for negative inputs?\nlet best = 0;",[dict(allowed=True),self.example()],mode="Debug")
        self.assertIn("smallest fix",self.requests[-1][0])
    def test_clarify(self):
        a=self.model("Find the best route",[dict(allowed=True,task="solve"),dict(allowed=True,clarify="Minimize time or distance?")]).json()
        self.assertTrue(a['clarification'])
    def test_deny(self):
        self.assertFalse(self.model("write a recipe",[dict(allowed=False)],mode="Solve problem").json()['frames'])
    def test_invalid_line(self):
        bad=self.example()
        bad['frames'][0]['line']=5
        result=self.model('Explain this code',[dict(allowed=True),bad,self.example()])
        self.assertEqual(result.status_code,200)
        self.assertEqual(len(self.requests),3)
    def test_no_wrong_kind(self):
        bad=dict(allowed=True,title="Array",answer='test',kind='array',frames=[])
        result=self.model("What are Java functions?",[dict(allowed=True),bad,bad])
        self.assertEqual(result.status_code,502)
    def test_repair(self):
        incomplete=self.example()
        incomplete.pop('edge')
        a=self.model("Find max",[dict(allowed=True),incomplete,self.example()],mode='Solve problem')
        self.assertEqual(len(self.requests),3)
        self.assertTrue(a.json()['walkthrough']['edge'])
    def test_prior_source(self):
        prior=[dict(question="find maximum",answer="Scan",source=self.example()['source'],example="best = -2")]
        a=self.model('Explain line two',[dict(allowed=True,task='code'),self.example()],history=prior)
        self.assertEqual(self.requests[-1][1]['history'],prior)
        self.assertEqual(a.status_code,200)
    def test_classification(self):
        from .programming import classify
        from .main import Ask
        for q,expected in [('Implement merge sort in Rust','solve'),('def f(x): return x','code'),('Given an integer k','solve'),('Traceback: foo','debug'),('How do closures work in JS?','code')]:
            self.assertEqual(classify(Ask(question=q)),expected)
