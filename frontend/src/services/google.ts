/** Connexion Google (Identity Services). La fenêtre s’ouvre dans le geste du clic. */

export interface ProfilGoogle {
  sub: string;
  email: string;
  prenom: string;
  nom: string;
  nomComplet: string;
  accessToken: string;
}

const CLE_JETON = 'trustfund.google.access_token';

export function jetonGoogle(): string | null {
  try {
    return sessionStorage.getItem(CLE_JETON);
  } catch {
    return null;
  }
}

export function memoriserJetonGoogle(jeton: string | null): void {
  try {
    if (jeton) sessionStorage.setItem(CLE_JETON, jeton);
    else sessionStorage.removeItem(CLE_JETON);
  } catch {
    /* private mode */
  }
}

interface ReponseJeton {
  access_token?: string;
  error?: string;
}

interface ClientJeton {
  requestAccessToken: (config?: { prompt?: string }) => void;
}

interface ErreurPopup {
  type?: string;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (reponse: ReponseJeton) => void;
            error_callback?: (erreur: ErreurPopup) => void;
          }) => ClientJeton;
        };
      };
    };
  }
}

const SCRIPT = 'https://accounts.google.com/gsi/client';

let chargement: Promise<void> | null = null;
let client: ClientJeton | null = null;
let enAttente: { resoudre: (p: ProfilGoogle) => void; rejeter: (e: Error) => void } | null = null;

export function identifiantGoogle(): string {
  return (import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '').trim();
}

export function preparerGoogle(): Promise<void> {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  if (!chargement) {
    chargement = new Promise((resoudre, rejeter) => {
      const script = document.createElement('script');
      script.src = SCRIPT;
      script.async = true;
      script.onload = () => resoudre();
      script.onerror = () => {
        chargement = null;
        rejeter(new Error('Google est injoignable. Vérifiez la connexion, puis réessayez.'));
      };
      document.head.appendChild(script);
    });
  }
  return chargement;
}

function messagePopup(type?: string): string {
  if (type === 'popup_closed') return 'La fenêtre Google a été fermée. Réessayez.';
  if (type === 'popup_failed_to_open') {
    return 'Le navigateur a bloqué la fenêtre Google. Autorisez les fenêtres, puis réessayez.';
  }
  return 'Un problème est survenu. Réessayez.';
}

function messageJeton(erreur?: string): string {
  if (erreur === 'access_denied' || erreur === 'popup_closed_by_user') {
    return 'La fenêtre Google a été fermée. Réessayez.';
  }
  return 'Un problème est survenu. Réessayez.';
}

function terminer(erreur: Error | null, profil?: ProfilGoogle) {
  const attente = enAttente;
  enAttente = null;
  if (!attente) return;
  if (erreur || !profil) attente.rejeter(erreur ?? new Error('Un problème est survenu. Réessayez.'));
  else attente.resoudre(profil);
}

function assurerClient(clientId: string) {
  if (client || !window.google?.accounts?.oauth2) return;
  client = window.google.accounts.oauth2.initTokenClient({
    client_id: clientId,
    scope: 'openid email profile',
    callback: (reponse) => {
      if (reponse.error || !reponse.access_token) {
        terminer(new Error(messageJeton(reponse.error)));
        return;
      }
      void lireProfil(reponse.access_token);
    },
    error_callback: (erreur) => {
      terminer(new Error(messagePopup(erreur.type)));
    },
  });
}

async function lireProfil(jeton: string) {
  try {
    const reponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${jeton}` },
    });
    if (!reponse.ok) throw new Error('profil');
    const data = (await reponse.json()) as {
      sub?: string;
      email?: string;
      given_name?: string;
      family_name?: string;
      name?: string;
    };
    const email = (data.email ?? '').trim();
    const sub = data.sub ?? '';
    if (!sub || !email) {
      terminer(new Error('Google n’a pas fourni d’adresse e-mail. Réessayez.'));
      return;
    }
    let prenom = data.given_name?.trim() ?? '';
    let nom = data.family_name?.trim() ?? '';
    if (!prenom && data.name) {
      const morceaux = data.name.trim().split(/\s+/);
      prenom = morceaux[0] ?? '';
      nom = morceaux.slice(1).join(' ');
    }
    const nomComplet = [prenom, nom].filter(Boolean).join(' ') || data.name || email;
    memoriserJetonGoogle(jeton);
    terminer(null, { sub, email, prenom, nom, nomComplet, accessToken: jeton });
  } catch {
    terminer(new Error('Le profil Google n’a pas pu être lu. Réessayez.'));
  }
}

/** À appeler dans le clic, sans attendre : sinon le navigateur bloque la fenêtre. */
export function lancerGoogle(): Promise<ProfilGoogle> {
  const clientId = identifiantGoogle();
  if (!clientId) {
    return Promise.reject(
      new Error('La connexion Google n’est pas activée. Renseignez VITE_GOOGLE_CLIENT_ID, puis rechargez.'),
    );
  }
  if (!window.google?.accounts?.oauth2) {
    return Promise.reject(new Error('Google n’est pas encore prêt. Réessayez dans un instant.'));
  }
  if (enAttente) {
    return Promise.reject(new Error('Une connexion Google est déjà ouverte.'));
  }
  assurerClient(clientId);
  if (!client) {
    return Promise.reject(new Error('La fenêtre Google n’a pas pu s’ouvrir. Réessayez.'));
  }
  return new Promise((resoudre, rejeter) => {
    enAttente = { resoudre, rejeter };
    try {
      client!.requestAccessToken({ prompt: 'select_account' });
    } catch {
      terminer(new Error('La fenêtre Google n’a pas pu s’ouvrir. Autorisez les fenêtres, puis réessayez.'));
    }
  });
}
