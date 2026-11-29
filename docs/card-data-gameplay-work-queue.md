# Card Data and Gameplay Coverage Work Queue

Generated from the GitHub Actions audits on 2026-11-29 (main).

## Baseline audit snapshot

### Japanese card detail data
- Catalog prints: **3,882**
- Embedded Japanese details: **2,967 records**
- Catalog prints matched to details: **2,963**
- Missing embedded Japanese detail: **919 prints** (**76.33%** coverage)
- Embedded detail records outside the current pack catalogue: **4**
- Scope: embedded index snapshot only; external runtime card data is separate.

The exact 919 missing print IDs are produced by the CI artifact `japanese-card-detail-coverage`. The audit includes collector IDs, catalogue names, pack keys, and a Japanese reference URL for each missing print. Do not fill card details by guessing; verify print-level data against a reliable reference first.

### Effect parser audit
- Set shards loaded: **26 / 26**
- Unparsed effect candidates: **353**
  - Attack text candidates: **268**
  - Ability text candidates: **85**
- Unique card IDs with candidates: **349**

These are review candidates, not confirmed unsupported cards. Some may already have card-specific handlers outside generic parsers. The CI artifact `card-effect-support-audit` contains the full candidate records and source effect text.

## Prioritized implementation plan

### P0 — Fix confirmed gameplay correctness issues
- Recheck Active/Bench KO zone handling, weakness rules, retaliation KO ordering, and simultaneous KO promotion against regression cases.
- Add any newly discovered edge cases as regression tests before changing resolution logic.

### P1 — Resolve Japanese card details
- Work through missing IDs by pack/set in manageable batches.
- Verify card name, HP, stage/evolution, type, weakness, retreat, attacks, Ability, and effect text for each print.
- Keep conflicting or uncertain records unverified rather than silently accepting them.
- Track the four embedded records outside the current pack catalogue separately.

### P1 — Review parser candidates and implement missing effects
- Triage the 353 candidates by effect family and shared parser opportunity.
- Confirm candidates against the runtime/card-specific implementation before labeling unsupported.
- Implement reusable effect handlers with regression tests for the effect and target/condition/timing semantics.
- Include Trainer-card playability/execution paths in the review; do not unlock unsupported Trainers.

### P1 — Deck playability
- Verify unlock gate behavior for supported Abilities and attacks.
- Expand supported card unlocks only after data verification and effect execution are confirmed.
- Audit Trainer support separately from Pokémon; collection-only cards remain locked until their execution path is implemented.

### P2 — CPU, online, and interface verification
- Add CPU turn tests for each supported effect family.
- Add online sync tests for state changes, energy moves, status, KOs, and promotion.
- Run browser E2E checks for home/deck/battle deck selection and deck editing.
- Profile large-card catalogue rendering and check external-data failure/recovery.

## Audit outputs

GitHub Actions uploads two artifacts per regression run:
- `japanese-card-detail-coverage`: exact missing print-level detail list and summary.
- `card-effect-support-audit`: source effect text candidates for parser review.

This snapshot is dated and should be regenerated after every data or parser update. Counts are not guarantees of full gameplay correctness.
