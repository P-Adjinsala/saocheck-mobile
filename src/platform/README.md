# Code repris de la plateforme SaoCheck

Ces fichiers viennent du site SaoCheck (`frontend/src` de la plateforme) : client de l'API, session de l'équipe,
verdicts et thématiques, cours d'éducation aux médias, attestation PDF, textes « À propos » et confidentialité,
tampons des verdicts et photos des ateliers.

L'application les importe par l'alias `@platform`. Pour suivre une évolution du site, recopier le fichier concerné.

Adaptations pour l'application :
- `components/public/ContentPageLayout.ts` : le type `ContentBlock` seul, sans la mise en page des pages du site ;
- `context/LanguageContext.tsx` : sans les traductions du tableau de bord ;
- `components/public/course/certificate.ts` : `certificateBlob()` en plus de `downloadCertificate()`, pour enregistrer le PDF sur Android.
