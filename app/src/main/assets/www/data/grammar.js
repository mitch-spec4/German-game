// Grammar topics.  q lines: sentence with ___|correct|wrong|wrong|why
window.DATA = window.DATA || {};
DATA.grammar = [
{id:'perfekt',t:'Perfekt & Präteritum',en:'Talking about the past',city:0,
h:`<p>When speaking, Germans mostly use the <b>Perfekt</b>: <i>haben/sein</i> in position 2, participle at the end.</p><table><tr><td>haben</td><td>Ich <b>habe</b> Pizza <b>gegessen</b>.</td></tr><tr><td>sein</td><td>Ich <b>bin</b> nach Köln <b>gefahren</b>.</td></tr></table><p><b>sein</b> goes with movement from A to B (gehen, fahren, fliegen), change of state (aufwachen, sterben, werden) and <i>sein, bleiben, passieren</i>.</p><p><b>Participles:</b> regular <i>ge-…-t</i>, irregular <i>ge-…-en</i>. No <i>ge-</i> with be-, ver-, er-, ent-, zer- or -ieren: <i>besucht, verstanden, studiert</i>. Separable: <i>ein<b>ge</b>kauft</i>.</p><p>Use <b>Präteritum</b> for <i>war, hatte</i>, modal verbs (<i>musste, konnte</i>) and in written stories (<i>ging, kam, fand</i>).</p>`,
q:`Wir ___ gestern ins Kino gegangen.|sind|haben|werden|gehen shows movement, so it takes sein.
Ich habe meine Tante in Hamburg ___.|besucht|gebesucht|besuchen|Verbs with be- have no ge-.
Er ist um sechs Uhr ___.|aufgestanden|aufgesteht|geaufstanden|aufstehen is separable and irregular: auf-ge-standen.
Was ___ hier passiert?|ist|hat|wird|passieren always takes sein.
Sie ___ den ganzen Tag zu Hause geblieben.|ist|hat|war|bleiben takes sein, even without movement.
Hast du schon ___?|eingekauft|geeinkauft|einkauft|Separable verb: ein-ge-kauft.
Letztes Jahr ___ ich krank und musste im Bett bleiben.|war|bin|wurde sein|The past of sein is usually Präteritum: war.
Mein Bruder hat in Wien ___.|studiert|gestudiert|studieren|Verbs ending in -ieren have no ge-.
Der Mann ___ langsam die Straße entlang.|ging|gang|gehte|gehen – ging – gegangen.
Wir haben den ganzen Abend ___.|getanzt|getanzen|tanzt|Regular verb: ge-tanz-t.`},
{id:'wechsel',t:'Wechselpräpositionen',en:'Where to? Where?',city:1,
h:`<p>Nine prepositions take <b>two cases</b>: <i>an, auf, hinter, in, neben, über, unter, vor, zwischen</i>.</p><table><tr><td><b>Wohin?</b> movement to a place</td><td>Akkusativ</td><td>Ich gehe in <b>die</b> Küche.</td></tr><tr><td><b>Wo?</b> location</td><td>Dativ</td><td>Ich bin in <b>der</b> Küche.</td></tr></table><p>Verb pairs: <i>stellen/legen/setzen/hängen</i> + Akk. (action) and <i>stehen/liegen/sitzen/hängen</i> + Dat. (position).</p><p>Short forms: in dem = <b>im</b>, an dem = <b>am</b>, in das = <b>ins</b>, an das = <b>ans</b>.</p>`,
q:`Ich stelle die Blumen auf ___ Tisch.|den|dem|der|Wohin? → accusative (der Tisch → den).
Das Bild hängt an ___ Wand.|der|die|dem|Wo? → dative (die Wand → der).
Wir gehen heute Abend ___ Theater.|ins|im|in der|Wohin? in + das = ins.
Die Katze schläft unter ___ Sofa.|dem|das|den|Wo? → dative (das → dem).
Leg das Buch bitte neben ___ Lampe.|die|der|dem|legen = Wohin? → accusative.
Zwischen ___ Häusern ist ein kleiner Garten.|den|die|der|Wo? → dative plural: den Häusern.
Er hat das Auto vor ___ Garage gestellt.|die|der|das|stellen = Wohin? → accusative.
Im Sommer sitzen wir oft auf ___ Balkon.|dem|den|der|Wo? → dative (der → dem).
Sie setzt sich auf ___ Stuhl.|den|dem|der|sich setzen = movement → accusative.
Die Kinder spielen hinter ___ Haus.|dem|das|den|Wo? → dative.`},
{id:'dativ',t:'Dativ & Akkusativ',en:'Verbs, objects and pronouns',city:2,
h:`<table><tr><th></th><th>der</th><th>die</th><th>das</th><th>Pl.</th></tr><tr><td>Akk.</td><td>den</td><td>die</td><td>das</td><td>die</td></tr><tr><td>Dat.</td><td>dem</td><td>der</td><td>dem</td><td>den +n</td></tr></table><p><b>Verbs with dative:</b> helfen, danken, gefallen, gehören, passen, schmecken, antworten, gratulieren, glauben, fehlen.</p><p><b>Always dative:</b> aus, bei, mit, nach, seit, von, zu, gegenüber. <b>Always accusative:</b> durch, für, gegen, ohne, um.</p><p>Two objects: the person is dative. Ich gebe <b>dem Kind</b> einen Apfel. Pronouns: the accusative pronoun comes first: Ich gebe <b>ihn ihm</b>.</p>`,
q:`Kann ich ___ helfen?|Ihnen|Sie|Ihr|helfen takes the dative.
Das Kleid gefällt ___ sehr gut.|mir|mich|ich|gefallen takes the dative.
Ich habe ein Geschenk für ___ Bruder.|meinen|meinem|mein|für takes the accusative.
Wir fahren mit ___ Auto meiner Eltern.|dem|das|den|mit takes the dative.
Dieses Handy gehört ___ Kollegin.|meiner|meine|meinen|gehören takes the dative (die → -er).
Ohne ___ Pass können Sie nicht fliegen.|Ihren|Ihrem|Ihr|ohne takes the accusative (der Pass).
Sie wohnt seit ___ Jahr in Hannover.|einem|einen|ein|seit takes the dative.
Ich danke ___ für die schnelle Antwort.|euch|ihr|eure|danken takes the dative: euch.
Wo ist mein Kaffee? – Ich habe ___ dir schon gebracht.|ihn|ihm|es|der Kaffee, accusative → ihn.
Er hat ___ Kindern eine Geschichte erzählt.|den|die|der|The person receiving is dative plural: den Kindern.`},
{id:'adjektiv',t:'Adjektivdeklination',en:'Adjective endings',city:3,
h:`<p>Ask first: does the article already show the case?</p><table><tr><th>after der/die/das</th><th>der</th><th>die</th><th>das</th><th>Pl.</th></tr><tr><td>Nom.</td><td>-e</td><td>-e</td><td>-e</td><td>-en</td></tr><tr><td>Akk.</td><td>-en</td><td>-e</td><td>-e</td><td>-en</td></tr><tr><td>Dat.</td><td>-en</td><td>-en</td><td>-en</td><td>-en</td></tr></table><p>After <b>ein/kein/mein</b>: ein neu<b>er</b> Tisch, eine neu<b>e</b> Uhr, ein neu<b>es</b> Haus.</p><p><b>Without an article</b> the adjective takes the article's ending: kalt<b>er</b> Kaffee, frisch<b>e</b> Milch, gut<b>es</b> Brot, mit frisch<b>em</b> Brot.</p><p>Tip: in the dative after an article it is always <b>-en</b>.</p>`,
q:`Das ist ein ___ Restaurant.|gutes|guter|gute|ein + das-noun → -es.
Ich nehme den ___ Salat.|frischen|frische|frischer|Accusative masculine → -en.
Wir haben in einem ___ Hotel übernachtet.|kleinen|kleinem|kleines|Dative after an article → -en.
___ Kaffee schmeckt mir nicht.|Kalter|Kalte|Kaltes|No article: takes the ending of der → -er.
Die ___ Gäste sind schon da.|ersten|erste|erster|Plural after die → -en.
Sie trägt eine ___ Jacke.|rote|roten|roter|eine + accusative feminine → -e.
Ich trinke gern Tee mit ___ Milch.|warmer|warme|warmen|No article, dative feminine → -er.
Er sucht einen ___ Job.|neuen|neuer|neue|Accusative masculine → -en.
Unsere ___ Freunde kommen zum Fest.|alten|alte|alter|Plural after unsere → -en.
Zum Frühstück esse ich ___ Brot.|dunkles|dunkle|dunklen|No article: das Brot → -es.`},
{id:'nebensatz',t:'Nebensätze: weil, dass, wenn, obwohl',en:'Subordinate clauses',city:4,
h:`<p>After <b>weil, dass, wenn, ob, obwohl, damit, da</b> the conjugated verb goes to the <b>end</b>.</p><p>Ich bleibe zu Hause, <b>weil</b> ich krank <b>bin</b>.</p><p>If the subordinate clause comes first, the main clause starts with the <b>verb</b>: Weil ich krank bin, <b>bleibe</b> ich zu Hause.</p><p><b>denn, und, aber, oder, sondern</b> do not change the word order: …, denn ich <b>bin</b> krank.</p><p><b>deshalb, trotzdem, dann</b> take position 1, so the verb follows: Ich bin krank, <b>deshalb bleibe ich</b> zu Hause.</p><p><i>Separable verbs</i> join up at the end: …, weil der Zug um acht <b>abfährt</b>.</p>`,
q:`Ich komme später, weil ich noch ___.|arbeiten muss|muss arbeiten|arbeite müssen|The conjugated verb (muss) goes last.
___ es regnet, gehen wir spazieren.|Obwohl|Weil|Dass|A contrast → obwohl.
Er ist müde, ___ geht er ins Bett.|deshalb|weil|denn|The verb follows directly → deshalb.
Weißt du, ___ das Geschäft heute offen ist?|ob|dass|wenn|Indirect yes/no question → ob.
Wenn du Zeit hast, ___ mich an.|ruf|du rufst|rufen|After the clause, the verb comes first.
Ich lerne Deutsch, ___ ich möchte in Köln studieren.|denn|weil|dass|The verb is in position 2 → denn.
Es ist schade, ___ du nicht kommen kannst.|dass|weil|ob|es ist schade, dass …
Sie hat wenig Geld, ___ kauft sie das teure Auto.|trotzdem|obwohl|deshalb|A contrast with the verb next → trotzdem.
Er sagt, dass er morgen früh ___.|aufsteht|steht auf|auf steht|Separable verbs join up at the end.
Weil der Bus nicht kam, ___ zu Fuß gegangen.|bin ich|ich bin|ich|The verb follows the comma directly.`},
{id:'infinitiv',t:'Infinitiv mit zu, um … zu, damit',en:'Infinitive clauses',city:5,
h:`<p>After many verbs, nouns and adjectives you use <b>zu + infinitive</b>: Ich habe vor, nach Berlin <b>zu ziehen</b>. Es ist schön, dich <b>zu sehen</b>.</p><p>Separable verbs: ein<b>zu</b>kaufen, an<b>zu</b>rufen.</p><p><b>No zu</b> after modal verbs, <i>werden, lassen, sehen, hören, gehen</i>.</p><table><tr><td><b>um … zu</b></td><td>goal, same subject</td><td>Ich spare, um ein Auto zu kaufen.</td></tr><tr><td><b>damit</b></td><td>goal, different subject</td><td>Ich spare, damit mein Sohn studieren kann.</td></tr><tr><td><b>ohne … zu</b></td><td>without -ing</td><td>Er ging, ohne zu grüßen.</td></tr><tr><td><b>statt … zu</b></td><td>instead of -ing</td><td>Sie spielt, statt zu lernen.</td></tr></table>`,
q:`Ich habe keine Lust, heute ___.|zu kochen|kochen|um zu kochen|Lust haben needs zu + infinitive.
Er möchte in Heidelberg ___.|studieren|zu studieren|studiert|No zu after a modal verb.
Vergiss nicht, deine Mutter ___!|anzurufen|zu anrufen|anrufen zu|Separable: an-zu-rufen.
Sie lernt viel, ___ die Prüfung zu bestehen.|um|damit|für|Same subject + zu → um … zu.
Ich erkläre es noch einmal, ___ alle es verstehen.|damit|um|dass|Different subjects → damit.
Er ist gegangen, ohne ___.|sich zu verabschieden|sich verabschieden|zu sich verabschieden|ohne … zu + infinitive.
Es ist verboten, hier ___.|zu rauchen|rauchen|rauchst|es ist verboten + zu.
___ zu Hause zu bleiben, gehen wir ins Museum.|Statt|Ohne|Um|instead of → statt … zu.
Wir hören die Kinder im Garten ___.|spielen|zu spielen|gespielt|No zu after hören.
Hast du schon angefangen, für den Test ___?|zu lernen|lernen|gelernt|anfangen + zu.`},
{id:'relativ',t:'Relativsätze',en:'Relative clauses',city:6,
h:`<p>The relative pronoun takes its <b>gender</b> from the noun and its <b>case</b> from its job in the relative clause. The verb goes last.</p><table><tr><th></th><th>der</th><th>die</th><th>das</th><th>Pl.</th></tr><tr><td>Nom.</td><td>der</td><td>die</td><td>das</td><td>die</td></tr><tr><td>Akk.</td><td>den</td><td>die</td><td>das</td><td>die</td></tr><tr><td>Dat.</td><td>dem</td><td>der</td><td>dem</td><td><b>denen</b></td></tr><tr><td>Gen.</td><td>dessen</td><td>deren</td><td>dessen</td><td>deren</td></tr></table><p>Prepositions come before the pronoun: der Freund, <b>mit dem</b> ich reise.</p><p>After <i>alles, nichts, etwas, das</i>: <b>was</b>. For places: <b>wo</b>. Die Stadt, wo ich wohne.</p>`,
q:`Das ist der Kollege, ___ mir geholfen hat.|der|den|dem|Subject of the clause → nominative.
Der Film, ___ wir gesehen haben, war toll.|den|der|dem|Object of sehen → accusative.
Die Frau, ___ das Auto gehört, ist nicht da.|der|die|deren|gehören takes the dative → der.
Das Haus, in ___ wir wohnen, ist alt.|dem|das|den|in + location → dative.
Die Leute, mit ___ ich arbeite, sind nett.|denen|den|die|Dative plural → denen.
Alles, ___ er sagt, ist richtig.|was|das|dass|After alles → was.
Der Mann, ___ Sohn in Ulm lebt, ist Arzt.|dessen|deren|der|Possession, masculine → dessen.
Kennst du die Frau, ___ dort steht?|die|der|das|Subject, feminine → die.
Das ist die Stadt, ___ ich geboren bin.|wo|die|was|Place → wo (or in der).
Der Zug, auf ___ wir warten, hat Verspätung.|den|dem|der|warten auf + accusative.`},
{id:'konjunktiv',t:'Konjunktiv II & Modalverben',en:'Wishes, advice, politeness',city:7,
h:`<p><b>Konjunktiv II</b> is for wishes, unreal conditions, advice and polite requests.</p><table><tr><td>sein</td><td>wäre</td></tr><tr><td>haben</td><td>hätte</td></tr><tr><td>können</td><td>könnte</td></tr><tr><td>müssen</td><td>müsste</td></tr><tr><td>sollen</td><td>sollte</td></tr><tr><td>other verbs</td><td>würde + infinitive</td></tr></table><p>Wenn ich Zeit <b>hätte</b>, <b>würde</b> ich mehr <b>lesen</b>. – An deiner Stelle <b>würde</b> ich … – <b>Könnten</b> Sie mir helfen?</p><p><b>Modal verbs in the past</b> lose the umlaut: konnte, musste, durfte, mochte, wollte, sollte.</p>`,
q:`Wenn ich reich ___, würde ich reisen.|wäre|bin|war|Unreal condition → wäre.
___ Sie mir bitte das Salz geben?|Könnten|Konnten|Können würden|Polite request → könnten, with umlaut.
Ich ___ gern einen Termin am Montag.|hätte|habe würde|hatte|Polite wish → hätte gern.
Du ___ weniger Kaffee trinken.|solltest|solltet|sollst du|Advice → du solltest.
An deiner Stelle ___ ich mit dem Chef sprechen.|würde|werde|wurde|Advice → würde + infinitive.
Gestern ___ ich leider nicht kommen.|konnte|könnte|kann|A fact in the past → konnte, no umlaut.
Als Kind ___ ich nie lange fernsehen.|durfte|dürfte|darf|Past of dürfen → durfte.
Wenn wir ein Auto hätten, ___ wir ans Meer fahren.|könnten|konnten|können|Unreal → könnten.
Ich ___ gestern lange arbeiten.|musste|müsste|muss|A fact in the past → musste.
Es ___ schön, wenn du mitkommen würdest.|wäre|war|ist|Wish → es wäre schön.`},
{id:'passiv',t:'Passiv',en:'What is being done',city:8,
h:`<p>The passive stresses the <b>action</b>, not the person: <b>werden + participle</b>.</p><table><tr><td>Präsens</td><td>Das Haus <b>wird gebaut</b>.</td></tr><tr><td>Präteritum</td><td>Das Haus <b>wurde gebaut</b>.</td></tr><tr><td>Perfekt</td><td>Das Haus <b>ist gebaut worden</b>.</td></tr><tr><td>Modal verb</td><td>Das Haus <b>muss gebaut werden</b>.</td></tr></table><p>The person can be added with <b>von + dative</b>: Das Bild wurde <b>von</b> einem Kind gemalt.</p><p><i>man</i> is an easy alternative: <b>Man baut</b> das Haus.</p>`,
q:`Die Burg ___ im Jahr 1200 gebaut.|wurde|würde|hat|Past passive → wurde + participle.
Hier ___ Deutsch gesprochen.|wird|ist|hat|Present passive → wird.
Das Paket muss heute noch ___.|abgeholt werden|abholen werden|abgeholt worden|Modal + participle + werden.
Das Bild wurde ___ einem berühmten Künstler gemalt.|von|bei|mit|The doer comes with von.
Die Karten sind schon verkauft ___.|worden|geworden|werden|Perfect passive → worden.
In der Küche ___ gerade gekocht.|wird|werden|ist|No subject → third person singular.
Die Kinder ___ jeden Tag abgeholt.|werden|wird|sind werden|Plural → werden.
Wann ___ das Museum eröffnet?|wurde|hatte|wollte|Past passive → wurde eröffnet.
In diesem Raum darf nicht ___.|geraucht werden|rauchen werden|geraucht worden|Modal passive: participle + werden.
___ spricht hier viele Sprachen.|Man|Es|Jemanden|man = people in general.`},
{id:'temporal',t:'Zeit: als, wenn, nachdem, bevor',en:'Time clauses & Plusquamperfekt',city:9,
h:`<table><tr><td><b>als</b></td><td>once in the past</td><td>Als ich 10 war, …</td></tr><tr><td><b>wenn</b></td><td>repeated, present, future</td><td>Immer wenn ich komme, …</td></tr><tr><td><b>während</b></td><td>at the same time</td><td>Während ich koche, …</td></tr><tr><td><b>bevor</b></td><td>before</td><td>Bevor ich gehe, …</td></tr><tr><td><b>nachdem</b></td><td>after</td><td>Nachdem ich gegessen hatte, …</td></tr><tr><td><b>seit(dem)</b></td><td>since</td><td>Seitdem ich hier wohne, …</td></tr><tr><td><b>bis</b></td><td>until</td><td>Warte, bis ich komme.</td></tr></table><p><b>nachdem</b> goes one step further back in time: <b>Plusquamperfekt</b> (hatte/war + participle) with Präteritum, or Perfekt with Präsens.</p><p>Prepositions: <b>vor</b> einem Jahr (ago), <b>seit</b> einem Jahr (for), <b>während</b> des Essens.</p>`,
q:`___ ich klein war, wohnten wir in Dresden.|Als|Wenn|Wann|Once in the past → als.
Immer ___ er kam, brachte er Blumen mit.|wenn|als|wann|Repeated in the past → wenn.
Nachdem sie gegessen ___, gingen sie nach Hause.|hatten|haben|waren|Past + nachdem → Plusquamperfekt.
___ du gehst, mach bitte das Licht aus.|Bevor|Nachdem|Bis|before → bevor.
Ich warte hier, ___ du fertig bist.|bis|seit|während|until → bis.
___ er schläft, lese ich ein Buch.|Während|Nachdem|Bis|At the same time → während.
Wir haben uns ___ zwei Jahren kennengelernt.|vor|seit|nach|ago → vor + dative.
Sie lebt ___ drei Monaten in Leipzig.|seit|vor|für|Still going on → seit.
Als wir am Bahnhof ankamen, ___ der Zug schon abgefahren.|war|hatte|ist|Earlier past, abfahren takes sein → war.
Weißt du, ___ der Zug kommt?|wann|wenn|als|Indirect question about time → wann.`},
{id:'verbpraep',t:'Verben mit Präpositionen',en:'warten auf, sich freuen über …',city:10,
h:`<table><tr><td>+ Akk.</td><td>warten <b>auf</b>, sich freuen <b>auf</b> (future) / <b>über</b> (now), sich interessieren <b>für</b>, denken <b>an</b>, sich erinnern <b>an</b>, sich gewöhnen <b>an</b>, sich kümmern <b>um</b>, sich bewerben <b>um</b>, sprechen <b>über</b>, sich ärgern <b>über</b></td></tr><tr><td>+ Dat.</td><td>träumen <b>von</b>, abhängen <b>von</b>, teilnehmen <b>an</b>, Angst haben <b>vor</b>, sich beschäftigen <b>mit</b>, einladen <b>zu</b>, zufrieden sein <b>mit</b></td></tr></table><p><b>Things:</b> <i>wo(r)-</i> to ask, <i>da(r)-</i> to refer back. <b>Worauf</b> wartest du? – Ich warte <b>darauf</b>.</p><p><b>People:</b> preposition + pronoun. <b>Auf wen</b> wartest du? – <b>Auf ihn</b>.</p>`,
q:`Ich interessiere mich ___ Politik.|für|an|über|sich interessieren für + Akk.
Wir freuen uns schon ___ die Ferien.|auf|über|an|Something in the future → sich freuen auf.
___ denkst du? – An die Prüfung.|Woran|Worauf|An wen|A thing, denken an → woran.
Er kümmert sich ___ seine Großmutter.|um|für|an|sich kümmern um + Akk.
Das hängt ___ Wetter ab.|vom|am|über das|abhängen von + Dat.
Auf ___ wartest du? – Auf Paula.|wen|wem|was|A person, accusative → auf wen.
Hast du Angst ___ Hunden?|vor|von|für|Angst haben vor + Dat.
Ich erinnere mich gern ___ unsere Reise.|an|auf|über|sich erinnern an + Akk.
Der Test war schwer. ___ haben wir lange gesprochen.|Darüber|Davon über|Worüber|sprechen über, refers back → darüber.
Sie hat ___ dem Wettbewerb teilgenommen.|an|in|bei|teilnehmen an + Dat.`},
{id:'konnektor',t:'Zweiteilige Konnektoren',en:'sowohl … als auch, je … desto',city:11,
h:`<table><tr><td>sowohl … als auch</td><td>both … and</td></tr><tr><td>nicht nur … sondern auch</td><td>not only … but also</td></tr><tr><td>entweder … oder</td><td>either … or</td></tr><tr><td>weder … noch</td><td>neither … nor</td></tr><tr><td>zwar … aber</td><td>it's true … but</td></tr><tr><td>einerseits … andererseits</td><td>on the one hand … on the other</td></tr><tr><td>je … desto</td><td>the … the</td></tr></table><p><b>Je</b> + comparative + verb at the end, <b>desto</b> + comparative + verb: <i>Je länger ich lerne, desto besser spreche ich.</i></p><p>These connectors earn points in your writing and speaking exam. Learn three of them well.</p>`,
q:`Er spricht ___ Deutsch als auch Englisch.|sowohl|weder|entweder|sowohl … als auch.
Ich trinke weder Kaffee ___ Tee.|noch|oder|und|weder … noch.
Die Wohnung ist zwar klein, ___ gemütlich.|aber|sondern|oder|zwar … aber.
Entweder kommst du mit ___ du bleibst hier.|oder|noch|aber|entweder … oder.
Je mehr du übst, ___ besser wirst du.|desto|als|so|je … desto.
Sie ist nicht nur klug, ___ auch fleißig.|sondern|aber|oder|nicht nur … sondern auch.
Einerseits ist es teuer, ___ spart es Zeit.|andererseits|trotzdem auch|sondern|einerseits … andererseits.
Je älter er wird, desto ___ er.|ruhiger wird|wird ruhiger|ruhig wird|desto + comparative + verb.
Das Restaurant ist ___ billig noch gut.|weder|sowohl|zwar|… noch → weder.
Wir fahren ___ mit dem Auto oder mit der Bahn.|entweder|weder|sowohl|… oder → entweder.`},
{id:'genitiv',t:'Genitiv & n-Deklination',en:'wegen, trotz, während',city:11,
h:`<p>The <b>Genitiv</b> shows possession and follows <b>wegen, trotz, während, (an)statt</b>.</p><table><tr><td>der/das</td><td><b>des</b> Mann<b>es</b>, eines Kind<b>es</b></td></tr><tr><td>die/Pl.</td><td><b>der</b> Frau, <b>der</b> Kinder</td></tr></table><p><b>n-Deklination:</b> some masculine nouns add <b>-(e)n</b> in every case except the nominative singular: der Kollege → den Kollege<b>n</b>, der Kunde, der Nachbar, der Student, der Herr (Herr<b>n</b>), der Mensch.</p>`,
q:`Trotz ___ Wetters gehen wir raus.|des schlechten|dem schlechte|der schlechten|trotz + genitive (das Wetter).
Wegen ___ Baustelle ist die Straße zu.|der|die|des|Genitive feminine → der.
Während ___ Urlaubs hat es nur geregnet.|des|der|den|Genitive masculine → des + -s.
Das ist das Büro ___ Chefin.|der|die|des|Genitive feminine → der.
Ich habe Ihren ___ schon informiert.|Kollegen|Kollege|Kolleges|n-Deklination: den Kollegen.
Kennen Sie Herrn Müller? – Ja, ich habe ___ Müller gestern getroffen.|Herrn|Herr|Herren|Accusative → Herrn.
Das Auto ___ Vaters ist rot.|meines|meiner|meinem|Genitive masculine → meines.
Statt ___ Buches hat er einen Film gekauft.|eines|einem|einer|statt + genitive.
Der Verkäufer hilft dem ___.|Kunden|Kunde|Kundes|n-Deklination in the dative.
Am Ende ___ Monats bekomme ich mein Gehalt.|des|der|dem|Genitive masculine → des Monats.`},
{id:'komparation',t:'Komparativ & Superlativ',en:'Comparing things',city:8,
h:`<table><tr><td>schnell</td><td>schnell<b>er</b></td><td>am schnell<b>sten</b></td></tr><tr><td>groß</td><td>größer</td><td>am größten</td></tr><tr><td>gut</td><td>besser</td><td>am besten</td></tr><tr><td>viel</td><td>mehr</td><td>am meisten</td></tr><tr><td>gern</td><td>lieber</td><td>am liebsten</td></tr><tr><td>hoch</td><td>höher</td><td>am höchsten</td></tr></table><p><b>als</b> for differences: größer <b>als</b> du. <b>(genau)so … wie</b> for equality: so groß <b>wie</b> du.</p><p>Before a noun they take adjective endings: ein größer<b>es</b> Auto, der schnellst<b>e</b> Zug.</p>`,
q:`Berlin ist größer ___ Hamburg.|als|wie|denn als|Difference → als.
Mein Bruder ist so alt ___ du.|wie|als|dass|Equality → so … wie.
Ich trinke ___ Tee als Kaffee.|lieber|gerner|mehr gern|gern – lieber – am liebsten.
Welcher Zug ist am ___?|schnellsten|schneller|schnellste|am + -sten.
Das ist der ___ Berg Deutschlands.|höchste|hochste|höhere|hoch – höher – höchst-.
Wir brauchen eine ___ Wohnung.|größere|größer|mehr große|Comparative + ending: größer-e.
Sie singt ___ als ich.|besser|guter|mehr gut|gut – besser – am besten.
Im Winter sind die Tage ___ als im Sommer.|kürzer|kurzer|am kürzesten|kurz takes an umlaut: kürzer.`},
{id:'reflexiv',t:'Reflexive Verben',en:'sich freuen, sich waschen',city:0,
h:`<table><tr><th></th><th>ich</th><th>du</th><th>er/sie/es</th><th>wir</th><th>ihr</th><th>sie/Sie</th></tr><tr><td>Akk.</td><td>mich</td><td>dich</td><td>sich</td><td>uns</td><td>euch</td><td>sich</td></tr><tr><td>Dat.</td><td>mir</td><td>dir</td><td>sich</td><td>uns</td><td>euch</td><td>sich</td></tr></table><p>If there is another object, the reflexive pronoun is <b>dative</b>: Ich wasche <b>mich</b>. – Ich wasche <b>mir die Hände</b>.</p><p>Position: right after the conjugated verb: Ich freue <b>mich</b>. In a subordinate clause: right after the subject: …, weil ich <b>mich</b> freue.</p>`,
q:`Ich freue ___ auf dich.|mich|mir|sich|ich + accusative → mich.
Wasch ___ bitte die Hände!|dir|dich|sich|die Hände is the object → dative dir.
Habt ihr ___ gut erholt?|euch|sich|uns|ihr → euch.
Wir haben ___ in Hamburg getroffen.|uns|sich|euch|wir → uns.
Ich habe ___ ein neues Fahrrad gekauft.|mir|mich|sich|ein Fahrrad is the object → dative.
Er ärgert ___ über den Lärm.|sich|ihn|ihm|er → sich.
Stell ___ vor, ich habe gewonnen!|dir|dich|du|sich etwas vorstellen → dative.
Hast du ___ schon angemeldet?|dich|dir|sich|du, no other object → dich.`},
{id:'futur',t:'werden, lassen & Futur',en:'Future and useful helpers',city:4,
h:`<p><b>werden</b> has three jobs:</p><table><tr><td>Futur</td><td>Ich <b>werde</b> dich <b>anrufen</b>.</td></tr><tr><td>Passiv</td><td>Das Auto <b>wird repariert</b>.</td></tr><tr><td>to become</td><td>Sie <b>wird</b> Ärztin.</td></tr></table><p>For plans Germans often just use the present tense + time: <i>Morgen fahre ich nach Bonn.</i> Futur is good for predictions and promises.</p><p><b>lassen</b> + infinitive = have something done / allow: Ich <b>lasse</b> mein Auto <b>reparieren</b>.</p><p><b>nicht/nur brauchen … zu</b>: Du brauchst nicht <b>zu</b> kommen = you don't have to.</p>`,
q:`Nächstes Jahr ___ ich mehr Sport machen.|werde|will werden|wurde|Futur → werden + infinitive.
Ich ___ mir morgen die Haare schneiden.|lasse|mache|werde|have it done → lassen + infinitive.
Du brauchst morgen nicht ___.|zu kommen|kommen|gekommen|nicht brauchen + zu.
Meine Tochter möchte Lehrerin ___.|werden|sein werden|bekommen|become → werden.
Das Wetter ___ morgen wohl besser.|wird|werde|bekommt|es/das Wetter → wird.
Er ___ sein Auto in der Werkstatt reparieren.|lässt|lasst|wird lassen|er lässt, with umlaut.
Ihr ___ die Prüfung sicher schaffen!|werdet|wird|werden|ihr → werdet.
Wegen des Regens ___ es früh dunkel.|wird|bekommt|geht|become → es wird dunkel.`}
];
DATA.redemittel = [
['Schreiben: informelle E-Mail',[['Liebe Anna, / Lieber Tom,','Dear Anna / Tom'],['vielen Dank für deine Nachricht.','Thank you for your message.'],['Ich habe mich sehr darüber gefreut.','I was very pleased about it.'],['Es tut mir leid, dass ich erst jetzt antworte.','Sorry for only replying now.'],['Stell dir vor, gestern …','Just imagine, yesterday …'],['Hast du Lust, am Samstag vorbeizukommen?','Do you feel like coming over on Saturday?'],['Wie wäre es, wenn wir uns um 15 Uhr treffen?','How about meeting at 3 pm?'],['Ich freue mich schon auf deine Antwort.','I look forward to your reply.'],['Viele Grüße / Liebe Grüße','Best wishes']]],
['Schreiben: formelle E-Mail',[['Sehr geehrte Frau Meier, / Sehr geehrter Herr Meier,','Dear Ms / Mr Meier'],['Sehr geehrte Damen und Herren,','Dear Sir or Madam'],['ich schreibe Ihnen, weil …','I am writing to you because …'],['Leider kann ich an dem Termin nicht teilnehmen.','Unfortunately I cannot attend the appointment.'],['Ich möchte mich dafür entschuldigen.','I would like to apologise for that.'],['Könnten wir einen neuen Termin vereinbaren?','Could we arrange a new appointment?'],['Für Ihr Verständnis danke ich Ihnen im Voraus.','Thank you in advance for your understanding.'],['Mit freundlichen Grüßen','Yours sincerely']]],
['Meinung sagen (Forum & Diskussion)',[['Meiner Meinung nach …','In my opinion …'],['Ich bin der Meinung, dass …','I am of the opinion that …'],['Ich finde es gut, dass …','I think it is good that …'],['Einerseits …, andererseits …','On the one hand …, on the other hand …'],['Ein Vorteil ist, dass …','One advantage is that …'],['Ein Nachteil ist, dass …','One disadvantage is that …'],['Ich stimme dir zu, denn …','I agree with you because …'],['Da bin ich anderer Meinung.','I have a different opinion there.'],['Aus eigener Erfahrung kann ich sagen, dass …','From my own experience I can say that …'],['Zum Schluss möchte ich sagen, dass …','Finally I would like to say that …']]],
['Sprechen 1: gemeinsam planen',[['Wir sollen zusammen … planen.','We are supposed to plan … together.'],['Was hältst du davon, wenn wir …?','What do you think of … -ing?'],['Ich schlage vor, dass wir …','I suggest that we …'],['Das ist eine gute Idee.','That is a good idea.'],['Das finde ich nicht so gut, weil …','I am not so keen because …'],['Wie wäre es stattdessen mit …?','How about … instead?'],['Wer kümmert sich um die Getränke?','Who will take care of the drinks?'],['Am Samstag habe ich leider keine Zeit.','Unfortunately I have no time on Saturday.'],['Gut, dann machen wir es so.','Good, let us do it that way.']]],
['Sprechen 2: präsentieren',[['Ich möchte heute über das Thema … sprechen.','Today I would like to talk about …'],['Zuerst erzähle ich von meinen Erfahrungen.','First I will talk about my experiences.'],['Danach spreche ich über die Situation in meinem Heimatland.','Then I will talk about the situation in my home country.'],['Ich komme jetzt zum nächsten Punkt.','I now come to the next point.'],['Zum Beispiel …','For example …'],['Zusammenfassend kann man sagen, dass …','In summary one can say that …'],['Vielen Dank fürs Zuhören. Haben Sie Fragen?','Thank you for listening. Do you have any questions?']]],
['Sprechen 3: Feedback & Fragen',[['Deine Präsentation hat mir gut gefallen.','I liked your presentation.'],['Besonders interessant fand ich, dass …','I found it particularly interesting that …'],['Ich hätte noch eine Frage: …','I have one more question: …'],['Könntest du noch etwas mehr über … sagen?','Could you say a bit more about …?'],['Das ist eine gute Frage.','That is a good question.'],['Entschuldigung, könnten Sie das bitte wiederholen?','Sorry, could you please repeat that?'],['Wie meinst du das genau?','What exactly do you mean?']]]
];
