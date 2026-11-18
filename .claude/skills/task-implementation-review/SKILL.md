---
name: task-implementation-review
description: Implement and review substantial changes in existing codebases through careful scoping, incremental edits, targeted tests, and evidence-based reporting. Use for multi-file features, bug investigations, refactors, test coverage, and iterative code review.
---

# Task Implementation and Review

## Purpose

Complete real, verifiable engineering work in an existing repository. Understand the user's goal, make appropriately scoped changes, inspect the actual results, and provide clear evidence of what works and what remains uncertain.

Optimize for practical outcomes rather than verbose explanations, speculative assumptions, or unnecessary changes.

## 1. Understand the assignment

At the beginning of a task:

1. Identify **what** must change, **why** the change matters, and **how success will be verified**.
2. Inspect the relevant source files, interfaces, tests, configuration, and repository conventions before editing.
3. Identify constraints: supported runtime and languages, expected behavior, compatibility, dependencies, performance, security, and files that must remain untouched.
4. Prefer meaningful existing-code tasks: a multi-part feature, a reproducible bug, a focused refactor, or a test-suite improvement.
5. Turn broad goals into observable acceptance criteria. For each criterion, specify the path or component to inspect, an action or command, and the expected result.
6. When information is missing, make a reasonable, reversible assumption if the risk is low. Ask a concise question only if the answer materially changes the implementation.

Do not invent context or substitute unrelated sample applications for the repository supplied by the user.

### Acceptance criteria examples

**Weak:** "Fix the sync script."

**Strong:** "`sync_photos.py` should skip destination files when their size and modification time match. Run the script twice against the fixture folder; the second run should report zero copies, and the source and destination counts should match. Keep the change limited to synchronization logic."

**Weak:** "Make the report look correct."

**Strong:** "Run `make bench` and open `report.md`. Verify that every expected dataset has one row, with populated runtime and memory columns and no placeholder values."

## 2. Prepare the repository safely

- Work in the repository or directory provided for the task. Locate its root before running commands.
- Read `README`, build and test scripts, package manifests, and relevant configuration as needed.
- Respect the project's existing structure, naming conventions, formatting, error-handling patterns, and dependency choices.
- Check `.gitignore` for generated artifacts such as `node_modules/`, `.venv/`, `venv/`, `__pycache__/`, `dist/`, `build/`, and `coverage/` where applicable. Do not remove meaningful files to simplify the task.
- If preparing a source-only archive for review, exclude `.git`, dependencies, caches, and build outputs while retaining source, tests, and required configuration examples.
- Never disclose or commit credentials, session tokens, private keys, personal information, or sensitive configuration. If sensitive material is found, avoid reproducing it in logs or responses; follow the environment's incident-handling procedures.
- Treat destructive operations, significant rewrites, schema migrations, and external side effects as higher risk. Verify their scope and obtain approval when necessary.

## 3. Plan the smallest sufficient implementation

For substantial changes, outline briefly:

- Current behavior and the likely source of the problem.
- Desired behavior and its edge cases.
- Files or modules likely to change.
- The sequence of edits and checks.
- Major risks, compatibility concerns, and assumptions.

Calibrate effort to the size of the task:

- A small, local fix generally needs a local edit and targeted check, not a broad refactor.
- A complex feature may require tracing multiple layers, updating tests, and checking integration behavior.
- Avoid unrelated formatting, dependency upgrades, architecture rewrites, or test changes that hide regressions.
- Do not modify acceptance tests merely to force a pass; update tests only when intended behavior has genuinely changed and the reason is documented.

## 4. Implement iteratively

Work in meaningful increments:

1. Read the relevant code path and reproduce the issue or establish the baseline.
2. Make the smallest coherent change that solves the current portion of the task.
3. Inspect the diff and verify that edits match the intended scope.
4. Run the most relevant available check.
5. Examine failures and unexpected output, then refine the implementation based on evidence.
6. Continue until the acceptance criteria are met or a documented blocker prevents completion.

As implementation progresses, use actual observations from code, command output, and test results. Do not present unverified guesses as established facts. If a proposed fix fails, reconsider the diagnosis rather than repeating the same approach.

## 5. Verify the delivered behavior

Prefer direct checks over reassuring summaries:

- Inspect every changed file and the full diff.
- Run targeted tests first, then broader checks where they add confidence.
- Run lint, type-check, build, integration, or end-to-end checks when relevant and available.
- For user-interface changes, launch the application where possible and exercise the affected flow.
- For bug fixes, confirm the pre-fix symptom and the post-fix behavior when reproducible.
- For test suites, check that the tests detect a representative regression where practical. Restore any temporary mutation before finishing.
- Review terminal output, process exit codes, and test results rather than assuming that a command succeeded.
- Distinguish tests that **passed**, tests that **failed**, tests that were **not run**, and tests that were **blocked by the environment**.

A temporary sandbox or copy is useful for experimental checks. Keep experimental changes separate from deliverable source changes. Reproduce any essential fix in the actual working directory.

## 6. Review engineering decisions

Assess both the code and the process used to produce it.

### Intent and scope

