/* Calculus Fennicus II — one language for the whole site (classic script, before app.js).
 *
 * The reader's choice (FI / EN) is stored in localStorage and holds everywhere — sign-in page,
 * home page, Q&A, reader, comments and search — until the reader changes it. Every language
 * switch calls CF2L.set(), which re-translates the static markup and fires the window event
 * 'cf2:lang' so the dynamic views can re-render.
 *
 * Static markup: data-i18n (text), data-i18n-html (trusted markup from this table),
 * data-i18n-title, data-i18n-ph (placeholder), data-i18n-aria (aria-label).
 * Dynamic text: CF2L.t('key', arg0, arg1 …) fills {0}, {1} …
 */
(function () {
  var KEY = (window.CF2_CONFIG && window.CF2_CONFIG.langKey) || 'cf2-lang';
  var T = {
    // sign-in page
    'gate.sub': ['— Oppimisen ja tekoälyn matematiikka', '— The Mathematics of Learning and Artificial Intelligence'],
    'gate.tag': ['Juhani Pitkärannan Calculus Fennicus -teoksen jatko-osa, luettavissa kutsutuille lukijoille.',
      'A sequel to Juhani Pitkäranta’s Calculus Fennicus, open to invited readers.'],
    'gate.reqPh': ['Viesti kirjoittajalle (vapaaehtoinen), esim. kuka olet ja miksi haluat lukea kirjaa',
      'A message to the author (optional), e.g. who you are and why you would like to read the book'],
    'gate.req': ['Pyydä käyttöoikeutta', 'Request access'],
    'gate.out': ['Kirjaudu ulos ja vaihda tiliä', 'Sign out and switch account'],
    'gate.author': ['Tekijä', 'Author'],
    'gate.sending': ['Lähetetään…', 'Sending…'],
    'gate.reqSent': ['Pyyntö lähetetty kirjoittajalle ({0}). Saat tiedon, kun käyttöoikeus on lisätty — kirjaudu silloin uudelleen.',
      'Request sent to the author ({0}). You will be told when access has been added — then sign in again.'],
    'gate.retry': ['Yritä uudelleen', 'Try again'],
    'gate.reqFail': ['Pyynnön lähetys epäonnistui. Yritä hetken kuluttua uudelleen.', 'Sending the request failed. Please try again in a moment.'],
    'gate.checking': ['Tarkistetaan käyttöoikeutta…', 'Checking access…'],
    'gate.net': ['Avainpalveluun ei saatu yhteyttä. Yritä hetken kuluttua uudelleen.', 'Could not reach the key service. Please try again in a moment.'],
    'gate.decrypt': ['Avain saatiin, mutta sisällön purku epäonnistui. Sivustoa saatetaan päivittää — yritä hetken kuluttua.',
      'The key arrived, but the content could not be decrypted. The site may be updating — please try again in a moment.'],
    'gate.denied': ['Ei käyttöoikeutta ({0}).', 'No access ({0}).'],
    'gate.badToken': ['Kirjautuminen ei kelvannut. Kirjaudu uudelleen.', 'The sign-in was not accepted. Please sign in again.'],
    'gate.http': ['Avainpalvelu vastasi virheellä ({0}).', 'The key service returned an error ({0}).'],
    'gate.dev': ['Kehitystila: paikallinen avainpalvelu.', 'Development mode: local key service.'],
    'gate.gis': ['Google-kirjautumista ei voitu ladata. Tarkista verkkoyhteys tai selaimen eston asetukset.', 'Google sign-in could not be loaded. Check your network connection or your browser’s blocking settings.'],
    'auth.signin': ['Kirjaudu Google-tilillä', 'Sign in with Google'],
    'auth.signinDev': ['Kirjaudu (kehitystila)', 'Sign in (development)'],
    'auth.out': ['Kirjaudu ulos', 'Sign out'],
    'auth.outTitle': ['Kirjaudu ulos ja lukitse sisältö', 'Sign out and lock the content'],
    'auth.expired': ['Kirjautuminen vanhentui — kirjaudu uudelleen kommentoidaksesi', 'Your sign-in expired — sign in again to comment'],
    'noSave': ['Tallennus ja tulostus eivät ole käytössä.', 'Saving and printing are turned off.'],
    'theme': ['Vaihda teema', 'Switch theme'],

    // home page chrome (the texts themselves come from content.json)
    'nav.read': ['Lue', 'Read'], 'nav.parts': ['Osat', 'Parts'], 'nav.vols': ['Kaksi nidettä', 'Two volumes'],
    'nav.qa': ['Kysymykset', 'Q&A'], 'nav.cmp': ['Vertailu', 'Comparison'], 'nav.author': ['Tekijä', 'Author'],
    'nav.vol1': ['Nide 1 ↗', 'Volume 1 ↗'],
    'home.read': ['Lue kirja', 'Read the book'], 'home.browse': ['Selaa osia', 'Browse the parts'],
    'home.pdf': [' · PDF ladattavissa', ' · PDF available'], 'home.open': ['Avaa lukijassa →', 'Open in the reader →'],
    'home.pp': ['{0} s.', '{0} pp.'], 'home.pageAbbr': ['s.', 'p.'],
    'home.chapters': ['{0} lukua', '{0} chapters'], 'home.exercises': [' · {0} tehtävää', ' · {0} exercises'],
    'home.openPart': ['Avaa osa →', 'Open the part →'], 'home.solutions': ['Ratkaisut →', 'Solutions →'],
    'home.license': ['Lisenssi', 'Licence'], 'home.version': ['Versio', 'Version'],
    'home.qaHeading': ['Kysymyksiä ja vastauksia', 'Questions and answers'],
    'home.qaIntro': ['Lukijoiden kysymyksiä kirjasta. Jokaiseen vastataan kuvalla ja lyhyellä tekstillä.',
      'Readers’ questions about the book, each answered with a picture and a short text.'],
    'cmp.barTitle': ['{0} s. kirja + {1} s. {2}', '{0} pp. book + {1} pp. {2}'], 'cmp.sol': ['ratkaisut', 'solutions'],
    'cmp.approx': ['n. ', 'c. '],

    // reader
    'r.home': ['Etusivu', 'Home'], 'r.toc': ['Sisällysluettelo', 'Contents'], 'r.docs': ['Dokumentti', 'Document'],
    'r.kirja': ['Kirja', 'Book'], 'r.ratkaisut': ['Ratkaisut', 'Solutions'], 'r.ratkaisutS': ['Ratk.', 'Sol.'],
    'r.kartta': ['Lukukartta', 'Reading map'], 'r.karttaS': ['Kartta', 'Map'],
    'r.prev': ['Edellinen sivu', 'Previous page'], 'r.next': ['Seuraava sivu', 'Next page'],
    'r.page': ['Sivu', 'Page'], 'r.pageTitle': ['Sivunumero kirjan omalla numeroinnilla', 'Page number as printed in the book'],
    'r.back': ['Takaisin (Alt+←) — palaa kohtaan, josta seurasit linkkiä', 'Back (Alt+←) — return to where you followed the link'],
    'r.zout': ['Loitonna (⌘/Ctrl −)', 'Zoom out (⌘/Ctrl −)'], 'r.zfit': ['Sovita leveyteen (⌘/Ctrl 0)', 'Fit width (⌘/Ctrl 0)'],
    'r.zpage': ['Sovita sivu', 'Fit page'], 'r.zin': ['Lähennä (⌘/Ctrl +)', 'Zoom in (⌘/Ctrl +)'],
    'r.search': ['Hae tekstistä (⌘/Ctrl F)', 'Search the text (⌘/Ctrl F)'], 'r.copy': ['Kopioi linkki tähän kohtaan', 'Copy a link to this place'],
    'r.dl': ['Lataa PDF', 'Download PDF'], 'r.owner': ['Kaikkien lukijoiden kommentit (vain omistaja)', 'All readers’ comments (owner only)'],
    'r.comments': ['Kommentit', 'Comments'],
    'r.cmtTitle': ['Kommentoi nykyistä sivua — tai maalaa ensin sana/lause, tai vedä laatikko kuvan päälle',
      'Comment on this page — or first select a word or sentence, or drag a box over a figure'],
    'r.cmt': ['💬 Kommentoi', '💬 Comment'],
    'r.srch': ['Haku', 'Search'], 'r.srchPh': ['Hae dokumentista…', 'Search the document…'], 'r.srchWord': ['Hakusana', 'Search term'],
    'r.srchPrev': ['Edellinen osuma (Shift+Enter)', 'Previous match (Shift+Enter)'], 'r.srchNext': ['Seuraava osuma (Enter)', 'Next match (Enter)'],
    'r.close': ['Sulje (Esc)', 'Close (Esc)'], 'r.closeS': ['Sulje', 'Close'],
    'r.allCmts': ['Kaikki kommentit', 'All comments'], 'r.ownerPh': ['Suodata: nimi, teksti, s. 19…', 'Filter: name, text, p. 19…'],
    'r.ownerFilter': ['Suodata kommentteja', 'Filter comments'], 'r.reload': ['Päivitä', 'Refresh'],
    'r.tocHead': ['Sisällys', 'Contents'], 'r.opening': ['Avataan…', 'Opening…'],
    'r.fab': ['Kommentoi valittua kohtaa', 'Comment on the selection'],
    'r.openFail': ['Dokumentin avaus epäonnistui: {0}', 'Opening the document failed: {0}'],
    'r.vol1Link': ['Avaa niteessä 1 (uusi välilehti)', 'Open in volume 1 (new tab)'],
    'r.notFound': ['Kohdetta ei löytynyt: {0}', 'Target not found: {0}'],
    'r.copied': ['Linkki kopioitu: {0}', 'Link copied: {0}'], 'r.copyPrompt': ['Kopioi linkki:', 'Copy the link:'],
    'r.fiOnly': ['Vain suomeksi', 'Finnish only'], 'r.dlFail': ['Lataus epäonnistui', 'Download failed'], 'r.open': ['Avaa', 'Open'],

    // comments
    'c.dlg': ['Kommentti', 'Comment'], 'c.expired': ['Kirjautumisesi on vanhentunut. Kirjaudu uudelleen (oikea yläkulma) jättääksesi kommentin.',
      'Your sign-in has expired. Sign in again (top right) to leave a comment.'],
    'c.type': ['Kommentin tyyppi', 'Comment type'], 'c.general': ['Yleinen huomio', 'General remark'],
    'c.typo': ['Kirjoitus-/kielivirhe', 'Typo / language error'], 'c.content': ['Sisältö / matematiikka', 'Content / mathematics'],
    'c.question': ['Kysymys', 'Question'], 'c.suggestion': ['Ehdotus', 'Suggestion'],
    'c.micTitle': ['Sanele kommentti', 'Dictate a comment'], 'c.mic': ['🎤 Sanele', '🎤 Dictate'],
    'c.recTitle': ['Äänitä kommentti', 'Record a comment'], 'c.rec': ['● Äänitä', '● Record'],
    'c.recStop': ['■ Lopeta äänitys', '■ Stop recording'], 'c.recDone': ['● Äänitetty ✓', '● Recorded ✓'],
    'c.listening': ['● kuuntelee…', '● listening…'], 'c.ph': ['Kirjoita tai sanele kommenttisi tähän…', 'Write or dictate your comment here…'],
    'c.private': ['Kommentit tulevat vain kirjoittajalle, eivät näy muille lukijoille.', 'Comments go to the author only; other readers do not see them.'],
    'c.cancel': ['Peruuta', 'Cancel'], 'c.send': ['Lähetä', 'Send'], 'c.sendAs': ['Lähetä ({0})', 'Send ({0})'],
    'c.onSel': ['Kommentti — {0}, s. {1}', 'Comment — {0}, p. {1}'],
    'c.onArea': ['Kommentti merkitystä alueesta — {0}, s. {1}', 'Comment on the marked area — {0}, p. {1}'],
    'c.onPage': ['Kommentti koko sivusta — {0}, s. {1}', 'Comment on the whole page — {0}, p. {1}'],
    'c.noDictation': ['Selain ei tue sanelua. Kokeile Chromea tai Safaria.', 'This browser does not support dictation. Try Chrome or Safari.'],
    'c.audioSoon': ['Äänitallennus otetaan käyttöön pian.', 'Audio recording is coming soon.'],
    'c.noMic': ['Mikrofonia ei saatu käyttöön.', 'Could not access the microphone.'],
    'c.empty': ['Kirjoita tai sanele kommentti.', 'Please write or dictate a comment.'],
    'c.audioFail': ['Äänen lataus epäonnistui — teksti lähetetään silti.', 'Uploading the audio failed — the text is sent anyway.'],
    'c.dev': ['Kehitystila: kommentti tallennettiin vain tähän selaimeen.', 'Development mode: the comment was saved in this browser only.'],
    'c.thanks': ['Kiitos! Kommentti tallennettu.', 'Thank you! Comment saved.'], 'c.fail': ['Lähetys epäonnistui: {0}', 'Sending failed: {0}'],
    'c.mine': ['Oma kommenttisi', 'Your comment'], 'c.audio': ['(ääni)', '(audio)'],
    'c.hint': ['<span>✍️ <b>Kommentoi sanaa tai lausetta:</b> {0} → paina <b>💬 Kommentoi</b>.{1} Koko sivua voi kommentoida yläpalkin napista.</span>',
      '<span>✍️ <b>Comment on a word or sentence:</b> {0} → press <b>💬 Comment</b>.{1} To comment on the whole page, use the button in the top bar.</span>'],
    'c.hintTouch': ['paina tekstiä pitkään ja säädä valintaa', 'press and hold the text and adjust the selection'],
    'c.hintMouse': ['maalaa teksti hiirellä', 'select the text with the mouse'],
    'c.hintFig': [' <b>Kuvaa</b> voit kommentoida vetämällä hiirellä laatikon sen päälle.', ' To comment on a <b>figure</b>, drag a box over it with the mouse.'],

    // search
    's.none': ['Ei osumia', 'No matches'],
    's.indexing': ['Indeksoidaan… {0}/{1}', 'Indexing… {0}/{1}'], 's.page': ['s. {0}', 'p. {0}'],
    's.more': ['… ja {0} osumaa lisää (tarkenna hakua)', '… and {0} more matches (refine the search)'],
  };
  function lang() { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'fi'; } catch (_) { return 'fi'; } }
  function t(k) {
    var v = T[k]; if (!v) return k;
    var s = v[lang() === 'en' ? 1 : 0];
    for (var i = 1; i < arguments.length; i++) s = s.split('{' + (i - 1) + '}').join(String(arguments[i]));
    return s;
  }
  function apply(root) {
    root = root || document;
    var each = function (attr, fn) { var a = root.querySelectorAll('[' + attr + ']'); for (var i = 0; i < a.length; i++) fn(a[i], a[i].getAttribute(attr)); };
    each('data-i18n', function (e, k) { e.textContent = t(k); });
    each('data-i18n-html', function (e, k) { e.innerHTML = t(k); });
    each('data-i18n-title', function (e, k) { e.title = t(k); });
    each('data-i18n-ph', function (e, k) { e.placeholder = t(k); });
    each('data-i18n-aria', function (e, k) { e.setAttribute('aria-label', t(k)); });
    document.documentElement.lang = lang();
    var on = document.querySelectorAll('.langsel.static button[data-lang]');
    for (var j = 0; j < on.length; j++) { var b = on[j], me = b.getAttribute('data-lang') === lang(); b.classList.toggle('on', me); b.setAttribute('aria-pressed', me ? 'true' : 'false'); }
  }
  function set(l) {
    if (l !== 'en' && l !== 'fi') return;
    var changed = lang() !== l;
    try { localStorage.setItem(KEY, l); } catch (_) {}
    apply();
    if (changed) window.dispatchEvent(new CustomEvent('cf2:lang', { detail: l }));
  }
  window.CF2L = { lang: lang, set: set, t: t, apply: apply };
  // FI/EN buttons in static markup (sign-in page): class "langsel static".
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.langsel.static button[data-lang]');
    if (b) set(b.getAttribute('data-lang'));
  });
  apply();
})();
