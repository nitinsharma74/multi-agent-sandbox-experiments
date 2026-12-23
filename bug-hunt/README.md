# Bug hunt debate

## What we did
One Claude Haiku agent (the planter) added features to our
[expense tracker](../expense-tracker/README.md) and hid 4 bugs in it. Then a team
of 3 other Haiku agents (the hunters) investigated, challenged each other's
theories and agreed on the causes.

**Result: 8 out of 8.** See [Result](#result).

> The app in `bug-hunt/app` still has the bugs, on purpose.
> `ANSWERS.md`, `VERDICT.md` and the Result section below contain spoilers.

First read [Good to know](../README.md#good-to-know) and
[Before you start](../README.md#before-you-start) in the main README.

## Why two sessions and not one go?
Because the hunters must not be able to see the answers.

In a single session, the answers would be in three places:
- **The lead's instructions and reports.** The lead would start both the planter
  and the hunters, so it could pass on hints, even by accident.
- **The files.** The answer key and the original app would be in the same
  container, and comparing the two apps shows every bug.
- **The chat history.** Claude saves it in the container, and all agents there run
  as the same user, so any of them could read how the bugs were planted.

We could have told the hunters not to look, but that relies on them obeying.
With two containers there is nothing to find. We copy only the buggy app across.

```
planter container  -->  bug-hunt/ on the Mac  -->  hunters container
app + ANSWERS.md        app + ANSWERS.md           app only
```

The cost is signing in twice and copying the files by hand.

One go is fine when there is no secret to keep. The expense tracker was built
that way.

## 1. Check for old containers and results
Go to the root of this repo, then:

```bash
# Neither "planter" nor "hunters" should be listed.
docker ps -a

# Our results are already in bug-hunt. For a new run, use another folder name
# here and in every later command that says "bug-hunt/".
mkdir bug-hunt
```

## 2. Build the image
Both containers use it. Paste the whole block.

```bash
docker build -t bug-hunt-agents - <<'EOF'
FROM node:24-slim
RUN npm install -g @anthropic-ai/claude-code
USER node
WORKDIR /home/node
EOF
```

## 3. Session 1: plant the bugs

```bash
# Create the container without starting it. No Mac folder is shared.
docker create -it --name planter bug-hunt-agents claude --model haiku

# Copy the original app in, then start Claude.
docker cp expense-tracker/app planter:/home/node/original
docker start -ai planter
```

Type `/login`, then paste this into Claude:

```
Copy /home/node/original to /home/node/app and work only in the copy.
1. Add these features: a date and category per expense, a month filter, a total per category, and editing an expense. Plain JS, no libraries. Add tests.
2. Then plant exactly 4 realistic bugs in the JS. At least 2 must involve more than one function, and at least 1 must have a symptom that points to the wrong place. All tests must still pass. Leave no comments or names that hint at the bugs.
3. Write /home/node/app/BUGS.md: user-style reports of the symptoms only, with steps to reproduce. No causes, function names or bug count.
4. Write /home/node/ANSWERS.md: for each bug, the file, function, cause, symptom and fix.
Run the tests and confirm that each symptom really happens.
```

The planter adds features first because the original app is so small that bugs
would stand out.

## 4. Copy the buggy app out
Exit Claude, then:

```bash
docker cp planter:/home/node/app bug-hunt/app
docker cp planter:/home/node/ANSWERS.md bug-hunt/ANSWERS.md

# Delete the planter, including its Claude sign-in and chat history.
docker rm -f planter
```

## 5. Session 2: hunt and debate

```bash
# -e TZ=...    use New York time. One bug only shows in time zones behind UTC.
# -e CLAUDE... turn on agent teams (an experimental feature)
docker create -it --name hunters -e TZ=America/New_York -e CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1 bug-hunt-agents claude --model haiku

# Copy only the app, never ANSWERS.md.
docker cp bug-hunt/app hunters:/home/node/app
docker start -ai hunters
```

If the Terminal shows `quote>`, a quote mark is missing. Press Ctrl+C and paste
the command again.

Type `/login` again, then paste this into Claude:

```
Create an agent team of 3 teammates, all using Haiku.
The app in /home/node/app has bugs. Symptoms are in BUGS.md. Find the root causes. Do not edit the app; put experiments in /home/node/scratch.
Teammates:
- data: starts from storage and saved data
- logic: starts from calculations, dates and filters
- ui: starts from events, forms and rendering
Round 1: each investigates ALL symptoms alone and writes theories with evidence to /home/node/theories-<name>.md. No messages until all three are done.
Round 2: each messages the others and tries to disprove their theories with a runnable Node script or an exact code trace. "I agree" without evidence does not count.
Round 3: defend, change or drop each theory. A cause is agreed only when all three accept it and one reproduction supports it.
Lead: do not investigate or pick winners. Write /home/node/VERDICT.md with, per symptom: the agreed cause (file and function), evidence, rejected theories and why, who changed their mind, and any remaining disagreement.
```

## 6. Copy the results out
When Claude says `VERDICT.md` is written, exit Claude, then:

```bash
mkdir bug-hunt/debate
docker cp hunters:/home/node/VERDICT.md bug-hunt/VERDICT.md
docker cp hunters:/home/node/theories-data.md bug-hunt/debate/
docker cp hunters:/home/node/theories-logic.md bug-hunt/debate/
docker cp hunters:/home/node/theories-ui.md bug-hunt/debate/
docker cp hunters:/home/node/scratch bug-hunt/debate/scratch
```

## 7. Score it
Compare `VERDICT.md` with `ANSWERS.md`. For each planted bug, give 1 point for the
right function and 1 for the right cause. Subtract 1 for each false bug, but first
check that it isn't a real one the planter added by accident.

## 8. Clean up
Do this after copying. Everything inside the container is lost.

```bash
# Delete the container, including its Claude sign-in and chat history.
docker rm -f hunters

# Delete the image we built.
docker rmi bug-hunt-agents

# Optional: delete the base image. Skip if other projects use it.
docker rmi node:24-slim
```

## Result
Spoilers below.

| Bug | Function | Score |
| --- | --- | --- |
| An expense dated the 1st shows under the previous month | `monthOf` | 2/2 |
| Edit opens the wrong expense when a month is selected | `handleListClick` | 2/2 |
| Category totals ignore the selected month | `refresh` | 2/2 |
| Editing an expense changes its category | `startEdit` | 2/2 |

There were no false bugs. Before the hunt, we reproduced each bug on a simulated
page and checked that the fix in `ANSWERS.md` works. We did not use a real browser.

**One mistake in the verdict:** it says the last bug always saves the category as
"Other". If you pick another category in the form and then click Edit, that one is
saved instead. `ui` noted this exception in its file, but the lead left it out.

## What we learned
- **The bugs were too easy.** All three hunters found the same four causes in
  round 1, so they only argued about details. It took about two minutes.
- **Agreement is not proof.** The team agreed on the "always Other" claim, and it
  was wrong.
- **For a better debate:** give vague reports without steps, plant two bugs with
  the same symptom, or show each hunter only some of the reports.

## Files

| File | What it is |
| --- | --- |
| `app/` | The buggy app, with the symptoms in `BUGS.md` |
| `ANSWERS.md` | The planter's answer key |
| `VERDICT.md` | What the hunters agreed on |
| `debate/` | Each hunter's theories, and their test scripts in `scratch/` |
