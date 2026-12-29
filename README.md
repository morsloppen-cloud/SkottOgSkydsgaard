# Skøtt & Skydsgaard – skaps.dk

Hjemmesiden ligger på [skaps.dk](https://skaps.dk). I kan selv rette den ved at skrive til Claude på almindeligt dansk.

## Sådan kommer ændringer på hjemmesiden

1. Claude retter filerne på jeres computer. Det kan ikke ses på hjemmesiden endnu.
2. I siger **"commit og push"**. Så sendes ændringerne til GitHub.
3. GitHub bygger og udgiver siden automatisk. Det tager normalt et par minutter.

Et push til `main` går direkte på den offentlige hjemmeside. Der er ingen testside imellem, så se ændringerne igennem først.

## Kom i gang (én gang pr. computer)

I skal bruge:

- [Claude Code](https://claude.com/claude-code)
- [Git](https://git-scm.com) og en GitHub-konto med skriveadgang til dette repo
- [Node.js](https://nodejs.org) (LTS-versionen)
- [ImageMagick 7](https://imagemagick.org), som bruges til at konvertere billeder. Scriptet er lavet til Windows.

Hent projektet, og åbn mappen i Claude Code:

```bash
git clone https://github.com/morsloppen-cloud/SkottOgSkydsgaard.git
cd SkottOgSkydsgaard
npm install
```

## Det kan I skrive til Claude

| I vil | Skriv fx |
|---|---|
| Starte | "Hent den nyeste version af siden" |
| Tilføje et projekt | "Opret et nyt projekt. Billederne ligger i mappen Carport. Det er en carport i Rønde for en privatkunde, bygget i 2026" |
| Rette en tekst | "Ret teksten på toiletvognen til ..." |
| Skjule et projekt | "Fjern havelågen fra forsiden" |
| Ændre rækkefølgen | "Børnehuset skal stå som nummer 2 på forsiden" |
| Se det før udgivelse | "Start siden lokalt, så jeg kan se den" |
| Udgive | "Commit og push, og tjek at det er live" |
| Fortryde | "Fortryd den seneste udgivelse" |

Læg nye billeder i en mappe i projektet, og skriv til Claude, hvad mappen hedder. Claude konverterer dem selv.

## Godt at vide

- **Repoet er offentligt.** Alt, der bliver pushet, kan ses af alle på GitHub, også filer, der ikke vises på hjemmesiden. Læg aldrig adgangskoder, kundeoplysninger eller private dokumenter her. Slettede filer kan stadig findes i historikken.
- **Billeder:** Brug kun egne billeder, eller billeder I har skriftlig tilladelse til at bruge.
- **Uden Claude:** Tekster og projekter kan også rettes på [skaps.dk/admin](https://skaps.dk/admin/). Når I gemmer dér, bliver det også udgivet. Bed Claude om at hente den nyeste version bagefter, og om at konvertere eventuelle nye billeder.

## Hvis ændringen ikke dukker op

1. Vent op til 10 minutter, og genindlæs siden med `Ctrl + F5`.
2. Se under [Actions på GitHub](https://github.com/morsloppen-cloud/SkottOgSkydsgaard/actions). Et rødt kryds betyder, at udgivelsen fejlede, og så vises den forrige version stadig.
3. Kopiér fejlen, og skriv til Claude: "Udgivelsen fejlede med denne fejl, ret den".

---

# Teknisk

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.0.3.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
