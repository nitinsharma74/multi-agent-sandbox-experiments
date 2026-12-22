# Expense tracker built by a team of AI agents

## What we are building
A small expense tracker that runs in your browser (add, list, delete, total),
written in HTML, CSS and JavaScript. The finished app works without internet.

Three Claude Haiku agents build it inside a Docker container. The finished app
is copied to `expense-tracker/app` in this repo.

First read [Good to know](../README.md#good-to-know) and
[Before you start](../README.md#before-you-start) in the main README.

## 1. Check for an old container

```bash
# Lists all containers. Make sure none is already named "expense".
docker ps -a
```

## 2. Build the image
An image is the template a container is made from. Paste the whole block.

```bash
# Build an image named "expense-agents". The text up to EOF is the recipe:
#   FROM     start from a small Linux with Node.js
#   RUN      install Claude Code
#   USER     run as a normal user, not the administrator
#   WORKDIR  start in that user's home folder
docker build -t expense-agents - <<'EOF'
FROM node:24-slim
RUN npm install -g @anthropic-ai/claude-code
USER node
WORKDIR /home/node
EOF
```

## 3. Start Claude in a container

```bash
# run            create and start a container
# -it            let you type into it
# --name         call it "expense"
# --model haiku  use the Haiku model
# --settings     turn on agent teams (an experimental feature)
# There is no -v option, so no Mac folder is shared.
docker run -it --name expense expense-agents claude --model haiku --settings '{"env":{"CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS":"1"}}'
```

Type `/login`, open the link in your browser, and paste the code back if asked.
If you exit and want to return: `docker start -ai expense`.

## 4. Give the team its task
Paste this into Claude, not the Terminal:

```
Create an agent team of 3 teammates, all using Haiku.
Build an expense tracker in /home/node/app with plain HTML, CSS and JS.
Features: add, list and delete expenses, show the total, save in localStorage.
Rules: no CDNs, libraries, network calls or ES modules. It must work by opening index.html.
Teammates:
- designer: index.html, style.css
- developer: app.js
- tester: logic.js (calculations) and test.js
Agree on element IDs and function names first. Wait for everyone to finish, then run the tests.
```

Claude asks before some actions. Read each request before approving it.
Use the arrow keys and Enter to watch a teammate.

## 5. Copy the app into this repo
In a new Terminal window, go to the root of this repo, then:

```bash
# Check that nothing with this name exists. "No such file" is what you want.
ls expense-tracker/app

# Copy the app out of the container.
docker cp expense:/home/node/app expense-tracker/app

# Open it in your browser.
open expense-tracker/app/index.html
```

If `ls` finds something, use another name in the last two commands.
Then add two expenses, delete one, check the total and reload the page.

## 6. Clean up
Do this after copying. Everything inside the container is lost.

```bash
# Delete the container, including your Claude sign-in stored in it.
docker rm -f expense

# Delete the image we built.
docker rmi expense-agents

# Optional: delete the base image. Skip if other projects use it.
docker rmi node:24-slim
```

The app you copied into this repo stays until you delete it.
