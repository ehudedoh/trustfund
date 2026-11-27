import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';

/**
 * Champ de saisie réel qui prend exactement la place (et les classes) du texte Figma qu'il remplace.
 * Aucun style visuel ajouté : fond, bordure et marges sont neutralisés par .tf-input.
 */
export function Saisie({
  className = '',
  valeur,
  onValeur,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
  valeur: string;
  onValeur: (v: string) => void;
}) {
  return (
    <input
      {...rest}
      className={`${className} tf-input`}
      value={valeur}
      onChange={(e) => onValeur(e.target.value)}
    />
  );
}

/** Zone de texte sur plusieurs lignes, mêmes classes que le texte Figma, hauteur selon le contenu. */
export function SaisieTexte({
  className = '',
  valeur,
  onValeur,
  ...rest
}: Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange'> & {
  valeur: string;
  onValeur: (v: string) => void;
}) {
  return (
    <textarea
      {...rest}
      rows={1}
      className={`${className} tf-input`}
      value={valeur}
      ref={(el) => {
        if (el) {
          el.style.height = '0px';
          el.style.height = `${el.scrollHeight}px`;
        }
      }}
      onChange={(e) => onValeur(e.target.value)}
    />
  );
}
