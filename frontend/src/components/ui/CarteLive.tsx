import { useEffect, useMemo, useRef, useState } from 'react';
import type { PhaseLivraison } from '../../services/vues';
import {
  destinationLivraison,
  lieuVersPoint,
  type LatLng,
  type PositionAfrique,
} from '../../services/localisation';

const TILE = 256;

function monde(lat: number, lng: number, z: number) {
  const n = TILE * 2 ** z;
  const x = ((lng + 180) / 360) * n;
  const s = Math.sin((lat * Math.PI) / 180);
  const y = (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n;
  return { x, y };
}

function courbe(a: LatLng, b: LatLng, n = 32): LatLng[] {
  const dlat = b.lat - a.lat;
  const dlng = b.lng - a.lng;
  const ctrl = {
    lat: (a.lat + b.lat) / 2 + dlng * 0.28,
    lng: (a.lng + b.lng) / 2 - dlat * 0.28,
  };
  const pts: LatLng[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    pts.push({
      lat: u * u * a.lat + 2 * u * t * ctrl.lat + t * t * b.lat,
      lng: u * u * a.lng + 2 * u * t * ctrl.lng + t * t * b.lng,
    });
  }
  return pts;
}

function progression(phase: PhaseLivraison, sec: number) {
  if (phase === 'preparation') return 0.04;
  if (phase === 'a_constater' || phase === 'livree') return 1;
  const avance = 1 - Math.exp(-sec / 14);
  return Math.min(0.92, 0.1 + avance * 0.78 + Math.sin(sec * 1.4) * 0.006);
}

function pointSur(pts: { x: number; y: number }[], t: number) {
  const f = Math.min(0.999, Math.max(0, t)) * (pts.length - 1);
  const i = Math.floor(f);
  const u = f - i;
  const a = pts[i];
  const b = pts[Math.min(pts.length - 1, i + 1)];
  const x = a.x + (b.x - a.x) * u;
  const y = a.y + (b.y - a.y) * u;
  const cap = (Math.atan2(b.x - a.x, -(b.y - a.y)) * 180) / Math.PI;
  return { x, y, cap };
}

function poser(el: HTMLElement | null, p: { x: number; y: number; cap: number }) {
  if (!el) return;
  el.style.visibility = 'visible';
  el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) rotate(${p.cap}deg)`;
}

function IconMoto() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
      <path fill="currentColor" d="M12 1.8c.9 0 1.6.7 1.6 1.6s-.7 1.6-1.6 1.6-1.6-.7-1.6-1.6.7-1.6 1.6-1.6zM8.2 8.2h7.6c.5 0 .8.4.7.9l-.8 3.2h1.1c.6 0 1 .5.9 1.1l-.6 4.4c-.1.7-.7 1.2-1.4 1.2h-.9l.2 2.2c.1.6-.4 1.1-1 1.1h-.2c-.6 0-1.1-.5-1-1.1l.2-2.2h-1.6l.2 2.2c.1.6-.4 1.1-1 1.1h-.2c-.6 0-1.1-.5-1-1.1l.2-2.2h-.9c-.7 0-1.3-.5-1.4-1.2l-.6-4.4c-.1-.6.3-1.1.9-1.1h1.1L7.5 9.1c-.1-.5.2-.9.7-.9z" />
      <circle cx="9.2" cy="18.6" r="1.15" fill="var(--decoupe, white)" />
      <circle cx="14.8" cy="18.6" r="1.15" fill="var(--decoupe, white)" />
    </svg>
  );
}

function IconVoiture() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
      <path fill="currentColor" d="M7.2 3.2h9.6c.5 0 .9.3 1 .8l1.3 4.2h1.1c.6 0 1 .5 1 1.1v6.2c0 .6-.4 1.1-1 1.1h-1.1v1.6c0 .5-.4.9-.9.9h-1.5c-.5 0-.9-.4-.9-.9v-1.6H9.2v1.6c0 .5-.4.9-.9.9H6.8c-.5 0-.9-.4-.9-.9v-1.6H4.8c-.6 0-1-.5-1-1.1V9.3c0-.6.4-1.1 1-1.1h1.1L6.2 4c.1-.5.5-.8 1-.8z" />
      <path fill="var(--decoupe, white)" d="M8.1 5.1h7.8l.9 2.6H7.2L8.1 5.1z" />
      <circle cx="8" cy="13.2" r="1.1" fill="var(--decoupe, white)" />
      <circle cx="16" cy="13.2" r="1.1" fill="var(--decoupe, white)" />
    </svg>
  );
}

function PinCommande() {
  return (
    <svg width="34" height="40" viewBox="0 0 34 40" aria-hidden>
      <path d="M17 39s12.5-11.2 12.5-20.2A12.5 12.5 0 1 0 4.5 18.8C4.5 27.8 17 39 17 39z" fill="#6D28D9" />
      <circle cx="17" cy="17.5" r="6.2" fill="white" />
      <path d="M13.4 16.2h7.2v5.1h-7.2v-5.1z" fill="none" stroke="#6D28D9" strokeWidth="1.3" />
      <path d="M13.4 18h7.2M17 16.2v5.1" stroke="#6D28D9" strokeWidth="1.1" />
    </svg>
  );
}

function Disque({
  actif,
  faible,
  children,
}: {
  actif?: boolean;
  faible?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`flex items-center justify-center rounded-full shadow-[0_6px_14px_rgba(17,24,39,0.28)] ${
        faible ? 'size-[30px] bg-white text-[#111827] opacity-80' : 'size-[40px] bg-[#6D28D9] text-white'
      } ${actif ? 'ring-4 ring-[#6D28D9]/35' : ''}`}
      style={faible ? undefined : { ['--decoupe' as string]: '#6D28D9' }}
    >
      {children}
    </div>
  );
}

type Props = {
  departNom: string;
  arriveeNom: string;
  phase: PhaseLivraison;
  vehicule: 'moto' | 'voiture';
  personne: PositionAfrique;
};

/** Carte réelle (rues de Lomé) avec moto, voiture et colis simulés vers la destination. */
export function CarteLive({ departNom, arriveeNom, phase, vehicule, personne }: Props) {
  const cadre = useRef<HTMLDivElement>(null);
  const principal = useRef<HTMLDivElement>(null);
  const second = useRef<HTMLDivElement>(null);
  const [taille, setTaille] = useState({ w: 340, h: 280 });

  useEffect(() => {
    const el = cadre.current;
    if (!el) return;
    const mesurer = () => {
      const r = el.getBoundingClientRect();
      const w = Math.round(r.width);
      const h = Math.round(r.height);
      if (w < 40 || h < 40) return;
      setTaille((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };
    mesurer();
    const ro = new ResizeObserver(mesurer);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scene = useMemo(() => {
    const depart = lieuVersPoint(departNom);
    let dest = destinationLivraison(arriveeNom, personne);
    const dlat = dest.lat - depart.lat;
    const dlng = dest.lng - depart.lng;
    if (dlat * dlat + dlng * dlng < 1e-7) dest = { lat: dest.lat + 0.006, lng: dest.lng - 0.01 };

    let z = 13;
    for (let essai = 16; essai >= 13; essai--) {
      const gauche = monde(depart.lat, depart.lng, essai);
      const droite = monde(dest.lat, dest.lng, essai);
      z = essai;
      if (
        Math.abs(gauche.x - droite.x) < taille.w * 0.7
        && Math.abs(gauche.y - droite.y) < taille.h * 0.5
      ) break;
    }
    const pa = monde(depart.lat, depart.lng, z);
    const pb = monde(dest.lat, dest.lng, z);
    const cx = (pa.x + pb.x) / 2;
    const cy = (pa.y + pb.y) / 2;
    const originX = cx - taille.w / 2;
    const originY = cy - taille.h * 0.4;
    const versEcran = (p: LatLng) => {
      const m = monde(p.lat, p.lng, z);
      return { x: m.x - originX, y: m.y - originY };
    };
    const route = courbe(depart, dest).map(versEcran);
    const x0 = Math.floor(originX / TILE);
    const y0 = Math.floor(originY / TILE);
    const x1 = Math.floor((originX + taille.w) / TILE);
    const y1 = Math.floor((originY + taille.h) / TILE);
    const tuiles = [];
    for (let x = x0; x <= x1; x++) {
      for (let y = y0; y <= y1; y++) {
        const sous = 'abc'[(x + y) % 3];
        tuiles.push({
          key: `${z}/${x}/${y}`,
          left: x * TILE - originX,
          top: y * TILE - originY,
          url: `https://${sous}.tile.openstreetmap.org/${z}/${x}/${y}.png`,
        });
      }
    }
    const vous = versEcran(personne);
    const pin = versEcran(dest);
    const montrerVous = personne.precis && Math.hypot(vous.x - pin.x, vous.y - pin.y) > 36;
    return {
      tuiles,
      route,
      depart: versEcran(depart),
      pin,
      vous,
      montrerVous,
      trace: route.map((p) => `${p.x},${p.y}`).join(' '),
    };
  }, [arriveeNom, departNom, personne, phase, taille.h, taille.w]);

  useEffect(() => {
    const route = scene.route;
    if (route.length < 2) return;
    let frame = 0;
    const t0 = performance.now();
    const autre = vehicule === 'moto' ? 0.62 : 0.7;
    const tick = (now: number) => {
      const t = progression(phase, (now - t0) / 1000);
      poser(principal.current, pointSur(route, t));
      if (second.current) {
        const visible = phase === 'en_route';
        second.current.style.opacity = visible ? '1' : '0';
        poser(second.current, pointSur(route, Math.max(0.04, t * autre)));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase, scene.route, vehicule]);

  const autre = vehicule === 'moto' ? 'voiture' : 'moto';

  return (
    <div ref={cadre} className="absolute inset-0 overflow-hidden bg-[#E7E2D6]" aria-hidden>
      {scene.tuiles.map((t) => (
        <img
          key={t.key}
          alt=""
          src={t.url}
          width={TILE}
          height={TILE}
          draggable={false}
          className="absolute max-w-none select-none"
          style={{ left: t.left, top: t.top }}
        />
      ))}
      <svg className="absolute inset-0 size-full" viewBox={`0 0 ${taille.w} ${taille.h}`}>
        <polyline points={scene.trace} fill="none" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={scene.trace} fill="none" stroke="#111827" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div
        className="absolute size-[10px] rounded-full bg-[#111827] ring-2 ring-white"
        style={{ left: scene.depart.x, top: scene.depart.y, transform: 'translate(-50%, -50%)' }}
      />
      {(phase === 'preparation' || phase === 'en_route') && (
        <div
          className="absolute"
          style={{ left: scene.pin.x, top: scene.pin.y, transform: 'translate(-50%, -100%)' }}
        >
          <PinCommande />
        </div>
      )}
      {scene.montrerVous && (
        <div
          className="absolute"
          style={{ left: scene.vous.x, top: scene.vous.y, transform: 'translate(-50%, -50%)' }}
        >
          <span className="absolute -inset-2 animate-ping rounded-full bg-[#4285F4]/40" />
          <span className="relative block size-[14px] rounded-full border-2 border-white bg-[#4285F4] shadow" />
        </div>
      )}
      <div ref={second} className="invisible absolute left-0 top-0 will-change-transform">
        <Disque faible>{autre === 'moto' ? <IconMoto /> : <IconVoiture />}</Disque>
      </div>
      <div ref={principal} className="invisible absolute left-0 top-0 will-change-transform">
        <Disque actif={phase === 'en_route'}>
          {vehicule === 'moto' ? <IconMoto /> : <IconVoiture />}
        </Disque>
      </div>
      <p className="absolute bottom-[8px] left-[8px] rounded-full bg-white/85 px-[6px] py-[2px] text-[9px] text-[#78716C]">
        © OpenStreetMap
      </p>
    </div>
  );
}
