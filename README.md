<div align="center">

<h1>SaoCheck · Application mobile</h1>

<p><b>L'outil de fact-checking de SaoCheck sur Android : vérifier un message ou une image avant de le partager</b></p>

[![React](https://img.shields.io/badge/React-19-4b5563?style=flat-square&labelColor=1f2937&logo=react&logoColor=white)](#architecture)
[![Vite](https://img.shields.io/badge/Vite-8-4b5563?style=flat-square&labelColor=1f2937&logo=vite&logoColor=white)](#développement)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-4b5563?style=flat-square&labelColor=1f2937&logo=tailwindcss&logoColor=white)](#architecture)
[![Capacitor](https://img.shields.io/badge/Capacitor-9-af101a?style=flat-square&labelColor=1f2937&logo=capacitor&logoColor=white)](#android)
[![Android](https://img.shields.io/badge/Android-8%2B-4b5563?style=flat-square&labelColor=1f2937&logo=android&logoColor=white)](#android)
[![APK Android](https://github.com/P-Adjinsala/saocheck-mobile/actions/workflows/android-apk.yml/badge.svg)](https://github.com/P-Adjinsala/saocheck-mobile/actions/workflows/android-apk.yml)

**[Écrans](#écrans)** · **[Architecture](#architecture)** · **[Développement](#développement)** · **[Android](#android)** · **[Routes de l'API](#routes-de-lapi)** · **[Suite du plan](#suite-du-plan)**

<br/>

<img src="docs/ecrans.jpg" alt="Ouverture, Accueil, Vérifier, Vérifications, fiche d'une vérification et Apprendre" width="100%"/>

</div>

---

## Style

- **Couleurs** : palette de SaoCheck — anthracite `#2B2D31` et gris, fond gris clair `#F2F2F3`, rouge `#AF101A` en accent. En-têtes anthracite avec une lueur rouge ; raccourcis en tuiles rouge, anthracite, gris et rose.
- **En-têtes** : titre centré entre deux icônes, sélecteur segmenté (« Récentes · Thèmes · Cours », « Texte · Lien · Capture », verdicts), onglet actif en rouge ; raccord courbé en S vers le fond clair. Ils restent fixes.
- **Accueil** : la page défile à la verticale sous l'en-tête fixe ; « À la une » défile uniquement à l'horizontale.
- **Cours** : bannières avec la photo découpée en demi-cercle (blanc, rose pâle, anthracite en alternance), dans « À la une », l'onglet Cours de l'accueil et Apprendre.
- **Barre de navigation** : barre anthracite flottante ; l'onglet actif sort dans un cercle rouge posé dans un creux de la barre, et le creux glisse d'un onglet à l'autre (`src/components/TabBar.tsx`). La barre est rendue une seule fois par `App.tsx`, selon l'adresse.
- **Listes** : vignette carrée arrondie (tampon du verdict sur sa teinte), titre, thème et date, lien « Voir plus › » ; bouton flottant carré pour vérifier.
- **Police** : Poppins (fichiers inclus, sans connexion).
- **Ouverture** : le logo SaoCheck seul, redessiné en SVG, qui se dessine en un peu plus de 3 secondes : cadre rouge, loupe, coche verte, puis le nom (`src/screens/Splash.tsx`). Si le téléphone demande moins d'animations, le logo s'affiche directement.

## Écrans

La fonction principale est la vérification : n'importe qui colle un message reçu, un lien ou une capture d'écran, et l'application retrouve les vérifications publiées par la rédaction. Quand rien ne correspond, elle le dit clairement — ce qui ne dit rien de la véracité — et propose d'envoyer l'information à la rédaction.

| Parcours | Écrans | Accès |
| :-- | :-- | :-- |
| **Vérifier** | Vérifier (texte, lien, capture) · Résultat · Aucun résultat et envoi à la rédaction · Mes signalements · Analyser une image | Public, sans compte |
| **Lire** | Accueil · Vérifications (filtre par verdict, recherche) · Fiche d'une vérification · Par thème · Rechercher · Enregistrées · Notifications | Public |
| **Apprendre** | Cours EMI · Cours (modules, quiz) · Attestations (PDF) | Public |
| **Profil** | Profil · À propos · Confidentialité · Nous contacter | Public |
| **Équipe** | Connexion · Mot de passe oublié · Alertes de la veille · Investigations · Fiche d'une investigation | Comptes SaoCheck |

Deux règles valent partout :

- le public ne voit que ce qui est publié : jamais une rumeur en cours, une alerte, un verdict non publié ou le nom d'un analyste ;
- l'IA ne donne jamais de verdict : elle propose, la rédaction décide.

## Architecture

Projet autonome. Il reprend une partie du code du site SaoCheck, copiée dans `src/platform` (alias `@platform`), et utilise l'API existante de la plateforme. Capacitor l'emballe pour Android.

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#ffffff', 'primaryBorderColor': '#9ca3af', 'primaryTextColor': '#1f2937', 'lineColor': '#9ca3af', 'clusterBkg': '#f9fafb', 'clusterBorder': '#e5e7eb'}}}%%
flowchart LR
    subgraph TEL["Téléphone Android · Capacitor"]
        direction TB
        APP["src<br/>écrans de l'application"] --> PF["src/platform<br/>code repris du site"]
        APP --> NAT["Partage · Fichiers<br/>bouton retour"]
    end
    PF -- "HTTPS /api/v1" --> API["API FastAPI<br/>www.saocheck.org"]
    API --> DB[("PostgreSQL")]

    classDef accent fill:#af101a,stroke:#af101a,color:#ffffff
    classDef dark fill:#1f2937,stroke:#1f2937,color:#ffffff
    class APP accent
    class API dark
```

| Repris du site, dans `src/platform` | Rôle dans l'application |
| :-- | :-- |
| `services/api.ts`, `services/useApiQuery.ts` | Client HTTP, jeton de l'équipe, cache et nouvelles tentatives |
| `services/factChecks.ts`, `types/factCheck.ts` | Vérifications publiées, fiche, nombre par verdict |
| `context/AuthContext.tsx`, `context/LanguageContext.tsx` | Session de l'équipe, langue |
| `constants/editorial.ts` | Libellés officiels des verdicts et des thématiques |
| `data/mediaResources.ts`, `data/courses` | Cours EMI : version de la base, ou texte du site sans réseau |
| `components/public/course/certificate.ts` | Attestation PDF, produite sur le téléphone |
| `content/public/about.ts`, `content/public/legal.ts`, `data/contactInfo.ts` | À propos, confidentialité, coordonnées |
| `assets/verdicts`, `assets/activites` | Tampons des verdicts, photos des ateliers |

```
saocheck-mobile/
├── android/            Projet Android Capacitor (icônes et écran de démarrage SaoCheck)
├── docs/               Captures pour ce guide
├── src/
│   ├── components/     En-têtes, barre d'onglets, cartes, feuilles, formulaire d'envoi
│   ├── lib/            Adresses, stockage local, verdicts, recherche, partage, attestation, routes de l'équipe
│   ├── platform/       Code repris du site SaoCheck (voir son README)
│   ├── screens/        Un fichier par écran ; screens/team pour l'espace équipe
│   └── styles/         Thème Tailwind (couleurs SaoCheck, en-tête sombre, boutons pilule)
├── .env.example        API utilisée en développement et pour Android
├── capacitor.config.ts
└── vite.config.ts      Alias @platform, relais /api vers l'API choisie
```

## Développement

Prérequis : Node.js 22 ou plus (Node.js 24 pour les commandes Android).

```bash
cd saocheck-mobile
npm install
npm run dev
```

L'application s'ouvre sur **http://localhost:5174**. Dans le navigateur, passez les outils de développement en mode téléphone (390 × 844).

Les appels à `/api` sont relayés par le serveur de développement : aucun réglage CORS n'est nécessaire.

| API utilisée | Réglage dans `.env` |
| :-- | :-- |
| API en ligne de SaoCheck (par défaut) | rien à faire, ou `API_TARGET=` vide |
| API lancée sur l'ordinateur (port 8000) | `API_TARGET=http://127.0.0.1:8000` |

Copiez `.env.example` en `.env` pour changer ces réglages, puis relancez `npm run dev`. Le serveur gratuit de l'API en ligne s'endort : la première page peut mettre jusqu'à une minute à se charger.

| Commande | Rôle |
| :-- | :-- |
| `npm run dev` | Serveur de développement, http://localhost:5174 |
| `npm run build` | Vérification des types et build dans `dist/` |
| `npm run preview` | Sert le build sur http://localhost:5174 |
| `npm run lint` | oxlint (code de l'application) |
| `npm run android:sync` | Build, puis copie dans le projet Android |
| `npm run android:open` | Ouvre le projet dans Android Studio |

### Configuration

| Variable | Rôle |
| :-- | :-- |
| `API_TARGET` | Développement : API vers laquelle `/api` est relayé |
| `VITE_API_BASE_URL` | Android : adresse complète de l'API, préfixe compris (`https://www.saocheck.org/api/v1`) ; vide en développement |
| `VITE_SITE_URL` | Adresse du site pour les liens partagés (`https://www.saocheck.org`) |

Pour l'application Android, rien à régler côté serveur : les appels passent par la couche réseau d'Android (`CapacitorHttp`), sans CORS.

## Android

### APK de test, sans rien installer

À chaque envoi sur `main`, GitHub construit l'APK (fichier [`.github/workflows/android-apk.yml`](.github/workflows/android-apk.yml)) :

1. Onglet **Actions** → **APK Android** → dernière exécution verte.
2. En bas, section **Artifacts** : télécharger `saocheck-apk` (un zip qui contient `saocheck-<version>-debug.apk`).
3. Envoyer l'APK sur le téléphone et l'ouvrir (autoriser l'installation depuis cette source).

L'adresse de l'API vient de la variable de dépôt `VITE_API_BASE_URL` (*Settings › Secrets and variables › Actions › Variables*), par défaut `https://saocheck-api.onrender.com/api/v1`. Rien à régler côté serveur : sur le téléphone, les appels passent par la couche réseau d'Android (`CapacitorHttp`), pas par le navigateur, donc sans CORS.

### Sur l'ordinateur

Prérequis : Android Studio (JDK 21 et SDK Android inclus), Node.js 24.

```bash
cd saocheck-mobile
cp .env.example .env        # renseigner VITE_API_BASE_URL
npm run android:sync        # build + copie dans android/
npm run android:open        # puis Run ▶ sur un téléphone ou un émulateur
```

- **Identifiant** : `org.saocheck.app` · **Nom** : SaoCheck · **Android minimum** : 8.0 (API 26).
- **Version de test** : dans Android Studio, *Build › Generate Signed App Bundle*. La clé de signature reste chez WenakLabs, hors du dépôt (`*.jks` et `*.keystore` sont ignorés).
- **Diffusion** : canal de test interne du Play Store pour la rédaction, avant toute publication.

## Routes de l'API

L'application n'utilise que des routes existantes de l'API SaoCheck.

| Écran | Route | Accès |
| :-- | :-- | :-- |
| Accueil, Vérifications, Par thème, Rechercher | `GET /public/fact-checks`, `GET /public/fact-checks/verdict-counts` | Public |
| Fiche d'une vérification | `GET /public/fact-checks/{slug}` | Public |
| Vérifier | `GET /public/fact-checks` (toutes les pages), classement sur le téléphone | Public |
| Envoyer à la rédaction | `POST /public/submissions` (multipart, capture facultative) | Public, consentement requis |
| Apprendre, Cours | `GET /public/publications?type=cours`, `GET /public/publications/{slug}` | Public |
| Nous contacter | `POST /public/contact` | Public |
| Connexion, mot de passe oublié | `POST /auth/login`, `GET /auth/me`, `POST /auth/password/forgot` | Équipe |
| Alertes | `GET /alerts`, `PATCH /alerts/{id}` | Équipe |
| Investigations | `GET /investigations`, `GET /investigations/{id}`, `PATCH /investigations/{id}`, `GET /claims/{id}` | Équipe |

Ce qui reste sur le téléphone, sans envoi : le texte vérifié, les métadonnées d'une image, les vérifications enregistrées, les envois à la rédaction, les résultats de quiz et le nom inscrit sur une attestation.

## Profil

- **Photo et informations** : un appui sur la photo du Profil ouvre « Modifier le profil » (photo depuis la galerie ou l'appareil photo, réduite à 256 px sur le téléphone).
- **Compte de l'équipe** : les informations sont celles de la plateforme (`GET /auth/me`), relues à l'ouverture de l'application, à chaque retour dans l'application et à l'ouverture de l'écran ; les modifications repartent vers la plateforme (`PATCH /auth/me` : nom, fonction, organisation, téléphone, présentation, photo). L'e-mail et le rôle restent gérés par l'administration.
- **Lecteur sans compte** : nom, e-mail et photo gardés sur le téléphone ; ils préremplissent l'envoi à la rédaction, le contact et les attestations.

## Session de l'équipe

- La connexion ouvre une **session longue** : 30 jours sans ouverture au plus, renouvelés à chaque usage, jusqu'à la déconnexion.
- Le jeton de renouvellement est rangé dans le **stockage chiffré d'Android** (Keystore, `@capgo/capacitor-secure-storage`), jamais dans le stockage du navigateur. Le jeton d'accès (1 heure) n'est gardé que le temps de l'ouverture.
- Un jeton d'accès refusé est renouvelé une fois (`POST /auth/refresh`), puis la requête est rejouée ; l'utilisateur ne voit rien.
- Se déconnecter ferme la session côté serveur (`POST /auth/logout`). Un changement de mot de passe ou un compte désactivé ferment toutes les sessions.
- Nécessite la plateforme avec la migration `0012_sessions_longues` ; avec une API plus ancienne, l'appli garde l'ancien fonctionnement (session d'une heure).

## Partage et hors ligne

- **Menu « Partager » d'Android** (`@capgo/capacitor-share-target`, filtres dans `AndroidManifest.xml`) : un texte partagé depuis WhatsApp ou Facebook ouvre « Vérifier » prérempli ; un lien seul ouvre le mode Lien ; une image ouvre « Analyser une image ». Rien n'est envoyé sans action de la personne. Fonctionne dans l'application Android uniquement (`src/lib/incoming.ts`).
- **Hors ligne** (`src/lib/offline.ts`) : chaque liste et chaque vérification lues sont gardées sur le téléphone (60 copies au plus) ; les 10 dernières vérifications publiées sont téléchargées en avance, sauf avec « Économiser les données ». Sans réseau, l'application affiche la copie avec sa date (bandeau « Hors ligne »). Les cours EMI sont déjà inclus dans l'application.

## Suite du plan

| Étape | Contenu |
| :-- | :-- |
| Recherche par le sens | Route `POST /public/check` côté serveur, pour remplacer le classement par mots communs fait sur le téléphone |
| Lecture d'un lien | Titre et description de la page lus par le serveur (adresses privées refusées, délai et taille limités) |
| Notifications | Firebase Cloud Messaging et routes `POST /devices`, `DELETE /devices/{id}` ; texte neutre sur l'écran verrouillé |

---

<div align="center">
<sub>SaoCheck · une initiative de WenakLabs · N'Djamena, Tchad</sub>
</div>
