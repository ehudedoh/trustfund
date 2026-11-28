// B-18 · Accueil · iOS — layout ACCUEIL_INSPIRE (concept) + données réelles.
import { useState, type FormEvent } from 'react';
import imgIcBell from '../../assets/figma/ic-bell-63f39822.svg';
import imgIcFolder from '../../assets/figma/pwa-v2-ic-folder-on-e9818ca2.svg';
import imgIcCamera from '../../assets/figma/pwa-v2-ic-camera-84d73dd5.svg';
import imgIcHouse from '../../assets/figma/ic-house-644ca74e.svg';
import imgIcFolder1 from '../../assets/figma/ic-folder-6fc4b70a.svg';
import imgIcPlus from '../../assets/figma/ic-plus-d6e3ecc2.svg';
import imgIcPath1 from '../../assets/figma/ic-path-6c0e6164.svg';
import imgIcUser from '../../assets/figma/ic-user-1c4bad51.svg';
import { useSessionApp } from '../../app/sessionContext';
import { useActions } from '../../app/actions';
import { useNavigate } from 'react-router-dom';
import { PhotoProfil } from '../../components/ui/PhotoProfil';
import { BadgeNotif, notifsNonLues } from '../../components/ui/BadgeNotif';
import { LogoMarque } from '../../components/ui/LogoMarque';
import { initiales } from '../../services/format';
import {
  chercherCodeAccueil,
  coffreBeneficiaire,
  dossiersAccueilBeneficiaire,
  historiqueCompte,
  suiviLivraisonBeneficiaire,
  type CarteDossierAccueil,
  type PreuveLivraison,
} from '../../services/vues';
import { courantService } from '../../services/courant';
import { EtatVide } from '../../components/ui/EtatVide';
import { WidgetLivraison } from '../../components/ui/WidgetLivraison';
import { Segmented } from '../../components/ui/Segmented';

function PwaV2IndicateurDaccueilIOs({ className }: { className?: string }) {
  return (
    <div className={className || 'content-stretch flex h-[28px] items-center justify-center relative w-[393px]'} data-node-id="86:7" data-name="PWA v2 / Indicateur d’accueil iOS">
      <div className="bg-[rgba(17,24,39,0.4)] h-[5px] relative rounded-[3px] shrink-0 w-[134px]" data-node-id="86:8" data-name="Barre" />
    </div>
  );
}

