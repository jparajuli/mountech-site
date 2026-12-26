// planned: true means it is not taught yet: it leaves the home page picker and is labelled "Planned". Remove it when the programme is ready.
// Shown until, or unless, MounTech Academy answers with its own list. See src/scripts/academy.js.
export const PROFESSIONS=[
 {id:'doctors',t:'AI for Doctors & Clinicians',short:'Clinical documentation, decision support, imaging AI and patient safety',
  who:'Doctors, residents, medical officers and clinical faculty; nurses and pharmacists may join',hours:'24 h',level:'No coding',
  out:['Use AI to draft notes, discharge summaries and patient leaflets — and catch its errors','Use AI as a second opinion without falling into automation bias','Read the evidence behind an imaging or diagnostic AI tool before trusting it','Protect patient data and stay accountable for every clinical decision'],
  mods:[
   ['Core: how medical AI works and fails','4 h',['Language models vs. imaging models: what each can and cannot do','Why a fluent answer can be clinically wrong; automation bias','WHO guidance on generative AI in health: key principles for clinicians'],'Spot the planted errors in three AI answers to clinical questions'],
   ['Clinical documentation & communication','4 h',['Drafting notes from consultation transcripts (ambient scribes)','Discharge summaries, referral letters, handover notes','Plain-language patient information in Nepali and English'],'Draft a discharge summary from a synthetic case, then audit it line by line'],
   ['Decision support & evidence','4 h',['Prompting for differential diagnoses as a second opinion','Checking AI suggestions against national treatment protocols and drug references','AI-assisted literature search and critical appraisal; fake references'],'Work a synthetic case where the AI is confidently wrong in two places'],
   ['Imaging & diagnostic AI','4 h',['How imaging AI is validated: sensitivity, specificity, external validation','Dataset shift: will a tool trained abroad work for Nepali patients?','Screening use cases: chest X-ray, retinal imaging, skin lesions'],'Work out what a 95%-sensitive screening tool means at district-hospital prevalence'],
   ['Ethics, privacy & governance','4 h',['Consent and de-identification before any data leaves the hospital','Patient privacy under the Individual Privacy Act, 2075','Accountability, documentation and institutional AI policies'],'Draft an AI-use policy for one ward or department'],
   ['Capstone','4 h',['Map one workflow in your department','Decide where AI helps, where a human must check, and what is off-limits'],'Present a safe AI-supported workflow to peers']
  ],
  guard:['Never paste identifiable patient data into public AI tools','The clinician remains responsible for every diagnosis, order and note','Verify against guidelines and primary sources, not the AI’s own citations'],
  src:'Grounded in WHO, <em>Ethics and governance of AI for health: guidance on large multi-modal models</em> (2024).'},

 {id:'lawyers',t:'AI for Lawyers & Legal Professionals',short:'Legal research, drafting, citation checking and professional duties',
  who:'Advocates, government attorneys, in-house counsel, associates, paralegals and law students',hours:'24 h',level:'No coding',
  out:['Use AI for research and first drafts without ever filing an unverified citation','Review contracts and documents faster while keeping professional judgement','Protect client confidentiality when choosing and using AI tools','Know what courts and professional rules allow'],
  mods:[
   ['Core: how AI works and why it invents law','4 h',['How language models generate text; why they fabricate cases and sections','Court filings abroad that cited non-existent cases — and the consequences','Nepal’s Supreme Court ICT Policy 2026: AI for research and case management, not judgments'],'Citation Detective: verify ten AI-generated authorities'],
   ['Legal research with AI','4 h',['Finding statutes, rules and precedents in Nepali and English','Checking every authority against official sources (Nepal Law Commission, Nepal Kanoon Patrika)','Summarising long judgments; comparing lines of precedent'],'Research a question with AI, then build a verified authority table'],
   ['Drafting & document review','4 h',['First drafts of notices, agreements, petitions and opinions','Clause extraction, risk flags and version comparison','Due-diligence summaries across many documents'],'Review a 20-page synthetic agreement for risky clauses'],
   ['Confidentiality & professional duties','4 h',['Client confidentiality and privilege when using cloud AI','An advocate’s personal responsibility for every filing under the Nepal Bar Council Act','International reference: competence, confidentiality, communication, candour, supervision and fees'],'Decide which tasks and tools are acceptable for five realistic scenarios'],
   ['AI in practice operations','4 h',['Matter intake, client updates and knowledge management','Translation between Nepali and English, and its limits for official use','When to use private or on-premise models for sensitive files'],'Build a reusable prompt library for your practice area'],
   ['Capstone','4 h',['Design an AI-use policy for a chamber, firm or legal department','Pilot one workflow with checks and sign-off'],'Present policy and workflow to the cohort']
  ],
  guard:['Never file anything containing an authority you have not read yourself','Do not upload client documents to tools that may retain or train on them','The lawyer, not the tool, is answerable to the client and the court'],
  src:'Draws on the Supreme Court of Nepal’s Judiciary ICT Policy 2026 and the ABA’s Formal Opinion 512 on generative AI (2024).'},

 {id:'physicists',planned:true,t:'AI for Physicists & Physical Scientists',short:'Machine learning for physical data, physics-informed models and simulation',
  who:'Physics faculty, researchers, MSc/PhD students and scientists in geophysics, astronomy and materials',hours:'32 h',level:'Python required',
  out:['Apply modern ML to physical data with sound statistics and uncertainty','Build physics-informed models that respect known laws','Use simulation-based inference and fast surrogates for expensive simulations','Use AI assistants in research without compromising integrity'],
  mods:[
   ['ML through a physicist’s lens','4 h',['Fitting, loss and regularisation as familiar ideas','Bias–variance, validation and overfitting','Bayesian inference refresher; scikit-learn and PyTorch'],'Fit and validate a model on noisy experimental data'],
   ['Neural networks for physical data','4 h',['CNNs for images and fields: telescopes, detectors, satellites','Graph neural networks for tracks and point clouds','Building symmetries into models'],'Classify simulated detector images'],
   ['Physics-informed machine learning','4 h',['Physics-informed neural networks (PINNs)','Neural operators; Hamiltonian and Lagrangian networks','When physics-informed models help and when they don’t'],'Solve the heat equation with a PINN and compare to a numerical solver'],
   ['Simulation-based inference & uncertainty','4 h',['Likelihood-free inference with normalising flows','Emulators and surrogates for expensive simulations','Calibrated uncertainty quantification'],'Infer parameters of a simulator without a likelihood'],
   ['Generative models & anomaly detection','4 h',['Diffusion models and flows for fast simulation','Autoencoders for anomaly and new-signal searches'],'Search for planted anomalies in a synthetic dataset'],
   ['AI in the research workflow','4 h',['AI for literature review, coding and writing','Reproducibility, data and code sharing','Citation integrity and disclosing AI use in papers'],'Audit an AI-written methods section'],
   ['Nepal-relevant physical data','4 h',['Glaciers and glacial lakes from Sentinel imagery','Seismic signals and hydrological time series','Atmospheric and air-quality data'],'Start a mini-project on an open Nepal dataset'],
   ['Capstone','4 h',['Finish and present the mini research project'],'Short talk with results, uncertainties and limitations']
  ],
  guard:['Report uncertainties, not just best fits','Check that a model is not learning artefacts of the simulation','Disclose AI assistance in papers as journals require'],
  src:'Structure follows current university courses in machine learning for physics and scientific machine learning.'},

 {id:'retail',t:'AI for Retailers & Merchants',short:'Sales analysis, forecasting, pricing, customer service and online selling',
  who:'Shop owners, retail-chain and supermarket managers, e-commerce sellers, merchandisers and marketing staff',hours:'24 h',level:'No coding',
  out:['Turn sales spreadsheets into clear decisions without writing code','Forecast demand around Dashain, Tihar and wedding seasons','Run promotions and pricing with evidence, not guesswork','Serve customers faster online while protecting their data'],
  mods:[
   ['Core & quick wins','4 h',['How AI tools work; prompting for business tasks','Product descriptions and social posts in Nepali and English','Checking AI output before it reaches customers'],'Write a week of product posts and fix what the AI got wrong'],
   ['Know your numbers','4 h',['Asking questions of sales spreadsheets in plain language','Best-sellers, slow movers, margins and basket analysis','Simple dashboards from POS exports'],'Find the five products quietly losing money in a synthetic shop'],
   ['Demand forecasting & inventory','4 h',['Seasonality and festival demand','Reorder points, supplier lead times and safety stock','Reducing waste for perishable goods'],'Forecast Dashain demand from two years of synthetic sales'],
   ['Pricing, promotions & loyalty','4 h',['Did that discount actually work? Measuring promotions','Customer segments and loyalty offers','Fair pricing and consumer-protection limits'],'Evaluate three past promotions and plan the next'],
   ['Customer service & online selling','4 h',['Chat replies on Facebook, WhatsApp and Viber','Review and complaint analysis','Spotting payment fraud and protecting customer data'],'Build a reply assistant for the ten most common questions'],
   ['Capstone','4 h',['Choose three AI uses for your business','Set targets and a 90-day plan'],'Present your 90-day AI plan']
  ],
  guard:['Don’t share customer phone numbers or payment details with public AI tools','A person approves prices and promotions before they go live','Check AI-written product claims are true'],
  src:'Covers the most widely adopted retail AI uses: demand forecasting, inventory, pricing, personalisation and customer service.'},

 {id:'banking',t:'AI for Bankers & Financial Professionals',short:'Credit, fraud, AML, customer service and model risk under NRB guidance',
  who:'Credit, risk, compliance and operations staff, branch managers and IT teams in banks, microfinance institutions and payment providers',hours:'24 h',level:'No coding (optional lab track)',
  out:['Understand how AI is used in credit, fraud and AML — and how it fails','Explain and challenge model decisions, including fairness','Use AI for documents, circulars and customer service safely','Apply model-risk governance in line with NRB’s direction'],
  mods:[
   ['Core & the regulatory picture','4 h',['How AI and machine-learning models work in finance','NRB’s draft AI Guidelines (2025): responsible, transparent, ethical use; steering committees; risk classification','Where AI is expected: credit scoring, fraud detection, risk management, customer service, supervision'],'Classify ten bank AI use cases by risk'],
   ['Credit & risk analytics','4 h',['How credit-scoring models are built and validated','Explaining a decision: why was this loan declined?','Testing for bias and monitoring for drift'],'Interrogate a synthetic credit model and its explanations'],
   ['Fraud, AML & cyber','4 h',['Anomaly detection on transactions; AML alert triage','KYC document extraction, including citizenship certificates','Deepfake and AI-assisted social-engineering scams'],'Triage a queue of synthetic AML alerts'],
   ['Customer service & operations','4 h',['Nepali-language chat and complaint classification','Question-answering over NRB directives and internal circulars','Drafting reports and summaries with verification'],'Build a circular Q&A assistant that cites the paragraph it used'],
   ['Model risk & governance','4 h',['AI inventory, risk tiers and human oversight','Vendor due diligence, audit trails and incident handling','Board and regulator reporting'],'Draft a one-page AI governance charter'],
   ['Capstone','4 h',['Design one AI use case end to end, with controls'],'Present to a mock AI steering committee']
  ],
  guard:['No customer data in public AI tools','Every automated decision affecting a customer must be explainable','Follow NRB guidance as it is finalised — the guidelines were in draft when this syllabus was written'],
  src:'Built around Nepal Rastra Bank’s draft Artificial Intelligence Guidelines (December 2025) and its Cyber Resilience Guidelines.'},

 {id:'agri',t:'AI for Agriculture Professionals',short:'Crop and pest diagnosis, weather and satellite data, markets and farmer advisory',
  who:'Agriculture extension officers, agronomists, cooperative staff, agri-business and veterinary technicians',hours:'24 h',level:'No coding',
  out:['Use photo-based diagnosis tools while knowing their limits','Turn weather forecasts and satellite images into farm advice','Analyse market prices and cooperative records','Give accurate advice to farmers in their own language'],
  mods:[
   ['Core & quick wins','4 h',['How AI tools work; prompting for field work','Checking AI advice against extension guidelines','Recording field visits and reports faster'],'Turn rough field notes into a clean visit report'],
   ['Crop & pest diagnosis from photos','4 h',['Plant-disease and pest identification apps','Accuracy limits: lighting, varieties, look-alike diseases','When to confirm with a specialist or lab'],'Test diagnosis tools on a set of labelled crop photos'],
   ['Weather, climate & satellites','4 h',['Using DHM and other forecasts for planting and harvest advice','Crop health from Sentinel-2 imagery (NDVI)','Drought, hailstorm and flood risk'],'Compare crop health across a district over a season'],
   ['Markets & farm records','4 h',['Tracking prices from Kalimati and local markets','Cooperative records, yields and simple forecasts','Spotting the best time and place to sell'],'Analyse a season of synthetic vegetable prices'],
   ['Advisory in local languages','4 h',['Voice notes and SMS advisories in Nepali','Translating into other local languages — and checking them','Countering agricultural misinformation'],'Produce a pest alert in two languages and verify it'],
   ['Capstone','4 h',['Design an AI-supported advisory service for one area or cooperative'],'Present the service and its safeguards']
  ],
  guard:['Confirm chemical and dosage advice against official recommendations','A wrong diagnosis can cost a harvest — escalate when unsure','Respect farmers’ data and get consent'],
  src:'Uses open data such as Sentinel-2 imagery and public market prices.'},

 {id:'nurses',t:'AI for Nurses & Pharmacists',short:'Care documentation, medication safety and patient education',
  who:'Staff nurses, nursing in-charges, hospital and community pharmacists, and health assistants',hours:'24 h',level:'No coding',
  out:['Draft handovers, care plans and reports faster — and check them','Use AI drug information without trusting it blindly','Produce clear patient instructions in Nepali','Keep patient data private and escalate when unsure'],
  mods:[
   ['Core: how AI works and where it fails in care','4 h',['How chat assistants generate answers; why drug facts can be wrong','Automation bias at the bedside and the counter','WHO principles for generative AI in health'],'Find the errors in five AI answers about common medicines'],
   ['Nursing documentation & handover','4 h',['SBAR handover drafts from ward notes','Care plans, incident reports and shift summaries','What must always be written or checked by the nurse'],'Turn synthetic ward notes into an SBAR handover and correct it'],
   ['Medication safety','4 h',['Interaction and contraindication checks — and their limits','Dose calculations: always recalculate by hand','Look-alike / sound-alike drugs; checking against the national formulary'],'A paediatric dose problem where the AI is wrong — catch it'],
   ['Patient education & counselling','4 h',['Discharge and medication instructions in plain Nepali','Low-literacy and pictorial materials','Checking translations with a second speaker'],'Write a discharge leaflet for a diabetic patient and test it on a peer'],
   ['Privacy, ethics & safe use','4 h',['De-identifying data before using any AI tool','Patient privacy under the Individual Privacy Act, 2075','When to stop and escalate to a doctor or senior pharmacist'],'Decide what is safe, risky or forbidden in ten ward scenarios'],
   ['Capstone','4 h',['Redesign one documentation or counselling task with AI and safety checks'],'Present the workflow and its checks to the cohort']
  ],
  guard:['Never rely on AI for a dose without recalculating it','No identifiable patient data in public tools','The nurse or pharmacist signs off — not the AI'],
  src:'Follows WHO’s 2024 guidance on generative AI in health and standard medication-safety practice.'},

 {id:'accounts',t:'AI for Accountants & Auditors',short:'Bookkeeping automation, audit analytics and tax research',
  who:'Accountants, auditors, finance officers, tax practitioners and articled students',hours:'24 h',level:'No coding (Excel helpful)',
  out:['Automate data entry from bills, invoices and bank statements','Test whole ledgers for anomalies instead of small samples','Research tax questions with AI and verify every answer against the law','Keep client data confidential and audit evidence sound'],
  mods:[
   ['Core: AI for finance work','4 h',['How AI tools work with documents and spreadsheets','Why AI gets numbers and tax rules wrong','Prompting for analysis, not just text'],'Catch the errors in an AI-prepared reconciliation'],
   ['Bookkeeping automation','4 h',['Extracting VAT bills, invoices and receipts','Bank reconciliation and transaction categorisation','Exceptions a human must review'],'Extract and reconcile 50 synthetic bills against a bank statement'],
   ['Analysis & reporting','4 h',['Variance analysis and management commentary','Drafting notes and disclosures for NFRS-based statements — then checking them','Excel and AI together: formulas, pivots, charts'],'Write the management report for a synthetic month-end'],
   ['Audit analytics','4 h',['Full-population journal-entry testing','Anomaly detection and Benford’s law','Duplicate payments, round sums and weekend postings'],'Run journal-entry tests on a synthetic general ledger'],
   ['Tax research & professional ethics','4 h',['Questions on the Income Tax Act, 2058 and VAT Act, 2052 — verified against the Acts and IRD notices','Confidentiality and client data under the professional code of ethics','Documenting AI use in working papers'],'Verify ten AI answers to tax questions and mark each right or wrong'],
   ['Capstone','4 h',['Automate one month-end or audit task with controls'],'Present the workflow, time saved and review points']
  ],
  guard:['Every tax position is checked against the Act, rules and IRD guidance','Client ledgers never go into public AI tools','AI output is evidence only after a human has verified it'],
  src:'Built around common finance and audit tasks and Nepal’s Income Tax and VAT legislation.'},

 {id:'media',t:'AI for Journalists & Media',short:'Verification, research, transcription and deepfake detection',
  who:'Reporters, editors, fact-checkers, producers and journalism students',hours:'24 h',level:'No coding',
  out:['Transcribe, translate and summarise interviews and documents quickly','Verify images, video and viral claims, including deepfakes','Find stories in data with AI help','Use AI transparently under a clear newsroom policy'],
  mods:[
   ['Core: generative AI and synthetic media','4 h',['How text, image and voice generators work','Why AI fabricates quotes and sources','What AI-detection tools can and cannot tell you'],'Spot the invented quote in three AI-written news briefs'],
   ['Research, transcription & translation','4 h',['Transcribing Nepali and mixed Nepali-English interviews','Translating and checking translations','Summarising long reports and document dumps'],'Transcribe and fact-check a synthetic interview'],
   ['Verification & fact-checking','4 h',['Reverse image search, metadata and geolocation','Signs of manipulated images, cloned voices and deepfake video','Tracing a claim back to its original source'],'Verify or debunk five synthetic viral posts'],
   ['Data journalism with AI','4 h',['Asking questions of budgets, election results and survey data','Cleaning data and checking AI analysis','Charts that don’t mislead'],'Find and verify a story in a synthetic municipal budget'],
   ['Ethics & newsroom policy','4 h',['Disclosure, attribution and copyright','Protecting sources when using cloud tools','Journalistic codes of conduct applied to AI'],'Draft a one-page newsroom AI policy'],
   ['Capstone','4 h',['Produce a verified story using AI at two or more stages'],'Present the story and a log of how AI was used and checked']
  ],
  guard:['No AI-generated quote, image or fact is published unverified','Never upload confidential source material to public tools','Tell the audience when AI was used'],
  src:'Covers established verification practice for images, video and claims, adapted for Nepali-language newsrooms.'},

 {id:'engineers',t:'AI for Civil & Hydropower Engineers',short:'Inspection, monitoring, hydrology and project management',
  who:'Civil, structural, hydropower and site engineers, consultants and project managers',hours:'24 h',level:'No coding (optional Python lab)',
  out:['Use AI to read and check specifications, contracts and reports','Analyse inspection images and sensor data for early warnings','Apply AI to flow, sediment and hazard data','Never let an unchecked AI calculation reach a drawing'],
  mods:[
   ['Core: AI for engineering work','4 h',['What AI can and cannot calculate','Why every number must be re-derived','Prompting for engineering documents'],'Find the flaw in an AI-produced beam calculation'],
   ['Documents, codes & contracts','4 h',['Summarising specifications, DPRs and EIAs','Checking requirements against the Nepal National Building Code','Contract clauses, variations and claims'],'Compare an AI answer on a code requirement with the actual clause'],
   ['Inspection & structural monitoring','4 h',['Crack and defect detection from drone and phone images','Piezometer, inclinometer and strain-gauge data','Setting alert thresholds'],'Flag anomalies in a synthetic dam-monitoring dataset'],
   ['Hydrology, sediment & hazards','4 h',['Inflow forecasting from gauge and rainfall data','Sediment load and turbine erosion in Himalayan rivers','Glacial lake and landslide risk to project sites'],'Forecast a week of inflow from a synthetic gauge series'],
   ['Project & site management','4 h',['Progress reports, schedules and look-ahead plans','Safety observations and incident reports','Cost tracking and risk registers'],'Turn a week of site notes into a progress report and risk update'],
   ['Capstone','4 h',['Design an AI-supported monitoring or reporting workflow for a real project type'],'Present the workflow, thresholds and sign-off steps']
  ],
  guard:['An engineer verifies every calculation and signs every drawing','Codes and standards are read in the original, not paraphrased by AI','Monitoring alerts must fail safe'],
  src:'Connects with MounTech’s disaster and river-telemetry research and the Nepal National Building Code.'},

 {id:'tourism',t:'AI for Tourism & Hospitality',short:'Guest communication, revenue management and marketing',
  who:'Hotel and lodge managers, front-office and reservations staff, trekking and travel agencies, marketing teams',hours:'24 h',level:'No coding',
  out:['Reply to guests and reviews quickly in many languages','Forecast occupancy and set prices around the seasons','Create marketing content that is accurate and honest','Protect guest data and payments'],
  mods:[
   ['Core & quick wins','4 h',['How AI tools work; prompting for hospitality tasks','Writing in English, Chinese, Hindi and other guest languages — and checking it','Where AI saves the most time'],'Rewrite five guest emails and fix the AI’s mistakes'],
   ['Guest communication & reviews','4 h',['Booking enquiries, confirmations and pre-arrival messages','Responding to reviews on booking and travel sites','Complaint handling with a human touch'],'Reply to ten synthetic reviews, including two difficult ones'],
   ['Revenue & demand','4 h',['Occupancy forecasting for spring and autumn trekking seasons and festivals','Room pricing and channel mix','Group and agency bookings'],'Forecast next season and propose a price plan'],
   ['Marketing & itineraries','4 h',['Website, social and listing content','AI-assisted itineraries — checking permits, altitudes and distances','Honest images and claims'],'Catch the altitude and permit errors in an AI trekking itinerary'],
   ['Operations & guest data','4 h',['Housekeeping and staff scheduling','Food demand forecasting to cut waste','Guest data privacy and payment security'],'Plan a week’s kitchen orders from a synthetic booking list'],
   ['Capstone','4 h',['Choose three AI uses for your property or agency'],'Present a 90-day plan with targets']
  ],
  guard:['Safety-critical trek information (altitude, permits, weather) is always verified','Guest passports and payment details stay out of AI tools','A person approves prices and public content'],
  src:'Built around the seasonal patterns of Nepal’s trekking and hospitality sector.'},

 {id:'hr',planned:true,t:'AI for HR & Administration',short:'Recruitment, policies, staff support and fair use of employee data',
  who:'HR managers and officers, administrators and office managers in companies, NGOs and public bodies',hours:'24 h',level:'No coding',
  out:['Write job descriptions and policies faster, in clear inclusive language','Use AI in recruitment without introducing bias','Build an assistant that answers staff questions from your handbook','Handle employee data lawfully and fairly'],
  mods:[
   ['Core & quick wins','4 h',['How AI tools work; prompting for HR and admin','Letters, notices and minutes in Nepali and English','Checking tone, accuracy and legality'],'Rewrite three HR letters and correct what the AI got wrong'],
   ['Recruitment','4 h',['Job descriptions and inclusive language','Where AI screening goes wrong: bias in CVs and ranking','Structured interview questions and scoring'],'Audit a CV-screening prompt for bias'],
   ['Policies & employee support','4 h',['Drafting policies and checking them against the Labour Act, 2074','A handbook Q&A assistant that cites its source','Leave, attendance and benefits queries'],'Build a Q&A assistant over a synthetic staff handbook'],
   ['Learning & performance','4 h',['Training-needs analysis and learning plans','Drafting balanced performance feedback','Skills mapping for reskilling'],'Turn manager notes into fair, specific feedback'],
   ['Privacy, fairness & employee data','4 h',['Consent and limits on monitoring staff','Personal data under the Individual Privacy Act, 2075','Decisions that must stay human'],'Classify ten HR AI uses as acceptable, risky or unacceptable'],
   ['Capstone','4 h',['Redesign one HR process with AI and fairness checks'],'Present the process and safeguards']
  ],
  guard:['No hiring or disciplinary decision is made by AI alone','Employee personal data stays out of public tools','Policies are checked against current labour law'],
  src:'Aligned with Nepal’s Labour Act, 2074 and Individual Privacy Act, 2075.'},
 {id:'teachers',t:'AI for Teachers & Lecturers',short:'See certification for educators',link:'training'},
 {id:'public',t:'AI for Public Servants',short:'See tier 1 of our training for organisations',link:'training'}
];
