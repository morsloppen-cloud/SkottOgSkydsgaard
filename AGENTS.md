# Skøtt & Skydsgaard – instruktioner til agenter

Angular-site. Projekterne ligger i `public/data/projects.json` og kan også redigeres via CMS'et i `public/admin`.
Et push til `main` deployer direkte til det offentlige site, så commit og push kun, når brugeren beder om det.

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
