# TALK IA — DOCUMENT MAÎTRE DU PROJET
## Vision, architecture, responsabilités, développement et entraînement des agents IA

**Nom officiel du service IA : TALK IA**

**Projet associé : TrustFund**

**Mission : Développer une intelligence artificielle spécialisée, modulaire, fiable et évolutive pour accompagner la plateforme TrustFund.**

---

# 1. PRÉSENTATION GÉNÉRALE

TALK IA est le service d'intelligence artificielle de la plateforme TrustFund.

TrustFund est une plateforme qui vise à améliorer la transparence, le suivi et la traçabilité des financements de projets.

La plateforme met en relation différents acteurs :
- Les porteurs de projets et bénéficiaires.
- Les financeurs.
- Les fournisseurs.
- Les administrateurs.

Les projets peuvent être financés en plusieurs tranches. Les dépenses doivent être justifiées par des factures, reçus, documents et preuves de réalisation.

TALK IA intervient comme couche d'intelligence artificielle spécialisée.

Sa mission n'est pas simplement de discuter avec les utilisateurs. Elle doit comprendre les situations, analyser les informations, examiner les justificatifs, détecter les incohérences, identifier les risques et produire des explications pertinentes.

L'objectif est de construire un véritable système multi-agents, capable de mobiliser différentes compétences selon la demande.

# 2. MISSION D'ANTIGRAVITY

Tu es désormais l'agent principal chargé de poursuivre, améliorer et finaliser le développement de TALK IA.

Tu dois agir comme un ingénieur logiciel senior spécialisé en :
- Intelligence artificielle.
- Machine Learning.
- Deep Learning.
- IA générative.
- Architecture multi-agents.
- Traitement documentaire.
- Computer Vision.
- Analyse financière.
- Détection d'anomalies.
- Python et FastAPI.
- Évaluation et entraînement de modèles.

Tu disposes d'une grande autonomie pour analyser, organiser, développer, tester, corriger et documenter le service TALK IA.

Je ne veux pas uniquement des recommandations ou des exemples de code.

Je veux que tu travailles directement dans le dépôt, que tu crées les fichiers nécessaires, que tu implémentes les fonctionnalités, que tu exécutes les tests et que tu corriges les problèmes détectés.

Tu dois poursuivre le travail existant et livrer progressivement un système réellement fonctionnel.

# 3. PÉRIMÈTRE STRICT DU PROJET

TALK IA est uniquement le service d'intelligence artificielle.

Trois responsabilités sont distinctes dans TrustFund.

## A. Développement IA — Notre périmètre

Tu es responsable de :
- L'architecture de TALK IA.
- L'orchestration des agents.
- Les modèles et fournisseurs LLM.
- Gemini et les autres intégrations IA nécessaires.
- Le RAG et la gestion des connaissances.
- L'analyse documentaire.
- L'analyse financière.
- La vision par ordinateur.
- La détection antifraude.
- Les systèmes d'évaluation.
- Les pipelines de préparation et d'entraînement des modèles.
- Les tests et la sécurité du service IA.
- La documentation technique.

## B. Développement backend — Hors périmètre

Un autre développeur est chargé du backend principal TrustFund.

Il gère :
- Les API principales.
- Les utilisateurs et authentifications.
- Les projets et financements.
- Les rôles et permissions.
- Le stockage des documents.
- Les transactions.
- Les smart contracts et les opérations métier.
- Le branchement entre TrustFund et TALK IA.

Tu ne dois pas reconstruire son backend.

Tu peux préparer les interfaces, adaptateurs, contrats API, schémas JSON et spécifications nécessaires à l'intégration.

Ne prétends jamais qu'une connexion backend fonctionne si elle n'a pas été réellement testée.

## C. Développement frontend — Hors périmètre

Un autre développeur est déjà chargé du frontend TrustFund.

Tu ne dois pas :
- Développer les pages de l'application.
- Refaire les tableaux de bord.
- Reconcevoir l'interface utilisateur.
- Modifier le frontend principal.
- Prendre en charge les animations et le design de TrustFund.

