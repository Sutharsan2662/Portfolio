(() => {
  'use strict';
  // Set these ONLY to actual public HTTPS deployment URLs after hosting the original apps.
  const hosted = {rag: '', agent: ''};
  document.querySelectorAll('[data-hosted]').forEach(a => {
    const url = hosted[a.dataset.hosted];
    if (url && /^https:\/\//i.test(url)) { a.href=url; a.hidden=false; }
  });
  const dialog=document.querySelector('#projectDemo');
  const title=document.querySelector('#demoTitle');
  const content=document.querySelector('#demoContent');
  dialog.querySelector('.demo-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  const sample = 'Camera image quality is evaluated using MTF, SNR, dynamic range and colour accuracy. MTF measures spatial resolution and the ability to reproduce fine detail.\n\nAuto white balance (AWB) adjusts colour channels to compensate for changes in illumination. Lens shading correction (LSC) compensates for brightness and colour variations across an image.\n\nRetrieval-augmented generation (RAG) retrieves relevant document passages before generating a response. Source attribution allows a reader to verify which passages support an answer.\n\nQdrant stores vectors for similarity search. RAGAS evaluates aspects of RAG answer quality, such as faithfulness and answer relevancy.';
  const stop=new Set('what which how does do is are the a an to of in and or for with by can explain me about tell please'.split(' '));
  const tokens=s=>s.toLowerCase().match(/[a-z0-9]+/g)?.filter(x=>!stop.has(x))||[];
  function renderRag(){
    title.textContent='Document Q&A';
    content.innerHTML=`<p class="demo-note">Browser-only preview · Demonstrates document retrieval and source attribution with keyword matching. No OpenAI, Qdrant or backend is connected.</p><div class="demo-grid"><section><label for="demoDoc">Document text</label><textarea id="demoDoc" maxlength="25000" rows="7"></textarea><label class="file-label">Load a TXT file <input id="demoFile" type="file" accept=".txt,text/plain"></label><button class="demo-chip" type="button" id="resetDoc">Restore sample</button></section><section><label for="demoQuestion">Ask your document</label><input id="demoQuestion" value="What does MTF measure?" maxlength="240"><button id="retrieve" class="button primary" type="button">Retrieve sources →</button><div class="demo-output" id="ragOutput" aria-live="polite">Try the example question or ask about another topic in the document.</div></section></div><div class="demo-flow"><span>Document</span>→<span>Chunk</span>→<span>Rank</span>→<span>Sources</span></div>`;
    const doc=content.querySelector('#demoDoc'),q=content.querySelector('#demoQuestion'),out=content.querySelector('#ragOutput');doc.value=sample;
    content.querySelector('#resetDoc').onclick=()=>{doc.value=sample;out.textContent='Sample restored.'};
    content.querySelector('#demoFile').onchange=async e=>{const file=e.target.files[0];if(!file)return;if(file.size>50000){out.textContent='Choose a text file smaller than 50 KB.';return}try{doc.value=(await file.text()).slice(0,25000);out.textContent='Document loaded locally.'}catch{out.textContent='Unable to read the file.'}};
    function run(){
      const words=[...new Set(tokens(q.value))]; if(!words.length){out.textContent='Enter a specific question.';return;}
      const chunks=doc.value.trim().split(/\n\s*\n/).flatMap(p=>p.match(/[^.!?\n]+[.!?]?/g)||[]).map(x=>x.trim()).filter(Boolean);
      const ranked=chunks.map((text,i)=>{const t=new Set(tokens(text));return{text,i,score:words.filter(w=>t.has(w)).length}}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.i-b.i).slice(0,3);
      out.replaceChildren(); const heading=document.createElement('strong');heading.textContent=ranked.length?'Retrieved evidence':'No matching evidence';out.append(heading);
      if(!ranked.length){const p=document.createElement('p');p.textContent='Try a question using terms present in the document.';out.append(p);return;}
      for(const result of ranked){const row=document.createElement('div');row.className='source-result';const meta=document.createElement('small');meta.textContent=`PASSAGE ${result.i+1} · ${result.score} matching term(s)`;const text=document.createElement('p');text.textContent=result.text;row.append(meta,text);out.append(row)}
    }
    content.querySelector('#retrieve').onclick=run;q.addEventListener('keydown',e=>{if(e.key==='Enter')run()});
  }
  function renderAgent(){
 title.textContent='AptitudeIQ · Independent work-rate check';
 content.innerHTML=`<p class="demo-note">Browser-only example · Deterministic arithmetic inspired by AptitudeIQ. No Groq, LangGraph or live AI backend is connected.</p><div class="demo-grid"><section><label for="daysA">A completes a task in (days)</label><input id="daysA" type="number" min="1" max="10000" step="1" value="10"><label for="daysB">B completes the same task in (days)</label><input id="daysB" type="number" min="1" max="10000" step="1" value="15"><button class="button primary" id="execute" type="button">Compute and check →</button></section><section><div class="demo-output" id="agentOutput" aria-live="polite">Enter two positive work durations.</div></section></div><div class="demo-flow"><span>Formulate</span>→<span>Compute</span>→<span>Verify</span></div>`;
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 content.querySelector('#execute').onclick=()=>{const inputs=['daysA','daysB'].map(id=>content.querySelector('#'+id)), out=content.querySelector('#agentOutput');if(inputs.some(x=>!x.value.trim()||!x.checkValidity())){out.textContent='Enter whole numbers between 1 and 10,000.';return;}const [a,b]=inputs.map(x=>Number(x.value)),g=gcd(a*b,a+b),n=a*b/g,d=(a+b)/g;out.replaceChildren();for(const [label,detail] of [['01 / FORMULATE',`Combined rate = 1/${a} + 1/${b} tasks/day.`],['02 / COMPUTE',`Time = ${a} × ${b} / (${a} + ${b}) = ${n}/${d} days.`],['03 / VERIFY',`Exact check: ${n} × (${a} + ${b}) = ${d} × ${a} × ${b}. ${n*(a+b)===d*a*b?'Passed':'Failed'}. Assumes constant independent rates.`]]){const row=document.createElement('div');row.className='source-result';const meta=document.createElement('small');meta.textContent=label;const p=document.createElement('p');p.textContent=detail;row.append(meta,p);out.append(row)}const result=document.createElement('strong');result.className='demo-final';result.textContent=`Final answer: ${Number((n/d).toFixed(6))} days`;out.append(result);};
  }
  document.querySelectorAll('.demo-open').forEach(b=>b.onclick=()=>{if(b.dataset.demo==='rag')renderRag();else renderAgent();dialog.showModal()});
})();
