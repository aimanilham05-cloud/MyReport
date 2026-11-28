/* ==========================================================================
   MySTEP Perbadanan Labuan - Application logic
   --------------------------------------------------------------------------
   Responsibilities:
     - Hold all UI state and the bilingual (BM/EN) text dictionary.
     - Render the live A4 document preview from the current state.
     - Manage dynamic task rows, date-range day calculation, and the wage formula.
     - Switch language instantly without losing user input.
     - Save the completed report to browser localStorage.
   ========================================================================== */

/* ==========================================================================
   BILINGUAL DICTIONARY (I18N)
   Every user-facing string lives here under either `bm` or `en`. The active
   language is selected via I18N[state.lang]; t(key) is a shortcut reader.
   ========================================================================== */
const I18N = {
      bm: {
        langSection: 'BAHASA',
        monthYearSection: 'BULAN & TAHUN',
        personnelSection: 'MAKLUMAT PEGAWAI',
        tasksSection: 'TUGASAN',
        achievementSection: 'PENCAPAIAN',
        wageSection: 'UPAH',
        preparedSection: 'DISEDIAKAN OLEH',
        btnSave: 'SIMPAN',
        btnDownloadPdf: 'Muat Turun PDF',
        btnDownloadPdfLoading: 'Menjana PDF...',
        btnReset: 'Set Semula',
        btnResetConfirm: 'Adakah anda pasti mahu mengosongkan semua maklumat borang ini?',
        historySection: 'LAPORAN DISIMPAN',
        btnRefreshHistory: 'Muat Semula',
        lblMonth: 'Bulan',
        lblYear: 'Tahun',
        fName: 'NAMA',
        fNric: 'NO. K/P',
        fDept: 'JABATAN',
        fJobTitle: 'GELARAN TUGAS',
        fContract: 'TEMPOH KONTRAK',
        fWage: 'UPAH BULANAN (RM)',
        fWageDoc: 'UPAH BULANAN',
        lblStartDate: 'Tarikh Mula',
        lblEndDate: 'Tarikh Tamat',
        lblTotalDays: 'Jumlah Hari Dalam Bulan',
        lblTask: 'Tugasan',
        lblTarget: 'Sasaran Output',
        btnAddTask: 'Tambah Tugas',
        btnRemove: 'Padam',
        fPrepBy: 'Disediakan oleh',
        fPosition: 'Jawatan',
        fMobile: 'No. Tel. Bimbit',
        fDate: 'Tarikh',
        monthPrefix: 'BULAN',
        monthNames: ['JANUARI','FEBRUARI','MAC','APRIL','MEI','JUN','JULAI','OGOS','SEPTEMBER','OKTOBER','NOVEMBER','DISEMBER'],
        docTitle: 'BORANG PENILAIAN PENCAPAIAN OUTPUT BAGI PERSONAL MySTEP DI PERBADANAN LABUAN',
        colBill: 'BIL',
        colTasks: 'TUGASAN',
        colTarget: 'SASARAN OUTPUT (KUANTITI/MASA/KUALITI)',
        colAchievement: 'PENCAPAIAN',
        colWage: 'UPAH',
        wageTitle: 'UPAH LAYAK DIBAYAR',
        wageGrossPct: '= 100% x UPAH KASAR',
        wagePctOf: '= 100% x UPAH BULANAN',
        wagePeriod: 'TEMPOH :',
        daysLabel: 'HARI',
        declPerson: 'Saya mengesahkan bahawa segala maklumat yang dikemukakan adalah benar.',
        declChecker: 'Saya mengesahkan bahawa Personel ini telah mencapai / tidak mencapai sasaran output yang ditetapkan',
        sigSign: 'Tandatangan',
        sigVerified: 'Disahkan oleh',
        saveOk: 'Laporan berjaya disimpan.',
        saveErr: 'Gagal menyimpan laporan.'
      },
      en: {
        langSection: 'LANGUAGE',
        monthYearSection: 'MONTH & YEAR',
        personnelSection: 'PERSONNEL DETAILS',
        tasksSection: 'TASKS',
        achievementSection: 'ACHIEVEMENT',
        wageSection: 'WAGE',
        preparedSection: 'PREPARED BY',
        btnSave: 'SAVE',
        btnDownloadPdf: 'Download PDF',
        btnDownloadPdfLoading: 'Generating PDF...',
        btnReset: 'Reset Form',
        btnResetConfirm: 'Are you sure you want to clear all form fields?',
        historySection: 'SAVED REPORTS',
        btnRefreshHistory: 'Refresh',
        lblMonth: 'Month',
        lblYear: 'Year',
        fName: 'NAME',
        fNric: 'NRIC NO.',
        fDept: 'DEPARTMENT',
        fJobTitle: 'JOB TITLE',
        fContract: 'CONTRACT PERIOD',
        fWage: 'MONTHLY WAGE (RM)',
        fWageDoc: 'MONTHLY WAGE',
        lblStartDate: 'Start Date',
        lblEndDate: 'End Date',
        lblTotalDays: 'Total Days in Month',
        lblTask: 'Tasks',
        lblTarget: 'Output Target',
        btnAddTask: 'Add Task',
        btnRemove: 'Remove',
        fPrepBy: 'Prepared by',
        fPosition: 'Position',
        fMobile: 'Mobile No.',
        fDate: 'Date',
        monthPrefix: 'MONTH',
        monthNames: ['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'],
        docTitle: 'OUTPUT ACHIEVEMENT EVALUATION FORM FOR MySTEP PERSONNEL AT PERBADANAN LABUAN',
        colBill: 'NO.',
        colTasks: 'TASKS',
        colTarget: 'OUTPUT TARGET (QUANTITY/TIME/QUALITY)',
        colAchievement: 'ACHIEVEMENT',
        colWage: 'WAGE',
        wageTitle: 'ELIGIBLE WAGE PAYABLE',
        wageGrossPct: '= 100% x GROSS WAGE',
        wagePctOf: '= 100% x MONTHLY WAGE',
        wagePeriod: 'PERIOD :',
        daysLabel: 'DAYS',
        declPerson: 'I hereby certify that all information provided is true and accurate.',
        declChecker: 'I hereby certify that this Personnel has achieved / has not achieved the set output targets',
        sigSign: 'Signature',
        sigVerified: 'Verified by',
        saveOk: 'Report saved successfully.',
        saveErr: 'Failed to save report.'
      }
    };

