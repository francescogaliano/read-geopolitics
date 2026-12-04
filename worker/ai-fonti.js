/* Intelligenza artificiale (sezione privata del pannello, dal 21/11/2026): elenco dei feed IA.
   Stesso lettore della rassegna (solo titoli, link e ora; nessun testo degli articoli), tabella separata ai_voci.
   Campi: id, nome, gruppo, lingua, urls (provati in ordine; Google News → Bing News se Google rifiuta).
   Gruppi: laboratori · fornitori · ricerca · rapporti · aziende · regole · sicurezza · testate · italia · capitali · settori · societa · frontiera.
   Nessun nome di cliente qui: il repository è pubblico. */
const g = (q, l = "en") => "https://news.google.com/rss/search?q=" + encodeURIComponent(q + " when:3d") + (l === "it" ? "&hl=it&gl=IT&ceid=IT:it" : "&hl=en-US&gl=US&ceid=US:en");
const F = (id, nome, gruppo, lingua, ...urls) => ({ id, nome, gruppo, lingua, urls });
/* rapporti (dal 30/11/2026): escono di rado, quindi finestra di 14 giorni invece di 3 */
const r = (q, l = "en") => "https://news.google.com/rss/search?q=" + encodeURIComponent(q + " when:14d") + (l === "it" ? "&hl=it&gl=IT&ceid=IT:it" : "&hl=en-US&gl=US&ceid=US:en");

export const AI_GRUPPI = { laboratori: "Laboratori", fornitori: "Fornitori e chip", ricerca: "Ricerca e misure", rapporti: "Rapporti e analisti", aziende: "IA nelle aziende", regole: "Regole e governi", sicurezza: "Sicurezza, crittografia e scoperte", testate: "Testate tech", italia: "Italia", capitali: "Capitali", settori: "Settori", societa: "Lavoro e società", frontiera: "Frontiera: scienza e mondo fisico" };

