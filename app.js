const starterPlaces = [
  {id:1,name:"Deutsches Eck",category:"Landmark",description:"The famous meeting point of the Rhine and Moselle rivers, with a large monument and lovely riverside views.",lat:50.3646,lng:7.6050,visited:false,image:"https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80"},
  {id:2,name:"Ehrenbreitstein Fortress",category:"History & views",description:"Explore the historic fortress high above the Rhine and enjoy wonderful views across Koblenz.",lat:50.3659,lng:7.6156,visited:false,image:"https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80"},
  {id:3,name:"Koblenz Cable Car",category:"Experience",description:"Ride across the Rhine between the city and the fortress for a memorable view of the river valley.",lat:50.3618,lng:7.6068,visited:false,image:"https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=900&q=80"},
  {id:4,name:"Electoral Palace",category:"Architecture",description:"A beautiful palace beside the Rhine, surrounded by gardens and a pleasant riverside promenade.",lat:50.3525,lng:7.6018,visited:false,image:"https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=900&q=80"},
  {id:5,name:"Basilica of St. Castor",category:"Culture",description:"Visit one of Koblenz's oldest churches, close to the Deutsches Eck and the old town.",lat:50.3633,lng:7.6053,visited:false,image:"https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=900&q=80"},
  {id:6,name:"Stolzenfels Castle",category:"Castle",description:"A romantic castle above the Rhine, surrounded by green hills and scenic walking paths.",lat:50.2956,lng:7.5558,visited:false,image:"https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=900&q=80"}
];

let places = JSON.parse(localStorage.getItem("koblenzPlaces") || "null") || starterPlaces;
let memories = JSON.parse(localStorage.getItem("koblenzMemories") || "[]");
let map, markers = [];
let editingId = null;

const savePlaces = () => localStorage.setItem("koblenzPlaces", JSON.stringify(places));
const saveMemories = () => localStorage.setItem("koblenzMemories", JSON.stringify(memories));

function renderPlaces(){
  const query = document.getElementById("search").value.toLowerCase();
  const filter = document.getElementById("filter").value;
  const shown = places.filter(p => (p.name+" "+p.category+" "+p.description).toLowerCase().includes(query))
    .filter(p => filter==="all" || (filter==="visited" ? p.visited : !p.visited));
  const root = document.getElementById("places");
  root.innerHTML = shown.length ? shown.map(p => `
    <article class="place-card">
      <div class="place-image" style="background-image:linear-gradient(0deg,#10231f66,transparent),url('${p.image || ""}')"><span>${escapeHtml(p.category || "PLACE")}</span></div>
      <div class="place-body"><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description || "A place to discover in Koblenz.")}</p>
      <div class="place-actions"><button class="small-btn primary" data-visit="${p.id}">${p.visited ? "Mark as not visited" : "Mark visited"}</button><button class="small-btn" data-edit="${p.id}">Edit</button><button class="small-btn" data-delete="${p.id}">Delete</button>${p.visited ? '<span class="visited-tag">✓ VISITED</span>' : ""}</div></div>
    </article>`).join("") : '<div class="empty">No places found. Try another search or add a new place.</div>';
  root.querySelectorAll("[data-visit]").forEach(b=>b.onclick=()=>{const p=places.find(x=>x.id==b.dataset.visit);p.visited=!p.visited;savePlaces();renderPlaces();});
  root.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>{places=places.filter(x=>x.id!=b.dataset.delete);savePlaces();renderPlaces();updateMap();});
  root.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>openPlaceDialog(places.find(x=>x.id==b.dataset.edit)));
  updateMap();
}
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

function updateMap(){
  if(!map) return;
  markers.forEach(m=>m.remove());markers=[];
  places.forEach(p=>{if(Number.isFinite(Number(p.lat))&&Number.isFinite(Number(p.lng))){const marker=L.marker([Number(p.lat),Number(p.lng)]).addTo(map).bindPopup(`<strong>${escapeHtml(p.name)}</strong><br>${escapeHtml(p.category||"")}`);markers.push(marker);}});
}
function openPlaceDialog(place=null){
  editingId=place?.id ?? null;
  const form=document.getElementById("place-form");
  form.reset();
  document.getElementById("place-dialog-title").textContent=place?"Edit place":"Add a place";
  if(place){form.elements.name.value=place.name;form.elements.description.value=place.description||"";form.elements.category.value=place.category||"";form.elements.lat.value=place.lat??"";form.elements.lng.value=place.lng??"";}
  document.getElementById("place-dialog").showModal();
}
function renderMemories(){
  const root=document.getElementById("memories-list");
  root.innerHTML=memories.length?memories.map(m=>`<article class="memory-card">${m.photo?`<img src="${m.photo}" alt="Memory photo">`:""}<h3>${escapeHtml(m.title)}</h3><time>${escapeHtml(m.date||"A Koblenz memory")}</time><p>${escapeHtml(m.note||"A moment worth remembering.")}</p><button class="small-btn" data-memory-delete="${m.id}">Delete memory</button></article>`).join(""):'<div class="empty">Your memories will appear here. Add a note or photo from your Koblenz adventures.</div>';
  root.querySelectorAll("[data-memory-delete]").forEach(b=>b.onclick=()=>{memories=memories.filter(m=>m.id!=b.dataset.memoryDelete);saveMemories();renderMemories();});
}

document.getElementById("search").addEventListener("input",renderPlaces);
document.getElementById("filter").addEventListener("change",renderPlaces);
document.getElementById("add-place").onclick=()=>openPlaceDialog();
document.getElementById("place-form").addEventListener("submit",e=>{
  e.preventDefault();const f=e.currentTarget;
  const item={id:editingId||Date.now(),name:f.elements.name.value.trim(),description:f.elements.description.value.trim(),category:f.elements.category.value.trim()||"My discovery",lat:f.elements.lat.value?Number(f.elements.lat.value):null,lng:f.elements.lng.value?Number(f.elements.lng.value):null,visited:editingId?(places.find(p=>p.id===editingId)?.visited||false):false};
  if(editingId){places=places.map(p=>p.id===editingId?{...p,...item}:p);}else places.push(item);
  savePlaces();renderPlaces();document.getElementById("place-dialog").close();
});
document.getElementById("add-memory").onclick=()=>document.getElementById("memory-dialog").showModal();
document.getElementById("memory-form").addEventListener("submit",e=>{
  e.preventDefault();const f=e.currentTarget;const file=f.elements.photo.files[0];
  const add=photo=>{memories.unshift({id:Date.now(),title:f.elements.title.value.trim(),date:f.elements.date.value,note:f.elements.note.value.trim(),photo:photo||""});saveMemories();renderMemories();f.reset();document.getElementById("memory-dialog").close();};
  if(file){const reader=new FileReader();reader.onload=()=>add(reader.result);reader.readAsDataURL(file);}else add("");
});

map=L.map("map").setView([50.3569,7.5889],13);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
renderPlaces();renderMemories();