/* ==========================================================================
   APPLICATION STATE
   Single source of truth for everything shown on the form and document.
   Editing any field updates `state` and re-renders the preview.
   ========================================================================== */
const state = {
      lang: 'bm',                                   // active language: 'bm' or 'en'
      month: new Date().getMonth(),                 // 0-11 selected month index
      year: 2026,                                   // report year
      name: '', nric: '', dept: '',                 // personnel details
      jobTitle: 'PERSONAL MYSTEP',                  // locked job title
      contract: '', wage: 0,                        // contract period + monthly wage
      tasks: [{ task: '', target: '' }],            // dynamic task rows
      achievement: '',                              // merged PENCAPAIAN text
      startDate: '', endDate: '', activeDays: 0,    // wage period dates + derived days
      totalDays: 30,                                // total days in month
      prepBy: '', prepPosition: '', prepMobile: '', prepDate: ''  // prepared-by block
    };

/* Shortcut: read a translated string for the active language. */
function t(key) { return I18N[state.lang][key]; }

/* Browser localStorage key used to persist reports (no backend needed). */
const STORAGE_KEY = 'mystep_labuan_reports';

/* Load saved reports from localStorage (returns [] if none). */
function loadHistoryFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error('Failed to read localStorage:', err);
    return [];
  }
}

/* Save the reports array to localStorage. */
function saveHistoryToStorage(reports) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  } catch (err) {
    console.error('Failed to write to localStorage:', err);
  }
}

/* Render the saved reports list into the history log panel. */
function renderHistory(reports) {
  const log = document.getElementById('historyLog');
  if (!reports || reports.length === 0) {
    log.innerHTML = '<div class="text-center text-gray-400 text-sm py-8">No saved reports yet.</div>';
    return;
  }
  const sorted = [...reports].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  log.innerHTML = sorted.map(r => `
    <div class="border border-gray-200 rounded-lg p-4 bg-white hover:shadow-md transition">
      <div class="flex justify-between items-start mb-2">
        <div>
          <div class="font-semibold text-gray-900 text-sm">${esc(r.name || r.workerName || '-')}</div>
          <div class="text-xs text-gray-500">${esc(r.jobTitle || '')}</div>
          ${r.reportId ? `<div class="text-xs font-mono text-gray-400 mt-1">${esc(r.reportId)}</div>` : ''}
        </div>
        <div class="text-right">
          <div class="text-xs font-mono text-gray-400">#${r.id}</div>
          <div class="text-xs text-gray-400">${new Date(r.createdAt).toLocaleDateString()}</div>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2 text-xs mb-2">
        <div class="bg-gray-50 rounded p-2"><span class="font-bold text-gray-600">Hours:</span> ${r.hoursWorked}</div>
        <div class="bg-gray-50 rounded p-2"><span class="font-bold text-gray-600">Wage:</span> RM ${fmtMoney(r.wage)}</div>
      </div>
    </div>
  `).join('');
}

