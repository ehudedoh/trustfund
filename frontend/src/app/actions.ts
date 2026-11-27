import { createContext, useContext, useEffect } from 'react';
import type { MutableRefObject } from 'react';

/**
 * Actions d'un écran : clé = data-node-id Figma, ou « name:<data-name> » (même nom dans les 3 rôles).
 * Une action remplace le lien du prototype Figma pour cette zone.
 */
export type Action = () => void;
export type Actions = Record<string, Action>;

export const ActionsCtx = createContext<MutableRefObject<Actions> | null>(null);

function selecteur(cle: string): string {
  return cle.startsWith('name:')
    ? `[data-name="${CSS.escape(cle.slice(5))}"]`
    : `[data-node-id="${CSS.escape(cle)}"]`;
}

/** Déclare les actions de l'écran (à appeler à chaque rendu). */
export function useActions(actions: Actions): void {
  const ref = useContext(ActionsCtx);
  if (ref) ref.current = actions;
  useEffect(() => {
    for (const cle of Object.keys(actions)) {
      document.querySelectorAll<HTMLElement>(`.tf-cadre ${selecteur(cle)}`).forEach((el) => {
        el.setAttribute('role', 'button');
        el.setAttribute('tabindex', '0');
        el.style.cursor = 'pointer';
      });
    }
  });
}

/** Cherche l'action liée à un élément cliqué (lui-même ou un parent). */
export function trouverAction(el: HTMLElement, actions: Actions): Action | undefined {
  const id = el.getAttribute('data-node-id');
  if (id && actions[id]) return actions[id];
  const nom = el.getAttribute('data-name');
  if (nom && actions[`name:${nom}`]) return actions[`name:${nom}`];
  return undefined;
}
