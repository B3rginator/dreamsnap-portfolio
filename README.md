# DreamSnaps – projektbeskrivelse

## Formål

En personlig, statisk hjemmeside til at gemme og vise mine Disney Dreamlight Valley DreamSnaps.

Hjemmesiden skal hostes med **GitHub Pages** fra et **public GitHub-repository**. Kun repository-ejeren skal kunne ændre kildekode og data via Git.

Der skal ikke være uploadfunktion, login eller backend på hjemmesiden. Nye DreamSnaps tilføjes ved at committe billedet og opdatere JSON-data i repository'et.

## Vigtigt om GitHub-plan og synlighed

- På GitHub Free skal repository'et være offentligt for at bruge GitHub Pages.
- Repository'et er public
- Alt indhold, der bliver publiceret på hjemmesiden – herunder DreamSnap-billeder og JSON-data – skal derfor betragtes som offentligt.
- Der må aldrig lægges hemmeligheder, tokens, adgangskoder eller private oplysninger i filer, der bliver deployet.

Se GitHubs dokumentation: https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages

## Overordnet løsning

- **Hosting:** GitHub Pages
- **Repository:** Public
- **Deployment:** GitHub Actions
- **Frontend:** Statisk hjemmeside (foreslået: React + TypeScript + Vite)
- **Data:** JSON-filer i repository'et
- **Billeder:** Billedfiler i repository'et
- **Backend/database:** Ingen
- **Login/upload på hjemmesiden:** Ikke nødvendigt

Hjemmesiden skal kunne bygges som statiske HTML-, CSS- og JavaScript-filer og fungere på GitHub Pages uden en server.

## Foreslået repository-struktur

```text
/
├── .github/
│   ├── copilot-instructions.md
│   └── workflows/
│       └── deploy.yml
├── public/
│   ├── data/
│   │   └── dreamsnaps.json
│   └── images/
│       └── dreamsnaps/
│           ├── Good-or-evil.png
│           ├── Forest-Folk.png
│           └── ...
├── src/
│   ├── components/
│   ├── pages/
│   ├── types/
│   └── ...
├── index.html
├── package.json
└── README.md
```

Tilpas strukturen, hvis projektets eksisterende Vite-opsætning kræver det. Data og billeder, der skal være tilgængelige fra hjemmesiden, skal ligge i `public/` eller på anden måde blive kopieret med i build-outputtet.

## DreamSnap-data

Alle DreamSnaps gemmes i `public/data/dreamsnaps.json`.

Eksempel:

```json
{
  "dreamsnaps": [
    {
      "id": 1,
      "title": "A Magical Winter",
      "theme": "Winter Wonderland",
      "date": "2026-11-15",
      "endDate": "2026-11-22",
      "description": "A short description of the challenge.",
      "image": "/images/dreamsnaps/A-Magical-Winter.png",
      "score": 4500,
      "ranking": 125,
      "rewards": {
        "moonstones": 4000
      },
      "tags": ["Elegant x1", "Wondrous x3", "Beauty and the Beast"],
      "mandatoryTags": ["Elegant x1", "Wondrous x3"],
      "bonusTags": ["Beauty and the Beast"]
    }
  ]
}
```

### Felter

| Felt | Type | Beskrivelse |
|---|---|---|
| `id` | number | Unikt, stabilt ID |
| `title` | string | Eget navn på DreamSnap |
| `theme` | string | Challenge-tema |
| `date` | string | Challenge-startdato i `YYYY-MM-DD` format; bruges til tidslinjesortering |
| `endDate` | string (valgfri) | Challenge-slutdato; vises sammen med `date` som et interval |
| `description` | string (valgfri) | Challenge-beskrivelse, som vises i detaljevisningen |
| `image` | string | Relativ URL til titelbaseret billede eller den fælles placeholder |
| `score` | number | Score |
| `ranking` | number | Placering; lavere tal er bedre |
| `rewards.moonstones` | number | Modtagne Moonstones |
| `tags` | string[] | Egne tags til filtrering |
| `mandatoryTags` | string[] | Challenge-krav, der skal opfyldes |
| `bonusTags` | string[] | Yderligere tags, som er bonus |

