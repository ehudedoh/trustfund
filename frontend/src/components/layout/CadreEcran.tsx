import { Suspense, useEffect, useRef } from 'react';
import type { ComponentType, FocusEvent, KeyboardEvent, MouseEvent, RefObject } from 'react';
import { useNavigate } from 'react-router-dom';
import liens from '../../app/liens-prototype.json';
import { ActionsCtx, trouverAction } from '../../app/actions';
import type { Actions } from '../../app/actions';

const tousLesLiens = liens as Record<string, Record<string, string>>;

/**
 * Ouverture : le logo puis Financer → Tracer → Livrer défilent seuls (~10 s).
 * L'écran Livrer (b-05) reste : c'est là qu'on crée un compte ou qu'on se connecte.
 */
const INTRO_AUTO: Record<string, { vers: string; ms: number }> = {
  '/demarrage/b-01': { vers: '/demarrage/b-02', ms: 2000 },
  '/demarrage/b-02': { vers: '/demarrage/b-03', ms: 2500 },
  '/demarrage/b-03': { vers: '/demarrage/b-04', ms: 2500 },
  '/demarrage/b-04': { vers: '/demarrage/b-05', ms: 3000 },
};

/**
 * Onglets de la barre du bas, identiques sur tous les écrans d'un rôle (liens du prototype Figma).
 * Le « + » central : Bénéficiaire → nouvelle demande (B-19, lien Figma) ; Fournisseur → commande externe (F-34, lien Figma) ;
 * Financier → dossiers à examiner (FI-29) : Figma n'a pas de lien sur ce bouton, c'est l'action principale du financier.
 */
const ONGLETS: Record<string, Record<string, string>> = {
  beneficiaire: { 'Tab · Accueil': '/beneficiaire/b-18', 'Tab · Dossier': '/beneficiaire/b-23', 'Tab · Demander': '/beneficiaire/b-19', 'Tab · Suivi': '/beneficiaire/b-31', 'Tab · Profil': '/beneficiaire/b-41' },
  fournisseur: { 'Tab · Accueil': '/fournisseur/f-20', 'Tab · Commandes': '/fournisseur/f-24', 'Tab · Nouveau': '/fournisseur/f-34', 'Tab · Livraison': '/fournisseur/f-26', 'Tab · Profil': '/fournisseur/f-38' },
  financier: { 'Tab · Accueil': '/financier/fi-18', 'Tab · Transactions': '/financier/fi-19', 'Tab · Nouveau': '/financier/fi-29', 'Tab · Rapports': '/financier/fi-31', 'Tab · Profil': '/financier/fi-30' },
};

/** Boutons d'action (pilule violette ou blanche) : petit indicateur de chargement pendant l'action. */
const BOUTON = '[data-name^="Btn"], [data-name^="PWA v2 / Bouton"]';
/** Ces actions ouvrent l'appareil photo, le téléphone, les SMS ou le partage : le navigateur exige un geste immédiat. */
const SANS_ATTENTE = /photo|caméra|appareil|appel|sms|message|partager|télécharger/i;
const DELAI_ACTION = 700;

function boutonDe(el: HTMLElement, cadre: HTMLElement | null): HTMLElement | null {
  const b = el.closest<HTMLElement>(BOUTON);
  if (!b || !cadre?.contains(b)) return null;
  if (b.getAttribute('aria-disabled') === 'true') return null;
  if (SANS_ATTENTE.test(`${b.textContent ?? ''} ${b.getAttribute('data-name') ?? ''}`)) return null;
  // repère posé autour d'un composant (display: contents) : la pilule est son premier enfant
  return getComputedStyle(b).display === 'contents' ? (b.firstElementChild as HTMLElement | null) : b;
}

