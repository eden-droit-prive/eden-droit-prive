{
const $=i=>document.getElementById(i),esc=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const tag=s=>esc(s).replace(/\[[A-ZÉ]+_\d+\]/g,m=>`<mark>${m.slice(1,-1).replace('_',' ')}</mark>`);
const W="[A-ZÀ-Ý][\\p{L}'’-]+";

function mask(t,names,amt){
  const map=[],cnt={},put=(k,v)=>{v=v.trim();let e=map.find(x=>x.v===v);if(!e){cnt[k]=(cnt[k]||0)+1;e={t:`[${k}_${cnt[k]}]`,v};map.push(e)}return e.t};
  const R=(re,k)=>{t=t.replace(re,m=>put(k,m))};
  const lit=(v,tk)=>{t=t.replace(new RegExp("(?<![\\p{L}\\[])"+v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+"(?![\\p{L}])",'gu'),tk)};

  R(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g,'EMAIL');
  R(/\b[A-Z]{2}\d{2}(?:\s?[0-9A-Z]{4}){5}\s?[0-9A-Z]{3}\b/g,'IBAN');
  R(/\b[12]\s?\d{2}\s?\d{2}\s?\d[\dAB]\s?\d{3}\s?\d{3}(?:\s?\d{2})?\b/g,'SECU');
  R(/(?:\+33\s?|\b0033\s?|\b0)[1-9](?:[\s.-]?\d{2}){4}\b|(?:\+|\b00)\d{1,3}(?:[ .-]?\d){7,13}\b/g,'TEL');
  R(/\b\d{1,4}(?:\s?(?:bis|ter))?,?\s+(?:rue|avenue|boulevard|place|impasse|allée|chemin|quai|cours|route)\s+[^,\n.;]+(?:,\s*\d{5}\s+[A-ZÀ-Ý][\p{L}-]+)?/giu,'ADRESSE');
  R(/\b\d{1,2}(?:er)?\s+(?:janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\s+\d{4}\b|\b\d{1,2}[\/.-]\d{1,2}[\/.-](?:\d{4}|\d{2})\b|\b\d{4}-\d{2}-\d{2}\b/gi,'DATE');
  R(/\b\d{5}\s+[A-ZÀ-Ý][\p{L}-]+(?:[ -][A-ZÀ-Ý][\p{L}-]+){0,3}/gu,'LIEU');
  R(/(?<![\p{L}\d])(?:passeport|SIRET|SIREN|identifiant|numéro de dossier|dossier|numéro étranger|étranger)\s*(?:n[°o]\s*)?[:#]?\s*(?=[A-Z0-9-]*\d)[A-Z0-9-]{5,}\b/giu,'IDENTIFIANT');

  if(amt)R(/\b\d[\d .\u00a0\u202f]*(?:,\d+)?\s*(?:€|euros?|EUR)\b|\b\d[\d .\u00a0\u202f]*(?:,\d+)?\s*€/gi,'MONTANT');

  names.sort((a,b)=>b.length-a.length).forEach(n=>{if(t.includes(n))lit(n,put('NOM',n))});
  t=t.replace(new RegExp(`((?:société|SARL|SASU|SAS|SCI)\\s+)(${W}(?:\\s+${W})*)`,'gu'),(m,a,b)=>a+put('SOCIÉTÉ',b));

  const found=[];
  for(const m of t.matchAll(new RegExp(`(?<!\\p{L})(?:M\\.|Mme|Mlle|Monsieur|Madame|Me|Maître)\\s+(${W}(?:[ \\u00a0]+${W}){0,2})`,'gu')))found.push(m[1]);

  found.sort((a,b)=>b.length-a.length).forEach(n=>{
    const last=n.split(/\s+/).pop();
    let e=map.find(x=>x.t.startsWith('[PERSONNE')&&x.v.split(/\s+/).pop()===last&&(n===last||x.v===n));
    const tk=e?e.t:put('PERSONNE',n);
    lit(n,tk)
  });

  map.filter(x=>x.t.startsWith('[PERSONNE')&&/\s/.test(x.v)).forEach(x=>{
    const last=x.v.split(/\s+/).pop();
    if(map.filter(y=>y.t.startsWith('[PERSONNE')&&y.v.split(/\s+/).pop()===last).length===1)lit(last,x.t)
  });

  return{t,map}
}

const H="Madame ALPHA, demeurant 14 rue Fictive, 69003 Lyon, se plaint du bruit de la société DELTA depuis le 3 mars 2025.\n\nMme ALPHA a écrit à M. BETA le 12 mai 2025. Elle est joignable à alpha@example.invalid.";

const hero=b=>{
  $('hs').innerHTML=(b?tag(mask(H,[],false).t):esc(H)).split('\n\n').map(p=>`<p>${p}</p>`).join('');
  [['h1b',b],['h0b',!b]].forEach(([i,o])=>{
    $(i).className=o?'on':'';
    $(i).setAttribute('aria-pressed',o)
  })
};

$('h1b').onclick=()=>hero(true);
$('h0b').onclick=()=>hero(false);
hero(true);

const DEMOS={
  voisin:{
    t:H,
    n:['ALPHA','BETA','DELTA'],
    r:'Examiner les conditions de responsabilité, les preuves et la chronologie.'
  },
  contrat:{
    t:"La société DELTA a conclu un contrat avec la société OMÉGA le 03/03/2025. La facture de 4 500 euros est contestée. Contact : delta@example.invalid.",
    n:['DELTA','OMÉGA'],
    r:'Vérifier la clause de paiement et les voies de recours.'
  },
  travail:{
    t:"Madame ALPHA a reçu un contrat de travail de la société DELTA le 2025-03-03. Elle demande une vérification des clauses. Contact : alpha@example.invalid.",
    n:['ALPHA','DELTA'],
    r:'Examiner les clauses et les pièces nécessaires.'
  }
};

let cur={t:'',map:[]};

const pseudo=()=>{
  const d=DEMOS[$('pchoice').value]||DEMOS.voisin;
  $('pin').textContent=d.t;
  cur=mask(d.t,[...d.n],$('pamt').checked);
  $('pout').innerHTML=tag(cur.t);
  $('pcount').textContent=cur.map.length+' repères produits (exemple fictif)';
  $('map').innerHTML=cur.map.map(x=>`<li>${tag(x.t)} ${esc(x.v)}</li>`).join('');
  const sample=d.r+(cur.map.length?' Repère de démonstration : '+cur.map[0].t+'.':'');
  $('rin').textContent=sample;
  let r=sample;
  cur.map.forEach(x=>{r=r.split(x.t).join(x.v)});
  $('rout').textContent=r
};

$('pchoice').addEventListener('change',pseudo);
$('pamt').addEventListener('input',pseudo);
pseudo();

const copy=async(b,s)=>{
  const o=b.textContent;
  try{
    await navigator.clipboard.writeText(s);
    b.textContent='Copié'
  }catch(e){
    b.textContent='Copie indisponible : sélectionnez le texte'
  }
  setTimeout(()=>b.textContent=o,1800)
};

$('pcopy').onclick=e=>copy(e.currentTarget,cur.t);
$('mc').onclick=e=>copy(e.currentTarget,'eden.daniel@outlook.fr');

/* Générateur de question juridique générique */

const QDOM={
  contrat:'un contrat de prestation de services fictif',
  voisin:'un trouble anormal de voisinage fictif',
  travail:'un contrat de travail fictif',
  data:'un traitement de données personnelles fictif'
};

const QTASK={
  rule:'Présente les textes de droit français et européen éventuellement applicables, leurs conditions et leurs exceptions.',
  proof:'Liste les catégories de preuves et de pièces utiles, sans recueillir d’informations personnelles.',
  risks:'Identifie les points de vigilance et les informations juridiques à vérifier.'
};

function qrender(){
  const d=QDOM[$('qdomain').value]||QDOM.contrat,k=QTASK[$('qtask').value]||QTASK.rule;
  $('qout').textContent='Cas pédagogique : '+d+'. '+k+' Réponds en quatre blocs : règles et conditions ; exceptions ; références officielles (article, version applicable, lien) ; faits et pièces à vérifier. Distingue faits supposés et règles. N’invente aucun texte ni jurisprudence ; indique les références qui restent à contrôler. Ne demande aucune donnée identifiante.';
}

$('qdomain').addEventListener('change',qrender);
$('qtask').addEventListener('change',qrender);
$('qcopy').onclick=e=>copy(e.currentTarget,$('qout').textContent);
qrender();

/* Analyse des contrats fictifs */

const C=[
[
"Renouvellement automatique",
/tacite(?:ment)? reconduc|tacitement renouvel|renouvel\w* (?:automatiquement|tacitement)|reconduit tacitement|renouvel\w*[^.]{0,100}(?:durée|mois|an[s]?)/i,
"C. civ., art. 1214-1215 ; C. conso., L. 215-1 et L. 215-3",
"En droit commun, les articles 1214-1215 prévoient un renouvellement à durée indéterminée ; examiner la clause expresse fixant une nouvelle durée et les règles spéciales. Pour certaines prestations de services aux consommateurs (et non-professionnels), vérifier l’information préalable de non-reconduction et le droit de résilier en cas de défaut.",
[
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032041392",
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032041387",
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000046194176",
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032226976"
]
],
[
"Pénalités et indemnités",
/pénalit[ée]s?|clause pénale|indemnité forfaitaire/i,
"C. civ., art. 1231-5 ; C. com., L. 441-10",
"Qualifier d’abord la pénalité. Une véritable clause pénale peut être modulée par le juge si manifestement excessive ou dérisoire ; exécution partielle et mise en demeure à vérifier. Les intérêts de retard de paiement entre professionnels ont un régime distinct (exigibilité sans rappel) : ne pas les assimiler automatiquement à une clause pénale.",
[
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032010131",
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000038414392"
]
],
[
"Limitation de responsabilité",
/responsabilité[^.]{0,90}(?:limitée|plafonn|exclue|ne pourra)|en aucun cas[^.]{0,40}responsable/i,
"C. civ., art. 1170, 1231-3 ; C. conso., R. 212-1, 6°",
"Une limitation qui prive une obligation essentielle de sa substance est réputée non écrite. Vérifier si une faute lourde ou dolosive empêche d’opposer le plafond ; l’article 1231-3 concerne la prévisibilité du dommage. Cass. com., 29 juin 2010, n° 09-11.841. En consommation, vérifier également les clauses abusives.",
[
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032041115",
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032010127",
"https://www.legifrance.gouv.fr/juri/id/JURITEXT000022427254",
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032807196"
]
],
[
"Clause résolutoire",
/résili[^.]{0,70}de plein droit|clause résolutoire|résolution de plein droit/i,
"C. civ., art. 1225",
"La clause doit désigner les engagements dont l’inexécution entraîne la résolution. En principe, mise en demeure restée infructueuse mentionnant expressément la clause, sauf si les parties conviennent que l’inexécution suffit.",
[
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032041477"
]
],
[
"Modification unilatérale",
/(?:modifi|révis|chang)\w*[^.]{0,80}(?:à tout moment|unilatéral|sans préavis|prix|tarifs)|se réserve[^.]{0,60}(?:modifier|réviser)/i,
"C. civ., art. 1193, 1164-1165, 1171 ; C. conso., L. 212-1, R. 212-1 ; C. com., L. 442-1, I, 2°",
"Principe : accord des parties, sauf fondement légal ou contractuel valable. Examiner la fixation du prix selon la nature du contrat ; les art. 1164-1165 prévoient des hypothèses particulières et le contrôle de l’abus. L’art. 1171 vise une clause d’adhésion non négociable fixée d’avance, hors objet principal et adéquation du prix. En consommation ou relations commerciales, contrôler le régime spécial applicable.",
[
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032041314",
"https://www.legifrance.gouv.fr/codes/id/LEGIARTI000032041140/",
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000036829836",
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032890812",
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032807196",
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000054716237"
]
],
[
"Imprévision",
/imprévision|1195/i,
"C. civ., art. 1195",
"Changement imprévisible rendant l’exécution excessivement coûteuse, risque non assumé : renégociation possible en principe, sans cesser d’exécuter. En cas d’échec, vérifier les possibilités de résolution ou d’adaptation judiciaire. Examiner une éventuelle exclusion contractuelle du dispositif.",
[
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032041302"
]
],
[
"Force majeure",
/force majeure/i,
"C. civ., art. 1218",
"Vérifier l’événement hors contrôle, raisonnablement imprévisible à la conclusion et dont les effets ne pouvaient être évités par des mesures adaptées, empêchant l’exécution. Empêchement temporaire : suspension en principe ; définitif : résolution de plein droit, sous les conditions légales. Examiner les aménagements contractuels.",
[
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032041431"
]
],
[
"Compétence territoriale",
/tribuna(?:l|ux)[^.]{0,60}compéten|compétence exclusive|ressort[^.]{0,50}tribunal/i,
"CPC, art. 48",
"Une dérogation à la compétence territoriale interne est en principe réputée non écrite, sauf si toutes les parties ont contracté en qualité de commerçant et que la clause est très apparente dans l’engagement de celle à qui elle est opposée. Vérifier les régimes internationaux, matériels ou protecteurs.",
[
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006410147"
]
],
[
"Données personnelles",
/données (?:à caractère )?personnel|RGPD/i,
"RGPD, art. 28 et 32",
"Qualifier les rôles. En cas de sous-traitance, vérifier objet, durée, finalité, types de données, personnes concernées, instructions, confidentialité, sécurité, sous-traitants ultérieurs, assistance, restitution ou suppression et audit.",
[
"https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX%3A32016R0679",
"https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre4"
]
],
[
"Propriété intellectuelle",
/propriété intellectuelle|droits d'auteur|droits d’auteur|cède[^.]{0,50}droits/i,
"CPI, art. L. 131-3",
"S’il s’agit d’une cession de droits d’auteur, chaque droit cédé doit être distinctement identifié et son exploitation délimitée (étendue, destination, lieu, durée). Distinguer d’une simple licence et vérifier les régimes spécifiques, notamment logiciels.",
[
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006278958"
]
],
[
"Usage de l'IA",
/intelligence artificielle|\bIA\b/i,
"RGPD, art. 5, 6, 9, 28, 32, 44 et s. ; CNIL",
"Vérifier les catégories de données, la licéité, les rôles, la minimisation, la sécurité, l’usage des données par le fournisseur et les transferts ; encadrer confidentialité, relecture humaine et responsabilités. Les données pseudonymisées ne sont pas automatiquement anonymes. Les obligations relatives à l’IA dépendent du système et de l’usage.",
[
"https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX%3A32016R0679",
"https://www.cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative"
]
],
[
"Confidentialité",
/confidentiel|confidentialité/i,
"C. civ., art. 1112-2, 1103 et 1104",
"L’article 1112-2 concerne l’usage ou la divulgation non autorisés d’informations confidentielles obtenues lors des négociations. En exécution du contrat, examiner les obligations convenues et leur exécution de bonne foi : champ, durée, exceptions, restitution, sanctions.",
[
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032007140",
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006436088",
"https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032040772"
]
]
];

const CASES={
  informatique:"CONTRAT DE PRESTATION INFORMATIQUE\n\nArticle 1. Le Prestataire fournit au Client un logiciel de gestion de documents.\n\nArticle 2. Le contrat dure douze mois. Il se renouvelle tacitement pour la même durée, sauf refus envoyé trois mois avant son terme.\n\nArticle 3. Le Prestataire peut modifier ses tarifs à tout moment.\n\nArticle 4. Tout retard de paiement entraîne une pénalité de 20 % des sommes dues.\n\nArticle 5. La responsabilité du Prestataire est limitée à un mois d'abonnement, quelle que soit la cause du dommage.\n\nArticle 6. Le Prestataire utilise une intelligence artificielle pour classer les documents du Client.\n\nArticle 7. Le contrat est résilié de plein droit en cas de manquement du Client.\n\nArticle 8. Les tribunaux de Paris sont seuls compétents.",

  services:"CONTRAT FICTIF DE SERVICES\nArticle 1. Le client et le prestataire renoncent à l’imprévision.\nArticle 2. En cas de force majeure, l’exécution est suspendue.\nArticle 3. La clause de confidentialité s’applique pendant deux ans.",

  creation:"CONTRAT FICTIF DE CRÉATION\nArticle 1. Le prestataire cède les droits d'auteur relatifs au livrable.\nArticle 2. Le prestataire traite des données personnelles pour le compte du client.\nArticle 3. Le prestataire utilise une intelligence artificielle."
};

const contrat=()=>{
  const t=CASES[$('cchoice').value]||CASES.informatique;
  $('cin').textContent=t;
  const lines=t.split(/\n+/).filter(x=>x.trim()),f=[],m=[];

  C.forEach(c=>{
    const hits=lines.filter(x=>c[1].test(x));
    if(!hits.length){m.push(c[0]);return}
    f.push([c,hits])
  });

  $('cn').textContent=f.length?f.length+(f.length>1?' thèmes détectés':' thème détecté'):'Aucun thème détecté par les règles';

  $('cl').innerHTML=f.map(([c,hits])=>`<article><h3>${c[0]}</h3>${hits.map(v=>`<p class="small ex">« ${esc(v.length>260?v.slice(0,257)+'…':v)} »</p>`).join('')}<p class="margin-zero">${c[3]} <span class="ar">${c[2]}</span></p><p class="small">${c[4].map((u,i)=>`<a href="${u}" target="_blank" rel="noopener noreferrer">Source officielle ${i+1}</a>`).join(' · ')}</p></article>`).join('');

  $('cm').textContent=m.length?m.join(', ')+'. Non détecté ne signifie ni absent ni obligatoire.':'Tous les thèmes de la liste ont été détectés ; cette liste n’est pas exhaustive.'
};

$('cchoice').addEventListener('change',contrat);
contrat();

/* Trouble anormal de voisinage */

const P={
"Bruit":[
"Relevé daté des nuisances",
"Mesure acoustique",
"Témoignages écrits",
"Constat de commissaire de justice"
],
"Odeurs ou fumées":[
"Relevé daté des nuisances",
"Témoignages écrits",
"Constat de commissaire de justice",
"Avis d'un expert"
],
"Perte d'ensoleillement ou de vue":[
"Photos avant et après",
"Étude d'ensoleillement",
"Estimation de la perte de valeur",
"Plans et autorisation d'urbanisme"
],
"Humidité ou infiltration":[
"Photos datées",
"Rapport de recherche de fuite",
"Expertise",
"Devis de réparation"
],
"Végétation":[
"Photos datées",
"Mesure des distances et hauteurs",
"Constat de commissaire de justice",
"Courriers au voisin"
]
};

const pr=()=>{
  $('vp').innerHTML=P[$('v1').value].map((x,i)=>`<label class="chk"><input type="checkbox" data-p="${i}">${x}</label>`).join('')
};

const N={
 a:'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000049423788',
 ag:'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000049419766',
 p:'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000019017112',
 corp:'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000019017247',
 j:'https://www.legifrance.gouv.fr/juri/id/JURITEXT000054447768',
 s:'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032042671',
 i:'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000019017098',
 am:'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000047539064',
 pr:'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006410102',
 t:'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006410330',
 ex:'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000051869339',
 plant:'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006430133'
};

const A=(key,label)=>`<a href="${N[key]}" target="_blank" rel="noopener noreferrer">${label}</a>`;

const vois=()=>{
  const ant=$('v4').value,ag=$('va').value,late=$('v7').value,L=P[$('v1').value],miss=L.filter((x,i)=>!document.querySelector(`[data-p="${i}"]`).checked);
  $('vx').hidden=ant!=='o';

  const title=late==='n'?'Prescription : point à examiner en priorité':'Points juridiques à instruire';
  const why=[];

  why.push("Déclarations : "+esc($('v2').selectedOptions[0].textContent)+" ; "+esc($('v3').selectedOptions[0].textContent)+". L’anormalité ne se déduit pas d’un score : intensité, fréquence (y compris un fait ponctuel), durée, environnement et circonstances sont des indices. Le juge apprécie les faits. Pour des faits anciens, vérifier le régime temporel : l’article 1253 est entré en vigueur le 17 avril 2024. "+A('a','C. civ., art. 1253')+".");

  why.push("Responsabilité de plein droit, sans preuve d’une faute : identifier la personne visée par l’article 1253 à l’origine du trouble, établir le caractère anormal, le dommage et le lien causal. "+A('pr','CPC, art. 9')+".");

  if(ant==='u')why.push("Vérifier si l’activité est antérieure à l’acte d’acquisition ou de jouissance, ou à défaut à l’entrée en possession de la personne lésée.");

  if(ant==='o'){
    if(ag==='o')why.push("Activité agricole : appliquer le régime spécifique de "+A('ag','l’art. L. 311-1-1 CRPM')+" : antériorité, conformité et poursuite dans les mêmes conditions, sans aggravation, ou conditions résultant de la mise en conformité ou sans modification substantielle de la nature ou de l’intensité de l’activité.");
    else {
      why.push(($('v5').checked&&$('v6').checked?"Les conditions déclarées correspondent au régime général d’exonération, à établir par les pièces.":"Vérifier et établir les conditions cumulatives d’antériorité, conformité aux règles et poursuite dans les mêmes conditions ou sans aggravation.")+" "+A('a','Art. 1253, al. 2')+".");
      if(ag==='u')why.push("Vérifier si l’activité est agricole : un régime particulier existe ("+A('ag','L. 311-1-1 CRPM')+").");
    }
  }

  if(ant==='n')why.push("Selon les informations déclarées, l’antériorité n’est pas établie ; vérifier les dates et les pièces avant d’écarter ce moyen.");

  why.push("Prescription de droit commun : 5 ans à partir de la connaissance effective ou raisonnablement attendue des faits permettant d’agir ("+A('p','art. 2224')+"). Selon les faits, première manifestation, révélation ou aggravation du trouble ("+A('j','Cass. 3e civ., 2 juill. 2026, n° 24-19.566 et a.')+"). Vérifier suspension/interruption ("+A('s','art. 2238')+", "+A('i','art. 2241')+"). Une simple persistance ne suffit pas à présumer un nouveau délai. Si un dommage corporel est invoqué, vérifier le régime spécifique de 10 ans à compter de la consolidation ("+A('corp','art. 2226')+").");

  if($('v1').value==='Végétation')why.push("Examiner aussi les règles particulières relatives aux plantations et usages locaux ("+A('plant','C. civ., art. 671 et s.')+").");

  const st=[];

  if(miss.length)st.push('Pistes de preuves à compléter selon leur pertinence : '+miss.map(x=>esc(x[0].toLowerCase()+x.slice(1))).join(', ')+'.');

  st.push("Établir des attestations conformes aux exigences de "+A('t','l’art. 202 CPC')+" ; envisager, si les conditions sont réunies, une mesure d’instruction avant procès ("+A('ex','art. 145 CPC')+"). Respecter la vie privée et les règles de preuve.");

  st.push($('v8').checked?"Conserver les justificatifs d’une tentative amiable conforme ; vérifier qu’elle a précédé la demande.":"En principe, une tentative de conciliation menée par un conciliateur de justice, de médiation ou de procédure participative est préalable aux demandes relatives à un trouble anormal de voisinage, quel que soit le montant. Vérifier les dispenses : urgence manifeste, impossibilité, indisponibilité du conciliateur avec première réunion au-delà de trois mois, et autres cas prévus par le texte. Ne pas laisser expirer un délai.");

  st.push("Source pour la recevabilité : "+A('am','CPC, art. 750-1')+".");

  st.push("Identifier la juridiction compétente, les parties et les demandes envisageables : cessation du trouble, réparation du préjudice démontré. Faire contrôler la stratégie et les délais par un professionnel du droit.");

  $('vr').innerHTML=`<h3>${title}</h3><b>Conditions et sources</b><ul>${why.map(x=>`<li>${x}</li>`).join('')}</ul><b>Points à examiner</b><ol>${st.map(x=>`<li>${x}</li>`).join('')}</ol>`
};

$('voisinage').addEventListener('input',e=>{
  if(e.target.id==='v1')pr();
  vois()
});

pr();
vois();

/* Affichage des notes universitaires */

$('notes').innerHTML=[
  ["Droit de l'Union européenne",20],
  ["Informatique",17.5],
  ["Anglais",16],
  ["Droit des affaires",15.22],
  ["Droit civil de l'immeuble",14],
  ["Procédure civile",14],
  ["Droit des sûretés",14],
  ["Droit des entreprises en difficulté",13],
  ["Droit des successions",12]
].map(([a,b])=>`<div class="n"><span>${a}</span><b>${String(b).replace('.',',')}/20</b><u><i data-score="${b}"></i></u></div>`).join('');

}