/* ==========================================================================
   HELPER UTILITIES
   Small pure functions used across rendering and calculations.
   ========================================================================== */

/* Escape HTML special characters so user text is safe to inject. */
function esc(s) {
      if (s === null || s === undefined) return '';
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
/* Convert a yyyy-mm-dd date string to dd/mm/yyyy (empty if not set). */
function fmtDate(d) {
      if (!d) return '';
      const parts = String(d).split('-');
      if (parts.length !== 3) return d;
      return parts[2] + '/' + parts[1] + '/' + parts[0];
    }
/* Format a number as money with thousands separators and 2 decimals (e.g. 1,000.00). */
function fmtMoney(n) {
      const v = Number(n);
      const safe = isFinite(v) ? v : 0;
      return safe.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
/* ==========================================================================
   DATE-RANGE DAY CALCULATOR
   Returns the inclusive number of days between startDate and endDate:
   floor((end - start) / oneDay) + 1. Returns 0 if dates are missing or
   the end date is before the start date.
   ========================================================================== */
function calcDays() {
      if (!state.startDate || !state.endDate) return 0;
      const s = new Date(state.startDate);
      const e = new Date(state.endDate);
      if (isNaN(s.getTime()) || isNaN(e.getTime()) || e < s) return 0;
      return Math.floor((e - s) / (1000 * 60 * 60 * 24)) + 1;
    }
/* ==========================================================================
   WAGE CALCULATION FORMULA
   Eligible pay = monthly wage x active days / total days in month.
   Guards against a zero/blank total to avoid division by zero.
   ========================================================================== */
function finalPay() {
      const w = Number(state.wage) || 0;
      const a = Number(state.activeDays) || 0;
      const total = Number(state.totalDays) || 0;
      return total > 0 ? (w * a / total) : 0;
    }

/* ==========================================================================
   MONTH DROPDOWN
   (Re)builds the month <select> options in the active language and restores
   the currently selected month. Called on load and on every language switch.
   ========================================================================== */
function buildMonthSelect() {
      const sel = document.getElementById('monthSelect');
      const T = I18N[state.lang];
      sel.innerHTML = '';
      T.monthNames.forEach((name, i) => {
        const opt = document.createElement('option');
        opt.value = i;
        opt.textContent = name;
        sel.appendChild(opt);
      });
      sel.value = state.month;
    }

/* ==========================================================================
   DYNAMIC TASK ROW MANAGEMENT
   Renders one editable card per task in state.tasks. Each card has a TUGASAN
   textarea, a SASARAN OUTPUT textarea, and a remove button. Row numbers (BIL)
   are generated from array order during document render, not stored here.
   ========================================================================== */
function renderFormTasks() {
      const wrap = document.getElementById('formTasks');
      if (state.tasks.length === 0) state.tasks.push({ task: '', target: '' });
      wrap.innerHTML = state.tasks.map((tk, i) => `
        <div class="form-task-row">
          <div class="ft-fields">
            <div class="field">
              <label data-i18n="lblTask">Tugasan</label>
              <textarea rows="3" class="task-input" data-idx="${i}" data-key="task">${esc(tk.task)}</textarea>
            </div>
            <div class="field">
              <label data-i18n="lblTarget">Sasaran Output</label>
              <textarea rows="3" class="target-input" data-idx="${i}" data-key="target">${esc(tk.target)}</textarea>
            </div>
          </div>
          <button type="button" class="btn-remove" data-idx="${i}" data-i18n="btnRemove">Padam</button>
        </div>
      `).join('');
      applyTranslations();
    }

/* ==========================================================================
   BILINGUAL TRANSLATION ENGINE
   Walks every element carrying a data-i18n attribute and replaces its text
   with the active-language string. Also highlights the active language button.
   Because it only touches text nodes (never input values), switching language
   never erases user-entered text, dates, or numbers.
   ========================================================================== */
function applyTranslations() {
      const T = I18N[state.lang];
      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (T[key] !== undefined) el.textContent = T[key];
      });
      document.getElementById('langBM').classList.toggle('active', state.lang === 'bm');
      document.getElementById('langEN').classList.toggle('active', state.lang === 'en');
    }

