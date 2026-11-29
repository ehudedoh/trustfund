/**
 * SMS de démonstration : aucun vrai SMS n'est envoyé. Le code est toujours 123456
 * (inscription, connexion, PIN oublié, changement de numéro) et il est aussi écrit dans la console.
 * Le code ne dépend d'aucune mémoire de la page : un rechargement, un renvoi ou un second onglet
 * ne peuvent plus le rendre invalide.
 */
export const CODE_SMS_DEMO = '123456';

export const smsService = {
  envoyer(telephone: string): string {
    console.info(`[TrustFund démo] code SMS pour ${telephone} : ${CODE_SMS_DEMO}`);
    return CODE_SMS_DEMO;
  },
  verifier(code: string): boolean {
    return code.replace(/\D/g, '') === CODE_SMS_DEMO;
  },
  dernier(): string {
    return CODE_SMS_DEMO;
  },
};
