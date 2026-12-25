import lessons from "./lessons.json";
export const pages=!!process.env.NEXT_PUBLIC_PATH;
export function lesson(question:string){
 const tidy=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g," ").trim().replace(/^(how do|how does|what is|what are|show me|explain|teach me|define) /,"").replace(/^(a|an|the) /,"").replace(/ (work|works|example|in dsa|with an example)$/,"").replace(/\b(queues|stacks|functions|arrays|joins|loops|structures|algorithms)$/,(w)=>w.slice(0,-1));
 const key=tidy(question);
 const aliases:Record<string,string>={"how many searches are there in a array":"Compare searches","how many searches are there in an array":"Compare searches","dsa":"Data structures & algorithms","array searching":"Compare searches","enqueue and dequeue":"Queue","push and pop":"Stack",fifo:"Queue",lifo:"Stack","data structures and algorithm":"Data structures & algorithms","sequential search":"Linear search","domain name system":"DNS lookup","structured query language":"SQL playground","array search":"Compare searches","two sum":"Pair sum"};
 for(const [name,row] of Object.entries(lessons)){
   if(key===tidy(name)||key===tidy(row.prompt)||name===aliases[key])return row.data;
 }
 return {title:"",kind:"",frames:[],answer:"This GitHub Pages edition has 13 interactive computing lessons. Open Explore to choose one. Custom questions and debugging need the local app with Groq."};
}
