# Expense tracker built by a team of AI agents

## What we are building
A small expense tracker that runs in your browser (add, list, delete, total),
written in HTML, CSS and JavaScript. It works without internet.

Three Claude Haiku agents build it inside a sandbox. The finished app is copied
to `expense-tracker/app` in this repo.

First complete the one-time setup in the [main README](../README.md).

## 1. Create the sandbox

```bash
# Make a sandbox named "expense" for Claude Code.
# There is no folder path, so none of your folders are shared.
sbx create --name expense claude
```

## 2. Start Claude

```bash
# Open Claude inside the sandbox.
#   --model haiku   use the Haiku model
#   --settings ...  turn on agent teams (an experimental feature)
sbx run --name expense -- --model haiku --settings '{"env":{"CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS":"1"}}'
```

Type `/login` if asked.

## 3. Give the team its task
Paste this into Claude, not the Terminal:

```
Create an agent team of 3 teammates, all using Haiku.
Build an expense tracker in /home/agent/workspace/app with plain HTML, CSS and JS.
Features: add, list and delete expenses, show the total, save in localStorage.
Rules: no CDNs, libraries, network calls or ES modules. It must work by opening index.html.
Teammates:
- designer: index.html, style.css
- developer: app.js
- tester: logic.js (calculations) and test.js
Agree on element IDs and function names first. Wait for everyone to finish, then run the tests.
```

Use the arrow keys and Enter to watch a teammate.

## 4. Copy the app into this repo
In a new Terminal window, go to the root of this repo, then:

```bash
# Check that nothing with this name exists. "No such file" is what you want.
ls expense-tracker/app

# Copy the app out of the sandbox.
sbx cp expense:/home/agent/workspace/app expense-tracker/app

# Open it in your browser.
open expense-tracker/app/index.html
```

If `ls` finds something, use another name in the last two commands.
Then add two expenses, delete one, check the total and reload the page.

## 5. Delete the sandbox
Do this after copying. Everything inside the sandbox is lost.

```bash
# Turn the sandbox off.
sbx stop expense

# Delete it.
sbx rm expense
```
