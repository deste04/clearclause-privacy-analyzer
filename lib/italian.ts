// What lib/topics.ts and lib/analyze.ts look for, in Italian policies. The explanations stay the English ones.
// \b only knows unaccented letters: no \b next to an "à" or an "è".

export const TOPICS_IT: Record<string, RegExp> = {
  "collection/contact": /\be-?mail\b|\bposta elettronica\b|\bnumer[oi] (di )?(telefon|cellulare)|\brecapit[oi]\b|, telefono\b|\btelefono(,| e| o) e-?mail|\bindirizzo (postale|di (casa|residenza|spedizione|fatturazione))|\bnome[ ,]+(e )?cognome\b|\b(tuo|suo|vostro|proprio) nome\b(?! utente)|\bdati (anagrafici|di contatto|identificativi)|\binformazioni di contatto\b|\bcodice fiscale\b/i,
  "collection/account": /\bnom[ei] utente\b|\busername\b|\bpassword\b|\b(dati|informazioni)( relativ[ie])? (dell|all|dell[’']|sull|del |di )[’']?(account|profilo|registrazione|accesso)|\bcredenziali\b/i,
  "collection/payment": /\bcart[ae] di (credito|debito|pagamento)|\b(dati|informazioni|metod[oi]|strument[oi]|dettagli) (di|sui|del|relativi ai) pagament|\bfatturazione\b|\biban\b|\bconto (corrente|bancario)|\bdati (bancari|finanziari)|\bcoordinate bancarie/i,
  "collection/location": /\bgps\b|\bgeolocalizz|\blocalizzazione\b|\bubicazione\b|\b(tua|sua|vostra|propria|posizione) (posizione|geografica|precisa|esatta|approssimativa)|\bposizione (del|dell[’']|geografica|precisa|esatta|approssimativa)|\bdati (sulla|relativi alla) posizione/i,
  "collection/device": /\bindirizz[oi] ip\b|\bprotocollo internet\b|\bsistema operativo\b|\b(tipo|modello) di (dispositivo|browser)|\bidentificativ[oi] (del|dei|univoc|unic|pubblicitar)|\b(dati|informazioni) (sul|sui|del|relativ[ie] al) (tuo |suo |vostro )?(dispositiv|browser|terminal)|\bdati tecnici\b|\bparametri di connessione/i,
  "collection/activity": /\bpagine (web )?(che )?(hai |ha |da te )?(visit|vist|consultat)|\bdati di (navigazione|utilizzo|traffico)|\bcronologia\b|\b(ricerche|query di ricerca|termini di ricerca|parole chiave)\b|\bfile di log\b|\blog\b|\b(modo in cui|come) (utilizz|us[ai]|interagi|naviga)|\b(tue|sue|vostre) (attività|interazioni)|\binterazioni\b|\bacquisti (effettuati|fatti)/i,
  "collection/cookies": /\bcookies?\b|\bweb beacons?|\bpixel\b|\bgif trasparenti\b|\btag\b|\barchiviazione locale\b|\barchiviat[io] in locale/i,
  "collection/content": /\b(fotografie|foto)\b|\b(contenut[oi]|file|informazioni|messaggi|recensioni|commenti) (che |da te )?(cre[ai]|pubblic|caric|invi|condivid|ricev)|\b(tuoi|suoi|vostri) (messaggi|contenuti|commenti|post)\b|\bcontenut[oi] (generat|dell[’']utente)/i,
  "collection/addressbook": /\brubrica\b|\belenco (dei )?contatti\b|\bcontatti (del|sul) (tuo |suo )?(telefono|dispositivo)|\b(tuoi|suoi) contatti\b(?! con\b)/i,
  "collection/demographic": /\bdata di nascita\b|\bsesso\b|\b(il|tuo|di) genere\b(?=[ ,.;)]*(e |o |età|$|[,.;)]))|\bdat[io] demografic|\binformazioni demografiche|\b(tua|sua|vostra|fascia di) età/i,
  "collection/health": /\b(dati|informazioni|stato) (relativ[ie] alla|sulla|di|sullo stato di) salute|\bdati sanitari|\bcondizioni mediche|\bdisabilità|\ballergie\b/i,
  "collection/biometric": /\bbiometric|\bimpront[ae] digital|\briconoscimento (facciale|vocale)/i,
  "collection/identity": /\bdocument[oi] (di|d[’'])\s?(identità|riconoscimento)|\bcarta d[’']identità|\bpassaporto\b|\bpatente\b/i,
  "collection/others": /\b(ricev|otten|raccogl|acquis|provenient|raccolt)\w*\b[^.;]{0,90}\b(da|dai|dalle|presso|tramite)\b[^.;]{0,30}\b(terz[ei]|altr[ei] (fonti|societ|aziende|utenti)|partner|fonti (pubbliche|esterne)|banche dati|social)/i,

  "usage/service": /\b(fornir|erogar|erogazione|fornitura|gestir|gestione|offrir|eseguir|esecuzione|mantener|garantir)\w*\b[^.;]{0,70}\b(serviz|prodott|sit[oi]\b|app\b|applicazion|piattaform|funzionalit|account|contratt|assistenza)/i,
  "usage/improve": /\bmiglior(ar|iamo|amento|are)|\bsvilupp(ar|o di|iamo)|\bstatistic|\banalisi\b|\banalizz|\bricerche di mercato|\bcomprendere (meglio )?(come|il modo)/i,
  "usage/communicate": /\bcontattar(ti|la|vi|lo|e l[’'])|\binviar(ti|le|vi|gli)\b|\brispond(ere|iamo) (a te|a(d una)? (domande|richieste)|al(le|la|l[’'])\s?(tu[ae]|su[ae]|vostr[ae]|domand|richiest))|\b(comunicare|comunicazioni) (con (te|voi|l[’']utente|lei)|di servizio)|\binformar(ti|la|vi)\b|\bavvisar(ti|la|vi)\b/i,
  "usage/orders": /\b(elabor|gest|evad|complet|effettu)\w*\b[^.;]{0,40}\b(pagament|ordin[ei]\b|acquist|transazion|prenotazion|spedizion|consegn)/i,
  "usage/safety": /\bfrod[ei]\b|\babus[oi]\b|\bsicurezza\b|\battività (illecit|illegal|dannos|fraudolent)|\breati\b|\bnon autorizzat/i,
  "usage/legal": /\bobbligh?[io]? (di legge|legal|giuridic|fiscal|normativ|contabil|previst)|\b(rispettar|adempi|ottemperar|conformar)\w*\b[^.;]{0,50}\b(legg|obbligh|normativ)|\bsede giudiziaria\b|\brichiest[oaie] dalla legge/i,
  "usage/personalize": /\bpersonalizz|\bconsigliar|\bsuggeri(r|men)|\bsu misura\b|\badattar/i,
  "usage/ai": /\b(addestra|allena|formazione d)\w*\b[^.;]{0,60}\b(modell|intelligenza artificiale|ia\b|ai\b|algoritm)|\bapprendimento automatico\b|\bmachine[- ]learning\b|\bintelligenza artificiale\b/i,

  "sharing/sale": /(?<!\b(diritto di|diritto a|opporsi|opporti|rifiutar\w*|richiest[ae] di|se vendiamo|qualora|smettere di|chiederci di non)\b[^.;]{0,200})(\b(vendiamo|vendere|venderemo|vendono|venduti|vendute|affittiamo|commercializziamo)\b(?![^.;]{0,20}\b(prodotti|merci|biglietti|azienda|società)\b)[^.;]{0,80}\b(dati|informazioni)\b|\b(dati|informazioni)\b[^.;]{0,80}\b(vendut[ie]|vendere)\b)/i,
  "sharing/providers": /\bfornitor[ei] (di (serviz|sistem|pagament)|estern|terz)|\bi (nostri )?fornitori\b|\bfornitori\b|\bappaltator|\bresponsabil[ei] (estern[oi] )?del trattamento\b|\bper (nostro )?conto (nostro|del titolare)|\bper nostro conto\b|\bsocietà di hosting|\bcorrier[ei]\b|\bconsulenti\b/i,
  "sharing/affiliates": /\baffiliat[ae]\b|\bcontrollat[ae]\b|\bfilial[ei]\b|\bconsociat|\bsocietà (del|collegat|appartenenti al|madre)\b|\b(nostro |stesso )gruppo\b|\bcapogruppo\b/i,
  "sharing/advertisers": /\b(condivi|comunic|divulg|trasm|trasfer|vend|ced|forni|invi)\w*\b[^.;]{0,140}\b(inserzionist|partner (pubblicitari|di marketing)|ret[ei] pubblicitari|società di marketing|fornitori di pubblicità|terz[ie][^.;]{0,30}(finalità|scopi) di marketing)/i,
  "sharing/analytics": /\bgoogle analytics\b|\bserviz[io]+ (di )?(terzi )?(di )?(analisi|analytics|statistic)|\bweb analytics\b/i,
  "sharing/authorities": /\bautorità (pubblic|giudiziari|governativ|competent|di pubblica)|\bforze dell[’']ordine\b|\borgan[oi] (governativ|giudiziar|di (polizia|vigilanza|controllo))|\bpolizia\b|\bordine (del giudice|di un tribunale|del tribunale)|\bprocediment[oi] legal|\bcitazion[ei] in giudizio|\bmandat[oi]\b|\b(richiest|obbligator|impost|previst)\w* (dalla|per) legge\b/i,
  "sharing/merger": /\bfusion[ei]\b|\bacquisizion[ei]\b(?= |,)(?! (di|dei|dell[’']|del) (dat|informazion|indirizz|consens))|\bfalliment|\briorganizzazione\b|\bcessione (di|d[’']|del|dell[’'])\s?(azienda|ramo|attività|società)|\bvendita (dell[’']azienda|della società|di beni)|\bvariazione della proprietà/i,
  "sharing/public": /\baltri utenti\b|\bpubblicamente\b|\bvisibil[ei] (a|al|agli|da)\b|\b(da|a) (chiunque|tutti)\b|\b(profilo|contenut[oi]|recension[ei]|post) pubblic/i,
  "sharing/abroad": /\btrasfer\w*\b[^.;]{0,120}\b(paes[ei]|stati uniti|estero|extra|internazional)|\bclausole contrattuali (standard|tipo)|\bdata privacy framework\b|\b(fuori|al di fuori|all[’']esterno) (dall|dell|del)[^.;]{0,20}\b(unione europea|ue|see|spazio economico)|\bpaesi terzi\b|\bextra[- ]?(ue|see)\b|\bstati uniti\b[^.;]{0,60}\bserver\b|\bserver\b[^.;]{0,60}\bstati uniti\b/i,

  "retention/needed": /\b(tempo|periodo|durata|misura|arco)\b[^.;]{0,50}\bnecessari|\bpiù a lungo d(el|i quanto) necessario|\bfin(o a quando|ché|tantoché)|\bper tutta la durata\b|\bnon (sono|servono|saranno) più( necessari)?\b|\b(minor|minima|più breve) (tempo|durata)/i,
  "retention/legal": /\bobbligh?[io]? (di legge|legal|giuridic|fiscal|normativ|contabil|previst)|\b(richiest|impost|previst|prescritt)\w* (dalla|per) (legge|normativa)|\b(legge|normativa) (vigente|applicabile)|\bprescrizione\b|\b(fiscal|contabil|tributari)|\bai sensi di legge/i,
  "retention/delete": /\bcancell|\belimin|\banonim|\bdistru(tt|gg|zion)|\brimoss|\brimozione\b/i,
  "retention/forever": /\btempo indeterminato\b|\bindefinitamente\b|\bper sempre\b|\bsenza (limiti|limite) di tempo|\bin modo permanente\b|\billimitat/i,

  "security/encryption": /\bcrittograf|\bcifra(t|tura)|\bcriptat|\bssl\b|\btls\b|\bhttps\b/i,
  "security/access": /\baccess\w*\b[^.;]{0,50}\b(limitat|ristrett|controllat|autorizzat[io]\b(?<!non autorizzat[io]))|\blimit\w*\b[^.;]{0,30}\baccesso\b|\bcontroll[oi] (degli|dell[’'])\s?access|\bpersonale (autorizzato|incaricato|istruito)|\b(soggetti|persone|dipendenti) (autorizzat|incaricat)/i,
  "security/measures": /\bmisur[ae] (di sicurezza|tecnic|organizzativ|adeguat|idone|appropriat|ragionevol|fisich)|\b(opportune|adeguate|idonee|ragionevoli|svariate|diverse) misure\b|\bfirewall\b|\bprocedure[^.;]{0,30}\b(sicurezza|tecnich)/i,
  "security/login": /\bautenticazione a (due|più) fattor|\bverifica in due passaggi|\b(tua|sua|vostra|propria) password\b|\bpassword (sicura|robusta|complessa)/i,
  "security/guarantee": /\b(non|nessun\w*|impossibile)\b[^.;]{0,100}\b(garantir|garantit|garantiamo|assolut|complet\w+ sicur|total\w+ sicur|del tutto sicur|cento per cento|100 ?%)/i,

  "rights/access": /\bdiritto (di|all[’'])\s?access|\baccedere (ai|alle)\b[^.;]{0,30}\b(dati|informazioni)|\bl[’']accesso\b[^.;]{0,40}\b(dati|rettific|aggiorn|cancell|limitaz)|\bcopia de(i|gli)\b|\bottenere (la )?conferma\b|\bottenere informazioni\b/i,
  "rights/correct": /\brettific|\bcorre(gger|zion)|\baggiorna(re|mento|rli|rle)\b(?=[^.;]{0,50}\b(dati|informazioni|eliminaz|cancellaz|limitaz|profilo))|\bmodificare i (tuoi|suoi|propri) dati/i,
  "rights/delete": /\bcancella(re|zione|rli)\b|\beliminare\b|\beliminazione\b|\bdiritto all[’']oblio\b|\brimozione\b|\bchiudere (il tuo |il suo |l[’'])\s?account/i,
  "rights/portability": /\bportabilità|\besporta(re|zione)|\bscaricare (una copia|i (tuoi|suoi|propri))|\bformato strutturato\b|\bdispositivo automatico\b/i,
  "rights/object": /\boppo(rti|rsi|rvi|sizione)\b|\blimita(re|zione)\b[^.;]{0,30}\btrattamento\b|\blimitazione\b/i,
  "rights/optout": /\bannullare l[’']iscrizione|\bdisiscri(zion|ver)|\bcancellar(ti|si) dalla (newsletter|lista)|\bnon ricevere più\b|\b(rinunciare|opporti|opporsi)\b[^.;]{0,60}\b(marketing|pubblicit|promozional|comunicazion)|\bdisattivare\b[^.;]{0,50}\b(annunci|pubblicit|notific|suggeriment|contenuti sponsorizzati)|\bopt[- ]?out\b/i,
  "rights/consent": /\b(revoc|ritir)\w*\b[^.;]{0,50}\bconsens|\bconsens\w*\b[^.;]{0,50}\brevoc/i,
  "rights/cookies": /\b(disabilit|disattiv|blocc|rifiut|elimin|cancell|gesti|control|rimuov)\w*\b[^.;]{0,50}\bcookies?\b|\bimpostazioni del (proprio |tuo |suo |vostro )?browser\b/i,
  "rights/settings": /\b(impostazioni|preferenze) (della|sulla|di|dell[’']|del|sul)\s?(privacy|tuo|suo|account|profilo|dispositivo|app)|\b(tue|sue|vostre|proprie) (impostazioni|preferenze)\b/i,
  "rights/complaint": /\breclamo\b|\bgarante (per la protezione|della privacy|privacy)|\bautorità (di controllo|garante)|\bsporgere denuncia\b/i,

  "profiling/ads": /\b(pubblicit|annunc|inserzion|messaggi pubblicitari)\w*\b[^.;]{0,50}\b(mirat|personalizzat|pertinent|interess|comportamental|in linea|in base)|\b(mirat|personalizzat|pertinent)\w*\b[^.;]{0,30}\b(pubblicit|annunc|inserzion)|\bremarketing\b|\bretargeting\b|\bcookie di (profilazione|marketing)/i,
  "profiling/marketing": /\bmarketing\b|\bpromozional|\bcomunicazioni commerciali\b|\bnewsletter\b|\bofferte\b|\bmateriale pubblicitario\b/i,
  "profiling/tracking": /\b(altri|diversi|più|di terzi)\b[^.;]{0,15}\b(siti|dispositivi|app|applicazioni)\b|\b(siti|app|applicazioni)( web)? (e app )?di (terz[ie]|terze parti)\b/i,
  "profiling/inference": /\bprofilazione\b(?<!(compresa|inclusa) la profilazione)|\b(crea|costru|elabor)\w*\b[^.;]{0,25}\bprofil[oi]\b|\bdedu(rre|ciamo|cono|tt)|\b(tuoi|suoi|vostri) interessi\b(?!(,| e| o) (i )?(tuoi |suoi )?(diritti|libertà))|\babitudini\b/i,
  "profiling/content": /\bpersonalizz\w*\b[^.;]{0,50}\b(contenut|esperienz|serviz|suggeriment|funzionalit|offert)|\b(contenut|esperienz|suggeriment|consigli|serviz)\w*\b[^.;]{0,30}\b(personalizz|pertinent)/i,
  "profiling/dnt": /\bdo not track\b|\bnon (tenere traccia|tracciare)\b|\bglobal privacy control\b|\bgpc\b|\bsegnal\w* di (non )?tracciamento/i,
  "profiling/automated": /(?<!\b(soggett|sottopost)\w*[^.;]{0,80})(\bdecision\w*\b[^.;]{0,30}\bautomatizzat|\bprocess\w* decisional\w* automatizzat|\btrattamento automatizzato\b)/i,
};

const NUMBERS = "un|uno|una|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|dodici|tredici|quattordici|quindici|diciotto|venti|ventiquattro|trenta|sessanta|novanta";
export const DURATION_IT = new RegExp(String.raw`\b(\d+|${NUMBERS})(?:\s*\([^)]{1,20}\))?\s+(?:giorn[oi] |)(or[ae]|giorn[oi]|settiman[ae]|mes[ei]|ann[oi])\b`, "i");
export const NUMBERS_IT = Object.fromEntries(NUMBERS.split("|").map((w, i) => [w, [1, 1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 18, 20, 24, 30, 60, 90][i]]));
export const UNITS_IT: Record<string, string> = { or: "hour", giorn: "day", settiman: "week", mes: "month", ann: "year" };

export const KEEP_IT = /\b(conserv|manten|cancell|elimin|memorizz|archivi|scad|anonim|durata|distru|tratten)/i;
export const RETENTION_IT = new RegExp(String.raw`\b(?:conserv|mantenut|mantenere|archivi|cancell|elimin)\w*\b[^.;]{0,140}(?:\bnecessari|\bfinché|\bfino a|\bper tutta la durata|\bnon servono più|\btempo indeterminato|${DURATION_IT.source})`, "i");

// "Dati non personali", "accessi non autorizzati", "non appena" deny nothing.
const DENIAL = /(?:(?<!\bse )\bnon\b(?! (?:solo|soltanto|appena|esaustiv|necessariamente|limitat|desider|vuo[il]|vole|personal|identific|autorizzat|pubblic|oltre|più tardi))|\bmai\b|(?<![\p{L}])né\s|\bnessun\w*)[^.;]{0,70}$/iu;
const TURN = /\b(?:ma|tuttavia|salvo|tranne|eccetto|a meno che|se|bensì|invece|fatt[aoi] (?:eccezione|salv[oi]))\b|(?<![\p{L}])però/iu;
const DENIED_AFTER = /^(?:(?!\b(?:che|per|quando|se|può|possono)\b)[^.;:]){0,80}\bnon (?:viene|vengono|sono|saranno|verranno)(?: \w+)? (?:raccolt|registrat|acquisit|rilevat)/i;
export function deniedIt(sentence: string, at: number) {
  if (DENIED_AFTER.test(sentence.slice(at)) && !TURN.test(sentence.slice(at))) return true;
  const before = sentence.slice(0, at);
  const hit = before.match(DENIAL);
  // "Non vedrai annunci mirati se non hai 18 anni" doesn't rule them out.
  if (hit && /\b(?:se non|a meno che)\b/i.test(sentence.slice(at))) return false;
  return hit ? !TURN.test(hit[0]) : /\bsenza(?: [\p{L}’']+){0,2} $/iu.test(before);
}

const refuse = (what: string, also = "") =>
  new RegExp(String.raw`(?:\b(?:disattiva|disabilita|rifiuta|blocca|impedi|nega|rinuncia|deseleziona)\w*|\b(?:opporti|opporsi|opporvi|opposizione)\b|\b(?:scegliere di|chiedere di|per) non (?:ricevere|consentire|vedere|autorizzare)|\bnon ricevere più|\brevoca\w* (?:il |del )?(?:tuo |suo )?consenso)\b[^.,;:?]{0,70}?(?:${what})${also && `|${also}`}`, "i");
export const REFUSALS_IT: Record<string, RegExp> = {
  sale: refuse(String.raw`\b(?:vendita|vendere|cessione)\b`),
  ai: refuse(String.raw`\b(?:addestra|allena)\w*\b[^.;]{0,60}\b(?:modell|intelligenza artificiale|ia\b|ai\b)`),
  ads: refuse(String.raw`\b(?:annunc|pubblicit|inserzion)\w*[^.;]{0,30}\b(?:personalizzat|mirat|interess)|\b(?:personalizzazione|contenuti)[^.;]{0,20}\bpubblicitari`),
  marketing: refuse(String.raw`\bmarketing\b|\bpromozional|\bnewsletter\b|\bcomunicazioni commerciali\b|\bofferte\b`, String.raw`\bannullare l[’']iscrizione\b|\bdisiscri(?:ver|zion)\w*|\b(?:e-?mail|newsletter)\b[^.;]{0,80}\bannulla\w* l[’'](?:iscrizione|abbonamento)`),
  cookies: refuse(String.raw`\bcookies?\b`),
  location: refuse(String.raw`\b(?:geolocalizzazione|localizzazione|posizione)\b`),
  profiling: refuse(String.raw`\bprofilazione\b|\bdecision\w*[^.;]{0,30}\bautomatizzat`),
};
export const CANNOT_IT = /\bnon (?:puoi|può|potete|potrai|potrà|è possibile|sarà possibile)/i;
export const AFTERWARDS_IT = /\b(?:se|quando|qualora) (?:disattiv|disabilit|blocc|rifiut|elimin)|\b(?:non pregiudica|potrebbe\w* non|non funzion|influi)/i;

// Every Italian policy names the GDPR: a right is limited to a place only when the sentence says where the reader lives.
const LIVES = String.raw`\b(?:residen\w+|risied\w+|viv[ie]\w*|ti trovi|si trova|vi trovate|cittadini|utenti|abitanti)\b[^.;]{0,80}`;
export const PLACES_IT: [label: string, re: RegExp][] = ([
  ["Europe", String.raw`\b(?:Unione europea|UE|SEE|Spazio economico europeo|Svizzera|Europa)\b`], ["United Kingdom", String.raw`\bRegno Unito\b`],
  ["California", String.raw`\bCalifornia\b`], ["Some US states", String.raw`\b(?:Colorado|Connecticut|Virginia|Utah|Texas|alcuni stati (?:americani|degli Stati Uniti))\b`],
  ["Brazil", String.raw`\bBrasile\b`], ["Canada", String.raw`\bCanada\b`], ["Australia", String.raw`\bAustralia\b`], ["Japan", String.raw`\bGiappone\b`], ["South Korea", String.raw`\bCorea\b`], ["India", String.raw`\bIndia\b`],
] as const).map(([label, where]) => [label, new RegExp(LIVES + where, "i")]);
export const SOMEWHERE_IT = /\b(?:a seconda|in base) (?:del|della|dell[’']|al|alla|di)\s?(?:tuo |tua |suo |sua |propri[oa] )?(?:paese|giurisdizione|luogo|area geografica|residenza|dove)|\b(?:alcuni|determinati|certi) (?:paesi|stati)\b|\balcune (?:giurisdizioni|regioni|aree)\b/i;
