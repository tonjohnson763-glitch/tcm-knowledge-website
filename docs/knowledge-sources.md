# Knowledge base sources (GitHub) — license review

Searched GitHub API 2026-12-13 for TCM datasets (traditional chinese medicine dataset,
TCM herb dataset, acupoint dataset, 中药/中医知识库). Only repositories with a clear
redistribution license were adopted. Entries are stored in `src/lib/knowledge.json`
(3,036 entries) and retrieved by keyword matching in `src/lib/retrieval.ts` (no vector DB).

Round 2 (2026-12-14): screened Chinese open TCM knowledge (Awesome-TCM-LLM index,
OpenTCM, TCM-MKG, cMeKG, herbnet, SymMap, classical texts). The only large
license-clean expansion was public-domain classical literature transcribed on
Wikisource; see Adopted / NOT adopted below.

## Adopted

| Repository | License | What was taken | Entries |
|---|---|---|---|
| ZhenruiWeng/tcm-herb-toxicity-dataset | Apache-2.0 | 229 herbs: English/pinyin/Latin names, properties, meridians, traditional function, toxicity label (no dosages) | 229 |
| Elwyn921/Acu361 | CC-BY-SA-4.0 | 361 WHO standard acupoints: code, pinyin, Chinese name, meridian (3D model files not used) | 361 |
| lm203688/tcm-mkg | MIT (repo); underlying text is public-domain classical literature | 《神农本草经》 structured herb entries: name, property, classical efficacy wording, labelled as historical record | 365 |
| zh.wikisource.org （维基文库） | Ancient texts are public domain; Wikisource transcription CC BY-SA | 《黄帝内经》素问/灵枢 chapters 88, 《难经》81, 《食疗本草》229, 《伤寒论》 chapters 21, 《金匮要略》 chapters 25, 《针灸甲乙经》 chapters 34, 《本草纲目》 drug entries 1,577 （气味/主治 excerpts). Dosage sentences stripped, 附方/修治 excluded, 《本草纲目》人部 excluded, every entry labelled historical record, not efficacy evidence | 2,055 |

Attribution is kept per-entry in the `source` field and surfaced in AI answers.
CC-BY-SA-4.0 note: Acu361-derived entries remain under CC-BY-SA-4.0 terms.

## Reviewed but NOT adopted

| Repository | License | Reason |
|---|---|---|
| pariskang/ZhongJing-OMNI | none stated | No license — cannot redistribute |
| JustinWYJ/TCMdataset | none stated | No license |
| cshan-github/TCM_NER_datasets | none stated | No license |
| lin-haust/TCM-Prescription-Recommendation | none stated | No license; prescription data also out of scope (no prescriptions) |
| HeTaobaba123/tcm-arabic-dataset- | NOASSERTION | License unclear |
| zhhqtt/zhao-hanqing-tcm-dataset-2025 | MIT | Clinical prescription records — out of scope for an education site |
| tak-heung-sze/TCM | MIT | Essentially empty (README only), no usable data |
| dchchang/Acupoint, willowfly/github_face_acupoints | NOASSERTION | License unclear |
| LONGsci/PAPR | none stated | No license; prescription recommendation out of scope |
| lm203688/tcm-mkg `chp_entities.json` / `classical_books.json` (TCM-MKG 6,207 herbs) | Repo claims MIT, but upstream Zenodo record 13763953 is **CC-BY-NC-4.0** (non-commercial) | License conflict — non-commercial upstream cannot be used on a site that may charge; only the public-domain 《神农本草经》 text already adopted is kept |
| XY1123-TCM/OpenTCM | none stated | No license; also no public dataset files in repo |
| tyang816/Awesome-TCM-LLM | MIT (index only) | An index of models/datasets, not data itself; listed datasets must each pass license review (most do not) |
| king-yyf/CMeKG_tools (cMeKG) | MIT (code) | Tools/NER constants only, no redistributable knowledge data; underlying cMeKG data license unclear |
| herbnet | not found as a licensed dataset | No verifiable license/data download |
| SymMap (via AndyZHENG0715/TCM-Sage, MIT code) | SymMap data terms not MIT | Third-party database data inside an MIT repo does not make the data MIT; also ships copyrighted paper PDFs |
| Happy-Chen-CH/ShenNongMi | MIT (code) | Crawled herb/formula data of unclear provenance; no data files in repo |
| admin360bug/Compendium-of-Materia-Medica | MPL-2.0 | Windows .exe only, no source data |
| HeTaobaba123/tcm-arabic-dataset- | NOASSERTION | License unclear |
| Ni Haixia teaching-material repos （倪海厦人纪 etc.) | none / various | Copyrighted modern teaching material, not public domain |
| Modern textbooks, 《中国药典》 pharmacopoeia, Baidu Baike | copyrighted | Never copied; Baike is external-link only |
| 国家中医药管理局 natcm.gov.cn, 中国中医药网 cntcm.com.cn, 国家药监局 nmpa.gov.cn, 中药材天地网 zyctd.com | no free public API, copyrighted/official content | External reference links only for live updates; never scraped/copied, anti-bot never bypassed; daily check monitors homepage reachability only |

## Retrieval method
Keyword scoring over name/pinyin/Latin/Chinese/summary fields, top 5 hits injected
as context into the DeepSeek prompt with citation instruction. No vector database —
zero extra cost, runs in the Worker. Upgrade path: embeddings + Cloudflare Vectorize
if the corpus grows beyond keyword quality.
