# Exam CBT authoring rules

## Source files
- Exam facts, questions, choices, answers, explanations and rationales must be supported only by `C:/Users/user/Desktop/KHU/2026/2/경제지리학/기말고사 자료/경제지리학_기말고사_정리본.pdf`.
- `C:/Users/user/Desktop/KHU/2026/2/경제지리학/기말고사 자료/경제지리학_기말고사_2024.pdf` is a format, mix, tone and difficulty reference only. Do not copy its wording.
- Do not introduce outside facts. Every item must include a `ref` naming the lecture/chapter or section in the notes.

## Data and validation
- Store each test in `data/sets/*.json`; schema is documented in README.md.
- Run `node tools/build.js` after adding or editing a set. It validates every set before writing `data/bundle.js`; any error must leave the previous bundle untouched (and must not create a new bundle).
- Combination items have six labeled statements, five unique answer combinations, and exactly one combination identical to all true statements. `answer` is 1-based and must point to that combination. The number of true statements may vary from one to all six; in each difficulty bank, all six answer counts must occur. Every false statement needs a corrective `why` grounded in the notes.
- Short-answer aliases must include accepted Korean/English spelling variants. Normalize whitespace, letter case and punctuation for matching.
- IDs must be unique. Required fields and answer ranges are validated by the build tool and in-app set importer.
- Do not repeat the same concept within one set or duplicate an earlier set.

## App requirements
- Keep the app build-free at runtime: open `index.html` with `file://`; use vanilla HTML/CSS/JS and no CDN or external libraries.
- Keep exam progress, history and wrong-note counts in localStorage.
- Do not expose answers or explanations before submission. Imported sets are validated before use.
- For essay items, provide model answers and scoring points and let the user self-mark; do not auto-grade essays.

## Source exam format
The 2024 exam includes terminology short answers and longer explanatory prompts. Keep new tests near the requested 23 combination + 10 short-answer mix unless the user specifies otherwise.


## Difficulty question bank
- The current bank has 10 rounds each for low, medium and high, with 33 questions per round (23 combination, 10 short-answer), 990 questions total.
- Set metadata uses `difficulty` (`low`, `medium`, `high`) and `round` (1–10).
- Increase difficulty through evidence-based distractors and clearer distinctions: low uses direct statements, medium combination statements connect three same-concept claims, and high statements connect four claims with a related true context and a tempting false relation. Do not fix the number of correct statements by difficulty; vary it from one to six. For medium and high, make five of each round’s ten short-answer questions English fill-in-the-blank prompts; derive their terms and answers from the notes and ensure the whole expected phrase fits the blank.
- Keep all variants supported by the lecture notes. Do not treat a longer sentence by itself as a harder question.
- The build validator checks cross-set duplicate questions, unique answer combinations, all answer counts from one through six in each difficulty bank, and balanced true-label frequencies across each round. Do not use premise/conclusion wrappers such as “...를 고려하면 ...라는 설명도 타당하다”; state each claim directly.
- Each combination item focuses on one named concept; the six statements, `topic`, `topics`, and `ref` must stay with that same concept. Do not name the tested concept in the stem or show the topic during the exam. Use the form `다음 설명 중 옳은 것을 모두 고르시오.`