function IconSend({ className }: { className?: string }) {
  return (
    <svg className={className} width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path d="M2.5 9.1665L18.3333 1.6665L10.8333 17.4998L9.16667 10.8332L2.5 9.1665Z" stroke="currentColor" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconCrown({ className }: { className?: string }) {
  return (
    <svg className={className} width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path d="M1.5 9.5h9L9.2 4.2 6.5 6.5 4.8 3.5 1.5 9.5Z" fill="currentColor" />
      <path d="M1.5 9.5h9v1h-9v-1Z" fill="currentColor" />
    </svg>
  );
}

const TEINTES_AVATAR = [
  { fond: '#C9F4D4', encre: '#166534' },
  { fond: '#E6D9FB', encre: '#5B21B6' },
  { fond: '#FBE7A8', encre: '#92400E' },
  { fond: '#FBCFE0', encre: '#9D174D' },
  { fond: '#F8D4B8', encre: '#9A3412' },
];

function AvatarPile({ items, extras }: { items: CarteDossierAccueil['participants']; extras: number }) {
  const visibles = items.slice(0, 5);
  return (
    <div className="flex items-center" aria-hidden>
      {visibles.map((p, i) => {
        const teinte = TEINTES_AVATAR[i % TEINTES_AVATAR.length];
        return (
          <div
            key={`${p.ini}-${i}`}
            className="relative flex size-[36px] items-center justify-center overflow-hidden rounded-full border-[2.5px] border-white text-[11px] font-bold leading-none"
            style={{
              marginLeft: i === 0 ? 0 : -10,
              zIndex: visibles.length - i,
              background: teinte.fond,
              color: teinte.encre,
              boxShadow: '0 2px 6px rgba(17, 24, 39, 0.1)',
            }}
          >
            <PhotoProfil photoId={p.photoId} />
            {!p.photoId && <span>{p.ini}</span>}
          </div>
        );
      })}
      {extras > 0 && (
        <div
          className="relative flex size-[36px] items-center justify-center rounded-full border-[2.5px] border-white bg-white text-[11px] font-bold leading-none text-[#4b5563]"
          style={{ marginLeft: visibles.length ? -10 : 0, boxShadow: '0 2px 6px rgba(17, 24, 39, 0.1)' }}
        >
          +{extras}
        </div>
      )}
    </div>
  );
}

function CarteDossier({
  carte,
  onOpen,
}: {
  carte: CarteDossierAccueil;
  onOpen: () => void;
}) {
  if (carte.actif) {
    return (
      <button
        type="button"
        onClick={onOpen}
        className="tf-card-dossier flex shrink-0 flex-col gap-[16px] rounded-[28px] bg-[var(--role\/primary,#6d28d9)] p-[16px] text-left shadow-[0px_4px_16px_0px_rgba(109,40,217,0.2)] sm:p-[20px]"
        data-name="Carte dossier actif"
      >
        <div className="flex items-start justify-between gap-[8px]">
          <div className="min-w-0 flex-1">
            <p className="truncate font-logo text-[18px] font-bold text-white">{carte.titre}</p>
            <p className="mt-[2px] truncate text-[12px] text-white/80">{carte.sousTitre}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-[4px] rounded-full bg-white/20 px-[10px] py-[4px] text-[11px] font-semibold text-white">
            <IconCrown className="text-white" />
            {carte.roleLabel}
          </span>
        </div>
        <AvatarPile items={carte.participants} extras={carte.extras} />
        <div className="flex items-center justify-between gap-[8px]">
          <span className="rounded-full bg-white/15 px-[12px] py-[8px] text-[13px] font-bold tabular-nums text-white">
            {carte.montant}
          </span>
          <span className="flex size-[36px] items-center justify-center rounded-full bg-white text-[var(--role\/primary,#6d28d9)]">
            <IconSend />
          </span>
        </div>
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onOpen}
      className="tf-card-dossier flex shrink-0 flex-col gap-[12px] rounded-[28px] bg-[var(--role\/soft,#ede7fb)] p-[16px] text-left"
      data-name="Carte dossier"
    >
      <div>
        <p className="truncate font-logo text-[15px] font-bold text-[color:var(--color\/text,#111827)]">{carte.titre}</p>
        <p className="mt-[2px] truncate text-[11px] text-[color:var(--color\/text-muted,#4b5563)]">{carte.sousTitre}</p>
      </div>
      <span className="w-fit rounded-full bg-white px-[8px] py-[3px] text-[10px] font-semibold text-[var(--role\/primary,#6d28d9)]">
        {carte.roleLabel}
      </span>
      <div className="mt-auto flex items-center justify-between gap-[8px]">
        <AvatarPile items={carte.participants} extras={carte.extras} />
        <span className="text-[12px] font-bold tabular-nums text-[var(--role\/primary-dark,#4c1d95)]">{carte.montant}</span>
      </div>
    </button>
  );
}

export default function B18AccueilIOs() {
  const navigate = useNavigate();
  const { etat, compte } = useSessionApp();
  const ini = initiales(compte?.prenom ?? '', compte?.nom ?? '');
  const nNonLues = notifsNonLues(etat.notifications, compte?.id);
  const { actifs, autres } = compte
    ? dossiersAccueilBeneficiaire(etat, compte)
    : { actifs: [] as CarteDossierAccueil[], autres: [] as CarteDossierAccueil[] };
  const histo = compte ? historiqueCompte(etat, compte.id, 3) : [];
  const livraison = compte ? suiviLivraisonBeneficiaire(etat, compte) : undefined;
  const coffre = compte ? coffreBeneficiaire(etat, compte) : undefined;
  const [code, setCode] = useState('');
  const [onglet, setOnglet] = useState<'livraison' | 'dossiers'>('livraison');

  const ouvrir = (id: string) => {
    courantService.ouvrirDossier(id);
    navigate('/beneficiaire/b-24');
  };

  const ouvrirSuivi = (id: string) => {
    courantService.ouvrirDossier(id);
    navigate('/beneficiaire/b-23');
  };

  const ouvrirConstater = (id: string) => {
    courantService.ouvrirDossier(id);
    navigate('/beneficiaire/b-31');
  };

  const ouvrirPreuve = (cle: PreuveLivraison) => {
    if (livraison) courantService.ouvrirDossier(livraison.dossierId);
    if (cle === 'photo') navigate('/beneficiaire/b-31');
    else if (cle === 'recu') navigate('/beneficiaire/b-42');
    else navigate('/beneficiaire/b-23');
  };

  const soumettreCode = (e?: FormEvent) => {
    e?.preventDefault();
    if (!compte) return;
    const d = chercherCodeAccueil(etat, compte, code);
    if (d) {
      setCode('');
      ouvrir(d.id);
      return;
    }
    navigate('/beneficiaire/b-33');
  };

  useActions({
    '86:929': () => navigate('/beneficiaire/compte/informations'),
    '86:921': () => navigate('/beneficiaire/b-32'),
    '86:946': () => navigate('/beneficiaire/b-19'),
  });

  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-stretch relative size-full min-w-0" data-node-id="86:906" data-name="B-18 · Accueil · iOS">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-full" data-node-id="86:907" data-name="Barre d’état iOS">
        <p className="[word-break:break-word] absolute font-sans font-semibold lh-auto left-[28px] not-italic text-[17px] text-[color:var(--color\/text,#111827)] top-[22px] whitespace-nowrap" data-node-id="I86:907;86:4">
          9:41
        </p>
        <div className="absolute bg-black h-[36px] left-[134px] rounded-[18px] top-[11px] w-[126px]" data-node-id="I86:907;86:5" data-name="Dynamic Island" />
        <p className="[word-break:break-word] absolute font-sans font-medium lh-auto left-[300px] not-italic text-[12px] text-[color:var(--color\/text,#111827)] top-[26px] whitespace-pre" data-node-id="I86:907;86:6">{`5G  ●●●●`}</p>
      </div>

      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-stretch min-h-0 min-w-0 overflow-x-hidden overflow-y-auto pb-[16px] pt-[8px] relative w-full" data-node-id="86:911" data-name="Contenu">
        {/* En-tête : logo charte + cloche + avatar */}
        <div className="flex w-full min-w-0 items-center justify-between px-[20px]" data-node-id="86:912" data-name="En-tête">
          <LogoMarque size={28} />
          <div className="flex items-center gap-[10px]">
            <div className="relative size-[36px]" data-node-id="86:920" data-name="Frame">
              <div
                className="absolute left-0 top-0 flex size-[36px] items-center justify-center overflow-clip rounded-[18px] bg-[var(--color\/surface,white)]"
                data-node-id="86:921"
                data-name="Frame"
              >
                <div className="relative size-[20px] overflow-clip">
                  <img alt="" className="absolute block size-full max-w-none" src={imgIcBell} />
                </div>
              </div>
              <BadgeNotif count={nNonLues} />
            </div>
            <div
              className="relative flex size-[36px] items-center justify-center overflow-clip rounded-full bg-[var(--role\/soft,#ede7fb)]"
              data-node-id="86:929"
              data-name="Frame"
            >
              <PhotoProfil photoId={compte?.photoProfilId} />
              {!compte?.photoProfilId && <span className="text-[12px] font-semibold text-[var(--role\/primary,#6d28d9)]">{ini}</span>}
            </div>
          </div>
        </div>

        {/* Salut + accroche */}
        <div className="flex w-full min-w-0 flex-col gap-[4px] px-[20px]">
          <p className="font-sans text-[14px] font-medium text-[color:var(--color\/text-muted,#4b5563)]">
            Bonjour{compte?.prenom ? `, ${compte.prenom}` : ''}
          </p>
          <p className="font-logo text-[clamp(22px,6.5vw,28px)] font-bold leading-[1.2] text-[color:var(--color\/text,#111827)]">
            {onglet === 'dossiers' ? 'Vos dossiers' : livraison ? 'Suivez en direct' : 'Livraisons'}
          </p>
        </div>

        {/* Segmenté — Michel modele_07 */}
        <div className="w-full px-[20px]">
          <Segmented
            value={onglet}
            onChange={setOnglet}
            options={[
              { id: 'livraison', label: 'Livraison' },
              { id: 'dossiers', label: 'Dossiers' },
            ]}
          />
        </div>

        {/* Champ code */}
        <form onSubmit={soumettreCode} className="w-full px-[20px]" data-name="Champ code dossier">
          <div className="flex h-[52px] items-center gap-[8px] rounded-[50px] bg-[var(--surface\/input,#f2f2f2)] py-[6px] pl-[20px] pr-[6px]">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Code dossier ou fournisseur"
              className="min-w-0 flex-1 bg-transparent font-sans text-[15px] font-medium text-[color:var(--color\/text,#111827)] outline-none placeholder:text-[#9CA3AF]"
              aria-label="Code dossier ou fournisseur"
            />
            <button
              type="submit"
              className="flex size-[40px] shrink-0 items-center justify-center rounded-full bg-[var(--role\/primary,#6d28d9)] text-white shadow-[0px_4px_10px_0px_rgba(109,40,217,0.2)]"
              aria-label="Rechercher"
            >
              <IconSend />
            </button>
          </div>
        </form>

        {/* Widgets mini — Michel modele_12 */}
        <div className="grid w-full grid-cols-2 gap-[10px] px-[20px]" data-name="Widgets mini">
          <button
            type="button"
            onClick={() => setOnglet('dossiers')}
            className="flex min-w-0 flex-col gap-[6px] rounded-[20px] bg-[var(--role\/soft,#ede7fb)] p-[14px] text-left"
          >
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--role\/primary-dark,#4c1d95)]">Coffre</span>
            <span className="truncate font-sans text-[16px] font-extrabold tabular-nums text-[var(--role\/primary-dark,#4c1d95)]">
              {coffre?.montant ?? '0 FCFA'}
            </span>
            <span className="truncate text-[11px] text-[color:var(--color\/text-muted,#4b5563)]">{coffre?.ligne ?? 'Aucun dossier'}</span>
          </button>
          <button
            type="button"
            onClick={() => { setOnglet('livraison'); if (livraison) ouvrirSuivi(livraison.dossierId); }}
            className="flex min-w-0 flex-col gap-[6px] rounded-[20px] bg-white p-[14px] text-left shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]"
          >
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[color:var(--color\/text-muted,#4b5563)]">Statut</span>
            <span className="truncate font-logo text-[16px] font-bold text-[color:var(--color\/text,#111827)]">
              {livraison ? livraison.etapeCourante : 'Aucune'}
            </span>
            <span className="truncate text-[11px] text-[color:var(--color\/text-muted,#4b5563)]">
              {livraison ? livraison.eta : 'Pas de livraison'}
            </span>
          </button>
        </div>

        {/* Pastilles actions — Michel modele_01 */}
        <div className="tf-hscroll gap-[10px]" style={{ scrollSnapType: 'none' }} data-name="Pastilles actions">
          {[
            { label: 'Suivi', go: () => navigate('/beneficiaire/b-23'), icon: imgIcPath1 },
            { label: 'Constater', go: () => navigate('/beneficiaire/b-31'), icon: imgIcFolder },
            { label: 'Preuves', go: () => navigate('/beneficiaire/b-36'), icon: imgIcCamera },
            { label: 'Nouveau', go: () => navigate('/beneficiaire/b-19'), icon: imgIcPlus },
          ].map((a) => (
            <button
              key={a.label}
              type="button"
              onClick={a.go}
              className="flex w-[72px] shrink-0 flex-col items-center gap-[6px]"
            >
              <span className="flex size-[52px] items-center justify-center rounded-[26px] bg-white shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]">
                <img alt="" src={a.icon} className="size-[22px]" />
              </span>
              <span className="text-[11px] font-medium text-[color:var(--color\/text,#111827)]">{a.label}</span>
            </button>
          ))}
        </div>

        {onglet === 'livraison' ? (
          <div className="w-full px-[20px]" data-name="Zone livraison">
            {livraison ? (
              <>
                <div className="mb-[12px] flex items-center justify-between">
                  <p className="font-sans text-[16px] font-semibold text-[color:var(--color\/text,#111827)]">
                    Livraison à Lomé
                  </p>
                  <button
                    type="button"
                    onClick={() => ouvrirSuivi(livraison.dossierId)}
                    className="flex size-[28px] items-center justify-center rounded-full bg-white text-[var(--role\/primary,#6d28d9)] shadow-[0px_2px_8px_0px_rgba(0,0,0,0.06)]"
                    aria-label="Voir le suivi"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                      <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
                <WidgetLivraison
                  suivi={livraison}
                  onSuivre={() => ouvrirSuivi(livraison.dossierId)}
                  onConstater={() => ouvrirConstater(livraison.dossierId)}
                  onPreuve={ouvrirPreuve}
                  onAppeler={
                    livraison.partenaire.telephone
                      ? () => window.open(`tel:${livraison.partenaire.telephone}`, '_self')
                      : undefined
                  }
                  onSms={
                    livraison.partenaire.telephone
                      ? () => window.open(`sms:${livraison.partenaire.telephone}`, '_self')
                      : undefined
                  }
                />
              </>
            ) : (
              <EtatVide
                titre="Aucune livraison en cours"
                texte="La carte et les colis apparaissent dès qu’un dossier part en livraison."
                bouton="Nouvelle demande"
                onClick={() => navigate('/beneficiaire/b-19')}
              />
            )}
          </div>
        ) : (
          <>
            <div className="flex w-full flex-col gap-[12px]">
              <div className="flex items-center justify-between px-[20px]">
                <p className="font-sans text-[16px] font-semibold text-[color:var(--color\/text,#111827)]">Vos dossiers</p>
                <button
                  type="button"
                  className="text-[13px] font-medium text-[var(--role\/primary,#6d28d9)]"
                  onClick={() => navigate('/beneficiaire/b-23')}
                >
                  Voir le suivi
                </button>
              </div>
              {actifs.length === 0 ? (
                <div className="px-[20px]">
                  <EtatVide
                    titre="Aucun dossier pour l’instant"
                    texte="Créez une demande pour démarrer un coffre sécurisé."
                    bouton="Nouvelle demande"
                    onClick={() => navigate('/beneficiaire/b-19')}
                  />
                </div>
              ) : (
                <div className="tf-hscroll pb-[4px]">
                  {actifs.map((c) => (
                    <CarteDossier key={c.id} carte={c} onOpen={() => ouvrir(c.id)} />
                  ))}
                  <button
                    type="button"
                    onClick={() => navigate('/beneficiaire/b-19')}
                    className="flex w-[112px] shrink-0 flex-col items-center justify-center gap-[8px] self-stretch rounded-[28px] border border-dashed border-[var(--color\/border,#e5e7eb)] bg-white/60 text-[var(--role\/primary,#6d28d9)]"
                    data-node-id="86:946"
                    data-name="Frame"
                  >
                    <span className="flex size-[40px] items-center justify-center rounded-full bg-[var(--role\/soft,#ede7fb)]">
                      <img alt="" className="size-[20px]" src={imgIcPlus} />
                    </span>
                    <span className="text-[12px] font-medium">Nouveau</span>
                  </button>
                </div>
              )}
            </div>

            <div className="flex w-full flex-col gap-[12px] px-[20px]">
              <p className="font-sans text-[16px] font-semibold text-[color:var(--color\/text,#111827)]">Autres dossiers</p>
              {autres.length === 0 && histo.length === 0 && (
                <p className="text-[13px] text-[color:var(--color\/text-muted,#4b5563)]">Aucun autre dossier pour le moment.</p>
              )}
              {autres.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => ouvrir(c.id)}
                  className="flex w-full items-center gap-[12px] rounded-[24px] bg-[var(--color\/surface,white)] px-[16px] py-[14px] text-left shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]"
                >
                  <div className="flex size-[44px] shrink-0 items-center justify-center rounded-[14px] bg-[var(--role\/soft,#ede7fb)]">
                    <img alt="" className="size-[20px]" src={imgIcFolder} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-sans text-[14px] font-semibold text-[color:var(--color\/text,#111827)]">{c.titre}</p>
                    <p className="mt-[2px] flex items-center gap-[4px] text-[12px] text-[color:var(--color\/text-muted,#4b5563)]">
                      <img alt="" className="size-[12px] opacity-60" src={imgIcUser} />
                      Membre · {c.sousTitre}
                    </p>
                  </div>
                  <span className="px-[4px] text-[18px] leading-none text-[color:var(--color\/text-muted,#4b5563)]" aria-hidden>
                    ···
                  </span>
                </button>
              ))}
              {autres.length === 0 &&
                histo.map((it) => (
                  <div
                    key={it.id}
                    className="flex w-full items-center gap-[12px] rounded-[24px] bg-[var(--color\/surface,white)] px-[16px] py-[14px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]"
                    data-node-id="86:970"
                    data-name="Ligne · Historique"
                  >
                    <div className="flex size-[44px] shrink-0 items-center justify-center rounded-[14px] bg-[var(--role\/soft,#ede7fb)]">
                      <img alt="" className="size-[20px]" src={imgIcFolder} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium text-[color:var(--color\/text,#111827)]">{it.titre}</p>
                      <p className="truncate text-[12px] text-[color:var(--color\/text-muted,#4b5563)]">{it.detail}</p>
                    </div>
                    {it.montant && (
                      <span className="shrink-0 rounded-full bg-[var(--role\/soft,#ede7fb)] px-[10px] py-[4px] text-[12px] font-bold text-[var(--color\/brand,#6d28d9)]">
                        {it.montant}
                      </span>
                    )}
                  </div>
                ))}
            </div>
          </>
        )}
      </div>

      <div className="content-stretch flex h-[68px] w-full max-w-full items-end justify-center pb-[4px] px-[20px] relative shrink-0" data-node-id="86:988" data-name="PWA v2 / Tab bar iOS">
        <div className="bg-[var(--color\/surface,white)] content-stretch flex h-[64px] w-full max-w-full items-center justify-between overflow-clip px-[10px] relative rounded-[24px] shadow-[0px_8px_24px_0px_rgba(15,10,26,0.08)] shrink-0" data-node-id="I86:988;239:11386" data-name="Pilule nav">
          <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex gap-[6px] h-[40px] items-center justify-center overflow-clip px-[16px] py-[10px] relative rounded-[50px] shrink-0" data-node-id="I86:988;86:11" data-name="Tab · Accueil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I86:988;210:8753" data-name="ic/house">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcHouse} />
            </div>
            <div className="[word-break:break-word] flex flex-col font-sans font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap" data-node-id="I86:988;86:14">
              <p className="lh-auto">Accueil</p>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I86:988;86:15" data-name="Tab · Dossier">
            <div className="relative shrink-0 size-[20px]" data-node-id="I86:988;210:8755" data-name="ic/folder">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcFolder1} />
            </div>
          </div>
          <div className="content-stretch flex flex-col items-center justify-center overflow-clip relative shrink-0 w-[56px]" data-node-id="I86:988;86:19" data-name="Tab · Demander">
            <div className="bg-[var(--role\/primary,#6d28d9)] content-stretch flex items-center justify-center overflow-clip relative rounded-[28px] shrink-0 size-[56px]" data-node-id="I86:988;86:20" data-name="Centre">
              <div className="relative shrink-0 size-[24px]" data-node-id="I86:988;210:8757" data-name="ic/plus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPlus} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I86:988;86:23" data-name="Tab · Suivi">
            <div className="relative shrink-0 size-[20px]" data-node-id="I86:988;210:8759" data-name="ic/path">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcPath1} />
            </div>
          </div>
          <div className="content-stretch flex h-[40px] items-center justify-center overflow-clip relative shrink-0 w-[48px]" data-node-id="I86:988;86:27" data-name="Tab · Profil">
            <div className="relative shrink-0 size-[20px]" data-node-id="I86:988;210:8761" data-name="ic/user">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcUser} />
            </div>
          </div>
        </div>
      </div>
      <PwaV2IndicateurDaccueilIOs className="tf-homeind content-stretch flex h-[28px] w-full items-center justify-center relative shrink-0" />
    </div>
  );
}
