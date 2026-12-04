(() => {
  const $ = id => document.getElementById(id);
  const fields = ["occasion","eyebrow","title","subtitle","greeting","recipient","message","date","time","venue","rsvp","dress","host","footer","headingFont","alignment","textColor","accentColor","bgColor","format","headingSize","bodySize","border","theme"];
  const pairs = {eyebrow:"p-eyebrow",title:"p-title",subtitle:"p-subtitle",message:"p-message",date:"p-date",time:"p-time",venue:"p-venue",rsvp:"p-rsvp",host:"p-host",footer:"p-footer"};
  const defaults = Object.fromEntries(fields.map(id => [id, $(id).value]));
  let photoUrl = "";
  const status = msg => { $("status").textContent = msg; };
  function render() {
    Object.entries(pairs).forEach(([id,target]) => { $(target).textContent = $(id).value; });
    $("p-greeting").textContent = [$("greeting").value,$("recipient").value].filter(Boolean).join(" ");
    $("p-dress").textContent = $("dress").value ? "Dress code: " + $("dress").value : "";
    const card = $("invitation");
    card.style.fontFamily = $("headingFont").value;
    card.style.textAlign = $("alignment").value;
    card.style.color = $("textColor").value;
    card.style.setProperty("--accent", $("accentColor").value);
    card.style.backgroundColor = $("bgColor").value;
    card.style.aspectRatio = $("format").value === "square" ? "1" : $("format").value === "landscape" ? "7/5" : "5/7";
    card.querySelector(".invite-inner h2").style.fontSize = $("headingSize").value + "px";
    card.querySelector(".p-message").style.fontSize = $("bodySize").value + "px";
    card.classList.toggle("single", $("border").value === "single");
    card.classList.toggle("no-border", $("border").value === "none");
    const theme = $("theme").value;
    const palettes = {ivory:["#f5efe4","#42382d","#a7834d"],midnight:["#20252d","#f3ead8","#c6a66b"],blush:["#f7e8e7","#654a4b","#b77d83"],emerald:["#183b32","#f5eedf","#c5a66b"]};
    if (theme && palettes[theme]) {
      const [bg,fg,accent] = palettes[theme];
      card.style.backgroundColor = bg; card.style.color = fg;
      card.style.setProperty("--accent",accent);
      card.style.setProperty("border-color",accent);
      card.querySelectorAll(".rule,.ornament").forEach(el => el.style.color = accent);
      card.querySelector(".rule").style.backgroundColor = accent;
      if (theme === "ivory") { card.style.color = $("textColor").value; card.style.setProperty("--accent",$("accentColor").value); }
    }
    card.querySelectorAll("p").forEach(el => { if (!el.textContent.trim()) el.style.display = "none"; else el.style.display = ""; });
  }
  fields.forEach(id => $(id).addEventListener("input", render));
  ["bgUpload"].forEach(id => $(id).addEventListener("change", e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 15*1024*1024) { status("Choose a PNG, JPG or WebP image under 15 MB."); e.target.value=""; return; }
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = URL.createObjectURL(file);
    $("invitation").style.backgroundImage = "url(" + JSON.stringify(photoUrl) + ")";
    status("Background image loaded on this device.");
  }));
  $("removeBg").addEventListener("click", () => { if(photoUrl) URL.revokeObjectURL(photoUrl); photoUrl=""; $("bgUpload").value=""; $("invitation").style.backgroundImage=""; status("Background image removed."); });
  document.querySelectorAll(".tab").forEach(btn => btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b===btn));
    ["content","design","format"].forEach(name=>$("panel-"+name).classList.toggle("hidden",name!==btn.dataset.panel));
  }));
  function readState(){return Object.fromEntries(fields.map(id=>[id,$(id).value]));}
  function writeState(data){fields.forEach(id=>{if(data[id]!==undefined)$(id).value=data[id];});render();}
  $("saveDraft").addEventListener("click",()=>{try{localStorage.setItem("atelier-invitation-draft",JSON.stringify(readState()));status("Draft saved on this device.");}catch(e){status("Could not save draft in this browser.");}});
  $("loadDraft").addEventListener("click",()=>{try{const d=JSON.parse(localStorage.getItem("atelier-invitation-draft")||"null");if(!d){status("No saved draft found.");return;}writeState(d);status("Draft loaded.");}catch(e){status("Saved draft could not be read.");}});
  $("reset").addEventListener("click",()=>{if(!confirm("Reset all invitation details?"))return;writeState(defaults);$("removeBg").click();status("Invitation reset.");});
  $("copy").addEventListener("click",async()=>{const text=[...Object.keys(pairs)].map(id=>$(id).value).concat($("greeting").value+" "+$("recipient").value,$("dress").value).filter(Boolean).join("\n\n");try{await navigator.clipboard.writeText(text);status("Invitation text copied.");}catch(e){status("Copy is unavailable in this browser.");}});
  $("print").addEventListener("click",()=>window.print());
  $("download").addEventListener("click",()=>{
    const card=$("invitation"), rect=card.getBoundingClientRect(), scale=3;
    const canvas=document.createElement("canvas");canvas.width=Math.round(rect.width*scale);canvas.height=Math.round(rect.height*scale);
    const ctx=canvas.getContext("2d");ctx.scale(scale,scale);
    const bg=getComputedStyle(card).backgroundColor;ctx.fillStyle=bg;ctx.fillRect(0,0,rect.width,rect.height);
    if(photoUrl){const img=new Image();img.onload=()=>{ctx.drawImage(img,0,0,rect.width,rect.height);drawCardText();};img.onerror=drawCardText;img.src=photoUrl;}else drawCardText();
    function drawCardText(){
      const style=getComputedStyle(card), inset=18;
      ctx.strokeStyle=style.getPropertyValue("--accent").trim()||"#a7834d";ctx.lineWidth=1;
      if(!$("invitation").classList.contains("no-border")){ctx.strokeRect(inset,inset,rect.width-inset*2,rect.height-inset*2);if(!$("invitation").classList.contains("single"))ctx.strokeRect(inset+6,inset+6,rect.width-(inset+6)*2,rect.height-(inset+6)*2);}
      const nodes=[...card.querySelector(".invite-inner").children].filter(el=>el.textContent.trim()&&getComputedStyle(el).display!=="none");
      const center=rect.width/2;let y=rect.height*.19;
      nodes.forEach(el=>{const cs=getComputedStyle(el);if(el.classList.contains("rule")){ctx.fillStyle=style.getPropertyValue("--accent").trim();ctx.fillRect(center-27,y,54,1);y+=23;return;}
        const font=cs.fontFamily;ctx.font=cs.fontStyle+" "+cs.fontWeight+" "+cs.fontSize+" "+font;ctx.fillStyle=cs.color;ctx.textAlign="center";
        const words=el.textContent.trim().split(/\s+/);let line="",lines=[];
        words.forEach(word=>{const test=line?line+" "+word:word;if(ctx.measureText(test).width>rect.width*.68&&line){lines.push(line);line=word;}else line=test;});if(line)lines.push(line);
        lines.forEach(t=>{ctx.fillText(t,center,y);y+=parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.35;});y+=el.classList.contains("ornament")?8:10;
      });
      canvas.toBlob(blob=>{if(!blob){status("PNG export failed. Use Print / Save PDF.");return;}const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=(($("recipient").value||$("title").value||"Invitation").trim().replace(/[^a-z0-9]+/gi,"-"))+"-invitation.png";a.click();URL.revokeObjectURL(a.href);status("PNG invitation downloaded.");},"image/png");
    }
  });
  render();
})();