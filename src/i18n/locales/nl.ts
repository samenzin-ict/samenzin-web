/**
 * Dutch interface strings.
 *
 * These are the words the interface itself needs — labels for screen readers,
 * the skip link, the menu button. They are not content and a volunteer never
 * edits them, so they live here rather than in the CMS. Everything a visitor
 * reads as content comes from Payload.
 *
 * No Dutch string belongs in a component (CLAUDE.md rule 5). If a component
 * needs a word, add it here.
 */
export const nl = {
  skipToContent: 'Ga direct naar de inhoud',
  openMenu: 'Menu openen',
  closeMenu: 'Menu sluiten',
  mainNavigationLabel: 'Hoofdmenu',
  footerNavigationLabel: 'Links in de voettekst',
  socialNavigationLabel: 'Volg ons op sociale media',
  homeLinkLabel: 'Naar de homepagina',
  contactHeading: 'Contact',
  emptyHomeTitle: 'De website is nog niet ingericht',
  emptyHomeBody:
    'Er is nog geen pagina met het adres "home". Maak die aan in het beheerpaneel om deze homepagina te vullen.',
  emptyHomeAction: 'Naar het beheerpaneel',
  // The donation page. Shipped without a payment step until Mollie exists.
  donateTitle: 'Steun ons werk',
  donateUnavailableTitle: 'Doneren via de website is binnenkort mogelijk',
  donateUnavailableBody:
    'We ronden de laatste stappen af om online doneren mogelijk te maken. Wilt u nu al bijdragen? Neem dan contact met ons op, dan helpen we u graag verder.',
  donateUnavailableAction: 'Neem contact op',
  /*
   * Wording taken from docs/ANBI_guide.docx. The page may not promise that a
   * gift is deductible while the ANBI status is only applied for.
   */
  donateDescription: 'Gift aan Stichting Samenleving en Zingeving',
  donateAmountLabel: 'Bedrag',
  donateOtherAmount: 'Ander bedrag',
  donateFundLabel: 'Waar gaat uw gift naartoe?',
  donateFundGeneral: 'Algemeen',
  donateNameLabel: 'Naam',
  donateEmailLabel: 'E-mailadres',
  donateAnonymousLabel: 'Ik wil anoniem doneren',
  donateAnonymousHint:
    'Bij een anonieme gift bewaren wij uw naam en e-mailadres niet. U ontvangt dan ook geen donatiebevestiging.',
  donateSubmit: 'Doneer',
  donateSubmitting: 'Bezig met doorsturen…',
  donateErrorAmount: 'Vul een bedrag in van minimaal € 1.',
  donateErrorName: 'Vul uw naam in, of kies ervoor anoniem te doneren.',
  donateErrorEmail: 'Vul een geldig e-mailadres in, of kies ervoor anoniem te doneren.',
  donateErrorGeneric: 'Het doneren kon niet gestart worden. Probeer het later opnieuw.',
  donatePrivacyNotice:
    'Wij gebruiken uw naam en e-mailadres alleen om uw gift te bevestigen. Uw betaalgegevens komen nooit bij ons binnen; u betaalt bij Mollie.',
  donateThanksTitle: 'Bedankt voor uw gift',
  donateThanksBody:
    'Wij hebben uw betaling in goede orde ontvangen zodra de bank die aan ons heeft bevestigd. Duurt dat langer dan een dag, neem dan gerust contact met ons op.',
  donateThanksAction: 'Naar de homepagina',
  /*
   * The return page, per outcome. The texts above remain for a payment that
   * is still open and for a visitor whose payment cannot be looked up.
   */
  donatePaidTitle: 'Bedankt voor uw gift',
  donatePaidBody: 'Uw betaling is gelukt. Met uw steun kunnen wij ons werk blijven doen.',
  donateCanceledTitle: 'U heeft de betaling geannuleerd',
  donateCanceledBody:
    'Er is niets van uw rekening afgeschreven. Wilt u toch geven? U kunt het altijd opnieuw proberen.',
  donateFailedTitle: 'De betaling is niet gelukt',
  donateFailedBody:
    'Er is niets van uw rekening afgeschreven. Probeer het opnieuw, eventueel met een andere betaalmethode.',
  donateExpiredTitle: 'De betaling is verlopen',
  donateExpiredBody:
    'De betaling is niet op tijd afgerond en er is niets afgeschreven. U kunt het opnieuw proberen.',
  donateRetry: 'Opnieuw proberen',

  donateAnbiNote:
    'De stichting heeft de ANBI-status aangevraagd. Zolang deze niet is toegekend, kunnen wij niet garanderen dat uw gift aftrekbaar is voor de inkomstenbelasting. Contante giften zijn nooit aftrekbaar; doe uw gift daarom altijd per bank.',

  // The contact page and its form.
  contactFormHeading: 'Stuur ons een bericht',
  contactNameLabel: 'Naam',
  contactEmailLabel: 'E-mailadres',
  contactMessageLabel: 'Bericht',
  contactSubmit: 'Verstuur bericht',
  contactSubmitting: 'Bezig met versturen…',
  contactSuccess: 'Bedankt voor uw bericht. We nemen zo snel mogelijk contact met u op.',
  contactErrorGeneric: 'Uw bericht kon niet worden verstuurd. Probeer het later opnieuw.',
  contactErrorTooMany:
    'U heeft kort achter elkaar meerdere berichten verstuurd. Wacht een paar minuten en probeer het opnieuw.',
  contactErrorName: 'Vul uw naam in.',
  contactErrorEmail: 'Vul een geldig e-mailadres in.',
  contactErrorMessage: 'Vul uw bericht in.',
  contactRequired: 'verplicht',
  contactPrivacyNotice:
    'Wij gebruiken uw naam en e-mailadres alleen om op uw bericht te reageren. Lees hoe wij met uw gegevens omgaan in onze privacyverklaring.',
  contactPrivacyLink: 'privacyverklaring',
  contactErrorSummary: 'Uw bericht is niet verstuurd:',
  contactOpeningHours: 'Openingstijden',
  contactAddresses: 'Adressen',

  // The ANBI page. These are the headings the Belastingdienst expects to see,
  // so they are interface labels rather than something an editor rewords.
  anbiTitle: 'ANBI-gegevens en beleid',
  anbiIntro:
    'Op deze pagina publiceren wij de gegevens die de Belastingdienst van een algemeen nut beogende instelling verlangt.',
  anbiOrganisationHeading: 'Gegevens van de stichting',
  anbiStatutoryName: 'Statutaire naam',
  anbiTradeName: 'Gebruikte naam (handelsnaam)',
  anbiKvk: 'KVK-nummer',
  anbiRsin: 'RSIN / fiscaal nummer',
  anbiFoundedOn: 'Opgericht',
  anbiSeat: 'Statutaire zetel',
  anbiOperatingArea: 'Werkgebied',
  anbiAddress: 'Postadres',
  anbiEmail: 'E-mailadres',
  anbiPhone: 'Telefoon',
  anbiIban: 'Bankrekening',
  anbiFiscalYear: 'Boekjaar',
  anbiGranted: 'ANBI-status toegekend per',
  anbiObjective: 'Doelstelling',
  anbiMission: 'Missie in het kort',
  anbiPolicyHeading: 'Hoofdlijnen van het beleidsplan',
  anbiPolicyActivities: 'Wat wij doen',
  anbiPolicyIncome: 'Hoe wij onze inkomsten werven',
  anbiPolicyAssets: 'Hoe wij ons vermogen beheren en besteden',
  anbiBoard: 'Bestuur',
  anbiBoardRole: 'Functie',
  anbiBoardName: 'Naam',
  anbiRemuneration: 'Beloningsbeleid',
  anbiActivityReport: 'Activiteitenverslag',
  anbiFinancialStatement: 'Financiële verantwoording',
  anbiAnnualReports: 'Verslagen en financiële verantwoording',
  anbiDocuments: 'Documenten',
  anbiFinancialYear: 'Boekjaar',
  anbiSupport: 'Steun ons',
  anbiLastUpdated: 'Laatst bijgewerkt',
  anbiFooterLink: 'ANBI',
  anbiStatusNoticeTitle: 'Let op: de ANBI-status is aangevraagd en nog niet toegekend',

  // Projecten (ROADMAP 2.2)
  projectsTitle: 'Projecten',
  // Used for the page description and the Open Graph tags; the text a visitor
  // reads comes from the CMS page with the slug 'projecten'.
  projectsIntro: 'De projecten van Stichting Samenleving en Zingeving: taal, studieondersteuning, bezinning, publicaties en ontmoeting.',
  projectsEmpty: 'Er zijn nog geen projecten gepubliceerd.',
  projectStatusRunning: 'Loopt',
  projectStatusPreparing: 'In voorbereiding',
  projectsReadMore: 'Lees meer',
  projectFundingRaised: 'opgehaald',
  projectFundingOf: 'van',
  projectFundingLabel: 'Voortgang van het inzamelingsdoel',
  projectDonate: 'Doneer aan dit project',
  projectQuickActionsLabel: 'Meedoen aan dit project',
  projectVolunteer: 'Word vrijwilliger',
  projectJoin: 'Doe mee',
  projectBackToOverview: 'Alle projecten',

  // Nieuws and Artikelen (ROADMAP 2.3), two rubrieken of one collection
  newsTitle: 'Nieuws',
  newsIntro: 'Wat er speelt bij de stichting: aankondigingen, verslagen en het laatste over onze projecten.',
  newsEmpty: 'Er is nog geen nieuws gepubliceerd.',
  newsRelated: 'Meer nieuws',
  newsBackToOverview: 'Al het nieuws',
  articlesTitle: 'Artikelen',
  articlesIntro: 'Beschouwingen, interviews en achtergrondverhalen over samenleven en zingeving.',
  articlesEmpty: 'Er zijn nog geen artikelen gepubliceerd.',
  articlesRelated: 'Meer artikelen',
  articlesBackToOverview: 'Alle artikelen',
  articlesBy: 'Door',
  articlesTopics: 'Onderwerpen',

  // Photos and videos inside a text (src/components/RichTextContent.tsx)
  richTextVideoFallback: 'Uw browser kan deze video niet afspelen. U kunt de video downloaden.',
  richTextCaptionsLabel: 'Nederlands',
  richTextGalleryLabel: "Fotoreeks",
  richTextOpenPhoto: 'Foto op volle grootte openen',

  // Agenda (ROADMAP 2.4)
  eventsTitle: 'Agenda',
  eventsIntro: 'Overzicht van onze activiteiten en evenementen',
  eventsUpcoming: 'Aankomend',
  eventsPast: 'Afgelopen',
  eventsPeriodLabel: 'Periode',
  eventsFilterCity: 'Stad',
  eventsFilterTheme: 'Thema',
  eventsFilterAudience: 'Doelgroep',
  eventsFilterAll: 'Alle',
  eventsFilterApply: 'Filteren',
  eventsFilterReset: 'Filters wissen',
  eventsFilterLegend: 'Filter de agenda',
  eventsEmptyUpcoming: 'Er staan op dit moment geen activiteiten gepland.',
  eventsEmptyPast: 'Er zijn nog geen afgelopen activiteiten.',
  eventsEmptyFiltered: 'Geen activiteiten gevonden met deze filters.',
  eventsFree: 'Gratis',
  eventsRegister: 'Aanmelden',
  eventsDate: 'Datum',
  eventsTime: 'Tijd',
  eventsLocation: 'Locatie',
  eventsCapacity: 'Capaciteit',
  eventsPeople: 'personen',
  eventsPrice: 'Prijs',
  eventsSpotsLeft: 'plaatsen beschikbaar',
  // Aanmelden voor een evenement, voor leden.
  eventsRegisterSelf: 'Aanmelden',
  eventsRegistering: 'Bezig met aanmelden\u2026',
  eventsRegistered: 'U bent aangemeld voor dit evenement.',
  eventsRegisterError:
    'Uw aanmelding kon niet worden verwerkt. Probeer het later opnieuw.',
  eventsRegisterFull: 'Dit evenement is volgeboekt.',
  eventsRegisterClosed: 'Dit evenement is al begonnen; aanmelden kan niet meer.',
  eventsCancel: 'Afmelden',
  eventsCancelling: 'Bezig met afmelden\u2026',
  eventsCancelled: 'U bent afgemeld. Uw plaats is weer vrij.',
  eventsCancelError:
    'U kunt zich niet meer afmelden. Neem contact met ons op als dit niet klopt.',
  eventsAttended: 'U was hierbij aanwezig.',
  eventsRegisterLoginTitle: 'Aanmelden gaat met een account',
  eventsRegisterLoginBody:
    'Aanmelden voor een evenement gaat via Mijn SAMENZIN. Log in met uw account, of neem contact met ons op als u nog geen account heeft.',
  eventsRegisterLogin: 'Inloggen',
  eventsBackToOverview: 'Terug naar de agenda',

  // Vrijwilligers (ROADMAP 2.6)
  volunteerTitle: 'Vrijwilliger worden',
  volunteerIntro:
    'Wilt u meehelpen? Laat hieronder uw gegevens achter, dan nemen wij contact met u op.',
  volunteerNameLabel: 'Naam',
  volunteerEmailLabel: 'E-mailadres',
  volunteerInterestLabel: 'Waar wilt u bij helpen?',
  volunteerInterestAny: 'Geen voorkeur',
  volunteerMessageLabel: 'Vertel kort iets over uzelf',
  volunteerSubmit: 'Aanmelden',
  volunteerSubmitting: 'Bezig met versturen…',
  volunteerSuccess:
    'Bedankt voor uw aanmelding. Wij nemen zo snel mogelijk contact met u op.',
  volunteerErrorName: 'Vul uw naam in.',
  volunteerErrorEmail: 'Vul een geldig e-mailadres in.',
  volunteerErrorGeneric: 'Uw aanmelding kon niet worden verstuurd. Probeer het later opnieuw.',
  volunteerErrorTooMany:
    'U heeft kort achter elkaar meerdere aanmeldingen verstuurd. Wacht een paar minuten en probeer het opnieuw.',
  volunteerKeepForFutureLabel:
    'Als het nu niet past, mogen jullie mijn aanmelding een jaar bewaren en mij in die tijd benaderen voor ander vrijwilligerswerk.',
  volunteerPrivacyNotice:
    'Wij gebruiken uw gegevens alleen om contact met u op te nemen over vrijwilligerswerk. Zonder besluit bewaren wij ze zes maanden; wijzen wij uw aanmelding af, dan verwijderen wij ze na vier weken, of na een jaar als u daar hierboven toestemming voor geeft. Lees hoe wij met uw gegevens omgaan in onze',
  volunteerPrivacyLink: 'privacyverklaring',
  volunteerRequired: 'verplicht',

  // Word vrijwilliger, de vier stappen van docs/design/07
  volunteerStepDetails: 'Gegevens',
  volunteerStepInterests: 'Interesses',
  volunteerStepAvailability: 'Beschikbaarheid',
  volunteerStepConfirm: 'Bevestiging',
  volunteerStepsLabel: 'Stappen van het aanmeldformulier',
  volunteerStepOf: 'Stap %s van 4',
  volunteerIntakeNotice: 'Na je aanmelding nodigen we je uit voor een kort intake-gesprek.',
  volunteerNext: 'Volgende stap',
  volunteerBack: 'Vorige stap',
  volunteerPhoneLabel: 'Telefoonnummer',
  volunteerInterestsLabel: 'Interesses',
  volunteerInterestsHint: 'Kies waar u aan mee wilt helpen. Meerdere antwoorden mogelijk.',
  volunteerSkillsLabel: 'Vaardigheden',
  volunteerSkillsHint: 'Waar bent u goed in? Meerdere antwoorden mogelijk.',
  volunteerLanguageLabel: 'Taalniveau Nederlands',
  volunteerLanguagePlaceholder: 'Selecteer niveau',
  volunteerCityLabel: 'Locatie',
  volunteerCityPlaceholder: 'Stad',
  volunteerAvailabilityLabel: 'Beschikbaarheid',
  volunteerAvailabilityHint:
    'Kruis de dagdelen aan waarop u meestal kunt. U zit hier niet aan vast.',
  volunteerAvailabilityNone: 'Nog geen dagdelen aangekruist.',
  volunteerConfirmTitle: 'Klopt alles?',
  volunteerConfirmIntro: 'Controleer uw antwoorden en verstuur de aanmelding.',
  volunteerConfirmEdit: 'Wijzigen',
  volunteerConfirmSubmit: 'Aanmelding versturen',
  volunteerConfirmNothing: 'Niets ingevuld',
  volunteerErrorPhone: 'Vul een geldig telefoonnummer in, of laat het veld leeg.',
  volunteerErrorInterests: 'Kies ten minste één interesse.',
  volunteerErrorStart: 'Begin bij de eerste stap.',
  volunteerErrorExpired:
    'Uw aanmelding is verlopen omdat er te veel tijd tussen zat. Vul het formulier opnieuw in.',


  // Lid worden (ROADMAP 3.1)
  membershipTitle: 'Lid worden',
  membershipIntro:
    'Wilt u lid worden van onze stichting? Laat hieronder uw gegevens achter. Het bestuur bekijkt elke aanvraag en neemt daarna contact met u op.',
  membershipNameLabel: 'Naam',
  membershipEmailLabel: 'E-mailadres',
  membershipMotivationLabel: 'Waarom wilt u lid worden?',
  membershipSubmit: 'Aanvraag versturen',
  membershipSubmitting: 'Bezig met versturen…',
  membershipSuccess:
    'Bedankt voor uw aanvraag. Het bestuur bekijkt uw aanvraag en neemt daarna contact met u op. U bent nog geen lid.',
  membershipErrorName: 'Vul uw naam in.',
  membershipErrorEmail: 'Vul een geldig e-mailadres in.',
  membershipErrorGeneric: 'Uw aanvraag kon niet worden verstuurd. Probeer het later opnieuw.',
  membershipErrorTooMany:
    'U heeft kort achter elkaar meerdere aanvragen verstuurd. Wacht een paar minuten en probeer het opnieuw.',
  membershipPrivacyNotice:
    'Wij gebruiken uw gegevens alleen om uw aanvraag te beoordelen en contact met u op te nemen. Wordt u geen lid, dan verwijderen wij ze binnen zes maanden. Lees hoe wij met uw gegevens omgaan in onze',
  membershipPrivacyLink: 'privacyverklaring',
  membershipRequired: 'verplicht',
  membershipNoPaymentNotice:
    'Wij vragen in dit formulier niet om uw adres, geboortedatum of bankgegevens. Die zijn pas nodig als uw aanvraag is goedgekeurd.',

  // Cursussen (ROADMAP 3.4, de openbare catalogus)
  coursesTitle: 'Cursussen',
  coursesIntro: 'Ons aanbod van cursussen en trainingen',
  coursesEmpty: 'Er zijn op dit moment geen cursussen gepubliceerd.',
  coursesLevel: 'Niveau',
  coursesDuration: 'Duur',
  coursesStarts: 'Start',
  coursesStartsRolling: 'Doorlopend',
  coursesPrice: 'Deelname',
  coursesFree: 'Deelname is kosteloos',
  coursesContributionPrefix: 'Bijdrage:',
  coursesContributionSuffix: 'per cursusdeel',
  coursesContributionPending: 'Bijdrage wordt aangekondigd',
  coursesRegister: 'Aanmelden',
  coursesOpenLearning: 'Naar de cursus',
  // Inschrijven voor een cursus, voor leden. ROADMAP 3.4.
  coursesEnrol: 'Inschrijven',
  coursesEnrolling: 'Bezig met inschrijven\u2026',
  coursesEnrolled: 'U bent ingeschreven voor deze cursus.',
  coursesEnrolError:
    'Uw inschrijving kon niet worden verwerkt. Probeer het later opnieuw.',
  coursesWithdraw: 'Uitschrijven',
  coursesWithdrawing: 'Bezig met uitschrijven\u2026',
  coursesWithdrawn: 'U bent uitgeschreven voor deze cursus.',
  coursesWithdrawError:
    'U kunt zich niet meer uitschrijven. Neem contact met ons op als dit niet klopt.',
  coursesEnrolStarted:
    'U volgt deze cursus al. Uitschrijven kan niet meer; neem contact met ons op als u wilt stoppen.',
  coursesEnrolLoginTitle: 'Inschrijven gaat met een account',
  coursesEnrolLoginBody:
    'Inschrijven voor een cursus gaat via Mijn SAMENZIN. Log in met uw account, of neem contact met ons op als u nog geen account heeft.',
  coursesEnrolLogin: 'Inloggen',
  coursesEnrolProgress: 'Uw voortgang',
  coursesBackToOverview: 'Alle cursussen',

  // Mijn omgeving (ROADMAP 3.2)
  portalTitle: 'Mijn SAMENZIN',
  portalGreeting: 'Hoi',
  portalNavOverview: 'Overzicht',
  portalNavDetails: 'Mijn gegevens',
  portalLogout: 'Uitloggen',
  portalMemberSince: 'Account sinds',
  portalLoginTitle: 'Inloggen',
  portalLoginIntro:
    'Log in op Mijn SAMENZIN. Heeft u nog geen inloggegevens? Neem dan contact met ons op.',
  portalLoginEmailLabel: 'E-mailadres',
  portalLoginPasswordLabel: 'Wachtwoord',
  portalLoginSubmit: 'Inloggen',
  portalLoginSubmitting: 'Bezig met inloggen\u2026',
  portalLoginFailed: 'Het e-mailadres of wachtwoord klopt niet.',
  portalLoginLocked:
    'Dit account is tijdelijk geblokkeerd na te veel mislukte pogingen. Probeer het over een kwartier opnieuw.',
  portalLoginTooMany:
    'U heeft kort achter elkaar te vaak geprobeerd in te loggen. Wacht een paar minuten en probeer het opnieuw.',
  portalLoginForgot: 'Wachtwoord vergeten?',
  portalLoginNoAccount:
    'Heeft u nog geen account? Accounts worden door de stichting aangemaakt. Neem contact met ons op als u denkt dat u wel een account zou moeten hebben.',
  portalOverviewIntro:
    'Hier vindt u uw uren en uw gegevens. In een volgende fase komen hier ook uw taken, cursussen en evenementen bij.',
  portalDetailsTitle: 'Mijn gegevens',
  portalDetailsIntro: 'Controleer uw contactgegevens en pas ze aan als er iets verandert.',
  portalDetailsNameLabel: 'Naam',
  portalDetailsEmailLabel: 'E-mailadres',
  portalDetailsEmailFixed: 'Neem contact met ons op als uw e-mailadres moet wijzigen.',
  portalDetailsPhoneLabel: 'Telefoonnummer',
  portalDetailsStreetLabel: 'Straat en huisnummer',
  portalDetailsPostalCodeLabel: 'Postcode',
  portalDetailsCityLabel: 'Plaats',
  portalDetailsSave: 'Gegevens opslaan',
  portalDetailsSaving: 'Bezig met opslaan\u2026',
  portalDetailsSaved: 'Uw gegevens zijn opgeslagen.',
  portalDetailsError: 'Uw gegevens konden niet worden opgeslagen. Probeer het later opnieuw.',
  portalPasswordTitle: 'Wachtwoord wijzigen',
  portalPasswordCurrentLabel: 'Huidig wachtwoord',
  portalPasswordNewLabel: 'Nieuw wachtwoord',
  portalPasswordRepeatLabel: 'Herhaal het nieuwe wachtwoord',
  portalPasswordHint: 'Gebruik minimaal 12 tekens.',
  portalPasswordSubmit: 'Wachtwoord wijzigen',
  portalPasswordSubmitting: 'Bezig met wijzigen\u2026',
  portalPasswordSaved: 'Uw wachtwoord is gewijzigd.',
  portalPasswordWrongCurrent: 'Uw huidige wachtwoord klopt niet.',
  portalPasswordTooShort: 'Gebruik minimaal 12 tekens.',
  portalPasswordMismatch: 'De twee nieuwe wachtwoorden zijn niet gelijk.',
  portalPasswordError: 'Uw wachtwoord kon niet worden gewijzigd. Probeer het later opnieuw.',
  portalStatusEnded:
    'Uw account is beëindigd. Neem contact met ons op als dat niet klopt.',
  portalRequired: 'verplicht',
  headerLogin: 'Inloggen',
  donateFrequencyLabel: 'Hoe wilt u geven?',
  donateFormTitle: 'Steun ons werk',
  donateOnce: 'Eenmalig',
  donateMonthly: 'Maandelijks',
  donatePeriodic: 'Periodieke gift (5 jaar)',
  donatePaymentMethods: 'Betaalmethoden',
  donateSubmitWithAmount: 'Doneer %s',
  donateWhyPeriodicTitle: 'Waarom periodiek geven?',
  donateWhyPeriodicOne: 'Stabiele steun voor onze projecten.',
  donateWhyPeriodicTwo: 'Fiscale voordelen voor uw giften.',
  donateWhyPeriodicThree: 'Eenvoudig en betrouwbaar geregeld.',
  donateAnbiDeductible: 'Uw gift is fiscaal aftrekbaar',
  donateRecurringTitle: 'Maandelijks geven kan binnenkort',
  donateRecurringBody:
    'Maandelijks geven via automatische incasso is binnenkort mogelijk. Wilt u nu al maandelijks bijdragen? Neem contact met ons op, dan regelen wij het met u.',
  /*
   * B1 of docs/SEPA_otomatik_incasso.pdf: the two must not be confused. A
   * monthly gift is not a periodic gift in the fiscal sense, and a periodic
   * gift only is one with a written agreement signed before anything is
   * collected. No promise about deductibility while ANBI is only applied for.
   */
  donateMonthlyIntro:
    'Maandelijks steunen gaat via automatische incasso. U kunt op elk moment stoppen. Dit is geen periodieke gift in de zin van de belastingaftrek.',
  donateMonthlyPrivacyNotice:
    'Wij gebruiken uw naam en e-mailadres om uw machtiging te bevestigen, u vóór elke afschrijving te laten weten wat er wordt afgeschreven, en u te laten stoppen. Uw rekeningnummer komt nooit bij ons binnen; dat bewaart onze betaaldienst Mollie.',
  donateMandateTitle: 'Wat u afspreekt',
  donateMandateSummary:
    'Stichting Samenleving en Zingeving schrijft via haar betaaldienst Mollie elke maand %amount af van de rekening waarmee u nu betaalt, voor het eerst rond %date. De eerste maand betaalt u nu via iDEAL; daarmee legt u ook de machtiging vast. Een paar dagen vóór elke afschrijving krijgt u van ons een e-mail met het bedrag en de datum.',
  donateMandateStop:
    'U kunt op elk moment stoppen via de link in elke e-mail die u van ons krijgt. Een afschrijving kunt u binnen 8 weken via uw bank laten terugboeken.',
  donateMandateStopWithEmail:
    'U kunt op elk moment stoppen via de link in elke e-mail die u van ons krijgt, of door te mailen naar %email. Een afschrijving kunt u binnen 8 weken via uw bank laten terugboeken.',
  donateMandateConsent:
    'Ik machtig Stichting Samenleving en Zingeving om elke maand %amount van mijn rekening af te schrijven, zoals hierboven beschreven.',
  donateMonthlySubmit: 'Start maandelijkse gift: %s via iDEAL',
  donateErrorMandate: 'Vink aan dat u akkoord gaat met de machtiging.',
  donateErrorMonthlyAmount: 'Vul een bedrag in tussen € 1 en € 1.000.',
  donatePeriodicTitle: 'Een periodieke gift legt u samen met ons vast',
  donatePeriodicBody:
    'Een periodieke gift loopt vijf jaar en legt u vast in een schriftelijke overeenkomst tussen u en de stichting. Zonder die overeenkomst geldt een gift niet als periodiek. Zo gaat het:',
  donatePeriodicStepOne: 'Neem contact met ons op; wij sturen u de overeenkomst toe.',
  donatePeriodicStepTwo:
    'U tekent de overeenkomst en stuurt hem per post terug of geeft hem af. Stuur uw BSN nooit per e-mail.',
  donatePeriodicStepThree:
    'Wij sturen u een link. Daarmee betaalt u de eerste termijn via iDEAL, en daarna schrijven wij de termijnen automatisch af.',
  donateRecurringAction: 'Neem contact op',
  /*
   * Recurring gifts by automatische incasso (docs/SEPA_otomatik_incasso.pdf).
   * The descriptions appear on the donor's bank statement.
   */
  recurringEveryMonth: 'elke maand',
  recurringEveryYear: 'elk jaar',
  recurringMonthlyDescription: 'Maandelijkse gift Stichting Samenleving en Zingeving',
  recurringPeriodicDescription: 'Periodieke gift Stichting Samenleving en Zingeving',
  recurringMonthlyFirstDescription: 'Eerste maandelijkse gift Stichting Samenleving en Zingeving',
  recurringPeriodicFirstDescription: 'Eerste termijn periodieke gift Stichting Samenleving en Zingeving',
  /* The pages behind the links in the donor's e-mails. */
  recurringLinkTitle: 'Uw gift',
  recurringAmountLabel: 'Bedrag per termijn',
  recurringIntervalLabel: 'Hoe vaak',
  recurringTermsLabel: 'Aantal termijnen',
  recurringNextLabel: 'Volgende afschrijving',
  recurringProjectLabel: 'Bestemming',
  periodicStartTitle: 'Start uw periodieke gift',
  periodicStartIntro:
    'Wij hebben uw getekende overeenkomst ontvangen. Hieronder staat wat u met ons heeft afgesproken. U betaalt nu de eerste termijn via iDEAL; daarmee machtigt u Stichting Samenleving en Zingeving om de volgende termijnen via haar betaaldienst Mollie automatisch af te schrijven. Een paar dagen vóór elke afschrijving krijgt u een e-mail. Een afschrijving kunt u binnen 8 weken via uw bank laten terugboeken.',
  periodicStartConsent:
    'Ik machtig Stichting Samenleving en Zingeving om de termijnen van mijn periodieke gift van mijn rekening af te schrijven, zoals hierboven en in de overeenkomst beschreven.',
  periodicStartSubmit: 'Start periodieke gift: %s via iDEAL',
  periodicStartRunning: 'Uw periodieke gift loopt al. U hoeft niets meer te doen.',
  recurringNotRunning: 'Deze gift loopt niet (meer). Er wordt niets afgeschreven.',
  stopTitle: 'Maandelijkse gift stopzetten',
  stopIntro:
    'Wilt u uw maandelijkse gift stopzetten? Dan trekken wij uw machtiging direct in en wordt er niets meer afgeschreven.',
  stopSubmit: 'Ja, zet mijn maandelijkse gift stop',
  stopDoneTitle: 'Uw maandelijkse gift is stopgezet',
  stopDoneBody:
    'Uw machtiging is ingetrokken en er wordt niets meer afgeschreven. U krijgt hiervan ook een bevestiging per e-mail. Hartelijk dank voor uw steun tot nu toe.',
  stopPeriodic:
    'Uw periodieke gift loopt volgens de overeenkomst die u met ons heeft getekend. Wilt u er vervroegd mee stoppen? Neem dan contact met ons op; dat heeft gevolgen voor de overeenkomst, en wij regelen het met u.',
  stopError: 'Het stopzetten is niet gelukt. Probeer het later opnieuw, of neem contact met ons op.',
  recurringStartedTitle: 'Uw gift is gestart',
  recurringStartedBody:
    'De eerste betaling is gelukt en uw machtiging is vastgelegd. U ontvangt een bevestiging per e-mail, met de datum van de eerste afschrijving en hoe u kunt stoppen.',
  recurringRetryByMail: 'U kunt het opnieuw proberen met de link in onze e-mail.',
  donateNotLiveTitle: 'Online doneren kan nog niet',
  donateNotLiveBody:
    'De koppeling met onze betaaldienst is nog niet actief. U ziet het formulier alvast; zodra de bankrekening en Mollie geregeld zijn, werkt de knop hieronder.',

  headerMyAccount: 'Mijn SAMENZIN',
  portalNavHours: 'Mijn uren',
  portalNavTasks: 'Mijn taken',
  portalNavCourses: 'Mijn cursussen',
  portalNavEvents: 'Mijn evenementen',
  portalRoleVrijwilliger: 'Vrijwilliger',
  portalRoleLid: 'Deelnemer',
  portalRoleBestuur: 'Bestuurslid',
  portalCommissionPrefix: 'commissie',
  portalStatOpenTasks: 'Open taken',
  portalStatThisWeek: 'Deze week',
  portalStatDone: 'Afgerond',
  portalStatHours: 'Uren',
  portalTasksTitle: 'Mijn taken',
  portalTasksEmpty: 'U heeft op dit moment geen taken.',
  portalTasksAssignedTo: 'Toegewezen aan',
  portalTasksDueToday: 'Vandaag',
  portalTasksDueTomorrow: 'Morgen',
  portalTasksDueThisWeek: 'Deze week',
  portalTasksOverdue: 'Te laat',
  portalTasksDone: 'Afgerond',
  portalTasksNoDeadline: 'Geen deadline',
  portalTasksToggleDone: 'Markeer als afgerond',
  portalTasksToggleOpen: 'Markeer als niet afgerond',
  portalTasksError: 'De taak kon niet worden bijgewerkt. Probeer het later opnieuw.',
  portalCoursesTitle: 'Mijn cursussen',
  portalCoursesEmpty: 'U volgt op dit moment geen cursussen.',
  portalCoursesProgress: 'Voortgang',
  portalLearningBody:
    'Online lessen, toetsen en certificaten vindt u in onze leeromgeving. U bent daar meteen ingelogd.',
  portalLearningOpen: 'Naar de leeromgeving',
  portalLearningUnavailable:
    'De leeromgeving is nu niet bereikbaar. Mogelijk ontbreken er cursussen of is de voortgang niet actueel.',
  portalLearningError:
    'De leeromgeving kon niet worden geopend. Probeer het later opnieuw of neem contact met ons op.',
  portalEventsTitle: 'Mijn evenementen',
  portalEventsEmpty: 'U bent op dit moment voor geen enkel evenement aangemeld.',
  portalEventsAttended: 'Aanwezig geweest',
  portalEventsUpcoming: 'Aankomend',
  portalEventsPast: 'Geweest',

  portalHoursTitle: 'Mijn uren',
  portalHoursIntro:
    'Houd hier bij hoeveel tijd u als vrijwilliger heeft besteed. U kunt uw eigen invoer altijd aanpassen of verwijderen.',
  portalHoursAddTitle: 'Uren toevoegen',
  portalHoursDateLabel: 'Datum',
  portalHoursHoursLabel: 'Aantal uren',
  portalHoursActivityLabel: 'Wat heeft u gedaan?',
  portalHoursCommissionLabel: 'Voor welke commissie?',
  portalHoursCommissionNone: 'Geen specifieke commissie',
  portalHoursSubmit: 'Uren opslaan',
  portalHoursSubmitting: 'Bezig met opslaan\u2026',
  portalHoursSaved: 'Uw uren zijn opgeslagen.',
  portalHoursDeleted: 'De invoer is verwijderd.',
  portalHoursDelete: 'Verwijderen',
  portalHoursDeleteLabel: 'Verwijder de uren van',
  portalHoursEmpty: 'U heeft nog geen uren ingevoerd.',
  portalHoursTotalThisYear: 'Totaal dit jaar',
  portalHoursTotalAll: 'Totaal sinds het begin',
  portalHoursUnit: 'uur',
  portalHoursErrorDate: 'Vul een datum in die niet in de toekomst ligt.',
  portalHoursErrorHours: 'Vul een aantal uren in tussen 0,25 en 24.',
  portalHoursErrorActivity: 'Vul kort in wat u heeft gedaan.',
  portalHoursErrorGeneric: 'Uw uren konden niet worden opgeslagen. Probeer het later opnieuw.',
  portalHoursErrorDelete: 'De invoer kon niet worden verwijderd. Probeer het later opnieuw.',
  portalHoursTableDate: 'Datum',
  portalHoursTableHours: 'Uren',
  portalHoursTableActivity: 'Activiteit',
  portalHoursTableCommission: 'Commissie',
  portalHoursTableActions: 'Acties',

  // Wachtwoord vergeten, en de pagina waar een lid er een instelt.
  portalForgotTitle: 'Wachtwoord vergeten',
  portalForgotIntro:
    'Vul het e-mailadres in waarmee u bij ons bekend bent. Wij sturen u een link waarmee u een nieuw wachtwoord instelt.',
  portalForgotEmailLabel: 'E-mailadres',
  portalForgotSubmit: 'Stuur mij een link',
  portalForgotSubmitting: 'Bezig met versturen\u2026',
  /*
   * Hetzelfde antwoord of het adres bestaat of niet. Anders kan iedereen
   * uitproberen welke adressen lid zijn, en dat is precies wat een
   * ledenregister niet mag verklappen.
   */
  portalForgotSent:
    'Als dit adres bij ons bekend is, ontvangt u binnen enkele minuten een e-mail met een link. Kijk ook in uw map met ongewenste e-mail.',
  portalForgotTooMany:
    'Er zijn te veel aanvragen gedaan. Wacht tien minuten en probeer het dan opnieuw.',
  portalForgotBackToLogin: 'Terug naar inloggen',

  portalResetTitle: 'Wachtwoord instellen',
  portalResetIntro: 'Kies een wachtwoord waarmee u inlogt op Mijn SAMENZIN.',
  portalResetSubmit: 'Wachtwoord instellen',
  portalResetSubmitting: 'Bezig met instellen\u2026',
  portalResetSuccess: 'Uw wachtwoord is ingesteld. U kunt nu inloggen.',
  portalResetInvalidTitle: 'Deze link werkt niet meer',
  portalResetInvalidBody:
    'De link is verlopen of al gebruikt. Vraag op de pagina "Wachtwoord vergeten" een nieuwe link aan.',
  portalResetErrorToken:
    'Deze link is verlopen of al gebruikt. Vraag een nieuwe link aan.',
  portalResetError:
    'Uw wachtwoord kon niet worden ingesteld. Probeer het later opnieuw.',
  portalResetToLogin: 'Naar inloggen',
  portalResetRequestNew: 'Nieuwe link aanvragen',

  // Certificaten, ROADMAP 3.6.
  portalCertificatesTitle: 'Mijn certificaten',
  portalCertificatesIntro:
    'Van elke cursus die u heeft afgerond kunt u hier een certificaat opvragen.',
  portalCertificatesEmpty:
    'U heeft nog geen cursus afgerond. Zodra een cursus op 100% staat, verschijnt het certificaat hier.',
  portalCertificatesLink: 'Naar mijn certificaten',
  portalCertificateView: 'Certificaat bekijken',
  portalCertificateCompletedOn: 'Afgerond op',
  // Het certificaat zelf.
  certificateHeading: 'Certificaat van deelname',
  certificateAwardedTo: 'Dit certificaat is toegekend aan',
  /*
   * De standaardverklaring. Het bestuur kan deze overschrijven in
   * Instellingen > Certificaten; die tekst gaat voor op deze.
   */
  certificateStatementDefault:
    'heeft met goed gevolg de cursus hieronder afgerond en wordt daarvoor van harte gefeliciteerd.',
  certificateCourseLabel: 'Cursus',
  certificateDateLabel: 'Datum',
  certificateDurationLabel: 'Studielast',
  certificateSignature: 'Namens het bestuur',
  certificatePrint: 'Opslaan of afdrukken',
  certificatePrintHint:
    'Kies in het afdrukvenster "Opslaan als pdf" om het certificaat als bestand te bewaren.',
  certificateBackToList: 'Terug naar mijn certificaten',

  previewBannerTitle: 'U bekijkt een voorbeeld',
  previewBannerBody:
    'Deze pagina is nog niet gepubliceerd, of u ziet een versie die afwijkt van de gepubliceerde. Bezoekers zien dit niet.',
  previewBannerExit: 'Voorbeeld verlaten',

  errorTitle: 'Er is iets misgegaan',
  errorBody:
    'Door een storing kon deze pagina niet geladen worden. Probeer het opnieuw. Blijft het misgaan, neem dan contact met ons op.',
  errorRetry: 'Probeer opnieuw',
  errorHome: 'Naar de homepagina',

  notFoundTitle: 'Deze pagina bestaat niet',
  notFoundBody:
    'De pagina die u zoekt is verplaatst of bestaat niet meer. Ga terug naar de homepagina om verder te zoeken.',
  notFoundAction: 'Naar de homepagina',
} as const

export type Messages = typeof nl
