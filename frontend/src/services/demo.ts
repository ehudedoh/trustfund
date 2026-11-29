import { pingBackend } from './api';
import { comptesService } from './comptes';
import { dossiersService } from './dossiers';
import { idbVider } from './idb';
import { reinitialiserEtat } from './stockage';

/** Outil de démo — uniquement en DEV, exposé sur window.trustfund */
export function installerOutilDemo(): void {
  if (!import.meta.env.DEV) return;

  const api = {
    validerFournisseur(tel: string) {
      comptesService.validerFournisseur(tel);
      console.info('[TrustFund] fournisseur validé', tel);
    },
    refuserFournisseur(tel: string, motif: string) {
      comptesService.refuserFournisseur(tel, motif);
      console.info('[TrustFund] fournisseur refusé', tel, motif);
    },
    definirScore(dossier: string, tranche: number, score: number) {
      void dossiersService.definirScore(dossier, tranche, score, 'Saisi via outil de démo');
      console.info('[TrustFund] score', dossier, tranche, score);
    },
    definirConversion(
      dossier: string,
      opts: { source: string; taux: number; date: string; tranche?: number },
    ) {
      void dossiersService.definirConversion(dossier, opts.tranche ?? 1, {
        source: opts.source,
        taux: opts.taux,
        date: opts.date,
      });
      console.info('[TrustFund] conversion', dossier, opts);
    },
    traiterLitige(dossier: string, decision: string) {
      void dossiersService.traiterLitige(dossier, decision);
      console.info('[TrustFund] litige traité', dossier, decision);
    },
    async reinitialiser() {
      reinitialiserEtat();
      await idbVider();
      console.info('[TrustFund] données locales effacées');
      location.href = '/demarrage/b-01';
    },
    async pingBackend() {
      const result = await pingBackend();
      console.info('[TrustFund] ping', result);
      return result;
    },
  };

  (window as unknown as { trustfund: typeof api }).trustfund = api;
  console.info(
    '[TrustFund démo] window.trustfund prêt : validerFournisseur, refuserFournisseur, definirScore, definirConversion, traiterLitige, reinitialiser, pingBackend',
  );
}
