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
