import imgIllustrationEtatVide from '../../assets/figma/illustration-etat-vide-7968dbba.svg';

/**
 * État vide : même composition que l'état vide Figma FI-19b (illustration, titre Outfit, phrase, bouton violet),
 * réutilisé sur les accueils quand il n'y a encore rien à afficher (demande de Michel).
 */
export function EtatVide({ titre, texte, bouton, onClick }: { titre: string; texte: string; bouton?: string; onClick?: () => void }) {
  return (
    <div className="bg-[var(--color\/surface,white)] content-stretch flex flex-col gap-[8px] items-center justify-center px-[20px] py-[20px] relative rounded-[24px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.05)] shrink-0 w-full" data-name="État vide">
      <div className="h-[80px] relative shrink-0 w-[103px]">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIllustrationEtatVide} />
      </div>
      <p className="[word-break:break-word] font-logo font-bold lh-auto relative shrink-0 text-[#111827] text-[18px] text-center w-full">{titre}</p>
      <p className="[word-break:break-word] font-sans font-normal lh-auto not-italic relative shrink-0 text-[#6b7280] text-[14px] text-center w-full">{texte}</p>
      {bouton && (
        <div
          className="bg-[var(--role\/primary,#6d28d9)] content-stretch drop-shadow-[0px_4px_5px_var(--role\/shadow-20,rgba(109,40,217,0.2))] flex h-[48px] items-center justify-center mt-[4px] px-[24px] relative rounded-[50px] shrink-0"
          data-name={`Btn · ${bouton}`}
          role="button"
          style={{ cursor: 'pointer' }}
          onClick={onClick}
        >
          <p className="font-sans font-medium lh-auto not-italic text-[16px] text-[color:var(--role\/on-primary,white)] text-center whitespace-nowrap">{bouton}</p>
        </div>
      )}
    </div>
  );
}
