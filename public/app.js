const API = "/api";
let token = localStorage.getItem("cc_token") || "";
let currentUser = JSON.parse(localStorage.getItem("cc_user") || "null");
const $ = id => document.getElementById(id);
const icons = { "Accessories":"◉", "Electronics":"⌁", "ID Cards":"▤", "Clothing":"♧", "Books & Notes":"▤", "Keys":"⚿", "Personal Items":"◇", "Other":"✦" };
function toast(message) { const el=$("toast"); el.textContent=message; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),2600); }
async function api(path, options={}) {
  const headers={"Content-Type":"application/json",...(options.headers||{})};
  if(token) headers.Authorization=`Bearer ${token}`;
  const response=await fetch(API+path,{...options,headers});
  const data=await response.json().catch(()=>({message:"Unexpected server response"}));
  if(!response.ok) throw new Error(data.message || "Request failed");
  return data;
}
function setAuth(user, accessToken){currentUser=user;token=accessToken;localStorage.setItem("cc_user",JSON.stringify(user));localStorage.setItem("cc_token",token);syncAuth();}
function syncAuth(){ $("loginOpen").classList.toggle("hidden",!!token);$("registerOpen").classList.toggle("hidden",!!token);$("logoutBtn").classList.toggle("hidden",!token); }
function openModal(id){$(id).classList.remove("hidden");}
function closeModals(){document.querySelectorAll(".modal").forEach(m=>m.classList.add("hidden"));}
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",closeModals));
document.querySelectorAll(".modal").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)closeModals()}));
let authMode="login";
function showAuth(mode){authMode=mode;$("authTitle").textContent=mode==="login"?"Welcome back.":"Create your account.";$("authSubmit").textContent=mode==="login"?"Log in":"Create account";$("nameWrap").classList.toggle("hidden",mode==="login");$("authSwitch").innerHTML=mode==="login"?'New here? <button id="switchAuth">Create an account</button>':'Already registered? <button id="switchAuth">Log in</button>';$("authError").textContent="";openModal("authModal");$("switchAuth").onclick=()=>showAuth(mode==="login"?"register":"login");}
$("loginOpen").onclick=()=>showAuth("login");$("registerOpen").onclick=()=>showAuth("register");
$("logoutBtn").onclick=()=>{token="";currentUser=null;localStorage.removeItem("cc_token");localStorage.removeItem("cc_user");syncAuth();renderDashboard();toast("You have logged out.");};
$("authForm").onsubmit=async e=>{e.preventDefault();try{const body={email:$("authEmail").value,password:$("authPassword").value};if(authMode==="register")body.name=$("authName").value;const result=await api("/auth/"+(authMode==="login"?"login":"register"),{method:"POST",body:JSON.stringify(body)});setAuth(result.user,result.token);closeModals();toast("Welcome, "+result.user.name+"!");renderDashboard();}catch(err){$("authError").textContent=err.message;}};
function requestLogin(){showAuth("login");}
async function loadItems(){const params=new URLSearchParams();const q=$("searchInput").value.trim(),category=$("categoryFilter").value,location=$("locationFilter").value,type=$("typeFilter").value,sort=$("sortFilter").value;if(q)params.set("q",q);if(category)params.set("category",category);if(location)params.set("location",location);if(type)params.set("type",type);params.set("sort",sort);try{const data=await api("/items?"+params.toString());renderItems(data.items);$("resultCount").textContent=`Showing ${data.count} ${data.count===1?"result":"results"}`;const all=await api("/items");$("statTotal").textContent=all.count;$("statLost").textContent=all.items.filter(i=>i.type==="lost").length;$("statFound").textContent=all.items.filter(i=>i.type==="found").length;}catch(e){$("resultCount").textContent=e.message;}}
function renderItems(items){$("itemGrid").innerHTML="";$("emptyState").classList.toggle("hidden",items.length>0);items.forEach(item=>{const card=document.createElement("article");card.className="item-card";const date=new Date(item.date).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});card.innerHTML=`<div class="item-card-top"><span class="tag ${item.type}">${item.type.toUpperCase()}</span><span class="muted">${item.status}</span></div><div class="item-icon">${icons[item.category]||"✦"}</div><h3></h3><p></p><div class="item-details"><span>⌖ ${escapeHtml(item.location)}</span><span>${date}</span></div><button class="claim-btn">${item.type==="found"?"This is mine — submit a claim":"View listing details"}</button>`;card.querySelector("h3").textContent=item.title;card.querySelector("p").textContent=item.description;card.querySelector("button").onclick=()=>item.type==="found"?openClaim(item._id):showItemDetails(item);$("itemGrid").appendChild(card);});}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function showItemDetails(item){alert(`${item.title}\n\n${item.description}\n\nLocation: ${item.location}\nReported by: ${item.owner?.name||"Campus user"}\n\nIf you found this item, contact the listing owner through campus channels.`);}
function openClaim(id){if(!token)return requestLogin();$("claimItemId").value=id;$("claimError").textContent="";$("claimMessage").value="";$("claimProof").value="";openModal("claimModal");}
$("claimForm").onsubmit=async e=>{e.preventDefault();try{await api("/claims",{method:"POST",body:JSON.stringify({itemId:$("claimItemId").value,message:$("claimMessage").value,proof:$("claimProof").value})});closeModals();toast("Claim submitted for review.");renderDashboard();}catch(err){$("claimError").textContent=err.message;}};
function openReport(type){if(!token)return requestLogin();$("itemType").value=type;$("itemModalTitle").textContent=type==="lost"?"Report a lost item.":"Report a found item."; $("itemDate").value=new Date().toISOString().slice(0,10);$("itemError").textContent="";$("itemForm").reset();$("itemType").value=type;openModal("itemModal");}
$("lostReport").onclick=()=>openReport("lost");$("foundReport").onclick=()=>openReport("found");
$("itemForm").onsubmit=async e=>{e.preventDefault();const body={type:$("itemType").value,title:$("itemTitle").value,category:$("itemCategory").value,date:$("itemDate").value,location:$("itemLocation").value,description:$("itemDescription").value,imageUrl:$("itemImage").value};try{await api("/items",{method:"POST",body:JSON.stringify(body)});closeModals();toast("Your report has been published.");loadItems();renderDashboard();}catch(err){$("itemError").textContent=err.message;}};
async function renderDashboard(){
  if(!token){
    $("dashboardEyebrow").textContent="YOUR ACTIVITY";
    $("dashboardHeading").innerHTML='Your campus <em>dashboard.</em>';
    $("dashboardDescription").textContent="Your listings and claim requests in one place.";
    $("dashboardContent").innerHTML="<p>Log in to view your listings and claims.</p>";
    return;
  }
  if(currentUser && currentUser.role === "admin") return renderAdminDashboard();
  $("dashboardEyebrow").textContent="YOUR ACTIVITY";
  $("dashboardHeading").innerHTML='Your campus <em>dashboard.</em>';
  $("dashboardDescription").textContent="Your listings and claim requests in one place.";
  try{
    const [mine,claims,received]=await Promise.all([api("/items/mine"),api("/claims/mine"),api("/claims/received")]);
    $("dashboardContent").innerHTML=`<div class="dashboard-columns"><div><h3>My listings (${mine.items.length})</h3><div id="myListings"></div></div><div><h3>My claims (${claims.claims.length})</h3><div id="myClaims"></div><h3>Claims on my listings (${received.claims.length})</h3><div id="receivedClaims"></div></div></div>`;
    const row=(label,status)=>{const d=document.createElement("div");d.className="dashboard-row";d.textContent=label+" · "+status;return d;};
    mine.items.forEach(i=>$ ("myListings").appendChild(row(i.title,i.status)));
    claims.claims.forEach(c=>$ ("myClaims").appendChild(row(c.item?.title||"Deleted item",c.status)));
    received.claims.forEach(c=>{const wrap=document.createElement("div");wrap.className="dashboard-row";wrap.textContent=`${c.item?.title||"Item"} — ${c.claimant?.name||"Student"} · ${c.status} `;if(c.status==="pending"){["approved","rejected"].forEach(status=>{const b=document.createElement("button");b.textContent=status;b.className="reset-link";b.onclick=async()=>{try{await api(`/claims/${c._id}/status`,{method:"PATCH",body:JSON.stringify({status})});renderDashboard();toast("Claim "+status);}catch(e){toast(e.message);}};wrap.appendChild(b);});}$("receivedClaims").appendChild(wrap);});
  }catch(e){$("dashboardContent").textContent=e.message;}
}