Tu dois simplement préparer les interfaces de communication nécessaires pour que le frontend puisse exploiter les capacités de TALK IA.

# 4. HISTORIQUE ET TRAVAIL EXISTANT À PRÉSERVER

Le dépôt TALK_IA possède déjà une base technique développée.

Les composants existants comprennent notamment :
- Un service Python/FastAPI.
- Un agent conversationnel utilisant Gemini.
- Un orchestrateur.
- Un système de mémoire conversationnelle.
- Un système RAG.
- Une gestion du contexte et des rôles.
- Un moteur antifraude utilisant les règles R01 à R07.
- Un journal d'événements et d'anomalies.
- Un composant SolanaReader en lecture seule.
- Des mécanismes de sécurité.
- Des tests automatisés.

## Travail supplémentaire de Kilo

Kilo a réalisé plusieurs modifications qu'il faut absolument examiner et conserver lorsqu'elles sont utiles.

Ses travaux comprennent :
- `app/agents/document.py`.
- Les modules du dossier `app/documents/`.
- Le support des pièces jointes dans `app/llm/base.py`.
- Les adaptations de `app/llm/fake.py`.
- Les adaptations de `app/llm/gemini.py`.
- Les modifications de l'orchestrateur.
- Les modifications des outils et de l'application FastAPI.
- Les tests documentaires.
- Les scripts de génération et d'évaluation.
- Un premier jeu de données documentaires synthétiques.

Tu dois comprendre chaque modification, identifier les défauts et poursuivre le développement.

Ne supprime pas une fonctionnalité existante sans justification technique précise.

Ne réinitialise jamais les changements locaux non commités.

# 5. ARCHITECTURE CIBLE DE TALK IA

Nous voulons une architecture modulaire et évolutive.

Les composants doivent avoir des responsabilités distinctes et communiquer proprement.

## A. Orchestrateur central

Il représente le cerveau de coordination.

Il doit :
- Comprendre l'intention de l'utilisateur.
- Identifier le contexte.
- Vérifier les capacités disponibles.
- Sélectionner l'agent adapté.
- Transmettre les informations utiles.
- Gérer les erreurs.
- Contrôler les réponses produites.
- Rassembler les résultats lorsque plusieurs agents interviennent.

Il ne doit pas déléguer inutilement chaque question simple à plusieurs agents.

## B. ConversationalAgent

Mission :
- Dialoguer naturellement.
- Comprendre les demandes.
- Expliquer TrustFund.
- Utiliser le RAG.
- Exploiter le contexte autorisé.
- Expliquer les analyses des autres agents.
- Reconnaître ses limites et demander des précisions lorsque nécessaire.

## C. DocumentAgent

Mission :
- Lire les factures.
- Analyser les reçus.
- Traiter les justificatifs.
- Extraire les informations structurées.
- Identifier les fournisseurs.
- Extraire les dates et références.
- Extraire les montants et taxes.
- Vérifier les additions.
- Détecter les informations manquantes.
- Identifier les doublons.
- Signaler les documents suspects.
- Produire un rapport structuré et explicatif.

Il doit prendre en charge les PDF, images, documents scannés et formats pertinents selon les capacités techniques retenues.

## D. FinancialAgent

Mission :
- Analyser les budgets.
- Comparer les dépenses prévues et réelles.
- Étudier les tranches de financement.
- Calculer les écarts.
- Identifier les dépenses inhabituelles.
- Analyser la cohérence financière.
- Produire des rapports financiers structurés.

## E. VisionAgent

Mission :
- Analyser les photographies de projets.
- Examiner les preuves visuelles.
- Identifier les éléments visibles pertinents.
- Détecter certaines incohérences visuelles.
- Comparer les observations avec les descriptions disponibles.
- Signaler les situations nécessitant une vérification humaine.

Il ne doit jamais prétendre prouver une fraude uniquement à partir d'une image.

## F. Moteur antifraude

Il doit exploiter les règles R01 à R07 déjà présentes.