/* ==========================================================================
   WAGE FORMULA BLOCK (inside the merged UPAH cell)
   Builds the official multi-line wage formula text, including the TEMPOH/
   PERIOD date range and the final prorated payment.
   ========================================================================== */
function wageCellHTML(T, wageStr, active, total, start, end, fp, days) {
      return `
        <div class="wage-box">
          <div class="wage-title">${T.wageTitle}</div>
          <div>${T.wageGrossPct}</div>
          <div>${T.wagePctOf}</div>
          <div>= RM ${wageStr}</div>
          <div class="wage-period">${T.wagePeriod}</div>
          <div>${start} – ${end} (${active} ${days})</div>
          <div class="wage-frac">
            <div class="wage-num">= RM ${wageStr} x ${active} ${days}</div>
            <div class="wage-den">${total} ${days}</div>
          </div>
          <div class="wage-final">= RM ${fp}</div>
        </div>
      `;
    }

/* ==========================================================================
   DOCUMENT RENDER
   Rebuilds the entire A4 preview sheet from `state`. Called on every input,
   date change, task add/remove, and language switch. The evaluation table
   merges (rowspans) the PENCAPAIAN and UPAH cells across all task rows.
   ========================================================================== */
function renderDocument() {
      const sheet = document.getElementById('sheet');
      const T = I18N[state.lang];
      const monthName = T.monthNames[state.month] || '';
      const subtitle = T.monthPrefix + ' : ' + monthName + ' ' + state.year;

      const wageStr = fmtMoney(state.wage);
      const active = Number(state.activeDays) || 0;
      const total = Number(state.totalDays) || 0;
      const start = fmtDate(state.startDate);
      const end = fmtDate(state.endDate);
      const fp = fmtMoney(finalPay());
      const days = T.daysLabel;

      const n = state.tasks.length;
      let rows = '';
      state.tasks.forEach((tk, i) => {
        rows += `<tr>
          <td class="col-bil">${i + 1}</td>
          <td class="col-tugas">${esc(tk.task)}</td>
          <td class="col-sasaran">${esc(tk.target)}</td>`;
        if (i === 0) {
          rows += `<td class="col-pencapaian" rowspan="${n}">${esc(state.achievement).replace(/\n/g, '<br>') || '&nbsp;'}</td>
          <td class="col-upah" rowspan="${n}">${wageCellHTML(T, wageStr, active, total, start, end, fp, days)}</td>`;
        }
        rows += `</tr>`;
      });

      sheet.innerHTML = `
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

        <table class="eval-table">
          <thead>
            <tr>
              <th class="col-bil">${T.colBill}</th>
              <th class="col-tugas">${T.colTasks}</th>
              <th class="col-sasaran">${T.colTarget}</th>
              <th class="col-pencapaian">${T.colAchievement}</th>
              <th class="col-upah">${T.colWage}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>

        <div class="signatures">
          <div class="sig-col">
            <div class="sig-decl">${T.declPerson}</div>
            <table class="sig-table">
              <tr><td class="sig-label">${T.sigSign}</td><td class="sig-colon">:</td><td class="sig-val sig-space">&nbsp;</td></tr>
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
        </div>
      `;
    }

/* ==========================================================================
   FIELD BINDING & EVENT LISTENERS
   ========================================================================== */

/* Generic binder: keeps a form field and its state key in sync, then re-renders. */
function setupField(id, key, isNumber) {
      const el = document.getElementById(id);
      const handler = () => {
        state[key] = isNumber ? (parseFloat(el.value) || 0) : el.value;
        renderDocument();
      };
      el.addEventListener('input', handler);
      el.addEventListener('change', handler);
    }

/* Bind each simple personnel/prepared field to its state key. */
setupField('pName', 'name');
    setupField('pNric', 'nric');
    setupField('pDept', 'dept');
    setupField('pContract', 'contract');
    setupField('pWage', 'wage', true);
    setupField('totalDays', 'totalDays', true);

