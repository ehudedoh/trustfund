import { useEffect } from 'react';
import type { ComponentType } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CadreEcran } from '../components/layout/CadreEcran';
import { accueilRole, cheminAuth, ecranConnexion } from '../services/flux';
import type { Role } from '../data/types';
import { ecrans, ecransAjoutes } from './ecrans';
import { SessionProvider } from './SessionProvider';
import { useSessionApp } from './sessionContext';

/** Mode « maquette » : affiche la barre d'état iOS et l'indicateur d'accueil exactement comme dans Figma (?maquette=1). */
const parametres = new URLSearchParams(window.location.search);
if (parametres.has('maquette')) sessionStorage.setItem('tf-maquette', parametres.get('maquette') === '0' ? '0' : '1');

function useModeMaquette() {
  useEffect(() => {
    document.documentElement.classList.toggle('tf-maquette', sessionStorage.getItem('tf-maquette') === '1');
  }, []);
}

const espaceRole = /^\/(beneficiaire|fournisseur|financier)\//;

/** Protège les espaces des rôles : connexion obligatoire, et chacun reste dans son rôle. */
function Garde({ chemin, Composant }: { chemin: string; Composant: ComponentType }) {
  const { etat, session } = useSessionApp();
  const m = chemin.match(espaceRole);
  if (m) {
    if (!session?.pinValide) {
      if (etat.comptes.length === 0) return <Navigate to="/demarrage/b-01" replace />;
      const role = session?.role ?? (m[1] as Role);
      return <Navigate to={cheminAuth(role, ecranConnexion[role])} replace />;
    }
    if (m[1] !== session.role) return <Navigate to={accueilRole[session.role]} replace />;
  }
  return <CadreEcran chemin={chemin} Composant={Composant} />;
}

function Depart() {
  const { etat, session } = useSessionApp();
  if (session?.pinValide) return <Navigate to={accueilRole[session.role]} replace />;
  if (etat.comptes.length > 0) {
    const role = session?.role ?? etat.comptes[etat.comptes.length - 1].role;
    return <Navigate to={cheminAuth(role, ecranConnexion[role])} replace />;
  }
  return <Navigate to={ecrans[0].chemin} replace />;
}

export default function App() {
  useModeMaquette();
  return (
    <SessionProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Depart />} />
          {[...ecrans, ...ecransAjoutes].map((e) => (
            <Route key={e.chemin} path={e.chemin} element={<Garde chemin={e.chemin} Composant={e.Composant} />} />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </SessionProvider>
  );
}
