/* BRAD HOBBS HOMEPAGE JAVASCRIPT. Kept separate from interior pages. */
document.addEventListener("DOMContentLoaded",()=>{
  document.querySelectorAll("#year").forEach(node=>node.textContent=String(new Date().getFullYear()));
  const toggle=document.querySelector(".nav-toggle"),nav=document.querySelector(".nav-links");
  const closeNav=()=>{if(!toggle||!nav)return;toggle.setAttribute("aria-expanded","false");toggle.classList.remove("is-open");nav.classList.remove("is-open");};
  if(toggle&&nav){
    toggle.addEventListener("click",()=>{const open=toggle.getAttribute("aria-expanded")==="true";toggle.setAttribute("aria-expanded",String(!open));toggle.classList.toggle("is-open",!open);nav.classList.toggle("is-open",!open);});
    nav.querySelectorAll("a").forEach(link=>link.addEventListener("click",closeNav));
    document.addEventListener("click",event=>{if(!nav.contains(event.target)&&!toggle.contains(event.target))closeNav();});
  }
  document.querySelectorAll(".nav-dropdown-toggle").forEach(button=>button.addEventListener("click",event=>{
    event.preventDefault();event.stopPropagation();const dropdown=button.closest(".nav-dropdown");const open=dropdown.classList.toggle("is-open");button.setAttribute("aria-expanded",String(open));
  }));
  document.addEventListener("click",event=>document.querySelectorAll(".nav-dropdown.is-open").forEach(dropdown=>{
    if(!dropdown.contains(event.target)){dropdown.classList.remove("is-open");dropdown.querySelector(".nav-dropdown-toggle")?.setAttribute("aria-expanded","false");}
  }));
  document.addEventListener("keydown",event=>{if(event.key==="Escape"){closeNav();document.querySelectorAll(".nav-dropdown.is-open").forEach(dropdown=>{dropdown.classList.remove("is-open");dropdown.querySelector(".nav-dropdown-toggle")?.setAttribute("aria-expanded","false");});}});
  document.querySelectorAll('a[target="_blank"]').forEach(link=>{const rel=new Set((link.getAttribute("rel")||"").split(/\s+/).filter(Boolean));rel.add("noopener");rel.add("noreferrer");link.setAttribute("rel",[...rel].join(" "));});
  document.querySelectorAll("img").forEach(image=>image.addEventListener("error",()=>image.classList.add("image-error")));
  document.documentElement.classList.add("js-ready");
});
