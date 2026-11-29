import logoSymbole from '../../assets/logo-symbole-violet.svg';

/** Logo TrustFund charte — symbole violet, lisible hors cadre Figma / navigateur. */
export function LogoMarque({ size = 28, avecNom = true }: { size?: number; avecNom?: boolean }) {
  return (
    <div className="flex items-center gap-[8px]" data-name="Marque">
      <img
        src={logoSymbole}
        alt=""
        width={size}
        height={size}
        className="shrink-0 object-contain"
        style={{ width: size, height: size }}
      />
      {avecNom && (
        <p className="font-logo text-[16px] font-bold leading-none text-[color:var(--color\/text,#111827)]">
          TrustFund
        </p>
      )}
    </div>
  );
}
