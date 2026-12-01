// 1) Create a free Supabase project, then paste its Project URL and anon key below.
const SUPABASE_URL = "https://kuovqemjrxaaaurqkpvr.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_n7mm4NhwuuPMe7xLv9AEsA_DLqs4yGL";
const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const $ = id => document.getElementById(id);
let currentUser = null, currentRole = "student";

function msg(id, text, error=false){ const el=$(id); el.textContent=text; el.className="message"+(error?" danger":""); }
function show(id, yes=true){ $(id).classList.toggle("hidden",!yes); }

async function getProfile(user){
  const {data,error}=await client.from("profiles").select("role,display_name").eq("id",user.id).single();
  if(error) throw error;
  return data;
}
async function enterApp(user){
  currentUser=user;
  try {
    const profile=await getProfile(user);
    currentRole=profile.role;
    show("authView",false); show("appView",true); show("logoutBtn",true);
    $("hello").textContent="Hello, "+(profile.display_name || user.email);
    $("roleLabel").textContent=currentRole==="admin"?"Teacher / Admin":"Student";
    show("adminView",currentRole==="admin");
    show("adminSubmissions",currentRole==="admin");
    show("studentSubmissions",currentRole!=="admin");
    await loadPapers();
    if(currentRole==="admin") await loadAllSubmissions(); else await loadMySubmissions();
  } catch(e){ msg("authMsg","Account profile is not ready. Ask the site administrator to check the setup: "+e.message,true); }
}
async function loadPapers(){
  const {data,error}=await client.from("papers").select("*").order("created_at",{ascending:false});
  if(error){$("papersList").textContent=error.message;return;}
  $("papersList").innerHTML="";
  if(!data.length){$("papersList").textContent="Abhi koi paper publish nahi hua hai.";return;}
  data.forEach(p=>{
    const box=document.createElement("article");box.className="paper";
    const title=document.createElement("h3");title.textContent=p.title;
    const meta=document.createElement("small");meta.textContent=(p.subject||"")+(p.subject?" • ":"")+new Date(p.created_at).toLocaleString();
    const body=document.createElement("pre");body.textContent=p.body;
    box.append(title,meta,body);
    if(currentRole!=="admin"){
      const label=document.createElement("label");label.textContent="Answer sheet upload (PDF/JPG/PNG)";
      const file=document.createElement("input");file.type="file";file.accept=".pdf,.jpg,.jpeg,.png,image/jpeg,image/png,application/pdf";file.className="upload";
      const submit=document.createElement("button");submit.textContent="Submit answer sheet";
      const status=document.createElement("p");status.className="message";
      submit.onclick=async()=>{
        if(!file.files[0]){status.textContent="Pehle answer sheet file select karein.";return;}
        const f=file.files[0];
        if(f.size>10*1024*1024){status.textContent="File 10 MB se chhoti honi chahiye.";return;}
        const safe=f.name.replace(/[^a-zA-Z0-9._-]/g,"_");
        const path=`${currentUser.id}/${p.id}/${Date.now()}_${safe}`;
        status.textContent="Uploading...";
        const up=await client.storage.from("answer-sheets").upload(path,f,{upsert:false});
        if(up.error){status.textContent=up.error.message;return;}
        const ins=await client.from("submissions").insert({paper_id:p.id,student_id:currentUser.id,file_path:path,file_name:f.name});
        if(ins.error){status.textContent=ins.error.message;return;}
        status.textContent="Answer sheet successfully submit ho gayi!";
        await loadMySubmissions();
      };
      box.append(label,file,submit,status);
    }
    $("papersList").append(box);
  });
}
async function loadMySubmissions(){
  const {data,error}=await client.from("submissions").select("id,file_name,created_at,papers(title)").eq("student_id",currentUser.id).order("created_at",{ascending:false});
  $("mySubmissions").innerHTML="";
  if(error){$("mySubmissions").textContent=error.message;return;}
  if(!data.length){$("mySubmissions").textContent="Abhi koi submission nahi hai.";return;}
  data.forEach(s=>{const d=document.createElement("div");d.className="submission";d.textContent=`${s.papers?.title||"Paper"} — ${s.file_name} — ${new Date(s.created_at).toLocaleString()}`;$("mySubmissions").append(d);});
}
async function loadAllSubmissions(){
  const {data,error}=await client.from("submissions").select("id,file_name,file_path,created_at,profiles(display_name),papers(title)").order("created_at",{ascending:false});
  $("allSubmissions").innerHTML="";
  if(error){$("allSubmissions").textContent=error.message;return;}
  if(!data.length){$("allSubmissions").textContent="Abhi kisi student ne answer sheet submit nahi ki.";return;}
  for(const s of data){
    const d=document.createElement("div");d.className="submission";
    const info=document.createElement("p");info.textContent=`${s.profiles?.display_name||"Student"} • ${s.papers?.title||"Paper"} • ${s.file_name} • ${new Date(s.created_at).toLocaleString()}`;
    const b=document.createElement("button");b.textContent="View / Download";
    b.onclick=async()=>{const r=await client.storage.from("answer-sheets").createSignedUrl(s.file_path,60);if(r.error){alert(r.error.message);return;}window.open(r.data.signedUrl,"_blank","noopener");};
    d.append(info,b);$("allSubmissions").append(d);
  }
}

$("loginBtn").onclick=async()=>{
  msg("authMsg","Logging in...");
  const {data,error}=await client.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});
  if(error){msg("authMsg",error.message,true);return;} await enterApp(data.user);
};
$("signupBtn").onclick=async()=>{
  msg("authMsg","Creating account...");
  const {data,error}=await client.auth.signUp({email:$("email").value.trim(),password:$("password").value,options:{data:{display_name:$("email").value.trim()}}});
  if(error){msg("authMsg",error.message,true);return;}
  msg("authMsg","Account created. Email confirmation required ho sakta hai; inbox check karein. Phir login karein.");
};
$("logoutBtn").onclick=async()=>{await client.auth.signOut();location.reload();};
$("publishBtn").onclick=async()=>{
  const title=$("paperTitle").value.trim(),body=$("paperBody").value.trim(),subject=$("paperSubject").value.trim();
  if(!title||!body){msg("publishMsg","Paper title aur paper content dono required hain.",true);return;}
  const {error}=await client.from("papers").insert({title,subject,body,created_by:currentUser.id});
  if(error){msg("publishMsg",error.message,true);return;}
  $("paperTitle").value="";$("paperSubject").value="";$("paperBody").value="";
  msg("publishMsg","Paper publish ho gaya!");await loadPapers();
};

(async()=>{
  if(SUPABASE_URL.includes("PASTE_")){msg("authMsg","Setup pending: README mein diye gaye steps follow karke Supabase URL/key add karein.");return;}
  const {data}=await client.auth.getSession();
  if(data.session) await enterApp(data.session.user);
})();
