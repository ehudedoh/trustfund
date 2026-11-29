/** Contrôle segmenté en pilule — Michel modele_07. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { id: T; label: string }[];
}) {
  return (
    <div role="tablist" className="tf-segmented" data-name="Segmented">
      {options.map((o) => {
        const actif = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="tab"
            aria-selected={actif}
            onPointerDown={(e) => {
              e.stopPropagation();
              onChange(o.id);
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <span className="truncate">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
