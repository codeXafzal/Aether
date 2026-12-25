import json
import os
import unittest
from unittest.mock import patch
import httpx
from fastapi.testclient import TestClient
from backend.main import app, SCOPE

class ChatTests(unittest.TestCase):
    def test_structure_types(self):
        for question,kind in [('What is a queue?', 'queue'),('How do stacks work?', 'stack'),('FIFO','queue'),('LIFO','stack')]:
            response=self.ask(question).json()
            self.assertEqual((response['kind'],response['lab']),(kind,kind))
            start,added,removed=[f['nodes'] for f in response['frames']]
            self.assertEqual(start,added[:-1])
            self.assertEqual(removed,added[1:] if kind=='queue' else added[:-1])

    def test_queue_rejects_wrong_diagram_and_order(self):
        route=dict(allowed=True,overview=True)
        wrong=self.ask('arrays').json()
        queue=self.ask('queue').json()
        invalid={**queue,'frames':queue['frames'][:2]+[{**queue['frames'][2],'nodes':['Notes','Report']}]}
        for bad in [wrong,invalid]:
            r=self.provider('Explain FIFO queue operations for printing',route,bad,queue)
            self.assertEqual(r.json()['kind'],'queue')

    def setUp(self):
        self.client = TestClient(app)
        self.history = [{"question":"arrays","answer":"An array stores items."}]

    def ask(self,question):
        return self.client.post('/api/ask',json={"question":question,"history":self.history})

    def test_examples(self):
        for q,kind in [('How do arrays work?','array'),('Python loops','code'),('Explain SQL joins','table'),('What is DNS?','flow'),('Binary search','array')]:
            r=self.ask(q).json()
            self.assertEqual(r['kind'],kind)
            self.assertTrue(r['answer'])
            self.assertGreaterEqual(len(r['frames']),2)

    def test_playgrounds(self):
        for q in ["what is sql ?", "What is SQL?", "How does SQL work?", "SQL overview"]:
            response=self.ask(q).json()
            self.assertEqual((response['kind'],response['lab']),('table','sql'))
        self.assertEqual(self.ask("how does binary search work?").json()['lab'],'binary')
        for minimum,count in [(60,4),(70,3),(80,2),(90,1),(100,0)]:
            for desc in [True,False]:
                response=self.client.post('/api/sql',json=dict(minimum=minimum,desc=desc)).json()
                scores=[row[1] for row in response['rows']]
                self.assertEqual(len(scores),count)
                self.assertEqual(scores,sorted(scores,reverse=desc))
                self.assertTrue(all(x>=minimum for x in scores))
        self.assertEqual(self.client.post('/api/sql',json={'minimum':73,'desc':False}).status_code,422)

    def test_sql_router(self):
        route=dict(allowed=True,overview=True)
        table=self.ask('SQL joins').json()
        tree=self.ask('DSA').json()
        self.assertEqual(self.provider("Explain SQL DISTINCT",route,table).status_code,200)
        self.assertEqual(self.provider("Explain SQL DISTINCT",route,tree,tree).status_code,502)
        for frame in tree['frames']:
            frame['nodes']=['Root','A','B','A1','A2','B1','B2']
        self.assertEqual(self.provider("Overview of software development",route,tree,tree).status_code,502)

    def test_offline(self):
        with patch.dict(os.environ,GROQ_API_KEY=''):
            self.assertEqual(self.ask('teach me about clouds in the sky').json()['frames'],[])
            self.assertEqual(self.ask('explain recursion').status_code,503)
            self.assertEqual(self.ask('  ').status_code,422)

    def provider(self,q,*responses):
        remaining=list(responses)
        async def mock(self,*args,**kwargs):
            message=json.dumps(remaining.pop(0))
            return httpx.Response(200,request=httpx.Request('POST','https://example.org'),json={'choices':[{'message':{'content':message}}]})
        with patch.dict(os.environ,{'GROQ_API_KEY':'mock'},clear=True),patch.object(httpx.AsyncClient,'post',mock):
            r=self.ask(q)
            self.assertFalse(remaining)
            return r

    def test_scope(self):
        for query in ['Who won the cricket match?', 'Write a poem using the word computer']:
            r=self.provider(query,{'allowed':False})
            self.assertEqual(r.json()['answer'],SCOPE)
            self.assertEqual(r.json()['frames'],[])
        r=self.provider('Write a song',{'allowed':True},{'allowed':False})
        self.assertEqual(r.json()['answer'],SCOPE)

    def test_topic_tree(self):
        for q in ['how does dsa work?', 'What is DSA?', 'data structures and algorithms', 'Explain DSA in simple terms']:
            tree=self.ask(q).json()
            self.assertEqual(tree['kind'], 'tree')
            self.assertEqual(tree['frames'][0]['nodes'][1:3],['Data structures','Algorithms'])
            self.assertEqual(sorted(f['focus'] for f in tree['frames']),list(range(7)))
        route={'allowed':True,'overview':True}
        self.assertEqual(self.provider('Show the main branches of DSA',route,tree).status_code,200)
        self.assertEqual(self.provider('Show the main branches of DSA',route,*[self.ask('arrays').json()]*2).status_code,502)
        tree['frames'].pop()
        self.assertEqual(self.provider('Show the main branches of DSA',route,tree,tree).status_code,502)

    def test_followup(self):
        payload=self.ask('arrays').json()
        r=self.provider('show another example',{'allowed':True},payload)
        self.assertEqual(r.json()['frames'],payload['frames'])
        payload['frames'][0]['focus']=999
        self.assertEqual(self.provider('again',{'allowed':True},payload,payload).status_code,502)

    def test_original_question_and_variants(self):
        for q in ['how many searches are there in a array ?', 'How many types of searching are there in an array?', 'types of search in arrays', 'how many comparisons are needed in an array', 'Linear vs binary search','compare linear search and binary search']:
            with self.subTest(q=q):
                r=self.ask(q).json()
                self.assertEqual(r.get('lab'),'compare')
                for term in ['no fixed count','sorted','linear search','binary search','six items and binary checks two']:
                    self.assertIn(term,r['answer'])
                self.assertNotIn("searches are required",r['answer'])

    def test_followup_chain(self):
        self.history=[]
        for q,term in [('How many searches are there in an array?','no fixed count'),('Which is faster?','unsorted'),('Why sorted?','discarding'),('what if the number is missing?','seven checks')]:
            r=self.ask(q).json()
            self.assertIn(term,r['answer'])
            self.history.append(dict(question=q,answer=r['answer']))
        self.history=self.history[-3:]
        self.assertEqual(self.ask('tell me a joke').json()['answer'],SCOPE)
        with patch.dict(os.environ,GROQ_API_KEY=''):
            self.assertIn(SCOPE,self.ask('what is the capital of France?').json()['answer'])

    def test_all_catalog_queries(self):
        cases={'Linear vs binary search':'Compare searches','How does binary search work?':'Binary search','What is SQL?':'SQL playground','How does DSA work?':'Data structures & algorithms','How do arrays work?':'Reading an array','What is linear search?':'Find 4 in an unsorted array','Explain SQL joins':'Joining users and orders','Python loops':'A running total','What is DNS?':'A DNS lookup','What is a stack?':'Undo with a stack','What is a queue?':'Printer queue'}
        with patch.dict(os.environ,GROQ_API_KEY=''):
            for q,title in cases.items():
                with self.subTest(q=q):
                    result=self.ask(q).json()
                    self.assertEqual(result.get('title'),title)
                    for frame in result['frames']:
                        self.assertIn(frame['focus'],range(len(frame['nodes'])))

    def test_invalid_inputs(self):
        for value in ['   ','t'*12001,None]:
            self.assertEqual(self.ask(value).status_code,422)
        self.assertEqual(self.client.post('/api/ask',json={'question':'a','history':self.history*4}).status_code,422)

    def test_intent_route(self):
        query='What are some ways of locating an item in a sequence?'
        reply=self.provider(query,dict(allowed=True,compare_searches=True))
        self.assertEqual(reply.json()['lab'],'compare')
        self.assertEqual(self.provider(query,dict(allowed=False,compare_searches=True)).json()['answer'],SCOPE)

    def test_bad_answer_repaired(self):
        good=self.ask('linear search').json()
        bad=dict(good,answer='Linear search checks values so N searches are required.')
        self.assertEqual(self.provider('walk through a search',{'allowed':True},bad,good).json()['answer'],good['answer'])
        self.assertEqual(self.provider('walk through a search',{'allowed':True},bad,bad).status_code,502)

    def test_provider_failures(self):
        for status in (401,403,404,429,500):
            async def fail(*args,**kwargs):
                return httpx.Response(status,request=httpx.Request("POST","https://example.org"),text='private error content')
            with patch.dict(os.environ,{'GROQ_API_KEY':'test-value'},clear=True),patch.object(httpx.AsyncClient,'post',fail):
                r=self.ask('Explain paging in OS')
                self.assertEqual(r.status_code,502)
                self.assertNotIn('test-value',r.text)
                self.assertNotIn('private error content',r.text)

if __name__=='__main__':
    unittest.main()
