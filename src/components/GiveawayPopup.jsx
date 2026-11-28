import { useEffect, useMemo, useState } from "react";
import { CREATIONS, GIVEAWAY } from "../data";
import "./GiveawayPopup.css";

const STORAGE_KEY = "giveaway-popup-seen";

function isActive() {
  if (!GIVEAWAY.active) return false;
  if (GIVEAWAY.until && Date.now() > new Date(GIVEAWAY.until).getTime()) return false;
  return true;
}

function alreadySeen() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function markSeen() {
  try {
    sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {
    /* ignore */
  }
}

function randomFunkoImages(count) {
  const pool = CREATIONS.filter((c) => c.category === "funko").flatMap((c) => c.images || []);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

const instagramIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" />
  </svg>
);

export default function GiveawayPopup() {
  const [open, setOpen] = useState(() => isActive() && !alreadySeen());
  const images = useMemo(() => randomFunkoImages(3), []);

  const close = () => {
    markSeen();
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="giveaway-overlay" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="giveaway-card" role="dialog" aria-modal="true" aria-labelledby="giveaway-title">
        <button className="giveaway-close" aria-label="Chiudi" onClick={close}>
          &times;
        </button>

        <span className="giveaway-badge">🎁 Giveaway</span>
        <h2 id="giveaway-title">Ciao! È in corso un giveaway</h2>
        <p className="giveaway-lead">
          In palio un <strong>Funko Pop personalizzato</strong>, realizzato su misura per te.
        </p>

        {images.length > 0 && (
          <div className="giveaway-images">
            {images.map((src) => (
              <img key={src} src={src} alt="Funko Pop personalizzato" loading="lazy" />
            ))}
          </div>
        )}

        <div className="giveaway-section">
          <h3>Come partecipare</h3>
          <ol>
            <li>Segui il profilo Instagram <strong>@skill3dlab</strong>.</li>
            <li>
              Commenta il post del giveaway con il codice <strong>#numero</strong> che trovi sul tuo biglietto di
              partecipazione.
            </li>
          </ol>
        </div>

        <div className="giveaway-section">
          <h3>Regolamento</h3>
          <ul>
            <li>
              Riservato a chi ha ricevuto il biglietto di partecipazione alla <strong>Milan Games Week</strong>.
            </li>
            <li>Ogni biglietto vale una partecipazione.</li>
            <li>Conserva il biglietto: in caso di smarrimento la partecipazione viene annullata.</li>
            <li>
              Il premio sarà consegnato a <strong>gennaio 2027</strong>.
            </li>
          </ul>
        </div>

        <a className="giveaway-cta" href={GIVEAWAY.link} target="_blank" rel="noopener noreferrer" onClick={markSeen}>
          {instagramIcon}
          Partecipa su Instagram
        </a>
      </div>
    </div>
  );
}