/* Bind the start/end date pickers; recalculate active days on every change. */
['startDate', 'endDate'].forEach(id => {
      const el = document.getElementById(id);
      const handler = () => {
        state[id] = el.value;
        state.activeDays = calcDays();
        renderDocument();
      };
      el.addEventListener('input', handler);
      el.addEventListener('change', handler);
    });

/* Bind the prepared-by / signature block fields. */
setupField('prepBy', 'prepBy');
    setupField('prepPosition', 'prepPosition');
    setupField('prepMobile', 'prepMobile');
    setupField('prepDate', 'prepDate');

/* Live-update the merged PENCAPAIAN text area. */
document.getElementById('achievementInput').addEventListener('input', (e) => {
      state.achievement = e.target.value;
      renderDocument();
    });

/* Month dropdown selection updates the subtitle month. */
document.getElementById('monthSelect').addEventListener('change', (e) => {
      state.month = parseInt(e.target.value, 10);
      renderDocument();
    });

/* Year input updates the subtitle year. */
document.getElementById('yearInput').addEventListener('input', (e) => {
      state.year = e.target.value;
      renderDocument();
    });

/* ---------- Task row events (delegated) ---------- */

/* Typing in a task/target textarea updates the matching state.tasks entry. */
document.getElementById('formTasks').addEventListener('input', (e) => {
      const idx = e.target.getAttribute('data-idx');
      const key = e.target.getAttribute('data-key');
      if (idx === null || key === null) return;
      state.tasks[parseInt(idx, 10)][key] = e.target.value;
      renderDocument();
    });

/* Clicking a remove button deletes that task row (always keeps at least one). */
document.getElementById('formTasks').addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-remove');
      if (!btn) return;
      const idx = parseInt(btn.getAttribute('data-idx'), 10);
      state.tasks.splice(idx, 1);
      if (state.tasks.length === 0) state.tasks.push({ task: '', target: '' });
      renderFormTasks();
      renderDocument();
    });

/* "Tambah Tugas / Add Task" appends a new empty task row. */
document.getElementById('addTaskBtn').addEventListener('click', () => {
      state.tasks.push({ task: '', target: '' });
      renderFormTasks();
      renderDocument();
    });

/* ==========================================================================
   LANGUAGE SWITCHING
   setLang updates the active language, rebuilds localized UI text, and
   re-renders the document. User input in state is preserved untouched.
   ========================================================================== */
document.getElementById('langBM').addEventListener('click', () => setLang('bm'));
    document.getElementById('langEN').addEventListener('click', () => setLang('en'));

function setLang(lang) {
      state.lang = lang;
      buildMonthSelect();
      applyTranslations();
      renderDocument();
    }

/* ==========================================================================
   SAVE HANDLER
   Serializes the full report state to JSON and saves it to browser
   localStorage (key: mystep_labuan_reports). Works without a backend.
   Shows a localized success/error message in the status line.
   ========================================================================== */
document.getElementById('saveBtn').addEventListener('click', async () => {
      const btn = document.getElementById('saveBtn');
      const status = document.getElementById('saveStatus');
      const T = I18N[state.lang];
      btn.disabled = true;
      status.textContent = '...';
      status.style.color = '#475569';

      const payload = {
        month: state.month,
        year: state.year,
        name: state.name,
        nric: state.nric,
        dept: state.dept,
        jobTitle: state.jobTitle,
        contract: state.contract,
        wage: state.wage,
        tasks: state.tasks,
        achievement: state.achievement,
        startDate: state.startDate,
        endDate: state.endDate,
        activeDays: state.activeDays,
        totalDays: state.totalDays,
        finalPay: parseFloat(finalPay().toFixed(2)),
        prepBy: state.prepBy,
        prepPosition: state.prepPosition,
        prepMobile: state.prepMobile,
        prepDate: state.prepDate,
        language: state.lang,
        createdAt: new Date().toISOString(),
        id: Date.now()
      };

      try {
        const reports = loadHistoryFromStorage();
        reports.push(payload);
        saveHistoryToStorage(reports);
        renderHistory(reports);
        status.textContent = T.saveOk;
        status.style.color = '#16a34a';
      } catch (err) {
        status.textContent = T.saveErr;
        status.style.color = '#dc2626';
      } finally {
        btn.disabled = false;
      }
    });

/* ==========================================================================
   RESET FORM HANDLER
   Clears every user-entered field after a confirmation dialog, resets the
   task list to a single empty row, and re-renders the preview. The active
   language and the locked GELARAN TUGAS ("PERSONAL MYSTEP") are preserved.
   ========================================================================== */
