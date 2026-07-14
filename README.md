# Drikkekalkulator for bryllup

En norsk, enkel og publiseringsklar drikkekalkulator for bryllup.

Kalkulatoren viser anbefalt mengde drikke, minimum, sikkerhetsmargin, pris, kostnad per gjest, handleliste, produktforslag, glass, is og kjølekapasitet.

## Start lokalt

Åpne prosjektmappen i terminalen og kjør:

```bash
npm install
npm run dev
```

Åpne deretter adressen som vises i terminalen, vanligvis:

```text
http://localhost:3000
```

Test produksjonsbygg:

```bash
npm run build
```

## Legg prosjektet på GitHub

Hvis du bruker GitHub i nettleseren:

1. Gå til `https://github.com`.
2. Trykk `New repository`.
3. Gi repoet et navn, for eksempel `drikkekalkulator-bryllup`.
4. Velg `Private` eller `Public`.
5. Trykk `Create repository`.
6. Følg GitHub-instruksjonen for å laste opp/pushe prosjektmappen.

Hvis du vil slippe å skrive kommandoer selv, kan du be Codex:  
`Legg dette prosjektet på GitHub for meg.`

## Publiser på Vercel

1. Gå til `https://vercel.com`.
2. Logg inn.
3. Trykk `Add New`.
4. Velg `Project`.
5. Velg GitHub-repoet med kalkulatoren.
6. La Vercel bruke standardinnstillingene for Next.js.
7. Trykk `Deploy`.

Vercel kjører `npm install` og `npm run build` automatisk.

## Koble til eget domene

1. Åpne prosjektet i Vercel.
2. Gå til `Settings`.
3. Velg `Domains`.
4. Skriv inn domenet ditt.
5. Følg DNS-instruksjonene Vercel viser.

## Bruk i Simplero

Som vanlig lenke: bruk Vercel-lenken direkte.

Som knapp: lag en knapp i Simplero og lim inn Vercel-lenken som mål.

Som iframe:

```html
<iframe
  src="https://din-vercel-lenke.vercel.app"
  style="width: 100%; min-height: 1200px; border: 0;"
  loading="lazy"
></iframe>
```

`vercel.json` er satt opp slik at kalkulatoren kan bygges inn på HTTPS-sider.

## Oppdater produkter

Produktplassene ligger i:

```text
data/products.ts
```

Alle produktene er foreløpig tydelig merket:

```text
Eksempelprodukt – må oppdateres før publisering.
```

Du trenger ikke redigere koden selv. Be Codex om dette:

```text
Oppdater produktlisten i data/products.ts med disse ekte produktene: ...
```

Hvert produkt har felt for navn, kategori, prisnivå, pris, volum, varenummer, lenke, bilde, beskrivelse, sesong, bruk og dato sist kontrollert.

## Endre standardpriser

Brukeren kan endre priser direkte i kalkulatoren under:

```text
Juster priser og standardverdier
```

Standardprisene i prosjektet ligger i:

```text
lib/prices.ts
```

Hvis du vil endre standardprisene fast før publisering, be Codex:

```text
Oppdater standardprisene i lib/prices.ts til disse prisene: ...
```

## Viktige filer

```text
app/page.tsx                         Hovedsiden
components/                          Skjermkomponenter
lib/calculations.ts                  Hovedberegningen
lib/defaultValues.ts                 Standardverdier
lib/prices.ts                        Standardpriser
lib/productRecommendations.ts        Produktvalg
lib/exporters.ts                     Handleliste/CSV
data/products.ts                     Produktplasser
types/calculator.ts                  TypeScript-typer
tests/calculations.test.ts           Beregningstester
vercel.json                          Vercel/iframe-header
```

## Personvern

Kalkulatoren ber ikke om navn, e-post eller personopplysninger. Svarene lagres ikke.
