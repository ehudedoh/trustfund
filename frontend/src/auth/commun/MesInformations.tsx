/*
 * Écran ajouté (demande de Michel) : toutes les informations du compte, modifiables.
 * Aucun style nouveau : barre d'état, en-tête, cartes « 100 px », avatar et boutons reprennent
 * mot pour mot les classes Figma de F-21 (cartes), F-20 (avatar 48 px) et B-41 (boutons).
 */
import { useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import imgGroup from '../../assets/figma/group-cc049354.svg';
import imgStore from '../../assets/figma/v2-icon-storefront-563e3ec6.svg';
import imgDossier from '../../assets/figma/pwa-v2-ic-folder-on-e9818ca2.svg';
import imgPin from '../../assets/figma/pwa-v2-ic-pin-8287c7de.svg';
import imgUser from '../../assets/figma/pwa-v2-ic-user-b19d0420.svg';
import imgWallet from '../../assets/figma/pwa-v2-ic-wallet-16aa087f.svg';
import imgLock from '../../assets/figma/ic-lock-a2deb2fe.svg';
import { useActions } from '../../app/actions';
import { useSessionApp } from '../../app/sessionContext';
import { PhotoProfil } from '../../components/ui/PhotoProfil';
import { Saisie } from '../../components/ui/Saisie';
import type { Compte } from '../../data/types';
import { comptesService } from '../../services/comptes';
import { afficherTel, initiales, normaliserTel } from '../../services/format';
import { idbSauver, idbSupprimer, redimensionnerImage } from '../../services/idb';

const ROLES = { beneficiaire: 'Bénéficiaire', fournisseur: 'Fournisseur', financier: 'Financier' } as const;

type Champ = { cle: string; libelle: string; icone: string; aide?: string; lecture?: boolean };

const C_CARTE = String.raw`bg-[var(--color\/surface,white)] content-stretch flex gap-[12px] h-[100px] items-start overflow-clip p-[20px] relative rounded-[var(--radius\/16,16px)] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full`;
const C_LIB = String.raw`font-logo font-bold leading-[21px] relative shrink-0 text-[15px] text-[color:var(--color\/text,#111827)] w-full`;
const C_VAL = String.raw`font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full`;
const C_LIEN = String.raw`font-sans font-medium leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/brand,#6d28d9)] whitespace-nowrap`;

function Carte({ icone, libelle, erreur, children, onClick }: { icone: string; libelle: string; erreur?: boolean; children: ReactNode; onClick?: () => void }) {
  return (
    <div className={C_CARTE} data-name={`Carte · ${libelle}`} onClick={onClick} role={onClick ? 'button' : undefined} style={onClick ? { cursor: 'pointer' } : undefined}>
      <div className="overflow-clip relative shrink-0 size-[22px]">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={icone} />
      </div>
      <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative">
        <p className={C_LIB} data-erreur={erreur ? '1' : undefined}>
          {libelle}
        </p>
        {children}
      </div>
    </div>
  );
}

function formulaire(c: Compte) {
  return {
    prenom: c.prenom,
    nom: c.nom,
    telephone: afficherTel(c.telephone),
    telephonesSecondaires: c.telephonesSecondaires.map(afficherTel).join(', '),
    structure: c.structure,
    structuresSecondaires: c.structuresSecondaires.join(', '),
    ville: c.ville,
    nomFournisseur: c.nomFournisseur ?? '',
    activite: c.activite ?? '',
    zoneIntervention: c.zoneIntervention ?? '',
    compteSolana: c.compteSolana ?? '',
  };
}

export default function MesInformations() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const { compte } = useSessionApp();
  const [f, setF] = useState(() => (compte ? formulaire(compte) : null));
  const [erreurs, setErreurs] = useState<Record<string, boolean>>({});
  const [message, setMessage] = useState(params.get('pin') ? 'Code PIN modifié.' : '');
  const fichier = useRef<HTMLInputElement>(null);
  useActions({});
  if (!compte || !f) return null;

  const champs: Champ[] = [
    { cle: 'prenom', libelle: 'Prénom', icone: imgUser },
    { cle: 'nom', libelle: 'Nom', icone: imgUser },
    { cle: 'telephone', libelle: 'Téléphone principal', icone: imgUser, aide: '+228 90 00 00 00' },
    { cle: 'telephonesSecondaires', libelle: 'Autres numéros', icone: imgUser, aide: 'Séparés par une virgule' },
    { cle: 'structure', libelle: compte.role === 'beneficiaire' ? 'Organisation' : 'Structure', icone: imgStore },
    { cle: 'structuresSecondaires', libelle: 'Autres entités', icone: imgStore, aide: 'Séparées par une virgule' },
    { cle: 'ville', libelle: 'Ville', icone: imgPin },
  ];
  if (compte.role === 'fournisseur')
    champs.push(
      { cle: 'nomFournisseur', libelle: 'Nom du fournisseur', icone: imgStore },
      { cle: 'activite', libelle: 'Activité', icone: imgDossier },
      { cle: 'zoneIntervention', libelle: 'Zone d’intervention', icone: imgPin },
      { cle: 'compteSolana', libelle: 'Compte Solana · facultatif', icone: imgWallet, aide: 'Non renseigné' },
    );

  const maj = (cle: string, v: string) => {
    setF({ ...f, [cle]: v });
    setMessage('');
  };

  function enregistrer() {
    if (!f || !compte) return;
    const tel = normaliserTel(f.telephone);
    const autres = f.telephonesSecondaires.split(',').map((t) => t.trim()).filter(Boolean);
    const autresOk = autres.map((t) => normaliserTel(t));
    const e: Record<string, boolean> = {
      prenom: !f.prenom.trim(),
      nom: !f.nom.trim(),
      telephone: !tel || comptesService.annuaire().some((c) => c.id !== compte.id && c.telephone === tel),
      telephonesSecondaires: autresOk.some((t) => !t),
      structure: !f.structure.trim(),
      ville: !f.ville.trim(),
    };
    setErreurs(e);
    if (Object.values(e).some(Boolean)) {
      setMessage('Vérifiez les champs en rouge.');
      return;
    }
    const patch: Partial<Compte> = {
      prenom: f.prenom.trim(),
      nom: f.nom.trim(),
      telephone: tel!,
      telephonesSecondaires: autresOk as string[],
      structure: f.structure.trim(),
      structuresSecondaires: f.structuresSecondaires.split(',').map((t) => t.trim()).filter(Boolean),
      ville: f.ville.trim(),
    };
    if (compte.role === 'fournisseur') {
      const fiche = (['nomFournisseur', 'activite', 'zoneIntervention', 'compteSolana'] as const).filter(
        (k) => (compte[k] ?? '') !== f[k].trim(),
      );
      for (const k of fiche) patch[k] = f[k].trim() || undefined;
    }
    comptesService.majCompte(compte.id, patch);
    setMessage(
      compte.role === 'fournisseur' && compte.statutInscription === 'valide' && patch.nomFournisseur !== undefined
        ? 'Enregistré. Votre fiche repasse en vérification.'
        : 'Informations enregistrées.',
    );
  }

  async function importerPhoto(file?: File) {
    if (!file || !compte) return;
    const blob = await redimensionnerImage(file, 256);
    const id = `photo-${compte.id}-${Date.now()}`;
    await idbSauver({ id, blob, mime: blob.type, creeLe: new Date().toISOString() });
    if (compte.photoProfilId) await idbSupprimer(compte.photoProfilId);
    comptesService.majCompte(compte.id, { photoProfilId: id });
    setMessage('Photo importée.');
  }

  async function retirerPhoto() {
    if (!compte?.photoProfilId) return;
    await idbSupprimer(compte.photoProfilId);
    comptesService.majCompte(compte.id, { photoProfilId: undefined });
    setMessage('Photo retirée.');
  }

  const erreurMsg = message.startsWith('Vérifiez');
  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-name="Mes informations">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-[393px]" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap">9:41</p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre">{`5G  ●●●●`}</p>
      </div>
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-px overflow-clip pb-[24px] pt-[16px] px-[20px] relative w-full" data-name="Parcours · Mes informations">
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-name="Zone haute · Repères">
          <div className="content-stretch flex gap-[var(--space\/8,8px)] h-[28px] items-center overflow-clip relative shrink-0 w-full" data-name="Marque">
            <div className="overflow-clip relative shrink-0 size-[28px]">
              <div className="absolute left-[-10.22px] size-[48.432px] top-[-10.22px]">
                <div className="absolute inset-[21%]">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] flex-[1_0_0] font-logo font-bold leading-[20px] min-w-px relative text-[14px] text-[color:var(--color\/text,#111827)]">TrustFund</p>
          </div>
          <p className="[word-break:break-word] font-logo font-bold leading-[36px] relative shrink-0 text-[26px] text-[color:var(--color\/text,#111827)] w-full">Mes informations</p>
          <p className="[word-break:break-word] font-sans font-normal leading-[18px] not-italic relative shrink-0 text-[13px] text-[color:var(--color\/text-muted,#4b5563)] w-full" data-erreur={erreurMsg ? '1' : undefined}>
            {message || 'Modifiez vos informations, puis enregistrez.'}
          </p>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-h-px overflow-x-clip overflow-y-auto relative w-full" data-name="Zone centrale · Contenu">
          <div className={C_CARTE} data-name="Carte · Photo de profil">
            <div className="bg-[var(--role\/soft,#ede7fb)] content-stretch flex items-center justify-center overflow-clip relative rounded-[24px] shrink-0 size-[48px]">
              <PhotoProfil photoId={compte.photoProfilId} />
              {!compte.photoProfilId && (
                <p className="[word-break:break-word] font-sans font-semibold lh-auto not-italic relative shrink-0 text-[16px] text-[color:var(--role\/primary,#6d28d9)] text-center whitespace-nowrap">
                  {initiales(compte.prenom, compte.nom)}
                </p>
              )}
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px overflow-clip relative">
              <p className={C_LIB}>Photo de profil</p>
              <div className="flex gap-[16px]">
                <p className={C_LIEN} role="button" style={{ cursor: 'pointer' }} onClick={() => fichier.current?.click()}>
                  {compte.photoProfilId ? 'Changer la photo' : 'Importer une photo'}
                </p>
                {compte.photoProfilId && (
                  <p className={C_LIEN} role="button" style={{ cursor: 'pointer' }} onClick={retirerPhoto}>
                    Retirer la photo
                  </p>
                )}
              </div>
              <input ref={fichier} type="file" accept="image/*" hidden onChange={(e) => importerPhoto(e.target.files?.[0])} />
            </div>
          </div>
          {champs.map((c) => (
            <Carte key={c.cle} icone={c.icone} libelle={c.libelle} erreur={erreurs[c.cle]}>
              <Saisie className={C_VAL} valeur={f[c.cle as keyof typeof f]} onValeur={(v) => maj(c.cle, v)} placeholder={c.aide} aria-label={c.libelle} />
            </Carte>
          ))}
          <Carte icone={imgUser} libelle="Rôle">
            <p className={C_VAL}>{ROLES[compte.role]}</p>
          </Carte>
          <Carte icone={imgLock} libelle="Code PIN" onClick={() => navigate(pathname.replace(/informations$/, 'pin'))}>
            <p className={C_LIEN}>Changer le code PIN</p>
          </Carte>
        </div>
        <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-full" data-name="Zone basse · Actions">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-name="Btn · Enregistrer" role="button" style={{ cursor: 'pointer' }} onClick={enregistrer}>
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap">
              <p className="lh-auto">Enregistrer</p>
            </div>
          </div>
          <div className="bg-[var(--color\/surface,white)] border-[1.5px] border-[var(--color\/border,#e5e7eb)] border-solid content-stretch flex h-[52px] items-center justify-center px-[24px] relative rounded-[50px] shrink-0 w-full" data-name="Btn · Retour" role="button" style={{ cursor: 'pointer' }} onClick={() => navigate(-1)}>
            <div className="[word-break:break-word] flex flex-col font-sans font-medium justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--color\/brand,#6d28d9)] text-center whitespace-nowrap">
              <p className="lh-auto">Retour</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
