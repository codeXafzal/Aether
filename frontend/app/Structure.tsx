import { useState } from "react";
import { RotateCcw, Plus, Minus } from "lucide-react";

export default function Structure({queue}:{queue:boolean}) {
  const start = queue ? ["Notes","Report"] : ["Type A","Type B"];
  const [items,setItems]=useState(start);
  const [serial,count]=useState(0);
  const [log,record]=useState("");
  const [cursor,move]=useState(queue?0:1);
  const add=queue?"Enqueue":"Push", remove=queue?"Dequeue":"Pop";
  const next=queue?(serial===0?"Photo":"Job "+(serial+3)):"Type "+String.fromCharCode(67+serial%24)+(serial>=24?Math.floor(serial/24):"");
  const first=queue?0:items.length-1;
  const note=log || (queue?"Notes arrived first. Enqueue Photo, then dequeue the oldest job.":"Type B is on top. Push Type C, then pop to undo the last edit.");
  function act(insert:boolean){
    const value=insert?next:items[first];
    const after=insert?[...items,value]:items.filter((_,i)=>i!==first);
    setItems(after);
    if(insert)count(serial+1);
    move(insert?after.length-1:queue?0:after.length-1);
    const ready=after.length?(queue?after[0]+" is next to print.":after.at(-1)+" is on top."):"Empty. Add an item to continue.";
    record((insert?add:remove)+" "+value+". "+ready);
  }
  return <section className="visual" aria-label={queue?"Printer queue":"Undo with a stack"} data-example={note+" "+JSON.stringify(items)}>
    <div className="top"><b>{queue?"Printer queue":"Undo with a stack"}</b><small>{queue?"Queue · FIFO":"Stack · LIFO"}</small></div>
    <div className="stage structure">
      <div className={queue?"lane":"pile"}>
        {items.map((item,i)=><div key={item} className={i===cursor?"lit":""}>
          <small>{queue?(items.length===1?"Front & rear":i===0?"Front":i===items.length-1?"Rear":""):(items.length===1?"Top & base":i===first?"Top":!i?"Base":"")}</small>
          <strong>{item}</strong>
        </div>)}
        {!items.length && <b>Empty {queue?"queue":"stack"}</b>}
      </div>
      <p aria-live="polite" key={note}>{note}</p>
      <small>{items.length} / 4 slots in this example</small>
    </div>
    <div className="player operations">
      <button aria-label="Reset example" title="Reset" onClick={()=>{setItems(start);count(0);move(queue?0:1);record("")}}><RotateCcw/></button>
      <button disabled={!items.length} onClick={()=>act(false)}><Minus/>{remove}</button>
      <button className="accent" disabled={items.length===4} onClick={()=>act(true)}><Plus/>{add}</button>
    </div>
  </section>
}
