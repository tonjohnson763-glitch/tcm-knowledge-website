export const KB_ENTRIES = 3038;
export const KB_ENTRIES_LABEL = KB_ENTRIES.toLocaleString("en-US");

export type Article = { title: string; summary: string; body: string[]; source?: string };
export type Category = { slug: string; name: string; nameZh: string; intro: string; articles: Article[] };

export const categories: Category[] = [
  {
    slug: "theory", name: "Foundational Theory", nameZh: "基础理论",
    intro: "The core concepts behind Traditional Chinese Medicine (TCM), explained in plain English.",
    articles: [
      { title: "Yin and Yang", summary: "Balance between opposing, complementary forces.", body: ["Yin and Yang describe two complementary aspects of everything in nature: rest and activity, cool and warm, inward and outward. In TCM, health is seen as a dynamic balance between the two, and illness as an imbalance.", "This is a traditional philosophical framework, not a measurable biomedical quantity. Modern readers can treat it as a systems-thinking model that guided clinical observation for centuries."] },
      { title: "The Five Elements (Wu Xing)", summary: "Wood, Fire, Earth, Metal and Water as a model of relationships.", body: ["The Five Elements model maps organs, seasons, emotions and tastes into five groups and describes how they promote or restrain one another.", "It is best understood as an ancient classification system. It should not be read as literal chemistry or anatomy."] },
      { title: "Qi, Blood and Body Fluids", summary: "The basic substances TCM uses to describe body function.", body: ["Qi is often translated as vital energy or functional activity; Blood nourishes and moistens; Body Fluids lubricate and cool. TCM practitioners assess whether these are sufficient and flowing smoothly.", "Qi has no direct equivalent in modern physiology. Research continues on how traditional descriptions correlate with measurable functions, but no single biomarker defines Qi."], source: "Classical framing after Huangdi Neijing (The Yellow Emperor's Inner Classic)" },
      { title: "Pattern Differentiation (Bian Zheng)", summary: "Why two people with the same symptom may receive different advice.", body: ["TCM diagnosis groups signs and symptoms into a 'pattern' (for example, heat, cold, deficiency or excess) rather than naming only a disease. Treatment principles follow the pattern.", "This explains individualized approaches in TCM, and also why self-prescribing from a symptom list is unreliable."] },
    ],
  },
  {
    slug: "herbs", name: "Common Herbs", nameZh: "常见中药",
    intro: "Well-known Chinese materia medica, with pinyin and Latin names. Educational only — no dosages, no prescriptions.",
    articles: [
      { title: "Ginseng (Ren Shen, Panax ginseng)", summary: "The most famous tonic root in Chinese medicine.", body: ["Traditionally used to tonify Qi and support vitality, especially in fatigue and weakness patterns.", "Modern studies examine ginsenosides for effects on fatigue and cognition, with mixed evidence. Ginseng can interact with blood thinners, diabetes medication and stimulants — ask a clinician or pharmacist before use."] },
      { title: "Astragalus (Huang Qi, Astragalus membranaceus)", summary: "A Qi-tonifying root used in soups and formulas.", body: ["Traditionally used to strengthen Qi and support the body's defensive surface.", "It is widely consumed as a food-medicine in China. Evidence for immune claims in humans is still limited, and it may interact with immunosuppressants."] },
      { title: "Goji Berry (Gou Qi Zi, Lycium barbarum)", summary: "A sweet red berry used as food and medicine.", body: ["Traditionally associated with nourishing Liver and Kidney and brightening the eyes.", "Nutritionally it provides carotenoids such as zeaxanthin. It is generally eaten as food; concentrated extracts are a different matter and can interact with warfarin."] },
      { title: "Ginger (Sheng Jiang, Zingiber officinale)", summary: "Warming spice and classic remedy for nausea.", body: ["Fresh ginger is traditionally used to warm the middle and settle the stomach; dried ginger is considered hotter.", "Ginger has reasonable evidence for nausea in some settings. Large supplemental amounts may increase bleeding risk with anticoagulants."] },
      { title: "Licorice Root (Gan Cao, Glycyrrhiza uralensis)", summary: "The great harmonizer of formulas — with real cautions.", body: ["Licorice appears in many formulas to harmonize other herbs and soothe the throat.", "Its glycyrrhizin can raise blood pressure and lower potassium with prolonged or large intake. This is a clear example of why 'natural' does not mean risk-free."] },
    ],
  },
  {
    slug: "formulas", name: "Classic Formulas", nameZh: "方剂",
    intro: "Famous herbal formulas and the logic of combining herbs. For education only.",
    articles: [
      { title: "How Formulas Are Built: Sovereign, Minister, Assistant, Envoy", summary: "The team structure behind a TCM prescription.", body: ["Classical formula theory assigns herbs roles: the sovereign addresses the main pattern, ministers assist, assistants moderate side effects or secondary symptoms, and envoys guide the formula or harmonize it.", "This is why formulas are rarely single herbs, and why copying a formula name from the internet without pattern assessment is a poor idea."] },
      { title: "Si Jun Zi Tang (Four Gentlemen Decoction)", summary: "A foundational Qi-tonifying formula.", body: ["Composed of ginseng (or codonopsis), atractylodes, poria and licorice, it is traditionally used for Spleen Qi deficiency patterns such as fatigue and poor appetite.", "It illustrates the gentle, building style of tonic formulas. Suitability depends on pattern, constitution and medication use."] },
      { title: "Xiao Yao San (Free and Easy Wanderer)", summary: "A classic formula for stress-related patterns.", body: ["Traditionally used where Liver Qi stagnation and Spleen deficiency combine: irritability, sighing, digestive upset under stress.", "Modern research on its mood-related use is preliminary. It is not a substitute for mental-health care."] },
    ],
  },
  {
    slug: "acupuncture", name: "Meridians & Acupoints", nameZh: "经络穴位",
    intro: "The channel system and commonly discussed acupoints.",
    articles: [
      { title: "What Are Meridians?", summary: "Channels said to connect organs and body surface.", body: ["TCM describes twelve main meridians linking internal organs with limbs and surface points. Acupuncture and acupressure stimulate points along these channels.", "Anatomical correlates remain debated. Acupuncture itself has evidence for some pain conditions, while meridian theory remains a traditional model."] },
      { title: "Zusanli (ST36)", summary: "The famous point below the knee for digestion and stamina.", body: ["Located below the kneecap, lateral to the shinbone, Zusanli is traditionally used for digestive weakness and general tonification; its name is often rendered 'Leg Three Miles'.", "Gentle acupressure is commonly self-applied. Needling should be done by a licensed practitioner with sterile single-use needles."] },
      { title: "Hegu (LI4)", summary: "The hand point often discussed for pain and headaches.", body: ["Found in the web between thumb and index finger, Hegu is traditionally used for pain, headache and facial issues.", "It is traditionally avoided in pregnancy. Persistent pain deserves medical evaluation rather than repeated self-treatment."] },
      { title: "Yongquan (KI1)", summary: "The sole-of-the-foot point for grounding and sleep routines.", body: ["Yongquan sits on the sole, in the depression formed when the toes curl. It is traditionally used to 'guide fire downward' in restlessness and poor sleep patterns.", "Warm foot soaks and gentle massage here are popular evening rituals in China."] },
    ],
  },
  {
    slug: "wellness", name: "Wellness & Lifestyle", nameZh: "养生保健",
    intro: "Everyday health-preservation ideas from the Chinese tradition.",
    articles: [
      { title: "Yang Sheng: Nourishing Life", summary: "Prevention-first living in the Chinese tradition.", body: ["Yang Sheng emphasizes regular sleep, moderate exercise, seasonal eating and emotional balance — preventing imbalance before it becomes illness.", "Much of this aligns with modern lifestyle medicine: sleep, movement, diet quality and stress management."] },
      { title: "Eating with the Seasons", summary: "Adjusting food temperature and flavor through the year.", body: ["Traditional advice favors warming foods in winter and lighter, cooling foods in summer, with moderation in rich, greasy or icy items.", "Read this as a heuristic for dietary variety and comfort, not a strict rule."] },
      { title: "Gentle Movement: Tai Chi and Qigong", summary: "Slow, breath-coordinated exercise traditions.", body: ["Tai Chi and Qigong combine slow movement, posture and breathing. They are practiced worldwide for balance, mobility and calm.", "Evidence supports benefits for balance and fall prevention in older adults. Start gently and adapt to your condition."] },
      { title: "Sleep and the Organ Clock", summary: "The traditional timetable of organ activity.", body: ["TCM tradition maps two-hour periods of the day to organs, encouraging sleep before late night for restoration.", "The specific clock is traditional theory; the underlying advice — consistent, sufficient sleep — is well supported."] },
    ],
  },
];

export const disclaimerEn = "Educational content only. This site does not provide medical diagnosis, treatment or prescriptions, and does not recommend dosages. Consult a qualified healthcare professional for personal medical advice. If you have chest pain, vomiting blood, black stools, difficulty breathing or other emergency symptoms, seek emergency care immediately.";
export const disclaimerZh = "本站仅供健康科普，不提供诊断、治疗或处方，不推荐剂量。个人健康问题请咨询专业医务人员；如出现胸痛、呕血、黑便、呼吸困难等急症，请立即就医。";
