# Priority 1 battle regression run

- Tested commit: 53337cde4009ceea8f8f3e966db387540a3893ab
- Runtime: Node.js v20.20.2
- Scope: Knockout, Ability Knockout, retaliation, simultaneous promotion, Active/Bench Weakness

## tests/battle-target-weakness-regression.js

**PASS**

~~~text
All Active/Bench Weakness calculation regressions passed.
~~~

## tests/battle-knockout-batch-regression.js

**PASS**

~~~text
All simultaneous knockout and promotion regression checks passed.
~~~

## tests/battle-ability-knockout-regression.js

**PASS**

~~~text
All Ability damage and self-Knock Out runtime regression checks passed.
~~~

## tests/battle-knockout-trigger-abilities-regression.js

**PASS**

~~~text
All KO-prevention and KO-retaliation Ability regressions passed.
~~~

## Overall result
**PASS — all four focused regression files passed.**