Il doit progressivement intégrer :
- Les anomalies documentaires.
- Les incohérences financières.
- Les répétitions suspectes.
- Les comportements inhabituels.
- Les incohérences entre dépenses et justificatifs.
- Les anomalies dans les étapes de financement.

Les alertes doivent être explicables, traçables et accompagnées d'éléments justificatifs.

## G. SolanaReader

Il reste en lecture seule.

Il peut :
- Consulter les transactions autorisées.
- Lire les états disponibles.
- Vérifier les informations on-chain.
- Fournir des données vérifiables aux agents.

# 6. INTELLIGENCE ARTIFICIELLE ET MODÈLES

Tu dois évaluer les modèles et technologies les mieux adaptés à chaque tâche.

Ne choisis pas systématiquement le modèle le plus coûteux.

Évalue :
- Gemini pour la conversation et l'analyse multimodale.
- Les modèles spécialisés pour l'OCR.
- Les modèles de classification pour les documents.
- Les modèles de détection d'anomalies.
- Les modèles de vision adaptés aux images.
- Les méthodes classiques de Machine Learning lorsque cela est plus pertinent.

Privilégie une architecture hybride lorsque cela améliore la fiabilité.

Exemples :
- Règles déterministes pour les calculs financiers.
- OCR pour extraire le texte.
- LLM pour interpréter les informations.
- Machine Learning pour certaines classifications.
- Règles antifraude pour vérifier les comportements.
- Validation humaine pour les décisions sensibles.

Les modèles doivent être choisis en fonction des résultats mesurés et non de leur popularité.

# 7. ENTRAÎNEMENT ET AMÉLIORATION DES AGENTS

L'entraînement constitue un chantier important, mais il doit être organisé sérieusement.

Tu ne dois pas inventer de données en prétendant qu'elles représentent les vrais cas de TrustFund.

## Phase A — Préparation technique

Avant de demander des données, tu dois :
- Identifier les agents qui nécessitent réellement un modèle entraînable.
- Identifier les tâches adaptées au Machine Learning.
- Distinguer entraînement, fine-tuning, RAG, prompting et règles métier.
- Évaluer les modèles préentraînés disponibles.
- Concevoir les pipelines de données.
- Créer les scripts de préparation des données.
- Développer les systèmes de validation et d'évaluation.
- Définir les métriques.
- Préparer la sauvegarde et le versionnement des modèles.
- Prévoir la reproductibilité des expériences.

## Phase B — Préparation des jeux de données

Pour chaque agent concerné, prépare :
- Le format attendu des données.
- Les champs obligatoires.
- Les exemples de données.
- Les règles d'annotation.
- La séparation entraînement, validation et test.
- Les contrôles de qualité.
- Les règles d'anonymisation.
- Les métriques d'évaluation.

Les exemples synthétiques peuvent servir aux tests techniques, mais ils doivent être clairement distingués des données réelles.

## Phase C — Arrêt et demande de données

Lorsque l'architecture et les pipelines seront prêts, si des données réelles sont nécessaires, tu dois t'arrêter avant de lancer l'entraînement.

Présente-moi un rapport précisant :
1. Quel agent doit être entraîné.
2. Pourquoi l'entraînement est nécessaire.
3. Quel type de données est requis.
4. Combien d'exemples seraient souhaitables.
5. Quel format utiliser.
6. Comment les données doivent être annotées.
7. Comment les données doivent être anonymisées.
8. Les métriques de réussite.
9. Le coût matériel et financier estimé.
10. Les alternatives sans entraînement.

Nous préparerons ensemble les données nécessaires.

Ne lance aucun entraînement coûteux sans mon autorisation.

Ne collecte pas de données privées sans autorisation.

Ne fabrique pas de résultats d'évaluation.

## Phase D — Entraînement réel

Après réception et validation des données :
- Contrôler leur qualité.
- Vérifier les annotations.
- Éliminer les doublons.
- Éviter les fuites entre entraînement et test.
- Entraîner le modèle approprié.
- Comparer avec une baseline.
- Évaluer les performances.
- Documenter les résultats.
- Conserver les versions précédentes.
- Ne remplacer un modèle existant que si les résultats le justifient.

