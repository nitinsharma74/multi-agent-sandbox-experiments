# Multi-agent sandbox experiments

Experiments in which a team of Claude agents gets an objective and works
together to achieve it inside a sandbox.

The sandbox is a **Docker container**: a separate box running on your Mac. We
share no folders with it, so the agents cannot reach your files.

## Built by agents
Every app in this repo is created by giving the agents a goal and a set of
instructions. The agents do everything else themselves: they agree on the
design, split the work, write the code and test it.

The exact prompt used is in each experiment's README.

## Experiments

| Folder | Objective | Team |
| --- | --- | --- |
| [expense-tracker](expense-tracker/README.md) | Build a small expense tracker that runs in the browser | 3 Claude Haiku agents |
| [bug-hunt](bug-hunt/README.md) | Plant bugs in an app, then debate and agree on the causes | 1 Claude Haiku agent plants, 3 others hunt |

## How an experiment works
1. Build a Docker image with Claude Code in it.
2. Start Claude in a container with no shared folders and agent teams turned on.
3. Give the team its objective, roles and rules.
4. Copy the result into the experiment's folder in this repo.
5. Check the result, then delete the container.

The bug hunt uses two containers, so the hunters cannot see the answers.

Each experiment's README has the exact commands.

## Good to know
- The agents need internet to reach Claude. The models do not run on your Mac.
- This setup does not limit which websites the container can reach.
- A container is weaker isolation than a virtual machine.

## Before you start
- Docker Desktop, running
- A paid Claude plan or an Anthropic API key

```bash
# Shows Docker's details. An error about connecting means Docker is not running.
docker info
```

In all command blocks, lines starting with `#` are explanations. Run one
command at a time.
