---
name: gs2-studio
description: Sets up and builds a GS2 game backend with the GS2 Studio app installed on this machine - creating a GS2 Studio project, choosing and adding its packages (stamina, currency, quests, ...), starting the package DSL, and building it. Use when the user mentions GS2 Studio or GS2, or asks to create a game backend, a GS2 project, or a GS2 Studio package DSL, or to try GS2 without an account. Not needed inside a DSL directory that already has AGENTS.md; follow that file instead, except to deploy without a GS2 account.
compatibility: Needs GS2 Studio 2026.11.17 or later installed and launched once, Node.js with npm, and a shell.
---

# GS2 Studio

This skill only finds GS2 Studio. GS2 Studio itself prints the workflow for the version installed,
so follow its output, not your memory of earlier versions.

## 1. Find the GS2 Studio command

Try these in order and use the first that works:

1. `gs2studio --version`: the command GS2 Studio puts on PATH. The Windows installer adds it;
   on macOS and Linux the app's menu offers to install it.
2. The install record GS2 Studio writes each time it starts: `~/.gs2studio/install.json`
   (on Windows `%USERPROFILE%\.gs2studio\install.json`). Its `executable` is what a terminal
   should run. Quote the path; it usually contains spaces (in PowerShell, prefix it with `&`). Read only this file in `~/.gs2studio`:
   the other files there hold the user's GS2 credentials.
3. Neither: ask the user to install GS2 Studio and launch it once, then try again. Do not
   search the disk for it.

Call the command found `<GS2 Studio>` below.

## 2. Follow GS2 Studio's guide

Run `<GS2 Studio> guide` and follow what it prints: how to create a project, find and add the
packages the game needs, start the package DSL with `dsl init`, and install its type definitions.

If `guide` is not a command, the installed GS2 Studio is older than 2026.11.17. Tell the user to
update it; until then only `<GS2 Studio> dsl --help` is available.

When the user has no GS2 account, or wants to try GS2 before signing up, do not ask them to sign
in: deploy to a sandbox, GS2 that runs for 2 hours with no account. `<GS2 Studio> sandbox start`
starts it. `deploy up`, `deploy sync`, `deploy status`, `deploy list`, `deploy delete` and
`deploy outputs` take `--sandbox` in place of `--project` and `--region`; `deploy unity-environment`,
`sync` and the `dev` commands do not, so generate the engine code without
`deploy unity-environment`. Follow the guide's "Without a GS2 account" in its deploy section where
it has one; otherwise `<GS2 Studio> --help` describes the `sandbox` commands. It needs GS2 Studio
2026.12.31 or later: if `sandbox` is not a command, tell the user to update GS2 Studio.

## 3. Hand over to the DSL directory

After `dsl init`, the DSL directory holds `AGENTS.md`. From there on, read and follow that file
and the `docs/LLM.md` it points to. They are written for the installed version and take
precedence over this skill, with one exception: without a GS2 account, deploy to a sandbox as
section 2 says, even where they ask the user to run `login`.
