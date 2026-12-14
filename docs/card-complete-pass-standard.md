# Card Complete-Pass Standard

This document defines the strict progress metric for a card to be counted as fully verified and safe to use in the battle simulator.

A card is counted by its exact print ID. Reprints are assessed independently; verification or test coverage must not be inherited from a visually similar or same-name print.

## The three required gates

### 1. Exact Japanese print-data verification

All applicable printed information must be checked against the matching Japanese print, including:

- HP, type, evolution stage, weakness (including an explicitly absent weakness), and Retreat Cost.
- Every attack: name, Energy cost, damage notation, and complete effect text.
- Every Ability and Trainer/Tool effect that exists on that print.
- The print identity itself; a different artwork, rarity, or reprint is not a substitute.

The card must have no unresolved data conflicts, missing required fields, or unverified effect text. A field being present is not proof that its value is correct.

### 2. Gameplay implementation

The production battle runtime must correctly support all of the print's gameplay requirements:

- Every attack cost is parsed completely.
- Every attack effect is implemented, including target selection, timing, damage, Weakness, Energy movement, status conditions, and Knock Out consequences where applicable.
- Every Ability and card-level effect is implemented.
- No required effect may be silently skipped or replaced with an approximation.

A gameplay record may be reused for a separate reprint only when all of these conditions are proven:
- The exact Japanese print fingerprint is checked independently for each print, including every gameplay-relevant field and effect.
- The referenced peer print already has a direct, reviewed gameplay implementation and no unresolved parser candidates.
- A reprint-specific regression exercises the actual production battle resolver using the reprint's own print ID.
- A separate regression checks the fingerprint match and the runtime reprint-inheritance path. Inheritance chains are not allowed.

This is runtime reuse backed by exact-print and per-print tests, not automatic inheritance based on a shared name or artwork.

Being eligible for deck registration is not by itself proof that this gate passes.

### 3. Battle regression coverage

The behavior must be exercised by automated regression tests against the production runtime:

- Every distinct effect family used by the print must have a regression that exercises its resolution, not just its text parser.
- Card-specific exceptions must have a card-specific regression.
- Player/CPU paths, Active/Bench targets, coin outcomes, and other meaningful branches must be covered where they apply.
- The complete regression suite must pass on the same commit being audited.

A passing global CI run without a traceable regression for the card's relevant behavior is not enough to certify that individual card.

## Strict pass formula

`completePass(print) = exactPrintVerified AND gameplayImplemented AND battleRegressionCovered`

If any gate is missing, conflicting, or not yet audited, the print is **not counted as a complete pass**. It remains in a visible pending category with the reason recorded.

## Metrics that must not be called complete passes

The following are useful diagnostics but do not satisfy the three-gate formula:

- Embedded Japanese detail-record presence.
- Japanese field-completeness counts.
- Effect-parser candidate counts by themselves.
- The upper-bound deck-eligibility result that deliberately ignores Japanese print conflicts.
- A green CI result without per-effect regression traceability.

## Baseline at adoption

The latest checked audit artifacts were produced by Regression tests run [47259793519](https://github.com/2024c02-art/pokepoke-dx-site/actions/runs/47259793519), for main commit `738dc0f28781ba1317832a49338148434531a14b`, on 2026-12-04.

That run reported:

- 3,882 catalogue prints, with no catalogue print IDs missing an embedded Japanese detail record.
- 3,558 Pokémon print records; 1,417 had all currently required Japanese detail fields present and 2,141 still had field gaps.
- 3,072 gameplay Pokémon print records; 2,852 passed the deck-eligibility upper-bound check that ignores exact Japanese print conflicts.
- 219 generic effect-parser candidates (168 attacks and 51 Abilities). These are review candidates, not confirmed unsupported effects.
- 324 Trainer print records; 127 had non-empty Japanese effect text and 197 had gaps.
- The automated regression suite and both audit steps completed successfully in that CI run.

**Strict complete-pass count at adoption: not yet measured.** The existing audit reports are separate and do not yet provide the per-print mapping between all three gates. None of the baseline counts above should be presented as the strict complete-pass count.

## Reporting rules

Every progress report should show:

1. Strict complete-pass count.
2. Pending count by gate: print-data verification, gameplay implementation, battle regression coverage.
3. The number of catalogue prints not yet classified, if any.
4. The audit commit and CI run used.

Do not estimate missing values or promote an audit candidate to a confirmed defect without checking its exact Japanese print and runtime path.
## Per-print review evidence manifest

The reviewed evidence is stored in `docs/card-battle-regression-coverage.json`. Add one entry per exact print ID only after review. Each entry must contain:

- `printId`: exact catalogue print ID.
- `reviewed: true` and `reviewedAt`: reviewer attestation and review date.
- `exactPrintVerified: true`: every printed field and effect was checked against that exact Japanese print; all required-detail audit fields must also be complete.
- `gameplayImplemented: true`: the production runtime supports every required effect; the gameplay audit must also mark the print upper-bound eligible and no generic parser candidates may remain for it. For an exact reprint whose gameplay record is not separately present in the upstream audit, `gameplayInheritedFromPrint` may point to one directly audited peer only when the peer is itself reviewed and a separate fingerprint test plus a reprint-ID production-runtime test both pass.
- For Trainer prints, the Pokémon playability upper-bound audit does not apply. The effect-support audit emits one `trainerEffectPrints` row per exact Trainer print ID. Its `runtimeReady: true` requires an exact `trainerEffectIds` mapping, the expected production runtime handlers in the fully patched Pages HTML, and an exact-print case in `tests/a4-trainer-effects-runtime-regression.js` that calls the production `execTrainer` dispatcher. The full regression suite must pass on the same commit.
- `trainerEffectId` (Trainer prints only): the expected production effect ID, such as `t_a4_elemental_switch`. The strict audit requires this value to match the effect ID for the exact print in `trainerEffectPrints`; this is the Trainer-specific gameplay evidence path used instead of Pokémon upper-bound eligibility. A `runtimeReady` row alone is not a strict pass and does not prove exact Japanese print verification.
- `gameplayInheritedFromPrint` (optional): exact print ID of a directly audited peer. It cannot point to another inherited print; the audit requires matching exact-print fingerprints and a regression that executes the production attack resolver using the inherited print ID.
- `battleRegressionCovered: true`: all listed effects are exercised by the cited regression tests.
- `coveredEffects`: one or more explicit effect identifiers, such as `attack:りゅうせいぐん` or `ability:ナイトメア`.
- `testFiles`: existing test paths that include the exact print ID. The complete test suite must pass in the same workflow run.

A test file that merely contains a print ID is shown as a discovery hint only. It is not counted as coverage until the reviewed manifest entry and all audit prerequisites agree. Do not add entries speculatively.
