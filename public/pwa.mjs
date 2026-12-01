const install = document.getElementById('pwaInstall');
const status = document.getElementById('pwaStatus');
let promptEvent;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault(); promptEvent = event;
  if (!standalone()) install.hidden = false;
});
install.addEventListener('click', async () => {
  if (!promptEvent) return;
  const event = promptEvent; promptEvent = null; install.hidden = true;
  try { await event.prompt(); await event.userChoice; }
  catch { status.textContent = 'Usa il menu del browser per installare l’app.'; }
});
window.addEventListener('appinstalled', () => { install.hidden = true; promptEvent = null; });
if ('serviceWorker' in navigator) {
  const report = () => {status.textContent = (standalone() ? 'App installata. ' : '') + 'Risorse locali pronte per l’uso offline.';};
  const update = () => {status.textContent = 'Aggiornamento pronto: salva il progetto, chiudi tutte le finestre dell’app e riaprila.';};
  navigator.serviceWorker.register('./sw.js', {scope:'./',updateViaCache:'none'}).then(reg => {
    if (reg.waiting) update();
    else if (navigator.serviceWorker.controller) report();
    navigator.serviceWorker.addEventListener('controllerchange', report);
    reg.addEventListener('updatefound', () => {
      const worker = reg.installing;
      if (!worker) return;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) update();
        if (worker.state === 'redundant' && !navigator.serviceWorker.controller) status.textContent = 'Preparazione offline non riuscita. Riprova online.';
      });
    });
    reg.update().catch(()=>{});
  }).catch(() => {status.textContent = 'Modalità offline non disponibile. L’app resta utilizzabile online.';});
} else status.textContent = 'Il browser non supporta la modalità offline dell’app.';
