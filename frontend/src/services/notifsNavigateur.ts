/** Alerte visible hors de l’écran de l’application, si la personne l’a autorisée. Pas de serveur push. */

export function publierNotification(titre: string, message: string): void {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  try {
    new Notification('TrustFund', { body: `${titre} — ${message}`, lang: 'fr' });
  } catch {
    /* contexte non sécurisé ou notification déjà refusée */
  }
}

export function alertesAutorisees(): boolean {
  return typeof Notification !== 'undefined' && Notification.permission === 'granted';
}

export function alertesADemander(): boolean {
  return typeof Notification !== 'undefined' && Notification.permission === 'default';
}

export function demanderAlertes(): void {
  if (!alertesADemander()) return;
  void Notification.requestPermission();
}
