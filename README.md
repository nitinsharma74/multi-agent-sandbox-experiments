# Multi-agent sandbox experiments

Experiments in which a team of Claude agents gets an objective and works
together to achieve it inside a sandbox.

A **sandbox** is a small, separate virtual computer on your Mac. We share no
folder with it, so the agents cannot read or change your files. They still need
internet to reach Claude.

## Experiments

| Folder | Objective | Team |
| --- | --- | --- |
| [expense-tracker](expense-tracker/README.md) | Build a small expense tracker that runs in the browser | 3 Claude Haiku agents |

## How an experiment works
1. Create a sandbox with no shared folders.
2. Start Claude inside it with agent teams turned on.
3. Give the team its objective, roles and rules.
4. Copy the result into the experiment's folder in this repo.
5. Check the result, then delete the sandbox.

Do the setup below once, then follow the README in the experiment's folder.

## Before you start
- Apple silicon Mac with macOS 14 (Sonoma) or later
- [Homebrew](https://brew.sh)
- A free Docker account
- A paid Claude plan or an Anthropic API key

In all command blocks, lines starting with `#` are explanations. Run one
command at a time.

## Install Docker Sandboxes

```bash
# Download and install sbx from Docker's catalogue (tap).
# Naming it in full trusts only sbx, not everything Docker publishes there.
brew install docker/tap/sbx

# Show the installed version. You need 0.42.0 or later.
sbx version

# Sign in to Docker. Opens your browser.
sbx login
```

If Homebrew refuses because the item is untrusted, run
`brew trust --cask docker/tap/sbx` and install again.
If asked for a network policy, choose **Balanced**, which limits which sites
the sandbox can reach.

## Remove everything (optional)
Do this only when you are finished with all experiments. Copy out anything you
want to keep first.

```bash
# Delete ALL sandboxes, stored secrets and sbx settings, and sign out.
sbx reset

# Uninstall sbx.
brew uninstall --cask sbx

# Withdraw the trust for sbx.
brew untrust --cask docker/tap/sbx

# Remove Docker's catalogue. Skip if you use other software from it.
brew untap docker/tap
```

Results already copied into this repo stay until you delete them.