async function renderAdminDashboard(){
  $("dashboardEyebrow").textContent="ADMINISTRATION · CONTROL CENTRE";
  $("dashboardHeading").innerHTML='Welcome, <em>Administrator.</em>';
  $("dashboardDescription").textContent="Monitor campus activity, manage reports, review claims and oversee registered accounts.";
  $("dashboardContent").innerHTML='<div class="admin-welcome"><div><span class="admin-kicker">CAMPUS CONNECT · ADMIN CONSOLE</span><h3>Good to see you, '+escapeHtml(currentUser.name||"Admin")+'.</h3><p>You have full access to manage the campus lost-and-found community.</p></div><button class="btn btn-lime" id="adminRefresh">↻ Refresh data</button></div><div class="admin-stats" id="adminStats"><div class="admin-stat">Loading overview…</div></div><div class="admin-panel"><div class="admin-panel-head"><div><span class="eyebrow">CAMPUS MODERATION</span><h3>All item reports</h3></div><span class="admin-count" id="adminItemCount">—</span></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Item</th><th>Type</th><th>Reported by</th><th>Location</th><th>Status</th><th>Update</th></tr></thead><tbody id="adminItems"><tr><td colspan="6">Loading reports…</td></tr></tbody></table></div></div><div class="admin-panel"><div class="admin-panel-head"><div><span class="eyebrow">REVIEW QUEUE</span><h3>Claim requests</h3></div><span class="admin-count" id="adminClaimCount">—</span></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Item</th><th>Claimant</th><th>Claim details</th><th>Status</th><th>Decision</th></tr></thead><tbody id="adminClaims"><tr><td colspan="5">Loading claims…</td></tr></tbody></table></div></div><div class="admin-panel"><div class="admin-panel-head"><div><span class="eyebrow">COMMUNITY DIRECTORY</span><h3>Registered users</h3></div><span class="admin-count" id="adminUserCount">—</span></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead><tbody id="adminUsers"><tr><td colspan="4">Loading users…</td></tr></tbody></table></div></div>';
  $("adminRefresh").onclick=renderAdminDashboard;
  try{
    const [statsData,itemData,claimData,userData]=await Promise.all([api("/admin/stats"),api("/admin/items"),api("/admin/claims"),api("/admin/users")]);
    const st=statsData.stats;
    const statCards=[["Registered users",st.users,"♙"],["Total reports",st.items,"▤"],["Lost items",st.lost,"⌕"],["Found items",st.found,"✦"],["Total claims",st.claims,"⇄"],["Awaiting review",st.pending,"◷"]];
    $("adminStats").innerHTML=statCards.map(x=>`<div class="admin-stat"><span>${x[2]} ${x[0]}</span><strong>${x[1]}</strong></div>`).join("");
    $("adminItemCount").textContent=itemData.items.length+" reports";
    $("adminItems").innerHTML="";
    if(!itemData.items.length) $("adminItems").innerHTML='<tr><td colspan="6">No item reports have been submitted yet.</td></tr>';
    itemData.items.forEach(item=>{
      const tr=document.createElement("tr");
      const vals=[item.title,item.type,item.owner?.name||"Unknown",item.location];
      vals.forEach(v=>{const td=document.createElement("td");td.textContent=v||"—";tr.appendChild(td);});
      const statusTd=document.createElement("td");statusTd.innerHTML=`<span class="admin-status ${escapeHtml(item.status)}">${escapeHtml(item.status)}</span>`;tr.appendChild(statusTd);
      const actionTd=document.createElement("td");const select=document.createElement("select");select.className="admin-select";["open","claimed","returned","closed"].forEach(v=>{const o=document.createElement("option");o.value=v;o.textContent=v;o.selected=item.status===v;select.appendChild(o);});select.onchange=async()=>{try{await api(`/admin/items/${item._id}/status`,{method:"PATCH",body:JSON.stringify({status:select.value})});toast("Item status updated.");renderAdminDashboard();}catch(e){toast(e.message);}};actionTd.appendChild(select);tr.appendChild(actionTd);$("adminItems").appendChild(tr);
    });
    $("adminClaimCount").textContent=claimData.claims.length+" requests";
    $("adminClaims").innerHTML="";
    if(!claimData.claims.length) $("adminClaims").innerHTML='<tr><td colspan="5">No claim requests have been submitted yet.</td></tr>';
    claimData.claims.forEach(claim=>{
      const tr=document.createElement("tr");
      [claim.item?.title||"Deleted item",claim.claimant?.name||claim.claimant?.email||"Unknown",claim.message].forEach(v=>{const td=document.createElement("td");td.textContent=v||"—";tr.appendChild(td);});
      const status=document.createElement("td");status.innerHTML=`<span class="admin-status ${escapeHtml(claim.status)}">${escapeHtml(claim.status)}</span>`;tr.appendChild(status);
      const action=document.createElement("td");
      if(claim.status==="pending") ["approved","rejected"].forEach(v=>{const b=document.createElement("button");b.className="admin-action "+v;b.textContent=v; b.onclick=async()=>{try{await api(`/claims/${claim._id}/status`,{method:"PATCH",body:JSON.stringify({status:v})});toast("Claim "+v+".");renderAdminDashboard();}catch(e){toast(e.message);}};action.appendChild(b);});
      else action.textContent="Reviewed";
      tr.appendChild(action);$("adminClaims").appendChild(tr);
    });
    $("adminUserCount").textContent=userData.users.length+" accounts";
    $("adminUsers").innerHTML="";
    if(!userData.users.length) $("adminUsers").innerHTML='<tr><td colspan="4">No registered users found.</td></tr>';
    userData.users.forEach(user=>{const tr=document.createElement("tr");[user.name,user.email,user.role,new Date(user.createdAt).toLocaleDateString("en-IN")].forEach(v=>{const td=document.createElement("td");td.textContent=v||"—";tr.appendChild(td);});$("adminUsers").appendChild(tr);});
  }catch(e){$("dashboardContent").insertAdjacentHTML("beforeend",'<p class="form-error admin-error">Could not load admin data: '+escapeHtml(e.message)+'</p>');}
}
["searchInput","categoryFilter","locationFilter","typeFilter","sortFilter"].forEach(id=>$(id).addEventListener(id==="searchInput"?"input":"change",()=>loadItems()));
$("resetFilters").onclick=()=>{["searchInput","categoryFilter","locationFilter","typeFilter"].forEach(id=>$(id).value="");$("sortFilter").value="newest";loadItems();};
syncAuth();loadItems();renderDashboard();