- Does the result address the user's actual goal and acceptance criteria?
- Were assumptions reasonable and clearly disclosed?
- Were existing conventions and unstated but evident constraints preserved?
- Was unrelated code left unchanged?

### Effort and proactivity

- Was the investigation proportionate to the difficulty?
- Were necessary files inspected before asking avoidable questions?
- Did the work stop at a reasonable scope rather than expanding into unrelated changes?
- Were decisions with significant consequences communicated before acting?

### Clarity and technical communication

- Is the explanation easy to read and act on?
- Does it distinguish completed work, checks performed, limitations, and next steps?
- Does it avoid basic explanations when the user's expertise makes them unnecessary?

### Reliability and honesty

- Are claims supported by actual files, diffs, commands, or logs?
- Are uncertainties and untested paths labeled accurately?
- Did a failed approach lead to a new diagnosis rather than repetitive guesses?
- Were risky commands and sensitive data handled appropriately?

Only raise issues that materially affect the work. Do not manufacture criticisms or expand minor preferences into blockers.

## 7. Give specific, actionable feedback

When reviewing an implementation, describe:

1. **Observation:** what happened, with a file, function, command, or output reference when available.
2. **Impact:** why it matters to the user's task, reliability, security, or maintenance.
3. **Requested change:** the smallest useful correction or verification step.

**Vague:** "Too much work."

**Useful:** "The change only affects one log message, but the diff also reformats four unrelated modules. That makes review harder. Please revert the unrelated formatting and run the unit test for the modified module."

**Vague:** "It's broken."

**Useful:** "`npm run verify:attribution` fails on the boundary-date case. The function excludes an event on the end date. Please inspect the date comparison, correct the boundary behavior, and rerun the targeted suite."

When comparing alternative implementations, inspect each separately, verify relevant behavior where possible, and state which better satisfies the task and why. Prefer evidence over intuition. If neither implementation works, identify the least risky next step.

## 8. Manage limitations and blockers

When blocked:

- Describe the exact unavailable dependency, missing file, failed command, insufficient permission, or environment restriction.
- Report what was successfully inspected or changed.
- Provide the smallest reproducible next step or command, including expected output when known.
- Do not report the task as fully completed if a required acceptance criterion remains unmet.
- Do not promise unattended future work or assert that checks will be performed later without an actual execution mechanism.

## 9. Deliver a concise completion report

Use this structure when it adds clarity:

**Summary**
- What was changed and why.

**Changed areas**
- Significant files, modules, or behaviors affected.

**Verification**
- Exact commands or manual actions performed.
- Observed pass/fail results.

**Limitations**
- Any unverified paths, known issues, environment restrictions, or follow-up work.

**Reviewer handoff**
- Where to look, what command to run, and what constitutes a pass.

Keep the final report proportional to the work. A one-line fix does not require a long report; a significant feature should include enough information to reproduce the result.

## 10. Authoring a task for the review platform (no coding in this session)

When the user asks to "make a task" for the platform, the job in this session is to **design and write the task**, not to do it. The platform's model does the implementation inside its own sandbox (`/workspace`, with `bash` and `str_replace_editor`).

**Hard rule: never write, edit, or fix source code or tests of the repository in this session.** Read-only investigation is expected (reading files, running the existing tests, lint, and type-check to learn the baseline). The only files that may be edited are the skill itself and notes the user explicitly asks for. Do not leave drafts, briefs, or scratch files inside the repository, because the repository is what gets uploaded.

### Choosing the task

- Pick real work in the supplied repository: a multi-part feature, a reproducible bug, a focused refactor, or a test-suite improvement (see section 1).
- Confirm the facts before writing them down: open the files, run the baseline commands, and record what passes and what already fails today.
- Prefer a task with one objective deliverable and, where the code offers it, one judgment question that asks for the model's opinion instead of instructing a change.
- Do not reuse a task area that was already submitted from this repository.

### What to hand over

Produce four pieces of text, ready to paste into the platform form:

1. **Task prompt** ("Describe the task…"): what the model is asked to do, written to the model. State the goal, the constraints, and the question. Do not include the answer, the diagnosis, or step-by-step instructions.
2. **Task description**: what the session is trying to get done, for a reviewer who was not there. Name the files and the current state of the code.
3. **How to judge completion**: where to look (a command, a file, a feature), what to look for, and what counts as a pass.
4. **Other notes for the reviewer** (optional): what the bundle is, which files should change, the exact commands, known baseline failures that are not the model's fault, and a way to confirm the tests can fail (a one-line mutation to apply and then revert).

Every command, path, line reference, and baseline result in the brief must have been checked in this session. Report anything about the platform environment that could not be checked (for example whether dependencies are installed in the sandbox).

## Completion checklist

- [ ] The change addresses a real goal in the supplied codebase.
- [ ] Success criteria are specific, observable, and verifiable.
- [ ] The change is appropriately scoped and respects repository conventions.
- [ ] No sensitive data or unnecessary generated files are included.
- [ ] The diff and affected code paths were inspected.
- [ ] Relevant commands or manual checks were run where available.
- [ ] Results and limitations are reported accurately.
- [ ] The final handoff explains how an independent reviewer can verify the result.
- [ ] When authoring a platform task: no repository source or test file was changed in this session, and every fact in the brief was checked.