function chargement(b: HTMLElement, actif: boolean) {
  if (actif) {
    const fond = getComputedStyle(b).backgroundColor;
    const clair = /rgba?\(255, 255, 255/.test(fond) || fond === 'transparent' || fond === 'rgba(0, 0, 0, 0)';
    b.setAttribute('data-chargement', clair ? 'clair' : 'fonce');
    b.setAttribute('aria-busy', 'true');
    b.setAttribute('aria-disabled', 'true');
  } else {
    b.removeAttribute('data-chargement');
    b.removeAttribute('aria-busy');
    b.removeAttribute('aria-disabled');
  }
}

/** Active les zones cliquables du prototype Figma une fois l'écran affiché. */
function ZonesCliquables({ cadre, liensEcran }: { cadre: RefObject<HTMLDivElement | null>; liensEcran: Record<string, string> }) {
  useEffect(() => {
    const racine = cadre.current;
    if (!racine) return;
    for (const id of Object.keys(liensEcran)) {
      const el: HTMLElement | null = racine.querySelector<HTMLElement>(`[data-node-id="${CSS.escape(id)}"]`);
      if (!el || el.parentElement === racine) continue;
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.style.cursor = 'pointer';
      const nom = el.getAttribute('data-name');
      if (nom && !el.textContent?.trim()) el.setAttribute('aria-label', nom);
    }
  }, [cadre, liensEcran]);
  return null;
}

export function CadreEcran({ chemin, Composant }: { chemin: string; Composant: ComponentType }) {
  const page = useRef<HTMLDivElement>(null);
  const cadre = useRef<HTMLDivElement>(null);
  const actions = useRef<Actions>({});
  const navigate = useNavigate();
  const liensEcran = tousLesLiens[chemin] ?? {};

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [chemin]);

  useEffect(() => {
    const etape = INTRO_AUTO[chemin];
    if (!etape) return;
    const id = window.setTimeout(() => navigate(etape.vers, { replace: true }), etape.ms);
    return () => window.clearTimeout(id);
  }, [chemin, navigate]);

  /* La hauteur visible d'iOS change avec la barre Safari et le clavier. */
  useEffect(() => {
    const el = page.current;
    if (!el) return;
    const sync = () => {
      if (window.innerWidth >= 900) {
        el.style.top = '';
        el.style.height = '';
        return;
      }
      const vv = window.visualViewport;
      const haut = vv?.offsetTop ?? 0;
      const h = vv?.height ?? window.innerHeight;
      el.style.top = haut ? `${Math.round(haut)}px` : '0px';
      el.style.height = `${Math.round(h)}px`;
    };
    sync();
    window.visualViewport?.addEventListener('resize', sync);
    window.visualViewport?.addEventListener('scroll', sync);
    window.addEventListener('resize', sync);
    window.addEventListener('orientationchange', sync);
    return () => {
      window.visualViewport?.removeEventListener('resize', sync);
      window.visualViewport?.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      window.removeEventListener('orientationchange', sync);
    };
  }, []);

  const enCours = useRef(false);
  const role = chemin.split('/')[1];

  function suivre(cible: EventTarget | null): boolean {
    let el = cible as HTMLElement | null;
    if (enCours.current) return true;
    // Les champs de saisie gèrent eux-mêmes leurs clics.
    if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'LABEL' || el.closest?.('label'))) return false;
    while (el && el !== cadre.current) {
      const action = trouverAction(el, actions.current);
      if (action) {
        const b = boutonDe(el, cadre.current);
        if (!b) {
          action();
          return true;
        }
        enCours.current = true;
        chargement(b, true);
        window.setTimeout(() => {
          enCours.current = false;
          chargement(b, false);
          action();
        }, DELAI_ACTION);
        return true;
      }
      const id = el.getAttribute?.('data-node-id');
      if (id && liensEcran[id]) {
        const dest = liensEcran[id];
        if (dest === 'BACK') navigate(-1);
        else navigate(dest);
        return true;
      }
      const onglet = ONGLETS[role]?.[el.getAttribute?.('data-name') ?? ''];
      if (onglet) {
        if (onglet !== chemin) navigate(onglet);
        return true;
      }
      el = el.parentElement;
    }
    return false;
  }

  const onClick = (e: MouseEvent) => {
    if (suivre(e.target)) e.preventDefault();
  };
  const onFocus = (e: FocusEvent) => {
    const t = e.target;
    if (!(t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement)) return;
    window.setTimeout(() => t.scrollIntoView({ block: 'center' }), 280);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ' ') && suivre(e.target)) e.preventDefault();
  };

  return (
    <div ref={page} className="tf-page">
      <div
        ref={cadre}
        className={INTRO_AUTO[chemin] || chemin === '/demarrage/b-05' ? 'tf-cadre tf-intro' : 'tf-cadre'}
        onClick={onClick}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
      >
        <Suspense fallback={null}>
          <ActionsCtx.Provider value={actions}>
            <Composant />
          </ActionsCtx.Provider>
          <ZonesCliquables cadre={cadre} liensEcran={liensEcran} />
        </Suspense>
      </div>
    </div>
  );
}
