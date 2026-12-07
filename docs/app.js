document.addEventListener('DOMContentLoaded', function() {
/* ==========================================================================
   MySTEP Perbadanan Labuan - Application logic (enhanced)
   ========================================================================== */

const I18N = {
  bm: {
    langSection: 'BAHASA', monthYearSection: 'BULAN & TAHUN', personnelSection: 'MAKLUMAT PEGAWAI',
    tasksSection: 'TUGASAN', achievementSection: 'PENCAPAIAN', wageSection: 'UPAH', preparedSection: 'DISEDIAKAN OLEH',
    btnSave: 'SIMPAN', btnDownloadPdf: 'Muat Turun PDF', btnDownloadPdfLoading: 'Menjana PDF...',
    btnReset: 'Set Semula', btnResetConfirm: 'Adakah anda pasti mahu mengosongkan semua maklumat borang ini?',
    historySection: 'LAPORAN DISIMPAN', btnRefreshHistory: 'Muat Semula',
    lblMonth: 'Bulan', lblYear: 'Tahun', fName: 'NAMA', fNric: 'NO. K/P', fDept: 'JABATAN',
    fJobTitle: 'GELARAN TUGAS', fContract: 'TEMPOH KONTRAK', fWage: 'UPAH BULANAN (RM)',
    fWageDoc: 'UPAH BULANAN', lblStartDate: 'Tarikh Mula', lblEndDate: 'Tarikh Tamat',
    lblTotalDays: 'Jumlah Hari Dalam Bulan', lblTask: 'Tugasan', lblTarget: 'Sasaran Output',
    btnAddTask: 'Tambah Tugas', btnRemove: 'Padam', fPrepBy: 'Disediakan oleh', fPosition: 'Jawatan',
    fMobile: 'No. Tel. Bimbit', fDate: 'Tarikh', monthPrefix: 'BULAN',
    monthNames: ['JANUARI','FEBRUARI','MAC','APRIL','MEI','JUN','JULAI','OGOS','SEPTEMBER','OKTOBER','NOVEMBER','DISEMBER'],
    docTitle: 'BORANG PENILAIAN PENCAPAIAN OUTPUT BAGI PERSONAL MySTEP DI PERBADANAN LABUAN',
    colBill: 'BIL', colTasks: 'TUGASAN', colTarget: 'SASARAN OUTPUT (KUANTITI/MASA/KUALITI)',
    colAchievement: 'PENCAPAIAN', colWage: 'UPAH', wageTitle: 'UPAH LAYAK DIBAYAR',
    wageGrossPct: '= 100% x UPAH KASAR', wagePctOf: '= 100% x UPAH BULANAN', wagePeriod: 'TEMPOH :',
    daysLabel: 'HARI', declPerson: 'Saya mengesahkan bahawa segala maklumat yang dikemukakan adalah benar.',
    declChecker: 'Saya mengesahkan bahawa Personel ini telah mencapai / tidak mencapai sasaran output yang ditetapkan',
    sigSign: 'Tandatangan', sigVerified: 'Disahkan oleh', saveOk: 'Laporan berjaya disimpan.', saveErr: 'Gagal menyimpan laporan.',
    viewSection: 'PAPARAN', viewSplit: 'Pisah Skrin', viewForm: 'Fokus Borang', viewPreview: 'Pratonton Penuh',
    profileSection: 'PROFIL & DRAF BULANAN', btnSaveProfile: 'Simpan Profil', btnSaveDraft: 'Simpan Draf',
    btnLoadDraft: 'Muatkan', btnDeleteDraft: 'Padam', btnExportJson: 'Eksport (.json)', btnImportJson: 'Import (.json)',
    useSig: 'Guna Tandatangan Digital', clearSig: 'Padam Tandatangan',
    validationMissing: 'Medan berikut belum diisi:', validationContinue: 'Teruskan muat turun?'
  },
  en: {
    langSection: 'LANGUAGE', monthYearSection: 'MONTH & YEAR', personnelSection: 'PERSONNEL DETAILS',
    tasksSection: 'TASKS', achievementSection: 'ACHIEVEMENT', wageSection: 'WAGE', preparedSection: 'PREPARED BY',
    btnSave: 'SAVE', btnDownloadPdf: 'Download PDF', btnDownloadPdfLoading: 'Generating PDF...',
    btnReset: 'Reset Form', btnResetConfirm: 'Are you sure you want to clear all form fields?',
    historySection: 'SAVED REPORTS', btnRefreshHistory: 'Refresh',
    lblMonth: 'Month', lblYear: 'Year', fName: 'NAME', fNric: 'NRIC NO.', fDept: 'DEPARTMENT',
    fJobTitle: 'JOB TITLE', fContract: 'CONTRACT PERIOD', fWage: 'MONTHLY WAGE (RM)',
    fWageDoc: 'MONTHLY WAGE', lblStartDate: 'Start Date', lblEndDate: 'End Date',
    lblTotalDays: 'Total Days in Month', lblTask: 'Tasks', lblTarget: 'Output Target',
    btnAddTask: 'Add Task', btnRemove: 'Remove', fPrepBy: 'Prepared by', fPosition: 'Position',
    fMobile: 'Mobile No.', fDate: 'Date', monthPrefix: 'MONTH',
    monthNames: ['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'],
    docTitle: 'OUTPUT ACHIEVEMENT EVALUATION FORM FOR MySTEP PERSONNEL AT PERBADANAN LABUAN',
    colBill: 'NO.', colTasks: 'TASKS', colTarget: 'OUTPUT TARGET (QUANTITY/TIME/QUALITY)',
    colAchievement: 'ACHIEVEMENT', colWage: 'WAGE', wageTitle: 'ELIGIBLE WAGE PAYABLE',
    wageGrossPct: '= 100% x GROSS WAGE', wagePctOf: '= 100% x MONTHLY WAGE', wagePeriod: 'PERIOD :',
    daysLabel: 'DAYS', declPerson: 'I hereby certify that all information provided is true and accurate.',
    declChecker: 'I hereby certify that this Personnel has achieved / has not achieved the set output targets',
    sigSign: 'Signature', sigVerified: 'Verified by', saveOk: 'Report saved successfully.', saveErr: 'Failed to save report.',
    viewSection: 'VIEW', viewSplit: 'Split View', viewForm: 'Expand Form', viewPreview: 'Full Preview',
    profileSection: 'PROFILE & MONTHLY DRAFTS', btnSaveProfile: 'Save Profile', btnSaveDraft: 'Save Draft',
    btnLoadDraft: 'Load', btnDeleteDraft: 'Delete', btnExportJson: 'Export (.json)', btnImportJson: 'Import (.json)',
    useSig: 'Use Digital Signature', clearSig: 'Clear Signature',
    validationMissing: 'The following fields are missing:', validationContinue: 'Download anyway?'
  }
};

const state = {
  lang: 'bm', month: new Date().getMonth(), year: 2026,
  name: '', nric: '', dept: '', jobTitle: 'PERSONAL MYSTEP', contract: '', wage: 0,
  tasks: [{ task: '', target: '' }], achievement: '', startDate: '', endDate: '', activeDays: 0, totalDays: 30,
  prepBy: '', prepPosition: '', prepMobile: '', prepDate: '', useSig: false, sigData: ''
};

function t(key) { return I18N[state.lang][key]; }
const STORAGE_KEY = 'mystep_labuan_reports';
const PROFILE_KEY = 'mystep_user_profile';
const DRAFTS_KEY = 'mystep_monthly_drafts';

function loadHistoryFromStorage() { try { const r = localStorage.getItem(STORAGE_KEY); return r ? JSON.parse(r) : []; } catch(e){ return []; } }
function saveHistoryToStorage(r) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(r)); } catch(e){} }
function loadProfile() { try { const r = localStorage.getItem(PROFILE_KEY); return r ? JSON.parse(r) : null; } catch(e){ return null; } }
function saveProfile(p) { try { localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); } catch(e){} }
function loadDrafts() { try { const r = localStorage.getItem(DRAFTS_KEY); return r ? JSON.parse(r) : {}; } catch(e){ return {}; } }
function saveDrafts(d) { try { localStorage.setItem(DRAFTS_KEY, JSON.stringify(d)); } catch(e){} }

