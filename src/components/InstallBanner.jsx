import { useEffect, useState } from 'react';
const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
export default function InstallBanner({ compact }) {
  const [evt, setEvt] = useState(null);
  const [hidden, setHidden] = useState(standalone() || localStorage.getItem('pwa-dismissed') === '1');
  const [help, setHelp] = useState(false);
  useEffect(() => {
    const h = (e) => { e.preventDefault(); setEvt(e); };
    const done = () => setHidden(true);
    addEventListener('beforeinstallprompt', h); addEventListener('appinstalled', done);
    return () => { removeEventListener('beforeinstallprompt', h); removeEventListener('appinstalled', done); };
  }, []);
  if (hidden || (!evt && !isIos)) return null;
  const install = async () => { if (evt) { evt.prompt(); await evt.userChoice; setEvt(null); setHidden(true); } else setHelp(true); };
  const dismiss = () => { try { localStorage.setItem('pwa-dismissed', '1'); } catch {} setHidden(true); };
  if (compact) return <button className="btn ghost sm" onClick={install} title="Install app">⬇ Install{help && ' — Tap Share, then Add to Home Screen'}</button>;
  return (
    <div className="install"><span>📱 Install the app for a faster, full-screen experience.
      {help && <b> Tap Share, then “Add to Home Screen”.</b>}</span>
      <span><button className="btn sm" onClick={install}>Install</button> <button className="btn ghost sm" onClick={dismiss}>Not now</button></span></div>
  );
}
