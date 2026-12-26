/* Запит на бронювання. SITE.api заповнений: запит іде власнику в Telegram.
   SITE.api порожній: показ, запит нікуди не йде. Перед публікацією api обов'язковий.
   Поруч видно, що отримує власник у Telegram.
   BookingRequest({house, from, to, period, nights, guests, extras, total, onBusy, onFree}) */
(() => {
const css = `
#rq{width:min(960px,94vw);max-width:none;max-height:92vh;margin:auto;border-radius:16px;overflow:auto}
#rq[open]{animation:up .22s ease-out}
#rq .two2{display:grid;grid-template-columns:minmax(0,1fr) 340px}
#rq form,#rq .res{padding:24px 26px 26px}
#rq label.t{display:block;font-weight:500;margin-bottom:16px}
#rq input:not([type=radio]),#rq textarea{display:block;width:100%;margin-top:6px;min-height:50px;padding:11px 14px;font:inherit;color:inherit;border:1px solid #aeb7c2;border-radius:10px;background:#fff}
#rq textarea{min-height:76px;resize:vertical}
#rq fieldset{border:0;padding:0;margin:0 0 16px}#rq legend{font-weight:500;padding:0;margin-bottom:8px}
#rq .ch{display:flex;gap:8px;flex-wrap:wrap}#rq .ch label{position:relative;cursor:pointer}#rq .ch input{position:absolute;opacity:0}
#rq .ch span{display:grid;place-items:center;min-height:44px;padding:0 16px;border:1px solid #aeb7c2;border-radius:10px}
#rq .ch input:checked+span{background:#e2efe4;border-color:var(--act);box-shadow:inset 0 0 0 1px var(--act);font-weight:500}#rq .ch input:focus-visible+span{outline:3px solid #2f6fdb;outline-offset:2px}
#rq .btn{width:100%}#rq .err{color:#b3261e;min-height:1.5em;margin:0 0 6px}#rq .err:empty{display:none}
#rq .sum{background:var(--tint);padding:24px}#rq .sum p{color:var(--soft)}#rq .sum b{display:block;font-size:19px;color:var(--ink);margin-bottom:12px}#rq .bk{color:var(--act);font-weight:500;min-height:44px}
#rq .res h3{font-size:22px;margin-bottom:8px}#rq .res ol{padding-left:22px;margin:18px 0}#rq .res li{padding:5px 0}#rq .res p{max-width:34em}#rq .res>.btn{margin-top:20px}#rq .res:only-child{padding-bottom:26px}
#rq .tg{background:#cfdde8;padding:20px 18px 24px;font-size:15px;display:flex;flex-direction:column;gap:8px}
#rq .tg h3{font-size:16px;margin-bottom:6px}#rq .ms1{background:#fff;border-radius:12px 12px 12px 4px;padding:11px 14px;white-space:pre-line;line-height:1.45}
#rq .kb{display:grid;grid-template-columns:1fr 1fr;gap:6px}#rq .kb button{min-height:46px;border-radius:9px;background:#4b7698;color:#fff;font-weight:500;padding:4px 8px}#rq .kb button:hover{background:#3d6483}#rq .kb .wide{grid-column:span 2}
#rq .done{background:#e4f3e6;border-radius:12px;padding:12px 14px}
@media(max-width:720px){#rq{width:100vw;margin:auto 0 0;max-height:94svh;border-radius:16px 16px 0 0}#rq .two2{grid-template-columns:minmax(0,1fr)}#rq form,#rq .res{padding:18px 18px 20px}#rq .sum{grid-row:1;padding:14px 18px}#rq .sum b{margin-bottom:0;font-size:17px}#rq .sum .bk{padding:0}}`;
document.head.append(Object.assign(document.createElement('style'), {textContent: css}));
const dlg = Object.assign(document.createElement('dialog'), {id: 'rq'});
dlg.setAttribute('aria-labelledby', 'rqt');
document.body.append(dlg);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const live = !!SITE.api, owner = !live, saved = {name: '', phone: '', who: '', note: ''};
const head = t => `<div class="hd"><h2 id="rqt" style="font-size:22px">${t}</h2><button class="x" type="button" data-c aria-label="Закрити">×</button></div>`;
let r;
const text = () => `Новий запит: ${r.house}\n\n${r.period}, ${r.nights}\n${r.guests}, ${saved.who.toLowerCase()}${r.extras.length ? '\nТакож цікавить: ' + r.extras.join(', ').toLowerCase() : ''}\nСума на сайті: ${r.total}\n\n${saved.name}, ${saved.phone}${saved.note ? '\n«' + saved.note + '»' : ''}`;

function form() {
  dlg.innerHTML = head('Ваші контакти') + `<div class="two2"><form novalidate>
    <label class="t">Як до вас звертатися<input name="name" autocomplete="name" maxlength="60" value="${esc(saved.name)}"></label>
    <label class="t">Телефон<input name="phone" type="tel" autocomplete="tel" maxlength="24" placeholder="+380" value="${esc(saved.phone)}"></label>
    <fieldset><legend>Хто їде</legend><div class="ch">${['Родина', 'Друзі', 'Пара', 'Колеги'].map(w => `<label><input type="radio" name="who" value="${w}" ${saved.who === w ? 'checked' : ''}><span>${w}</span></label>`).join('')}</div></fieldset>
    <label class="t">Що варто знати Марині<textarea name="note" maxlength="400" placeholder="Діти, пізній заїзд, меню">${esc(saved.note)}</textarea></label>
    <p class="err" role="alert"></p><button class="btn">Надіслати запит</button></form>
    <div class="sum"><p>Дати</p><b>${r.period}</b><p>Гості</p><b>${r.guests}</b><p>Разом за ${r.nights}</p><b>${r.total}</b><button class="bk" type="button" data-back>Змінити дати</button></div></div>`;
  dlg.querySelector('form').onsubmit = send;
  dlg.querySelector('form').oninput = () => { dlg.querySelector('.err').textContent = ''; };
}
async function send(e) {
  e.preventDefault();
  const f = e.target, err = f.querySelector('.err'), btn = f.querySelector('.btn');
  for (const k of ['name', 'phone', 'who', 'note']) saved[k] = (f.elements[k].value || '').trim();
  const bad = !saved.name ? 'Напишіть, як до вас звертатися.' : saved.phone.replace(/\D/g, '').length < 10 ? 'Перевірте номер телефону, не вистачає цифр.' : !saved.who ? 'Оберіть, хто їде.' : '';
  if (bad) { err.textContent = bad; return; }
  if (!live) return result();
  btn.disabled = true; btn.textContent = 'Надсилаємо';
  try {
    const a = await fetch(SITE.api + '/request', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({site: SITE.id, from: r.from, to: r.to, guests: r.count, extras: r.extras, total: r.total, ...saved})});
    if (a.status === 409) { err.textContent = 'Ці дати щойно зайняли. Оберіть інші.'; r.onBusy(r.from, r.to); }
    else if (!a.ok) throw 0; else return result();
  } catch { err.textContent = 'Не вдалося надіслати. Перевірте інтернет і спробуйте ще раз.'; }
  btn.disabled = false; btn.textContent = 'Надіслати запит';
}
function result() {
  dlg.innerHTML = head('Запит надіслано') + `<div class="${owner ? 'two2' : ''}"><div class="res"></div>${!owner ? '' : '<div class="tg"><h3>Так це приходить вам у Telegram</h3><div class="ms1"></div><div class="kb"></div></div>'}</div>`;
  state('new');
}
function state(s) {
  const res = dlg.querySelector('.res'), kb = dlg.querySelector('.kb');
  res.innerHTML = s === 'yes' ? `<h3>${r.period}: дати ваші</h3><p>Дати вже закриті в календарі на сайті. Інші гості їх не оберуть.</p><ol><li>Ви натиснули одну кнопку</li><li>Календар оновився сам</li><li>Відповідь гостю вже написана, лишилося надіслати</li></ol><button class="btn" type="button" data-cal>Подивитися календар</button>`
    : s === 'no' ? `<h3>Дати лишилися вільними</h3><p>Ви самі вирішуєте, кого приймати. Гостю піде ввічлива відповідь, календар не змінився.</p>`
    : `<h3>${esc(saved.name)}, дякуємо!</h3><p>Марина отримала ваш запит на ${r.period} і дасть відповідь на номер ${esc(saved.phone)}. Дати закріпляться за вами після її підтвердження.</p>${owner ? '' : '<button class="btn" type="button" data-c>Добре</button>'}`;
  if (!kb) return;
  dlg.querySelector('.ms1').textContent = text();
  const reply = s === 'yes' ? `Вітаю, ${saved.name}! ${r.period} за вами, ${r.guests}. Зараз напишу деталі оплати.` : `Вітаю, ${saved.name}! На жаль, ${r.period} прийняти не зможемо. Дякую, що написали.`;
  dlg.querySelectorAll('.done').forEach(x => x.remove());
  if (s === 'new') kb.innerHTML = '<button type="button" data-s="yes">Підтвердити</button><button type="button" data-s="no">Відмовити</button>';
  else {
    const d = Object.assign(document.createElement('div'), {className: 'done', textContent: s === 'yes' ? `Підтверджено. ${r.period} закрито на сайті.` : 'Відмовлено. Дати вільні.'}), m = Object.assign(document.createElement('div'), {className: 'ms1 done', textContent: 'Відповідь гостю:\n' + reply});
    kb.before(d, m); kb.innerHTML = `<button type="button" class="wide" data-s="new">${s === 'yes' ? 'Скасувати й відкрити дати' : 'Повернути запит'}</button>`;
  }
}
dlg.addEventListener('click', e => {
  const q = s => e.target.closest(s); let b;
  if (e.target === dlg || q('[data-c]')) dlg.close();
  else if (q('[data-back]')) { dlg.close(); r.onBack(); }
  else if (q('[data-cal]')) { dlg.close(); r.onCalendar(); }
  else if (b = q('[data-s]')) { if (b.dataset.s === 'yes') r.onBusy(r.from, r.to); else r.onFree(r.from, r.to); state(b.dataset.s); }
});
window.BookingRequest = o => { r = o; form(); dlg.showModal(); };
})();