function esc(s){ if(s===null||s===undefined) return ''; return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function fmtDate(d){ if(!d) return ''; const p=String(d).split('-'); if(p.length!==3) return d; return p[2]+'/'+p[1]+'/'+p[0]; }
function fmtMoney(n){ const v=Number(n); const safe=isFinite(v)?v:0; return safe.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}); }
function calcDays(){ if(!state.startDate||!state.endDate) return 0; const s=new Date(state.startDate), e=new Date(state.endDate); if(isNaN(s.getTime())||isNaN(e.getTime())||e<s) return 0; return Math.floor((e-s)/(1000*60*60*24))+1; }
function finalPay(){ const w=Number(state.wage)||0; const a=Number(state.activeDays)||0; const total=Number(state.totalDays)||0; return total>0?(w*a/total):0; }

function buildMonthSelect(){ const sel=document.getElementById('monthSelect'); const T=I18N[state.lang]; sel.innerHTML=''; T.monthNames.forEach((name,i)=>{const opt=document.createElement('option');opt.value=i;opt.textContent=name;sel.appendChild(opt);}); sel.value=state.month; }

function renderFormTasks(){
  const wrap=document.getElementById('formTasks');
  if(state.tasks.length===0) state.tasks.push({task:'',target:''});
  wrap.innerHTML=state.tasks.map((tk,i)=>`
    <div class="form-task-row">
      <div class="ft-fields">
        <div class="field"><label data-i18n="lblTask">Tugasan</label><textarea rows="3" class="task-input" data-idx="${i}" data-key="task">${esc(tk.task)}</textarea></div>
        <div class="field"><label data-i18n="lblTarget">Sasaran Output</label><textarea rows="3" class="target-input" data-idx="${i}" data-key="target">${esc(tk.target)}</textarea></div>
      </div>
      <button type="button" class="btn-remove" data-idx="${i}" data-i18n="btnRemove">Padam</button>
    </div>`).join('');
  applyTranslations();
}

