// Portable build only. The data lives in the parent to keep srcdoc small.
{
 const engine=document.createElement('script');
 engine.textContent=JSON.parse(parent.document.getElementById('game-code').textContent);
 document.body.append(engine)
}
