# Skøtt & Skydsgaard – instruktioner til agenter

Angular-site. Projekterne ligger i `public/data/projects.json` og kan også redigeres via CMS'et i `public/admin`.
Et push til `main` deployer direkte til det offentlige site, så commit og push kun, når brugeren beder om det.

Ejerne er håndværkere, ikke udviklere. Forklar på dansk uden fagsprog, og sig altid tydeligt, om en ændring kun er lokal eller er live.

## Deployment

Push til `main` starter `.github/workflows/deploy.yml`: `npm ci`, `npm run build` og udgivelse af `dist/portfolio/browser` til branchen `gh-pages`, som GitHub Pages viser på https://skaps.dk. Ret aldrig direkte i `gh-pages`.

1. Før du retter noget: kør `git status` og `git pull --ff-only`. CMS'et committer også til `main`. Er der lokale ændringer eller konflikter, så bevar dem og spørg.
2. Kør `npm run build`, og kontrollér, at alle billedstier i `projects.json` findes i `public/`.
3. Vis kort, hvad der bliver udgivet. Commit og push til `main`, når brugeren har bedt om det. Tag kun de relevante filer med, ikke rå billedmapper i roden.
4. Vent på deployet (normalt et par minutter), og bekræft på https://skaps.dk, at ændringen er live, fx ved at hente `/data/projects.json?t=<tal>` og de nye billeder. Status: https://github.com/morsloppen-cloud/SkottOgSkydsgaard/actions

- **Fortryd en udgivelse:** brug `git revert` og push, når brugeren har bekræftet hvilken. Brug aldrig force push.
- **Fejler `npm ci`:** `package-lock.json` skal være committet og passe til `package.json`.
- **Domænet:** `public/CNAME` skal indeholde `skaps.dk`. Slet den ikke.
- **Repoet er offentligt:** commit aldrig adgangskoder, kundeoplysninger eller billeder uden tilladelse. Det gælder også `original-images/`.

## Søgemaskiner og AI

`npm run build` laver en færdig HTML-side for forsiden, `/projekter/` og hvert projekt, så Google og AI kan læse teksten uden at køre JavaScript. Derefter laver `scripts/generate-sitemap.mjs` filen `sitemap.xml`.

- **Projektets adresse** kommer af overskriften: "Halvsvingstrappe, Risskov" bliver til `/projekter/halvsvingstrappe-risskov/`. Ændres overskriften, holder den gamle adresse op med at virke, så gør brugeren opmærksom på det.
- **Titel, beskrivelse og firmaoplysninger** til Google står i `home.component.ts`, `index.component.ts` og `project.component.ts`. Navn, adresse og telefonnummer skal være ens på sitet og i Google-virksomhedsprofilen.
- **Kode, der bruger `window` eller `document`,** må kun køre i browseren (`isPlatformBrowser`), ellers fejler bygningen.

## Projekttekster: samme stil og format

Alle projekter skal læses, som om de er skrevet af samme person. Strømlin derfor altid teksten på et nyt projekt efter reglerne her, også når brugeren selv leverer en tekst eller kun nogle stikord. Læs de eksisterende tekster i `projects.json` først, og ram samme tone og længde.

**Overskrift (`title`):** *Hvad, hvor*. Kort og uden kundens navn, fx "Halvsvingstrappe, Risskov" eller "Tag og gavle, Egå". Er stedet kendt i sig selv, bruges det i stedet for byen: "Toiletvogn, Ofelia Plads", "EKKO, SMUKfest".

**Brødtekst (`description`):** 2-3 korte sætninger, ca. 20-40 ord, i denne rækkefølge:

1. Hvad er lavet, og til hvem eller hvad.
2. Materialer og metode.
3. Det særlige ved opgaven: en funktion, en detalje, genbrug eller hvem der er samarbejdet med.

**Tone:** Konkret og nøgtern. Nævn rigtige materialer, mål og teknikker i stedet for salgsord som "eksklusiv", "unik" og "kompromisløs". Skriv i hele sætninger eller korte konstateringer ("Udført i ..."), ikke som en liste af opgaver. Brug kun "vi" og "vores", når det tilføjer noget.

**Eksempel:**

- Stikord: "Indendørs trappe udført af genbrugsgulvbrædder for privat kunde i Risskov"
- Overskrift: "Halvsvingstrappe, Risskov"
- Brødtekst: "Indendørs halvsvingstrappe i privat hjem. Trinene er skåret af genbrugte gulvbrædder, som har beholdt deres glød og spor af brug, og stødtrinene er i krydsfiner. De sidste billeder viser trappen før."

**De øvrige felter:**

- `category`: kun `Design`, `Byggeprojekt` eller `Renovering`.
- `client`: firmaets navn, eller `Privatkunde`. Skriv aldrig navn eller adresse på en privatkunde.
- `location`: by eller sted. `year`: årstal, fx `2026`.
- `number` og `id`: næste ledige nummer. Eksisterende projekter beholder deres nummer.
- Rækkefølgen i `projects.json` er rækkefølgen på forsiden. Spørg, hvor et nyt projekt skal stå. Oversigten sorteres selv efter nummer.
- `showOnMainPage: false` skjuler projektet på forsiden, men ikke i oversigten.
- Ingen mellemrum først eller sidst i felterne.
- Stavemåder: SMUKfest, EKKO, JDH-BYG, McDonald's, CNC-maskine.

**Fakta:** Find ikke på noget. Mangler der materiale, kunde, sted, år eller hvad ejerne selv har udført, så spørg. Har du aflæst en detalje fra et billede eller fundet den online, så sig det, og få den bekræftet.

**Før det gemmes:** Vis overskrift og brødtekst, og få et ja. Ret ikke de eksisterende projekters tekster uden at spørge, men sig til, hvis en af dem falder uden for stilen.

## Tilføj billeder: konvertér altid til WebP først

Billeder skal konverteres med PowerShell-scriptet, før de committes. Læg aldrig jpg, png eller heic på sitet.

1. Kopiér de valgte billeder til `public/images/projects/` med sigende navne, fx `trappe-risskov_1.jpg`.
2. Henvis til dem i `public/data/projects.json` med den oprindelige filendelse, fx `/images/projects/trappe-risskov_1.jpg`.
3. Se, hvad der bliver konverteret:
   `powershell -ExecutionPolicy Bypass -File scripts\convert-images-to-webp.ps1 -DryRun`
4. Kør konverteringen:
   `powershell -ExecutionPolicy Bypass -File scripts\convert-images-to-webp.ps1`
5. Kontrollér, at scriptet slutter med "Converted ..." uden advarsler, og kør `npm run build`.

Scriptet laver WebP-filerne, retter stierne i `projects.json` og flytter originalerne til `original-images/`. Det kræver ImageMagick 7.

- Bliver WebP-filerne større end originalerne (typisk billeder, der allerede er komprimeret), så brug `-Quality 65 -MaxSize 1600`.
- Stopper scriptet, fordi en fil i `.webp-temp` er låst, så kør det igen. Mappen er midlertidig og må ikke committes.

## Billedrettigheder

Brug kun egne billeder eller billeder med tilladelse fra rettighedshaveren. Kreditering alene er ikke nok.
Spørg brugeren, hvis et billede ser ud til at komme fra en andens hjemmeside.
