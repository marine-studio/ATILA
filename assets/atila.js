(() => {
 const URL='https://bmohiyofqflbtgsvddve.supabase.co';
 const KEY='sb_publishable_UtDp2PPhgM6upvZl57g2Xg_Lw0peaxf';
 const sb=window.supabase?.createClient(URL,KEY);
 if(!sb) return;
 const money=(c,cur='eur')=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:(cur||'eur').toUpperCase()}).format((c||0)/100);
 const publicUrl=(path)=>!path?'':/^https?:\/\//i.test(path)?path:sb.storage.from('public-media').getPublicUrl(path).data.publicUrl;
 const msg=(s)=>{const n=document.querySelector('#site-message');if(n)n.textContent=s;};
 async function loadCatalog(){
  const root=document.querySelector('#catalog'); if(!root)return;
  const type=root.dataset.type;
  root.innerHTML='<p class="muted">Chargement du catalogue…</p>';
  const {data,error}=await sb.from('products').select('id,type,catalog_section,title,description,genre,price_cents,currency,bpm,musical_key,engine,game_status,cover_path,preview_path,download_path,license,external_url').eq('status','published').eq('type',type).eq('catalog_section',root.dataset.section).order('sort_order').order('created_at',{ascending:false});
  if(error){root.textContent='Impossible de charger le catalogue pour le moment.';return;}
  if(!data?.length){root.innerHTML='<div class="empty"><span class="eyebrow">CATALOGUE</span><h2>Les premières créations arrivent.</h2><p>Cette bibliothèque se remplira au fur et à mesure des publications ATILA.</p></div>';return;}
  root.innerHTML=data.map(p=>{const cover=publicUrl(p.cover_path);const preview=publicUrl(p.preview_path);return '<article class="product">'+(cover?'<img class="product-cover" src="'+cover+'" alt="">':'<div class="product-cover placeholder">ATILA</div>')+'<div class="product-info"><span class="eyebrow">'+(p.genre||p.engine||p.type)+'</span><h2>'+esc(p.title)+'</h2><p>'+esc(p.description||'Création originale ATILA.')+'</p>'+(p.bpm?'<small>'+p.bpm+' BPM</small> ':'')+(p.musical_key?'<small>'+esc(p.musical_key)+'</small>':'')+(preview?'<audio controls preload="none" src="'+preview+'"></audio>':'')+'<div class="product-bottom"><strong>'+(p.price_cents===0?'Gratuit':money(p.price_cents,p.currency))+'</strong><button class="button" data-action="'+(p.price_cents===0?'download':'buy')+'" data-id="'+p.id+'">'+(p.price_cents===0?'Télécharger':'Acheter')+'</button></div></div></article>';}).join('');
  root.querySelectorAll('button[data-action]').forEach(b=>b.addEventListener('click',()=>act(b.dataset.action,b.dataset.id,b)));
 }
 function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
 async function act(action,id,button){
  button.disabled=true;const old=button.textContent;button.textContent='Patiente…';
  try{
   const {data:{session}}=await sb.auth.getSession();
   if(!session){msg('Connecte-toi pour continuer.');location.href='compte.html';return;}
   if(action==='buy'){
    const {data,error}=await sb.functions.invoke('create-checkout',{body:{productIds:[id]}});
    if(error||!data?.url)throw new Error('Le paiement n’est pas encore configuré. Réessaie plus tard.');
    location.href=data.url;
   }else{
    const {data,error}=await sb.functions.invoke('create-download',{body:{productId:id}});
    if(error||!data?.url)throw new Error('Téléchargement indisponible : '+(error?.message||'accès refusé'));
    window.open(data.url,'_blank','noopener');
   }
  }catch(e){msg(e.message||'Une erreur est survenue.');}
  finally{button.disabled=false;button.textContent=old;}
 }
 async function account(){
  const box=document.querySelector('#account-state');if(!box)return;
  const {data:{session}}=await sb.auth.getSession();
  if(!session){box.innerHTML='<p>Tu n’es pas connecté.</p>';return;}
  const {data:profile}=await sb.from('profiles').select('display_name,role').eq('id',session.user.id).maybeSingle();
  box.innerHTML='<p>Connecté avec <strong>'+esc(session.user.email)+'</strong></p><p>Rôle : '+esc(profile?.role||'client')+'</p><button class="button outline" id="logout">Se déconnecter</button>'+(profile?.role==='admin'?' <a class="button" href="admin.html">Administration</a>':'');
  document.querySelector('#logout').onclick=async()=>{await sb.auth.signOut();location.reload();};
  const {data:orders}=await sb.from('orders').select('id,status,total_cents,currency,created_at').order('created_at',{ascending:false}).limit(20);
  const target=document.querySelector('#orders');if(target)target.innerHTML=orders?.length?orders.map(o=>'<p class="order-line">Commande · '+esc(o.status)+' · '+money(o.total_cents,o.currency)+'</p>').join(''):'<p>Aucune commande pour le moment.</p>';
 }
 async function authForms(){
  for(const id of ['login','signup']){
   const form=document.getElementById(id);if(!form)continue;
   form.addEventListener('submit',async e=>{e.preventDefault();const d=new FormData(form),email=d.get('email'),password=d.get('password');msg('');
    const result=id==='login'?await sb.auth.signInWithPassword({email,password}):await sb.auth.signUp({email,password,options:{data:{display_name:d.get('display_name')||''},emailRedirectTo:location.origin+'/compte.html'}});
    if(result.error)msg(result.error.message);else{msg(id==='signup'?'Compte créé. Vérifie ta boîte mail si une confirmation est demandée.':'Connexion réussie.');if(id==='login')location.reload();}
   });
  }
 }
 async function admin(){
  const form=document.querySelector('#product-form');if(!form)return;
  const {data:{session}}=await sb.auth.getSession();
  if(!session){document.querySelector('#admin-state').textContent='Connecte-toi pour accéder à l’administration.';return;}
  const {data:profile}=await sb.from('profiles').select('role').eq('id',session.user.id).maybeSingle();
  if(profile?.role!=='admin'){document.querySelector('#admin-state').textContent='Accès réservé à l’administration.';form.remove();return;}
  document.querySelector('#admin-state').textContent='Administration connectée : '+session.user.email;
  form.addEventListener('submit',async e=>{e.preventDefault();const b=form.querySelector('button[type=submit]');b.disabled=true;msg('Enregistrement en cours…');
   try{
    const d=new FormData(form),slug=String(d.get('title')).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'-'+Date.now();
    const upload=async(file,bucket,folder)=>{if(!file||!file.size)return null;const path=folder+'/'+slug+'/'+file.name.replace(/[^a-zA-Z0-9._-]/g,'-');const {error}=await sb.storage.from(bucket).upload(path,file,{upsert:false});if(error)throw error;return path;};
    const cover=await upload(d.get('cover'),'public-media','covers');
    const preview=await upload(d.get('preview'),'public-media','previews');
    const download=await upload(d.get('download'),'private-downloads','products');
    const row={type:d.get('type'),catalog_section:d.get('catalog_section')||null,title:d.get('title'),slug,description:d.get('description'),genre:d.get('genre')||null,price_cents:Math.round(Number(d.get('price'))*100),currency:'eur',status:d.get('status'),cover_path:cover,preview_path:preview,download_path:download,bpm:d.get('bpm')?Number(d.get('bpm')):null,musical_key:d.get('musical_key')||null,engine:d.get('engine')||null,game_status:d.get('game_status')||null,license:d.get('license')||null,sort_order:0};
    const {error}=await sb.from('products').insert(row);if(error)throw error;
    msg('Produit enregistré.');form.reset();
   }catch(err){msg(err.message||'Échec de l’enregistrement.');}finally{b.disabled=false;}
  });
 }
 document.addEventListener('DOMContentLoaded',()=>{loadCatalog();authForms();account();admin();});
})();