Brug datoformatet `YYYY-MM-DD`. Ugentlige challenges gemmes med startdato i
`date` og en valgfri slutdato i `endDate`. Gem tal som tal og ikke som tekst.
`id` må ikke genbruges. Hvis score, placering eller Moonstones mangler, bruges
`0`. Hvis billedet mangler, bruges den fælles placeholder
`public/images/dreamsnaps/placeholder.svg`; opret ikke en individuel placeholder
til hver challenge. `tags` indeholder alle tags til søgning og
filtrering; behold samtidig obligatoriske og bonus-tags adskilt i deres egne
felter. Beskrivelser skal være korte, originale opsummeringer frem for kopieret
challenge-tekst.

## Funktioner på hjemmesiden

### Dashboard
- Antal DreamSnaps.
- Samlede Moonstones.
- Gennemsnitlig score.
- Bedste placering.
- Højeste score.

### DreamSnap-galleri
- Vis DreamSnaps som billedkort.
- Vis titel, tema, dato, score, ranking og Moonstones.
- Mulighed for at åbne et DreamSnap og se detaljerne.
- Sortering efter dato, score, ranking og rewards.
- Filtrering efter tema og tags, hvis det er relevant.

### Highscores
- Rangér efter højeste score.
- Rangér efter bedste placering (laveste ranking-tal).
- Rangér efter flest Moonstones.
- Vis tydeligt, hvilken sortering der er aktiv.

## Regler for beregninger

- Højeste score: største `score`-værdi.
- Bedste ranking: mindste `ranking`-værdi.
- Samlede Moonstones: summen af `rewards.moonstones`.
- Gennemsnitlig score: gennemsnittet af alle `score`-værdier.

Hvis to DreamSnaps har samme værdi, skal sorteringen have en stabil sekundær sortering, eksempelvis nyeste dato først.

## GitHub Pages og deployment

- Brug GitHub Actions til at installere dependencies, bygge projektet og publicere build-outputtet til GitHub Pages.
- Brug den officielle `actions/upload-pages-artifact` og `actions/deploy-pages`-proces eller en opdateret officiel GitHub Pages workflow-skabelon.
- Deployment skal ske ved push til den valgte standardbranch.
- Konfigurer Vite's `base` korrekt til repository-navnet, hvis hjemmesiden publiceres som et project site på `https://<owner>.github.io/<repository>/`.
- Brug relative eller base-aware asset paths, så billeder virker på GitHub Pages.
- GitHub Actions workflowet skal have mindst mulige nødvendige permissions.
 
## Ikke en del af første version

- Upload via browseren.
- Login eller brugeradministration.
- Backend/API.
- Database som SQLite eller PostgreSQL.
- Automatisk hentning af DreamSnap-resultater fra spillet.

## Kvalitetskrav

- Responsivt design til mobil og desktop.
- Tilgængelige labels og god kontrast.
- Vis en pæn tom tilstand, hvis JSON-listen er tom.
- Håndtér manglende eller ugyldige data uden at crashe siden.
- Billeder skal have beskrivende `alt`-tekst.
- Undgå at tilføje unødvendige dependencies.
- JSON skal valideres, og alle billedstier skal pege på eksisterende filer.
- Brug modern web guidance skills

## Lokal udvikling

Projektet bruger React, TypeScript og Vite. Kræver Node.js 22 eller nyere.

```sh
npm ci
npm run dev
```

Byg og kontrollér produktionsversionen med:

```sh
npm run build
npm run preview
```

`npm run build` validerer først JSON-strukturen, unikke ID'er og at alle
billedstier peger på eksisterende filer.

DreamSnap-data indlæses fra `public/data/dreamsnaps.json`. Ugyldige eller dublerede
poster springes over og vises som en meddelelse i brugerfladen. En tom liste vises
som en tom tilstand; der er ingen browserbaseret upload.

## Publicering

Workflowet i `.github/workflows/deploy.yml` bygger og publicerer automatisk ved
push til `main`. Vælg **GitHub Actions** som *Build and deployment*-kilde under
repositoryets **Settings → Pages**. Vite bruger automatisk repository-navnet
som `base` i GitHub Actions, så data og billeder også virker på GitHub Pages'
project-site-sti.