function applyTranslations(){
  const T=I18N[state.lang];
  document.querySelectorAll('[data-i18n]').forEach(el=>{const key=el.getAttribute('data-i18n'); if(T[key]!==undefined) el.textContent=T[key];});
  document.getElementById('langBM').classList.toggle('active', state.lang==='bm');
  document.getElementById('langEN').classList.toggle('active', state.lang==='en');
  buildDraftSelect();
}

function wageCellHTML(T,wageStr,active,total,start,end,fp,days){
  return `<div class="wage-box"><div class="wage-title">${T.wageTitle}</div><div>${T.wageGrossPct}</div><div>${T.wagePctOf}</div><div>= RM ${wageStr}</div><div class="wage-period">${T.wagePeriod}</div><div>${start} – ${end} (${active} ${days})</div><div class="wage-frac"><div class="wage-num">= RM ${wageStr} x ${active} ${days}</div><div class="wage-den">${total} ${days}</div></div><div class="wage-final">= RM ${fp}</div></div>`;
}

function renderDocument(){
  const sheet=document.getElementById('sheet');
  const T=I18N[state.lang];
  const monthName=T.monthNames[state.month]||'';
  const subtitle=T.monthPrefix+' : '+monthName+' '+state.year;
  const wageStr=fmtMoney(state.wage); const active=Number(state.activeDays)||0; const total=Number(state.totalDays)||0;
  const start=fmtDate(state.startDate); const end=fmtDate(state.endDate); const fp=fmtMoney(finalPay()); const days=T.daysLabel;
  const n=state.tasks.length;
  let rows='';
  state.tasks.forEach((tk,i)=>{
    rows+=`<tr><td class="col-bil">${i+1}</td><td class="col-tugas">${esc(tk.task)}</td><td class="col-sasaran">${esc(tk.target)}</td>`;
    if(i===0){ rows+=`<td class="col-pencapaian" rowspan="${n}">${esc(state.achievement).replace(/\n/g,'<br>')||'&nbsp;'}</td><td class="col-upah" rowspan="${n}">${wageCellHTML(T,wageStr,active,total,start,end,fp,days)}</td>`; }
    rows+=`</tr>`;
  });
  const sigImg = state.useSig && state.sigData ? `<img src="${state.sigData}" style="max-height:40px;" />` : '&nbsp;';
  sheet.innerHTML=`
    <div class="doc-title">${T.docTitle}</div>
    <div class="doc-subtitle">${subtitle}</div>
    <table class="personnel-table">
      <tr><td class="p-label">${T.fName}</td><td class="p-colon">:</td><td class="p-val">${esc(state.name)}</td></tr>
      <tr><td class="p-label">${T.fNric}</td><td class="p-colon">:</td><td class="p-val">${esc(state.nric)}</td></tr>
      <tr><td class="p-label">${T.fDept}</td><td class="p-colon">:</td><td class="p-val">${esc(state.dept)}</td></tr>
      <tr><td class="p-label">${T.fJobTitle}</td><td class="p-colon">:</td><td class="p-val">PERSONAL MYSTEP</td></tr>
      <tr><td class="p-label">${T.fContract}</td><td class="p-colon">:</td><td class="p-val">${esc(state.contract)}</td></tr>
      <tr><td class="p-label">${T.fWageDoc}</td><td class="p-colon">:</td><td class="p-val">RM ${wageStr}</td></tr>
    </table>
    <table class="eval-table"><thead><tr><th class="col-bil">${T.colBill}</th><th class="col-tugas">${T.colTasks}</th><th class="col-sasaran">${T.colTarget}</th><th class="col-pencapaian">${T.colAchievement}</th><th class="col-upah">${T.colWage}</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="signatures">
      <div class="sig-col">
        <div class="sig-decl">${T.declPerson}</div>
        <table class="sig-table">
          <tr><td class="sig-label">${T.sigSign}</td><td class="sig-colon">:</td><td class="sig-val sig-space">${sigImg}</td></tr>
          <tr><td class="sig-label">${T.fPrepBy}</td><td class="sig-colon">:</td><td class="sig-val">${esc(state.prepBy)}</td></tr>
          <tr><td class="sig-label">${T.fPosition}</td><td class="sig-colon">:</td><td class="sig-val">${esc(state.prepPosition)}</td></tr>
          <tr><td class="sig-label">${T.fMobile}</td><td class="sig-colon">:</td><td class="sig-val">${esc(state.prepMobile)}</td></tr>
          <tr><td class="sig-label">${T.fDate}</td><td class="sig-colon">:</td><td class="sig-val">${esc(fmtDate(state.prepDate))}</td></tr>
        </table>
      </div>
      <div class="sig-col">
        <div class="sig-decl">${T.declChecker}</div>
        <table class="sig-table">
          <tr><td class="sig-label">${T.sigSign}</td><td class="sig-colon">:</td><td class="sig-val sig-space">&nbsp;</td></tr>
          <tr><td class="sig-label">${T.sigVerified}</td><td class="sig-colon">:</td><td class="sig-val">&nbsp;</td></tr>
          <tr><td class="sig-label">${T.fPosition}</td><td class="sig-colon">:</td><td class="sig-val">&nbsp;</td></tr>
          <tr><td class="sig-label">${T.fDate}</td><td class="sig-colon">:</td><td class="sig-val">&nbsp;</td></tr>
        </table>
      </div>
    </div>`;
}

