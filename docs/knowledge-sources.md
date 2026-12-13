# Knowledge base sources (GitHub) — license review

Searched GitHub API 2026-12-13 for TCM datasets (traditional chinese medicine dataset,
TCM herb dataset, acupoint dataset, 中药/中医知识库). Only repositories with a clear
redistribution license were adopted. Entries are stored in `src/lib/knowledge.json`
(955 entries) and retrieved by keyword matching in `src/lib/retrieval.ts` (no vector DB).

## Adopted

| Repository | License | What was taken | Entries |
|---|---|---|---|
| ZhenruiWeng/tcm-herb-toxicity-dataset | Apache-2.0 | 229 herbs: English/pinyin/Latin names, properties, meridians, traditional function, toxicity label (no dosages) | 229 |
| Elwyn921/Acu361 | CC-BY-SA-4.0 | 361 WHO standard acupoints: code, pinyin, Chinese name, meridian (3D model files not used) | 361 |
| lm203688/tcm-mkg | MIT (repo); underlying text is public-domain classical literature | 《神农本草经》 structured herb entries: name, property, classical efficacy wording, labelled as historical record | 365 |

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

## Retrieval method
Keyword scoring over name/pinyin/Latin/Chinese/summary fields, top 5 hits injected
as context into the DeepSeek prompt with citation instruction. No vector database —
zero extra cost, runs in the Worker. Upgrade path: embeddings + Cloudflare Vectorize
if the corpus grows beyond keyword quality.
