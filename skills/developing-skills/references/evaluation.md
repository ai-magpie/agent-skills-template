# Evaluating a skill

A skill can pass every format check and still be useless. Testing answers two separate questions: will an agent select the skill at the right time, and does selecting it help the agent produce the right result?

Read this before calling a new or changed skill ready. Static checks are covered in the [checks and installation guide](checks-and-install.md).

## What to test

- **Trigger selection:** from the name and description alone, would a fresh agent choose this skill for a real request? Would it decline a near miss?
- **Behavior:** with the skill loaded, can a fresh agent produce the required result using only the task input and files inside the skill?
- **Portability:** copied to another skills root by itself, do all required files still resolve and does the workflow still work?
- **Regression:** for a change to an existing skill, does the old failing case now pass without breaking the cases that already passed?

## Start with a small, discriminating case set

For most skills, start with:

- two realistic prompts that should trigger the skill, at least one of which does not name it;
- one near miss that shares vocabulary with the skill but needs something else;
- one real task with a concrete expected result you can inspect.

Add cases for an ambiguous input, a failure-recovery path, or a second distinct user intent. Add a baseline comparison when mistakes are expensive or the skill's value is uncertain. If you change the description, test more positive and near-miss prompts than behavior cases; improving routing is the goal.

Prompts should sound like something a user would actually type. Include their goal, context, and relevant details. "Format this data" tests almost nothing. "Our weekly sales export has a 'Margin' column that comes through blank; can you work out which spreadsheet I mean and fill it?" gives the skill something to get right.

Avoid tests that would pass without the skill. A skill's value shows up when a fresh agent without it would likely miss something important. Do not put the expected algorithm into the prompt unless a real user would have supplied it.

## Run each case fairly

- Use a fresh session or a fresh subagent. The conversation in which you wrote the skill leaks intent and hides gaps in the written instructions.
- Give the agent the realistic prompt and required inputs. Do not tell it which internal steps to follow or that it is being evaluated.
- For a new skill, compare against running without the skill. For an improvement, compare against the previous snapshot. Keep the prompt, inputs, tools, and environment the same for both runs.
- For a trigger test, expose only the available skill names and descriptions; do not let the agent read the body before choosing. If your runtime cannot separate metadata from the body, treat a self-report as a weak proxy and say so.
- Inspect the produced files, commands, and final output. Do not accept the agent's claim that it followed the instructions as evidence that it did.

If no fresh-context runner is available, do not silently downgrade the test to a memory check. Record what was not tested and why.

For a load-bearing or variable outcome, one run is not reliability evidence. Repeat the case in independent fresh sessions and record the pass count and the evidence for each run. Use one run for quick debugging or for a deterministic check whose evidence is directly inspectable; label that run exploratory.

## Write assertions that can fail

An assertion is a short, observable statement that can pass only when the task really succeeded. Prefer results over style.

- Good: "The report names the failing test and quotes the relevant log line."
- Good: "The copied `SKILL.md` contains a description that mentions both the job and a trigger."
- Weak: "The agent says it reviewed the pull request."
- Weak: "The answer is thorough." Thoroughness is not observable, and an empty or failed attempt must not pass.

For a required output shape, check the required sections or fields and at least one substantive value. For a script, run it and inspect exit status plus output. For a judgment-heavy skill, use a short rubric and the evidence behind each score rather than pretending there is one right wording.

## Read the result as evidence

Use the observation to decide what to change:

| Observation                                         | Likely cause                                                                        | Change to try                                                             |
| --------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| The skill is not selected for an obvious request    | Description is too abstract, missing user terms, or buried in another skill's scope | Rewrite the trigger language; test another near miss                      |
| The skill is selected for unrelated requests        | Scope or trigger wording is too broad                                               | Narrow the boundary; add a negative example                               |
| The agent reads the skill but takes the wrong route | Main workflow is buried, ambiguous, or missing a decision rule                      | Put the critical rule near the top and explain its purpose                |
| The agent ignores a requirement                     | Too many competing instructions, no consequence, or a missing check                 | Remove noise; make the requirement observable or enforce it with a script |
| Output format varies                                | The result or format is not defined clearly                                         | Add a small required template or example, and an assertion                |
| It works only in the authoring workspace            | A link, path, dependency, or current-directory assumption escapes the skill         | Make it self-contained and repeat the standalone copy test                |
| The test passes even without the skill              | The test is trivial or repeats what the model already knows                         | Pick a more realistic case or accept that this skill adds little          |

Fix one cause at a time. Then rerun the failing case and the earlier passing cases; a change that fixes one prompt and breaks two others is not an improvement. If the same failure persists after two changes, question the design or the test before adding more rules. Deleting instructions that did not help is part of the edit.

## Preserve the evidence

Keep the prompts, the mode (with/without skill or old/new), expected outcome, observed result, and evidence. Use the [evaluation plan template](../assets/EVAL-PLAN.template.md) in your working notes, or as `evals/plan.md` inside the skill when the record should travel with it.

A repeated problem can also reveal a script or template the skill should own. If every run works around the same missing utility, bundle the deterministic part instead of writing another paragraph about it.

## Know when to stop

You can call the skill ready when its important cases have evidence, the trigger checks include a realistic near miss, and no known failure remains on a case that matters to the user's task. State any untested paths plainly. Do not keep adding rules merely to make one example pass.

For subjective results, or acceptance criteria the user owns, show a small sample of the outputs and ask for their verdict. Do not infer their taste from your own satisfaction with the answer.

For a larger evaluation harness, including generated benchmark files and a review viewer, Anthropic's [skill-creator](https://github.com/anthropics/skills/tree/main/skills/skill-creator) is a useful next step. This guide keeps the loop small enough for ordinary skill work in this repository.