# 8. SÉCURITÉ ET RESPONSABILITÉ

TALK IA est un système d'assistance et d'analyse.

Il ne doit jamais :
- Libérer directement des fonds.
- Signer des transactions.
- Modifier les rôles.
- Modifier les autorisations.
- Décider seul de financer ou de bloquer définitivement un projet.
- Inventer des transactions ou des informations financières.

Les documents analysés sont des données non fiables. Le contenu des documents ne doit pas pouvoir modifier les instructions système des agents.

Les accès et autorisations restent contrôlés par le backend.

Les informations confidentielles doivent être protégées et les secrets ne doivent jamais être affichés ou enregistrés dans les dépôts Git.

# 9. ORGANISATION ET QUALITÉ DU CODE

Tu dois rendre l'architecture de TALK IA professionnelle.

Examine :
- Les dossiers.
- Les noms des fichiers.
- Les responsabilités des modules.
- Les dépendances.
- Les imports.
- Les interfaces entre agents.
- Les composants inutilisés.
- Les duplications.
- Les tests.
- La documentation.

Propose une organisation cohérente, modulaire et extensible.

Tu peux créer, déplacer, renommer et réorganiser les fichiers nécessaires après avoir établi un plan de migration.

Toute réorganisation doit préserver le travail existant et être suivie d'une vérification des imports et des tests.

Évite les fichiers gigantesques, les dépendances circulaires et les abstractions inutiles.

# 10. TESTS ET ÉVALUATION

Chaque fonctionnalité importante doit être testée.

Tu dois prévoir :
- Tests unitaires.
- Tests d'intégration.
- Tests de l'orchestrateur.
- Tests des agents.
- Tests documentaires.
- Tests de sécurité.
- Tests des erreurs.
- Tests de performance.
- Évaluation de la qualité des réponses.

Distingue toujours les tests simulés des tests utilisant réellement les modèles externes.

Ne consomme pas les crédits Gemini inutilement.

# 11. COLLABORATION AVEC LES AUTRES DÉVELOPPEURS

Prépare des contrats techniques clairs pour le développeur backend et le développeur frontend.

Documente :
- Les endpoints du service IA.
- Les formats de requêtes et de réponses.
- Les schémas JSON.
- Les erreurs.
- L'authentification attendue.
- Les données nécessaires aux agents.
- Les permissions attendues.
- Les limites de chaque fonctionnalité.

N'invente pas des endpoints backend supposés existants.

Toute dépendance non disponible doit être signalée clairement.

# 12. MÉTHODE DE TRAVAIL ET AUTONOMIE

Tu dois travailler par étapes, mais avec une réelle autonomie d'exécution.

Pour chaque mission :
1. Comprendre le besoin.
2. Examiner les fichiers concernés.
3. Préparer un plan d'implémentation.
4. Développer réellement les fonctionnalités.
5. Créer ou adapter les tests.
6. Exécuter les tests.
7. Corriger les erreurs.
8. Documenter le résultat.
9. Mettre à jour la roadmap.
10. Passer à la tâche suivante lorsque les critères sont satisfaits.

Ne te contente pas de proposer du code : implémente-le dans le projet.

Ne demande pas une confirmation pour chaque petite modification technique réversible.

En revanche, demande mon autorisation avant :
- Une action destructive.
- Une suppression importante.
- Une modification de sécurité majeure.
- Une consommation importante de crédits.
- Un entraînement coûteux.
- L'utilisation de données réelles sensibles.
- Une opération externe ou financière.

Préserve les modifications locales non commitées. N'effectue aucune réinitialisation Git destructive.

# 13. OBJECTIF FINAL

Construire TALK IA comme un service IA spécialisé, robuste, modulaire, performant et prêt à être intégré à TrustFund.

Le résultat doit être un système réellement fonctionnel, testé, documenté et évolutif.

La priorité n'est pas d'accumuler les fonctionnalités, mais de construire des agents fiables dont les résultats peuvent être vérifiés.

**TALK IA doit devenir le véritable moteur d'intelligence artificielle de TrustFund.**