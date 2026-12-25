(function(){
  const container=document.getElementById("article-navigation");
  if(!container)return;
  const currentSlug=window.location.pathname.split("/").pop().replace(/\.html?$/i,"");
  fetch("../articles.json").then(r=>{if(!r.ok)throw new Error("Could not load articles.json");return r.json();}).then(items=>{
    const ordered=items.slice().sort((a,b)=>(a.year-b.year)||(a.volume-b.volume)||(a.issue-b.issue)||(a.order-b.order));
    const i=ordered.findIndex(x=>x.slug===currentSlug); if(i<0)return;
    const nav=document.createElement("nav");nav.className="article-navigation";nav.setAttribute("aria-label","Previous and next article");
    if(i>0){const a=document.createElement("a");a.className="previous-article";a.href=ordered[i-1].slug+".html";a.textContent="← Previous Article";nav.appendChild(a);}
    if(i<ordered.length-1){const a=document.createElement("a");a.className="next-article";a.href=ordered[i+1].slug+".html";a.textContent="Next Article →";nav.appendChild(a);}
    container.appendChild(nav);
  }).catch(e=>console.warn("EJST article navigation:",e));
})();
