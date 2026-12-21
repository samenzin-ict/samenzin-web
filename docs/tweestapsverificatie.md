# Tweestapsverificatie en toegang tot de beheeraccounts

Eén pagina voor het bestuur: welke accounts de stichting draaiende houden, of daar
tweestapsverificatie (2FA) op staat, en waar de herstelcodes liggen. Hoort bij artikel 32
AVG (passende technische maatregelen) en bij het verwerkingsregister
(`docs/verwerkingsregister.md`).

Bijgewerkt: 21 december 2026.

Hier staan **geen wachtwoorden, herstelcodes of namen**: dit bestand staat in git
(CLAUDE.md, regels 1 en 2). Wie de codes bewaart, staat in het bestuursarchief.

## Waarom

Het adres admin@samenzin.org is het herstel-adres van het domein en van Vercel, Neon en
Cloudflare. Wie die mailbox overneemt, kan via "wachtwoord vergeten" bij alles. Wie het
wachtwoord van het beheerpaneel (`/admin`) heeft, leest alle contactberichten, giften en
vrijwilligersaanmeldingen. Met 2FA is één gelekt wachtwoord niet meer genoeg.

## Stand per account

Vink af wanneer het gedaan is, met de datum.

| Account | Waarvoor | 2FA | Herstelcodes |
| --- | --- | --- | --- |
| Namecheap (account) | Domein samenzin.org, Private Email | [ ] aan op ____ | [ ] afgedrukt, bij twee bestuursleden |
| admin@samenzin.org (Private Email) | Herstel-adres van alle andere accounts | zie hieronder | n.v.t. |
| GitHub (organisatie samenzin-ict) | Broncode, deploys via GitHub Actions | [ ] aan voor elk lid, [ ] verplicht gesteld voor de organisatie | [ ] bij twee bestuursleden |
| Vercel | Hosting van de website | [ ] aan op ____ | [ ] bij twee bestuursleden |
| Neon | Database (productie en dev) | [ ] aan op ____ | [ ] bij twee bestuursleden |
| Cloudflare | Opslag van foto's en video (R2) | [ ] aan op ____ | [ ] bij twee bestuursleden |
| Mollie | Betalingen (zodra actief) | [ ] aan op ____ | [ ] bij twee bestuursleden |

Logt een dienst in via GitHub of Google, dan zit de beveiliging in dát account: zet 2FA
dan daar aan en noteer dat in de tabel.

**Herstelcodes**: op papier, twee exemplaren, bij twee verschillende bestuursleden op
twee verschillende adressen, zodat ze niet samen verloren gaan. Niet in een gedeelde map,
niet in e-mail, niet in een foto op een telefoon.

## admin@samenzin.org

- Een sterk wachtwoord dat nergens anders wordt gebruikt.
- Niemand leest of verstuurt mail vanuit deze mailbox. Iedereen werkt vanuit een eigen
  alias (info@, ict@, bestuur@, administratie@).
- Namecheap Private Email heeft geen eigen 2FA op de mailbox. De bescherming zit daarom
  in het Namecheap-account (2FA, hierboven) en in een wachtwoord dat niemand anders kent.

## Beheerpaneel /admin

Payload, het systeem achter het beheerpaneel, heeft in de gebruikte versie (3.88) geen
ingebouwde tweestapsverificatie. Wat er wel is:

- [x] Sessie van **2 uur**: daarna opnieuw inloggen (Payload-standaard, `tokenExpiration`).
- [x] **Blokkade na 5 mislukte pogingen**, 10 minuten (Payload-standaard). Het portaal
      Mijn SAMENZIN heeft hetzelfde, met 15 minuten (`src/collections/Members.ts`).
- [x] Toegang per rol: alleen beheerders zien giften, alleen beheerders en de commissie
      vrijwilligers zien aanmeldingen (`src/access/`).
- [ ] **Geen gedeeld account.** Stand op 21 december 2026: er is precies één account
      voor het beheerpaneel, met het gedeelde adres admin@. Maak voor elke beheerder een
      eigen account op een eigen adres, met een eigen wachtwoord, en zet het admin@-account
      daarna op non-actief of verwijder het.

Echte 2FA in het beheerpaneel kan met een extra pakket (een plug-in voor TOTP-codes).
Dat is een nieuwe afhankelijkheid en dus een besluit van het bestuur; tot dan zijn eigen
accounts en sterke wachtwoorden de maatregel.
Op 21 december 2026 is besloten daar nog mee te wachten; het staat als open punt in
`PROGRESS.md`.

## Automatisch verwijderen (ICT 1 en 7)

Het automatisch verwijderen dat de privacyverklaring belooft, gebeurt elke nacht om 04:00
UTC door een geplande taak in Vercel (`vercel.json`, `crons`). Die roept
`/api/cron/prune` aan, en die voert `src/lib/retention.ts` uit. In Vercel staat de taak
onder Project → Settings → Cron Jobs, met de logboeken van elke run.