function setupField(id,key,isNumber){ const el=document.getElementById(id); const handler=()=>{ state[key]=isNumber?(parseFloat(el.value)||0):el.value; renderDocument(); }; el.addEventListener('input',handler); el.addEventListener('change',handler); }
setupField('pName','name'); setupField('pNric','nric'); setupField('pDept','dept'); setupField('pContract','contract'); setupField('pWage','wage',true); setupField('totalDays','totalDays',true);
['startDate','endDate'].forEach(id=>{ const el=document.getElementById(id); const handler=()=>{ state[id]=el.value; state.activeDays=calcDays(); renderDocument(); }; el.addEventListener('input',handler); el.addEventListener('change',handler); });
setupField('prepBy','prepBy'); setupField('prepPosition','prepPosition'); setupField('prepMobile','prepMobile'); setupField('prepDate','prepDate');
document.getElementById('achievementInput').addEventListener('input',(e)=>{ state.achievement=e.target.value; renderDocument(); });
document.getElementById('monthSelect').addEventListener('change',(e)=>{ state.month=parseInt(e.target.value,10); renderDocument(); });
document.getElementById('yearInput').addEventListener('input',(e)=>{ state.year=e.target.value; renderDocument(); });
document.getElementById('formTasks').addEventListener('input',(e)=>{ const idx=e.target.getAttribute('data-idx'); const key=e.target.getAttribute('data-key'); if(idx===null||key===null) return; state.tasks[parseInt(idx,10)][key]=e.target.value; renderDocument(); });
document.getElementById('formTasks').addEventListener('click',(e)=>{ const btn=e.target.closest('.btn-remove'); if(!btn) return; const idx=parseInt(btn.getAttribute('data-idx'),10); state.tasks.splice(idx,1); if(state.tasks.length===0) state.tasks.push({task:'',target:''}); renderFormTasks(); renderDocument(); });
document.getElementById('addTaskBtn').addEventListener('click',()=>{ state.tasks.push({task:'',target:''}); renderFormTasks(); renderDocument(); });