function resetForm() {
  const T = I18N[state.lang];

  /* Ask for confirmation so users do not accidentally lose their data. */
  const confirmed = confirm(T.btnResetConfirm);
  if (!confirmed) return;

  /* Reset all scalar fields to their blank/default values. */
  state.name = '';
  state.nric = '';
  state.dept = '';
  state.contract = '';
  state.wage = 0;
  state.startDate = '';
  state.endDate = '';
  state.activeDays = 0;
  state.totalDays = 30;
  state.achievement = '';
  state.prepBy = '';
  state.prepPosition = '';
  state.prepMobile = '';
  state.prepDate = '';
  /* state.jobTitle stays "PERSONAL MYSTEP"; state.lang/month/year are kept. */

  /* Reset the task list back to a single empty row. */
  state.tasks = [{ task: '', target: '' }];

  /* Sync the visible form controls to the cleared state. */
  document.getElementById('pName').value = '';
  document.getElementById('pNric').value = '';
  document.getElementById('pDept').value = '';
  document.getElementById('pContract').value = '';
  document.getElementById('pWage').value = '';
  document.getElementById('startDate').value = '';
  document.getElementById('endDate').value = '';
  document.getElementById('totalDays').value = 30;
  document.getElementById('achievementInput').value = '';
  document.getElementById('prepBy').value = '';
  document.getElementById('prepPosition').value = '';
  document.getElementById('prepMobile').value = '';
  document.getElementById('prepDate').value = '';

  /* Rebuild task rows, re-apply translations, and refresh the preview. */
  renderFormTasks();
  applyTranslations();
  renderDocument();
}

/* Wire the Reset button to its handler. */
document.getElementById('btn-reset-form').addEventListener('click', resetForm);

/* ==========================================================================
   PDF DOWNLOAD HANDLER
   One-click export of ONLY the right-side A4 document sheet (never the side
   panel or controls) using html2pdf.js. Builds a clean, localized filename
   from NAMA, month, and year, shows a loading label while generating, and
   restores the button afterwards.
   ========================================================================== */
async function downloadReportPDF() {
  const btn = document.getElementById('btn-download-pdf');
  const sheet = document.getElementById('sheet');
  const T = I18N[state.lang];
  const originalLabel = T.btnDownloadPdf;

  /* Build a filesystem-safe filename: Laporan_MySTEP_[NAMA]_[BULAN]_[YEAR].pdf
     Spaces in the name are converted to underscores. */
  const namePart = (state.name || 'Anonymous').trim().replace(/\s+/g, '_') || 'Anonymous';
  const monthPart = T.monthNames[state.month] || '';
  const yearPart = state.year || '';
  const filename = `Laporan_MySTEP_${namePart}_${monthPart}_${yearPart}.pdf`;

  /* Show loading state on the button. */
  btn.disabled = true;
  btn.textContent = T.btnDownloadPdfLoading;

  /* Remove the on-screen shadow/background so the captured PDF is clean. */
  sheet.classList.add('export-capture');

  /* html2pdf options: A4 landscape, no clipping, high-fidelity capture.
     pagebreak mode 'css' + 'legacy' lets long reports (2, 3+ pages) break
     cleanly on the thead/tr/.signatures rules defined in style.css. */
  const options = {
    margin: [10, 12, 10, 12],
    filename: filename,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, logging: false },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' },
    pagebreak: { mode: ['css', 'legacy'] }
  };

  try {
    await html2pdf().set(options).from(sheet).save();
  } catch (err) {
    console.error('PDF generation failed:', err);
  } finally {
    /* Always clean up: restore shadow and button label. */
    sheet.classList.remove('export-capture');
    btn.disabled = false;
    btn.textContent = originalLabel;
  }
}

/* Wire the PDF button to its handler. */
document.getElementById('btn-download-pdf').addEventListener('click', downloadReportPDF);

/* Wire the Refresh History button to reload reports from localStorage. */
document.getElementById('refreshHistory').addEventListener('click', () => {
  renderHistory(loadHistoryFromStorage());
});

/* ==========================================================================
   INITIALIZATION
   Populate the month dropdown, build the first task row, apply translations,
   render the initial document preview, and load saved reports from
   localStorage.
   ========================================================================== */
buildMonthSelect();
    renderFormTasks();
    applyTranslations();
    renderDocument();
    renderHistory(loadHistoryFromStorage());