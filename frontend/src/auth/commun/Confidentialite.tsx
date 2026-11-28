/*
 * Confidentialité — exigences CDC §9.1 (Sécurité et confidentialité).
 */
import { useNavigate } from 'react-router-dom';
import { useActions } from '../../app/actions';
import { LogoMarque } from '../../components/ui/LogoMarque';
import imgShield from '../../assets/figma/v2-icon-shield-check-19ad28cc.svg';

const PARAGRAPHES = [
  {
    titre: 'Rien de personnel sur la blockchain',
    texte:
      'Aucune donnée personnelle ne doit être publiée sur la blockchain. Les noms, numéros de téléphone, photos, résumés d’échanges et contenus des commandes restent hors de la blockchain ; seules les informations strictement nécessaires aux paiements y figurent.',
  },
  {
    titre: 'Accès limité aux acteurs du dossier',
    texte:
      'L’accès aux dossiers est limité aux acteurs concernés et à l’administrateur dans le cadre de ses missions.',
  },
  {
    titre: 'Information sur l’usage des données',
    texte:
      'Les personnes doivent être informées de l’usage fait de leurs données, notamment des photos et des résumés produits par l’IA.',
  },
  {
    titre: 'Conservation et suppression',
    texte:
      'La durée de conservation des données et les modalités de suppression à la demande d’un utilisateur sont à définir, dans le respect de la réglementation applicable.',
  },
  {
    titre: 'Preuves et photos',
    texte:
      'Les photos prises dans l’application restent hors blockchain et sont accessibles uniquement aux acteurs du dossier. Date et heure de capture sont conservées même sans connexion.',
  },
  {
    titre: 'Stockage local',
    texte:
      'Sur cet appareil, les comptes, le PIN haché et l’historique restent dans le navigateur ; les photos sont stockées localement. Aucune donnée personnelle n’est inscrite sur Solana.',
  },
] as const;

export default function Confidentialite() {
  const navigate = useNavigate();
  useActions({});

  return (
    <div className="bg-[var(--role\/page-bg,#f4f0fa)] content-stretch flex flex-col items-start relative size-full" data-name="Confidentialité">
      <div className="tf-statusbar h-[62px] relative shrink-0 w-full" data-name="Barre d’état iOS">
        <p className="absolute left-[28px] top-[22px] font-sans text-[17px] font-semibold text-[color:var(--color\/text,#111827)]">9:41</p>
        <div className="absolute left-[134px] top-[11px] h-[36px] w-[126px] rounded-[18px] bg-black" data-name="Dynamic Island" />
        <p className="absolute left-[300px] top-[26px] font-sans text-[12px] font-medium text-[color:var(--color\/text,#111827)] whitespace-pre">{`5G  ●●●●`}</p>
      </div>

      <div className="flex min-h-0 w-full flex-[1_0_0] flex-col gap-[16px] overflow-x-hidden overflow-y-auto px-[20px] pb-[24px] pt-[16px]">
        <LogoMarque size={28} />

        <div className="flex items-start gap-[12px]">
          <div className="flex size-[44px] shrink-0 items-center justify-center rounded-[14px] bg-[var(--role\/soft,#ede7fb)]">
            <img alt="" src={imgShield} className="size-[22px]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-logo text-[26px] font-bold leading-[32px] text-[color:var(--color\/text,#111827)]">
              Confidentialité
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-[10px]">
          {PARAGRAPHES.map((p) => (
            <article
              key={p.titre}
              className="rounded-[20px] bg-[var(--color\/surface,white)] p-[16px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)]"
            >
              <h2 className="font-logo text-[15px] font-bold leading-[21px] text-[color:var(--color\/text,#111827)]">
                {p.titre}
              </h2>
              <p className="mt-[6px] font-sans text-[13px] font-normal leading-[18px] text-[color:var(--color\/text-muted,#4b5563)]">
                {p.texte}
              </p>
            </article>
          ))}
        </div>

        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex h-[52px] w-full shrink-0 items-center justify-center rounded-[50px] border-[1.5px] border-[var(--color\/border,#e5e7eb)] bg-white text-[16px] font-medium text-[var(--color\/brand,#6d28d9)]"
        >
          Retour
        </button>
      </div>
    </div>
  );
}