document.getElementById('langBM').addEventListener('click',()=>setLang('bm'));
document.getElementById('langEN').addEventListener('click',()=>setLang('en'));
function setLang(lang){ state.lang=lang; buildMonthSelect(); applyTranslations(); renderDocument(); }

// Profile auto-load
const prof=loadProfile();
if(prof){ Object.assign(state, prof); ['pName','pNric','pDept','pContract','pWage','prepBy','prepPosition','prepMobile'].forEach(id=>{ const k={pName:'name',pNric:'nric',pDept:'dept',pContract:'contract',pWage:'wage',prepBy:'prepBy',prepPosition:'prepPosition',prepMobile:'prepMobile'}[id]; const el=document.getElementById(id); if(el) el.value=state[k]||''; }); }

document.getElementById('saveProfileBtn').addEventListener('click',()=>{
  saveProfile({name:state.name,nric:state.nric,dept:state.dept,contract:state.contract,wage:state.wage,prepBy:state.prepBy,prepPosition:state.prepPosition,prepMobile:state.prepMobile});
});

// Drafts
function draftKey(){ return `${I18N[state.lang].monthNames[state.month]} ${state.year}`; }
function buildDraftSelect(){ const sel=document.getElementById('draftSelect'); const drafts=loadDrafts(); sel.innerHTML=''; Object.keys(drafts).forEach(k=>{const o=document.createElement('option');o.value=k;o.textContent=k;sel.appendChild(o);}); }
document.getElementById('saveDraftBtn').addEventListener('click',()=>{
  const drafts=loadDrafts(); const snap=JSON.parse(JSON.stringify(state)); drafts[draftKey()]=snap; saveDrafts(drafts); buildDraftSelect();
});
document.getElementById('loadDraftBtn').addEventListener('click',()=>{
  const drafts=loadDrafts(); const k=document.getElementById('draftSelect').value; if(!drafts[k]) return; Object.assign(state,drafts[k]); 
  document.getElementById('pName').value=state.name; document.getElementById('pNric').value=state.nric; document.getElementById('pDept').value=state.dept; document.getElementById('pContract').value=state.contract; document.getElementById('pWage').value=state.wage; document.getElementById('totalDays').value=state.totalDays; document.getElementById('achievementInput').value=state.achievement; document.getElementById('prepBy').value=state.prepBy; document.getElementById('prepPosition').value=state.prepPosition; document.getElementById('prepMobile').value=state.prepMobile; document.getElementById('prepDate').value=state.prepDate; document.getElementById('startDate').value=state.startDate; document.getElementById('endDate').value=state.endDate; document.getElementById('yearInput').value=state.year; state.activeDays=calcDays();
  renderFormTasks(); buildMonthSelect(); applyTranslations(); renderDocument();
});
document.getElementById('deleteDraftBtn').addEventListener('click',()=>{
  const drafts=loadDrafts(); const k=document.getElementById('draftSelect').value; delete drafts[k]; saveDrafts(drafts); buildDraftSelect();
});

// JSON export/import
document.getElementById('exportJsonBtn').addEventListener('click',()=>{
  const data={profile:loadProfile(),drafts:loadDrafts(),reports:loadHistoryFromStorage()};
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='mystep_backup.json'; a.click();
});
document.getElementById('importJsonBtn').addEventListener('click',()=>document.getElementById('importJsonFile').click());
document.getElementById('importJsonFile').addEventListener('change',(e)=>{
  const f=e.target.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>{ try{ const data=JSON.parse(r.result); if(data.profile) saveProfile(data.profile); if(data.drafts) saveDrafts(data.drafts); if(data.reports) saveHistoryToStorage(data.reports); buildDraftSelect(); renderHistory(loadHistoryFromStorage()); }catch(err){} }; r.readAsText(f);
});

