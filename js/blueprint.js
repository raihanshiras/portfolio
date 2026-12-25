(function () {
"use strict";
const section=document.getElementById("technologyBlueprint");
if(!section||!Array.isArray(window.BLUEPRINT_DATA))return;
const data=window.BLUEPRINT_DATA, byName=new Map(data.map(item=>[item.name,item]));
const board=section.querySelector("#blueprintBoard"),panel=section.querySelector("#blueprintDetailPanel");
const closeButton=section.querySelector("#blueprintDetailClose"),resetButton=section.querySelector("#blueprintReset");
const hint=section.querySelector("#blueprintInteractionHint"),title=section.querySelector("#blueprintDetailTitle");
const category=section.querySelector("#blueprintDetailCategory"),description=section.querySelector("#blueprintDetailDescription");
const status=section.querySelector("#blueprintDetailStatus"),reference=section.querySelector("#blueprintDetailReference");
const indexLabel=section.querySelector("#blueprintDetailIndex"),relatedList=section.querySelector("#blueprintRelatedList");
if(!board||!panel||!closeButton||!resetButton||!hint)return;
const touchMode=window.matchMedia("(hover: none), (pointer: coarse)").matches;
let activeName=null,lastTrigger=null,closeTimer=0;
function relatedNames(name){const item=byName.get(name);return item?item.related.filter(related=>byName.has(related)):[];}
function clearHighlight(){
 section.classList.remove("has-component-focus");
 section.querySelectorAll(".blueprint-component").forEach(node=>{node.classList.remove("is-active","is-related","is-dimmed");node.setAttribute("aria-pressed","false");});
 section.querySelectorAll(".blueprint-module").forEach(node=>node.classList.remove("has-active-component","has-related-component","is-dimmed"));
}
function applyHighlight(name){
 const related=new Set(relatedNames(name));related.add(name);
 section.querySelectorAll(".blueprint-component").forEach(node=>{
  const current=node.dataset.component;
  node.classList.toggle("is-active",current===name);
  node.classList.toggle("is-related",related.has(current)&&current!==name);
  node.classList.toggle("is-dimmed",!related.has(current));
  node.setAttribute("aria-pressed",current===activeName?"true":"false");
 });
 section.querySelectorAll(".blueprint-module").forEach(module=>{
  const nodes=Array.from(module.querySelectorAll(".blueprint-component"));
  const active=nodes.some(node=>node.dataset.component===name),linked=nodes.some(node=>related.has(node.dataset.component));
  module.classList.toggle("has-active-component",active);
  module.classList.toggle("has-related-component",linked&&!active);
  module.classList.toggle("is-dimmed",!linked);
 });
 section.classList.toggle("has-component-focus",Boolean(name));
}
function renderRelated(record){
 relatedList.replaceChildren();const names=relatedNames(record.name);
 if(!names.length){const empty=document.createElement("span");empty.className="blueprint-related-empty";empty.textContent="No linked components";relatedList.append(empty);return;}
 names.forEach(name=>{
  const chip=document.createElement("button");chip.type="button";chip.className="blueprint-related-chip";chip.textContent=name;
  chip.addEventListener("mouseenter",(event)=>showComponent(name,chip,event));chip.addEventListener("focus",()=>showComponent(name,chip));
  if(touchMode)chip.addEventListener("click",()=>showComponent(name,chip));
  relatedList.append(chip);
 });
}
function movePanel(event){
 if(touchMode||panel.hidden)return;
 const margin=14,gap=20,rect=panel.getBoundingClientRect();
 let left=event.clientX+gap,top=event.clientY+gap;
 if(left+rect.width>window.innerWidth-margin)left=event.clientX-rect.width-gap;
 if(top+rect.height>window.innerHeight-margin)top=event.clientY-rect.height-gap;
 left=Math.max(margin,Math.min(left,window.innerWidth-rect.width-margin));
 top=Math.max(margin,Math.min(top,window.innerHeight-rect.height-margin));
 panel.style.left=left+"px";panel.style.top=top+"px";
}
function showComponent(name,trigger,event){
 const record=byName.get(name);if(!record)return;window.clearTimeout(closeTimer);
 activeName=name;lastTrigger=trigger||lastTrigger;const number=data.indexOf(record)+1;
 title.textContent=record.name;category.textContent=record.category;description.textContent=record.description;
 status.textContent=record.status;reference.textContent="COMPONENT / "+String(number).padStart(3,"0");
 indexLabel.textContent=String(number).padStart(2,"0")+" / "+String(data.length).padStart(2,"0");
 renderRelated(record);applyHighlight(name);panel.hidden=false;panel.classList.remove("is-closing");panel.classList.add("is-open");hint.classList.add("is-obscured");if(event&&!touchMode)movePanel(event);
}
function hidePanel(restoreFocus){
 window.clearTimeout(closeTimer);if(panel.hidden)return;
 panel.classList.remove("is-open");panel.classList.add("is-closing");activeName=null;clearHighlight();
 hint.classList.remove("is-obscured");panel.hidden=true;panel.classList.remove("is-closing");panel.style.left="";panel.style.top="";
 if(restoreFocus&&lastTrigger&&document.contains(lastTrigger))lastTrigger.focus();
}
function scheduleHide(){
 window.clearTimeout(closeTimer);
 closeTimer=window.setTimeout(()=>{if(!board.matches(":hover")&&!board.contains(document.activeElement))hidePanel(false);},160);
}
section.querySelectorAll(".blueprint-component-list li").forEach(item=>{
 const name=item.textContent.trim();if(!byName.has(name)){item.classList.add("is-unmapped");return;}
 const button=document.createElement("button");button.type="button";button.className="blueprint-component";
 button.dataset.component=name;button.textContent=name;button.setAttribute("aria-label","Inspect "+name);button.setAttribute("aria-pressed","false");
 item.replaceWith(button);
 button.addEventListener("mouseenter",(event)=>showComponent(name,button,event));button.addEventListener("focus",()=>showComponent(name,button));
 button.addEventListener("mouseleave",scheduleHide);button.addEventListener("blur",scheduleHide);
 if(touchMode)button.addEventListener("click",()=>showComponent(name,button));
});
board.addEventListener("mouseenter",()=>window.clearTimeout(closeTimer));
board.addEventListener("pointermove",(event)=>{
 const skillTarget=event.target.closest(".blueprint-component, .blueprint-related-chip");
 if(!skillTarget){
  if(!panel.hidden)hidePanel(false);
  return;
 }
 movePanel(event);
});board.addEventListener("mouseleave",scheduleHide);
panel.addEventListener("mouseenter",()=>window.clearTimeout(closeTimer));panel.addEventListener("mouseleave",scheduleHide);
closeButton.addEventListener("click",()=>hidePanel(true));resetButton.addEventListener("click",()=>hidePanel(false));
document.addEventListener("keydown",event=>{if (event.key === "Escape" && !panel.hidden) {event.preventDefault();hidePanel(true);}});
section.querySelectorAll(".blueprint-component-list").forEach(list=>list.setAttribute("aria-label","Hover or focus a technology component to inspect it"));
const count=section.querySelector(".blueprint-summary-item:nth-child(2) strong");if(count)count.textContent=String(data.length).padStart(2,"0");
})();