export const AI_FONTI = [
  // laboratori
  F("openai", "OpenAI", "laboratori", "en", "https://openai.com/news/rss.xml", g("site:openai.com/index")),
  F("anthropic", "Anthropic", "laboratori", "en", g("site:anthropic.com/news")),
  F("deepmind", "Google DeepMind", "laboratori", "en", "https://deepmind.google/blog/rss.xml", g("site:deepmind.google")),
  F("google-ai", "Google · IA", "laboratori", "en", "https://blog.google/technology/ai/rss/"),
  F("meta-ai", "Meta AI", "laboratori", "en", g("site:ai.meta.com/blog")),
  F("mistral", "Mistral AI", "laboratori", "en", g("site:mistral.ai/news")),
  F("deepseek", "DeepSeek, Qwen, Moonshot", "laboratori", "en", g("DeepSeek OR Qwen OR Moonshot Kimi model")),
  F("xai", "xAI", "laboratori", "en", g("xAI Grok")),
  // fornitori e chip
  F("microsoft-ai", "Microsoft · IA", "fornitori", "en", "https://blogs.microsoft.com/ai/feed/"),
  F("aws-ml", "AWS · Machine Learning", "fornitori", "en", "https://aws.amazon.com/blogs/machine-learning/feed/"),
  F("nvidia", "Nvidia · comunicati", "fornitori", "en", "https://nvidianews.nvidia.com/releases.xml", g("site:nvidianews.nvidia.com")),
  F("chip", "Chip e semiconduttori", "fornitori", "en", g("AI chips TSMC OR Nvidia OR AMD OR Broadcom export")),
  F("energia-ia", "Energia e data center", "fornitori", "en", g("data center power grid OR electricity OR nuclear AI demand")),
  F("energia-ia-it", "Energia e data center · Italia ed Europa", "fornitori", "it", g("data center energia rete elettrica intelligenza artificiale", "it")),
  F("huggingface", "Hugging Face", "fornitori", "en", "https://huggingface.co/blog/feed.xml"),
  // ricerca e misure
  F("arxiv-ai", "arXiv · cs.AI", "ricerca", "en", "https://rss.arxiv.org/rss/cs.AI"),
  F("epoch", "Epoch AI", "ricerca", "en", g("site:epoch.ai")),
  F("importai", "Import AI", "ricerca", "en", "https://importai.substack.com/feed", "https://jack-clark.net/feed/"),
  F("benchmark", "Benchmark indipendenti", "ricerca", "en", g("\"Artificial Analysis\" OR LMArena OR \"SWE-bench\" model")),
  // rapporti e analisti (30/11/2026): dove va l'IA nei mercati e nelle aziende. Solo titoli e link; i rapporti a pagamento si usano solo per la parte pubblica.
  F("anthropic-econ", "Anthropic · Economic Index e ricerca", "rapporti", "en", r("site:anthropic.com \"Economic Index\" OR \"economic research\" OR \"Economic Futures\"")),
  F("openai-econ", "OpenAI · ricerca economica", "rapporti", "en", r("OpenAI report enterprise OR economic OR \"state of\" AI adoption")),
  F("microsoft-wti", "Microsoft · Work Trend Index e AI Economy", "rapporti", "en", r("Microsoft \"Work Trend Index\" OR \"AI Economy Institute\" OR \"AI diffusion\"")),
  F("mckinsey", "McKinsey · State of AI e QuantumBlack", "rapporti", "en", r("site:mckinsey.com AI OR \"generative AI\"")),
  F("bcg", "BCG · IA", "rapporti", "en", r("site:bcg.com AI report OR survey")),
  F("bain", "Bain · IA", "rapporti", "en", r("site:bain.com AI report OR survey")),
  F("deloitte", "Deloitte · State of AI in the Enterprise", "rapporti", "en", r("Deloitte AI survey OR \"State of AI in the Enterprise\" OR \"State of Generative AI\"")),
  F("pwc", "PwC · IA (CEO Survey, AI Jobs Barometer)", "rapporti", "en", r("PwC AI \"Jobs Barometer\" OR \"CEO Survey\" OR AI predictions")),
  F("ey", "EY · IA (AI Pulse, CEO Outlook)", "rapporti", "en", r("EY AI survey OR \"AI Pulse\" OR \"CEO Outlook\"")),
  F("kpmg", "KPMG · IA (AI Quarterly Pulse)", "rapporti", "en", r("KPMG AI \"Pulse\" OR survey")),
  F("accenture", "Accenture · rapporti IA", "rapporti", "en", r("site:newsroom.accenture.com AI report OR research")),
  F("capgemini", "Capgemini Research Institute · IA", "rapporti", "en", r("\"Capgemini Research Institute\" AI")),
  F("gartner", "Gartner · comunicati e previsioni", "rapporti", "en", r("site:gartner.com/en/newsroom AI")),
  F("idc", "IDC · spesa IA", "rapporti", "en", r("IDC AI spending OR forecast")),
  F("forrester", "Forrester · IA", "rapporti", "en", r("Forrester AI predictions OR report")),
  F("vc-report", "Fondi · rapporti sul mercato (Menlo, a16z, Sequoia, Bessemer, ICONIQ)", "rapporti", "en", r("\"Menlo Ventures\" OR a16z OR Sequoia OR Bessemer OR ICONIQ \"AI\" report enterprise")),
  F("ai-index", "Indici (Stanford AI Index, MIT, Ramp AI Index)", "rapporti", "en", r("\"AI Index\" Stanford OR \"Ramp AI Index\" OR MIT NANDA OR \"State of AI Report\"")),
  F("stat-adozione", "Statistiche ufficiali sull'adozione (Census, Eurostat, OCSE)", "rapporti", "en", r("Census \"Business Trends\" AI OR Eurostat enterprises \"artificial intelligence\" OR OECD AI adoption firms")),
  F("bce-bdi", "Banche centrali e IA (BCE, Fed, Banca d'Italia)", "rapporti", "en", r("ECB OR \"Federal Reserve\" OR \"Bank of Italy\" artificial intelligence productivity")),
  F("polimi", "Osservatori del Politecnico di Milano · IA", "rapporti", "it", r("Osservatorio Artificial Intelligence Politecnico di Milano", "it")),
  F("rapporti-it", "Rapporti italiani (Anitec-Assinform, TEHA, Istat, Banca d'Italia)", "rapporti", "it", r("Anitec-Assinform OR TEHA OR Ambrosetti OR Istat OR \"Banca d'Italia\" intelligenza artificiale imprese", "it")),
  // IA nelle aziende: casi d'uso, risultati, tagli e assunzioni dichiarati
  F("aziende-ia", "Aziende · risultati e casi con l'IA", "aziende", "en", g("company AI deployment results OR savings OR \"AI agents\" enterprise")),
  F("trimestrali-ia", "Trimestrali · cosa dicono i CEO sull'IA", "aziende", "en", g("earnings call AI CEO revenue OR productivity OR headcount")),
  F("aziende-ia-it", "Aziende italiane e IA", "aziende", "it", g("aziende italiane intelligenza artificiale investimenti OR risultati", "it")),
  F("corriere-ia", "Corriere della Sera · IA", "aziende", "it", g("site:corriere.it intelligenza artificiale", "it")),
  F("repubblica-ia", "la Repubblica · IA", "aziende", "it", g("site:repubblica.it intelligenza artificiale", "it")),
  // regole e governi
  F("ue-ai", "Commissione UE · IA", "regole", "en", g("site:digital-strategy.ec.europa.eu artificial intelligence")),
  F("aiact", "AI Act", "regole", "en", g("\"AI Act\" Commission OR \"AI Office\"")),
  F("usa-ai", "USA · politica IA", "regole", "en", g("White House OR Congress AI policy executive order")),
  F("cina-ai", "Cina · regole IA", "regole", "en", g("China AI regulation OR CAC generative AI")),
  F("garante", "Garante privacy · IA", "regole", "it", g("site:garanteprivacy.it intelligenza artificiale", "it")),
  F("acn-agid", "ACN e AgID", "regole", "it", g("ACN OR AgID intelligenza artificiale", "it")),
  F("copyright-ia", "Diritto d'autore e dati di addestramento", "regole", "en", g("AI copyright lawsuit OR licensing deal training data")),
  F("copyright-ia-it", "Diritto d'autore e IA · Italia ed Europa", "regole", "it", g("diritto d'autore intelligenza artificiale addestramento", "it")),
  // sicurezza, crittografia e scoperte (dal 01/12/2026): mancavano, e la notizia sulla crittografia è passata quasi inosservata
  F("crittografia-ia", "IA e crittografia", "sicurezza", "en", g("AI cryptography OR cryptanalysis OR \"post-quantum\" OR RSA OR encryption break")),
  F("cyber-ia", "Attacchi informatici con l'IA", "sicurezza", "en", g("AI-enabled cyberattack OR \"AI-powered\" hack government OR breach")),
  F("scoperte-ia", "Scoperte fatte dai modelli (matematica, scienza)", "frontiera", "en", g("AI proof OR theorem OR conjecture Lean OpenAI OR Anthropic OR DeepMind OR Gemini")),
  F("stabilita-fin", "Banche centrali, stabilità finanziaria e IA", "sicurezza", "en", g("\"Bank of England\" OR ECB OR BIS OR FSB \"financial stability\" AI OR cyber OR encryption")),
  F("enti-cyber", "Agenzie di sicurezza (NIST, CISA, NCSC, BSI, ENISA)", "sicurezza", "en", g("NIST OR CISA OR NCSC OR BSI OR ENISA AI OR \"post-quantum\"")),
  F("schneier", "Schneier on Security", "sicurezza", "en", "https://www.schneier.com/feed/atom/"),
  F("green", "Matthew Green · Cryptography Engineering", "sicurezza", "en", "https://blog.cryptographyengineering.com/feed/"),
  F("aaronson", "Scott Aaronson · Shtetl-Optimized", "sicurezza", "en", "https://scottaaronson.blog/?feed=rss2"),
  F("cybersecurity360", "Cyber Security 360", "sicurezza", "it", "https://www.cybersecurity360.it/feed/"),
  // testate tech
  F("techcrunch", "TechCrunch · IA", "testate", "en", "https://techcrunch.com/category/artificial-intelligence/feed/"),
  F("verge", "The Verge · IA", "testate", "en", "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml"),
  F("ars", "Ars Technica · IA", "testate", "en", "https://arstechnica.com/ai/feed/"),
  F("techreview", "MIT Technology Review · IA", "testate", "en", "https://www.technologyreview.com/topic/artificial-intelligence/feed"),
  F("decoder", "The Decoder", "testate", "en", "https://the-decoder.com/feed/"),
  F("venturebeat", "VentureBeat · IA", "testate", "en", "https://venturebeat.com/category/ai/feed/"),
  F("reuters-tech", "Reuters · tecnologia", "testate", "en", g("site:reuters.com technology artificial intelligence")),
  F("ft-ai", "Financial Times · IA", "testate", "en", "https://www.ft.com/artificial-intelligence?format=rss"),
  F("scmp-tech", "SCMP · tecnologia", "testate", "en", "https://www.scmp.com/rss/36/feed"),
  F("restofworld", "Rest of World", "testate", "en", "https://restofworld.org/feed/latest"),
  F("sifted", "Sifted (Europa)", "testate", "en", "https://sifted.eu/feed", g("site:sifted.eu AI")),
  // Italia
  F("ansa-tech", "ANSA · tecnologia", "italia", "it", "https://www.ansa.it/sito/notizie/tecnologia/tecnologia_rss.xml"),
  F("sole-ia", "Il Sole 24 Ore · IA", "italia", "it", g("site:ilsole24ore.com intelligenza artificiale", "it")),
  F("agendadigitale", "Agenda Digitale", "italia", "it", "https://www.agendadigitale.eu/feed/"),
  F("ai4business", "AI4Business", "italia", "it", "https://www.ai4business.it/feed/"),
  F("wired-it", "Wired Italia", "italia", "it", "https://www.wired.it/feed/rss"),
  F("corcom", "CorCom", "italia", "it", "https://www.corrierecomunicazioni.it/feed/"),
  // capitali
  F("crunchbase", "Crunchbase News · IA", "capitali", "en", "https://news.crunchbase.com/sections/ai/feed/"),
  F("ia-conti", "Conti e investimenti IA", "capitali", "en", g("AI capex OR \"AI revenue\" earnings")),
  F("ia-round", "Round e quotazioni IA", "capitali", "en", g("AI startup raises OR IPO valuation")),
  // settori (moda e lusso, banche, sanità, industria)
  F("pambianco", "Pambianco", "settori", "it", "https://www.pambianconews.com/feed/"),
  F("fashionunited", "FashionUnited", "settori", "it", "https://fashionunited.it/rss-news", g("site:fashionunited.com AI")),
  F("bof", "Business of Fashion · IA", "settori", "en", g("site:businessoffashion.com AI")),
  F("lusso-ia", "Lusso e IA", "settori", "en", g("luxury brand artificial intelligence")),
  F("banche-ia", "Banche e IA", "settori", "en", g("bank generative AI deployment")),
  F("sanita-ia", "Sanità e IA", "settori", "en", g("hospital OR health system AI deployment")),
  // lavoro e società
  F("lavoro-ia", "Lavoro e IA", "societa", "en", g("AI jobs layoffs OR hiring OR workforce")),
  F("lavoro-ia-it", "Lavoro e IA · Italia", "societa", "it", g("intelligenza artificiale lavoro occupazione", "it")),
  F("pew", "Pew Research · tecnologia", "societa", "en", "https://www.pewresearch.org/internet/feed/", g("site:pewresearch.org artificial intelligence")),
  F("oecd-ai", "OCSE · IA", "societa", "en", g("site:oecd.org artificial intelligence")),
  F("scuola-ia", "Scuola, famiglie e IA", "societa", "en", g("AI students OR teenagers OR parents chatbot")),
  // frontiera (dal 04/12/2026): dove l'IA entra nella scienza e nel mondo fisico. Feed per concetto, non per singola notizia.
  F("fr-materiali", "Materiali scoperti o progettati con l'IA", "frontiera", "en", g('"materials discovery" OR "new material" OR "crystal structure" AI OR "machine learning"')),
  F("fr-laboratori", "Laboratori autonomi e scienziati IA", "frontiera", "en", g('"self-driving lab" OR "autonomous lab" OR "AI scientist" OR "AI co-scientist"')),
  F("fr-matematica", "Matematica e IA", "frontiera", "en", g('mathematics AI OR "Erdős problem" OR "open problem" proof OR Lean formalized')),
  F("fr-fisica", "Fisica, clima ed energia con l'IA", "frontiera", "en", g('AI physics discovery OR "fusion plasma" AI OR "weather model" AI OR "quantum" machine learning breakthrough')),
  F("fr-biologia", "Biologia e farmaci con l'IA", "frontiera", "en", g('"protein design" OR "drug discovery" AI OR "AI-designed" drug OR antibody trial')),
  F("fr-physical", "Physical AI e modelli per robot", "frontiera", "en", g('"physical AI" OR "embodied AI" OR "robot foundation model" OR "world model" robot')),
  F("fr-umanoidi", "Robot umanoidi", "frontiera", "en", g('humanoid robot OR humanoids Unitree OR Figure OR "Tesla Optimus" OR UBTech')),
  F("fr-difesa", "Difesa: robot, droni e IA", "frontiera", "en", g('military AI OR autonomous drones OR "humanoid" army OR PLA robots OR Pentagon AI')),
  F("fr-spazio", "Spazio: materiali, robot e IA", "frontiera", "en", g('Mars OR lunar OR space AI OR robot OR "in-situ resource" OR bioplastic material')),
  F("fr-cina", "Cina: scienza e robot", "frontiera", "en", g('site:scmp.com science China AI OR robot OR material')),
  F("fr-quanta", "Quanta Magazine", "frontiera", "en", g("site:quantamagazine.org")),
  F("fr-nature", "Nature · notizie su IA e scienza", "frontiera", "en", g("site:nature.com AI OR machine learning discovery")),
  F("fr-robotreport", "The Robot Report", "frontiera", "en", g("site:therobotreport.com")),
  F("fr-ieee", "IEEE Spectrum · robotica e IA", "frontiera", "en", g("site:spectrum.ieee.org robot OR AI")),
  F("fr-chimica", "Chemistry World · IA", "frontiera", "en", g("site:chemistryworld.com AI OR machine learning")),
  F("fr-arxiv-ro", "arXiv · robotica (cs.RO)", "frontiera", "en", "https://rss.arxiv.org/rss/cs.RO"),
  F("fr-italia", "Frontiera · Italia", "frontiera", "it", g('robot umanoide OR "intelligenza artificiale" scoperta OR materiali OR IIT robot', "it")),
];