// Signature pad
const canvas=document.getElementById('sigCanvas'); const ctx=canvas.getContext('2d'); let drawing=false;
function pos(e){ const rect=canvas.getBoundingClientRect(); const t=e.touches?e.touches[0]:e; return {x:t.clientX-rect.left,y:t.clientY-rect.top}; }
canvas.addEventListener('mousedown',(e)=>{drawing=true; const p=pos(e); ctx.beginPath(); ctx.moveTo(p.x,p.y);});
canvas.addEventListener('mousemove',(e)=>{ if(!drawing) return; const p=pos(e); ctx.lineTo(p.x,p.y); ctx.stroke();});
canvas.addEventListener('mouseup',()=>{drawing=false; state.sigData=canvas.toDataURL(); renderDocument();});
canvas.addEventListener('mouseleave',()=>{drawing=false;});
canvas.addEventListener('touchstart',(e)=>{e.preventDefault(); drawing=true; const p=pos(e); ctx.beginPath(); ctx.moveTo(p.x,p.y);});
canvas.addEventListener('touchmove',(e)=>{e.preventDefault(); if(!drawing) return; const p=pos(e); ctx.lineTo(p.x,p.y); ctx.stroke();});
canvas.addEventListener('touchend',()=>{drawing=false; state.sigData=canvas.toDataURL(); renderDocument();});
document.getElementById('clearSigBtn').addEventListener('click',()=>{ ctx.clearRect(0,0,canvas.width,canvas.height); state.sigData=''; renderDocument(); });
document.getElementById('useSig').addEventListener('change',(e)=>{ state.useSig=e.target.checked; document.getElementById('sigPadWrap').style.display=state.useSig?'block':'none'; if(!state.useSig){ ctx.clearRect(0,0,canvas.width,canvas.height); state.sigData=''; } renderDocument(); });

// View modes & zoom
let zoom=1;
function setView(mode){ const app=document.getElementById('app'); app.classList.remove('view-form','view-preview'); if(mode==='form') app.classList.add('view-form'); if(mode==='preview') app.classList.add('view-preview'); document.getElementById('viewSplit').classList.toggle('active',mode==='split'); document.getElementById('viewForm').classList.toggle('active',mode==='form'); document.getElementById('viewPreview').classList.toggle('active',mode==='preview'); }
document.getElementById('viewSplit').addEventListener('click',()=>setView('split'));
document.getElementById('viewForm').addEventListener('click',()=>setView('form'));
document.getElementById('viewPreview').addEventListener('click',()=>setView('preview'));
function applyZoom(){ document.getElementById('zoomWrap').style.transform=`scale(${zoom})`; document.getElementById('zoomLabel').textContent=Math.round(zoom*100)+'%'; }
document.getElementById('zoomOut').addEventListener('click',()=>{ zoom=Math.max(0.7,zoom-0.1); applyZoom(); });
document.getElementById('zoomIn').addEventListener('click',()=>{ zoom=Math.min(1.3,zoom+0.1); applyZoom(); });

