# TrustLens working agreement

Start with README.md, documents/PROGRESS.md and DECISIONS.md. The setup guide is documents/SETUP.md. Keep project records under documents/. Use one small branch per task. State the goal and acceptance test first.

- Prioritize a first-time Android user deciding whether to pay, borrow or agree. Aim for an answer in under 30 seconds, up to three reasons and one action. Measure it before claiming success.
- Keep text, images and answers on the device. Use fictional examples. No accounts, analytics or cloud inference. Leave reporting disabled. Never equate silence with safety or make legal accusations.
- For behavior changes, reproduce the problem with a failing test first. Keep existing tests intact. Run npm test and npm run eval. For browser changes, set CHROME and run the relevant tests/*-e2e.js and tests/e2e.js. Record actual results, gaps and manual checks.
- Keep the 30-example final set frozen and use only for regression. Independent humans label new evaluation data. Keep unseen test text and labels away from rule authors until scoring.
- Mark translations pending native review. Never invent feedback or evidence. Ask before adding packages and provide purpose, size and licence. Do not commit secrets. Ask before deletion, permission changes, deployment or publishing.
- Update documents/PROGRESS.md before handoff. Record alternatives in DECISIONS.md when reviewers disagree. Require a separate model review and human approval before merging.