// Save/reset
document.getElementById('saveBtn').addEventListener('click',async()=>{
  const btn=document.getElementById('saveBtn'); const status=document.getElementById('saveStatus'); const T=I18N[state.lang];
  btn.disabled=true; status.textContent='...'; status.style.color='#475569';
  const payload={ month:state.month,year:state.year,name:state.name,nric:state.nric,dept:state.dept,jobTitle:state.jobTitle,contract:state.contract,wage:state.wage,tasks:state.tasks,achievement:state.achievement,startDate:state.startDate,endDate:state.endDate,activeDays:state.activeDays,totalDays:state.totalDays,finalPay:parseFloat(finalPay().toFixed(2)),prepBy:state.prepBy,prepPosition:state.prepPosition,prepMobile:state.prepMobile,prepDate:state.prepDate,language:state.lang,createdAt:new Date().toISOString(),id:Date.now() };
  try{ const reports=loadHistoryFromStorage(); reports.push(payload); saveHistoryToStorage(reports); renderHistory(reports); status.textContent=T.saveOk; status.style.color='#16a34a'; }catch(err){ status.textContent=T.saveErr; status.style.color='#dc2626'; } finally{ btn.disabled=false; }
});
function resetForm(){ const T=I18N[state.lang]; if(!confirm(T.btnResetConfirm)) return;
  state.name='';state.nric='';state.dept='';state.contract='';state.wage=0;state.startDate='';state.endDate='';state.activeDays=0;state.totalDays=30;state.achievement='';state.prepBy='';state.prepPosition='';state.prepMobile='';state.prepDate='';state.tasks=[{task:'',target:''}];state.useSig=false;state.sigData='';
  ['pName','pNric','pDept','pContract','pWage','startDate','endDate','totalDays','achievementInput','prepBy','prepPosition','prepMobile','prepDate'].forEach(id=>{const el=document.getElementById(id); if(el) el.value='';});
  document.getElementById('totalDays').value=30; document.getElementById('useSig').checked=false; document.getElementById('sigPadWrap').style.display='none'; ctx.clearRect(0,0,canvas.width,canvas.height);
  renderFormTasks(); applyTranslations(); renderDocument();
}
document.getElementById('btn-reset-form').addEventListener('click',resetForm);

async function downloadReportPDF(){
  const btn=document.getElementById('btn-download-pdf'); const sheet=document.getElementById('sheet'); const T=I18N[state.lang];
  // validation
  const missing=[];
  if(!state.name) missing.push(T.fName);
  if(!state.nric) missing.push(T.fNric);
  if(!(Number(state.wage)>0)) missing.push(T.fWage);
  if(!state.startDate||!state.endDate) missing.push(T.lblStartDate+'/'+T.lblEndDate);
  if(missing.length){ if(!confirm(T.validationMissing+'\n- '+missing.join('\n- ')+'\n'+T.validationContinue)) return; }
  const originalLabel=T.btnDownloadPdf;
  btn.disabled=true; btn.textContent=T.btnDownloadPdfLoading;
  sheet.classList.add('export-capture');
  const prevZoom=zoom; zoom=1; applyZoom();
  const namePart=(state.name||'Anonymous').trim().replace(/\s+/g,'_')||'Anonymous';
  const monthPart=T.monthNames[state.month]||''; const yearPart=state.year||'';
  const filename=`Laporan_MySTEP_${namePart}_${monthPart}_${yearPart}.pdf`;
  const options={ margin:[10,12,10,12], filename, image:{type:'jpeg',quality:0.98}, html2canvas:{scale:2,useCORS:true,logging:false}, jsPDF:{unit:'mm',format:'a4',orientation:'landscape'}, pagebreak:{mode:['css','legacy']} };
  try{ await html2pdf().set(options).from(sheet).save(); }catch(err){ console.error(err); } finally{
    sheet.classList.remove('export-capture'); btn.disabled=false; btn.textContent=originalLabel; zoom=prevZoom; applyZoom();
  }
}
document.getElementById('btn-download-pdf').addEventListener('click',downloadReportPDF);

document.getElementById('refreshHistory').addEventListener('click',()=>renderHistory(loadHistoryFromStorage()));
function renderHistory(reports){ const log=document.getElementById('historyLog'); if(!reports||reports.length===0){ log.innerHTML='<div class="text-center text-gray-400 text-sm py-8">No saved reports yet.</div>'; return;} const sorted=[...reports].sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0)); log.innerHTML=sorted.map(r=>`<div class="border border-gray-200 rounded-lg p-4 bg-white hover:shadow-md transition"><div class="flex justify-between items-start mb-2"><div><div class="font-semibold text-gray-900 text-sm">${esc(r.name||'-')}</div><div class="text-xs text-gray-500">${esc(r.jobTitle||'')}</div></div><div class="text-right"><div class="text-xs font-mono text-gray-400">#${r.id}</div><div class="text-xs text-gray-400">${new Date(r.createdAt).toLocaleDateString()}</div></div></div></div>`).join(''); }

buildMonthSelect(); renderFormTasks(); applyTranslations(); renderDocument(); renderHistory(loadHistoryFromStorage()); buildDraftSelect(); applyZoom();
EOF
echo done
});
