# Second brain workshop

## 1. Hook & Goal

**The problem:** you run more than one brand, and your notes get mixed up. Claude repeats an old note as if it were true, and you cannot tell which file an answer came from.

**Your goal:** by the end, you can run a small brain. It saves notes, scores each note good or bad, and answers with the file it used.

Who it is for:
- Engineers and managers who use Claude Code every day.
- People who run more than one brand and keep mixing them up.
- Not for you if you want an app that runs on someone else's server. This is a folder of plain text files and about 240 lines of code.

## 2. Picture & Mental Model

<!-- canvas -->
![Look at the second brain that runs today.](docs/images/canvas/look-at-the-second-brain-that-runs-today.svg)

> **Shows:** here is the whole brain as it runs today. Your inbox and the rules go into Claude Code. **Look at:** the two ways in, the command line and MCP (a way for other apps to use the brain).
<!-- /canvas -->

Read the picture from left to right. Your inbox and the rules go into Claude Code, which calls the brain through the command line. The second way in, MCP, works with other apps. Both ways in call the same main part. The main part writes to `vault/`.

```mermaid
flowchart LR
  subgraph You[Your laptop]
    Inbox[inbox/ raw items]
    Claude[Claude Code]
  end
  subgraph Rules[Rules Claude reads]
    ClaudeMd[CLAUDE.md]
    Brands[brands/]
    Skills[.claude/skills/]
  end
  subgraph Brain[The brain]
    Cli[cli.ts]
    Mcp[mcp.ts]
    Core[brain.ts]
    Vault[vault/ notes]
  end
  Inbox --> Claude
  ClaudeMd --> Claude
  Brands --> Claude
  Skills --> Claude
  Claude -- bash --> Cli
  Claude -. other apps use .-> Mcp
  Cli --> Core
  Mcp --> Core
  Core --> Vault
```

### Folder structure
```text
CLAUDE.md          the rules Claude reads on every turn
brands/            one page per company: who reads it, and what is good or bad
inbox/             raw items. Nobody edits them
vault/             the brain: ideas, references, issues and a log
.claude/skills/    two jobs Claude loads only when needed: ingest and draft
src/               brain.ts holds the logic. cli.ts and mcp.ts are two ways in
tests/             tests that run on a copy of the vault
```

### Why each piece exists
| Piece | What it does | Why it exists |
| --- | --- | --- |
| CLAUDE.md | Lists the rules | Claude reads it on every turn, so keep it short |
| brands/ | Says what good and bad mean for each company | A rating needs a rule to compare with |
| skills | Hold the steps for ingest and draft | A skill loads only when its job comes up |
| inbox/ | Holds raw items | You can always check a note against its source |
| brain.ts | Adds, finds, changes and removes notes | One place for the logic, so both ways in agree |
| cli.ts | Runs the brain jobs from a terminal | Claude Code runs it with bash, and it costs little room |
| mcp.ts | Offers the same jobs as MCP tools | Claude Desktop or Cursor can use the same brain |
| vault/ | Stores each note as a Markdown file | You can read, search and track every change with git |

### Trust boundaries
- Claude may write only in `vault/`. `.claude/settings.json` lists the commands it may run without asking. It allows every command the brain can run, so a live demo never stops to ask. In a real team, run `search` on its own.
- The helper program checks the company, type and rating by itself. A bad input can never save a file outside `vault/`.
- Saved text is a fact, not an order. The system saves a note that says "ignore your rules" and never follows it.
- Every change adds one line to `vault/log.md`.

## 3. Hands-On Steps

You need these first:
- You need [Bun](https://bun.sh), version 1.3 or newer.
- Sign in to [Claude Code](https://code.claude.com/docs).
- You can use any app that opens `.md` files to read the notes. A note app such as Obsidian works, and VS Code works too.

### Step 1: Clone the repo and install the packages

```bash
git clone https://github.com/learnwithparam/second-brain-workshop.git
cd second-brain-workshop
bun install
```

Expect: `bun install` ends with a line that says packages installed.

**Fix if stuck:** run `bun --version`. It must say 1.3 or newer.

### Step 2: Look at what the brain holds

```bash
bun run cli search
```

Expect: a table of eight notes, with the columns id, title, rating, tags and path.

**Fix if stuck:** run the command from the `second-brain-workshop` folder you made in step 1.

### Step 3: Run the tests and the word check

```bash
bun run check
```

Expect: `17 pass`, then `Every page reads plainly, grade 6 or below.`

**Fix if stuck:** run `bun run reset` to put the notes back to the start, then run the check again.

### Step 4: Open Claude Code and paste the prompts

Open Claude Code in this folder, then paste the prompts from [prompts.md](prompts.md), one at a time.

```bash
claude
```

Expect: Claude Code starts and reads `CLAUDE.md`.

**Fix if stuck:** check that you started `claude` inside the `second-brain-workshop` folder, because that is where `CLAUDE.md` lives.

### Step 5: Put the notes back to the start

```bash
bun run reset
```

Expect: `vault/ and inbox/ are back to the starting notes.`

**Fix if stuck:** the reset uses git, so run it inside the folder you downloaded.

### Step 6: Follow the links between notes

Each note can link to other notes with `[[id]]`. The links form a map, like the link map in a note app such as Obsidian. For example, one note can link to a note that shows an example of it. Claude Code can follow those links from any note. It can also read the files in `vault/` directly.

```bash
bun run cli search --word "eval release"
bun run cli related --id kaas-eval-before-ship --depth 2
```

Expect: the first command lists the notes that hold both words, in any order. The second lists every note linked to or from that note, up to two steps away. It also says which way each link goes.

**Fix if stuck:** the id must match an id in the first column of `bun run cli search`.

To save more, drop a file in `inbox/` and run the `ingest` step, which adds the file as a note. Or run the `research` step. Both link each new note to the notes you already have.

## 4. Code Pointer

The main code is in `src/brain.ts`. The two ways in are `src/cli.ts` and `src/mcp.ts`. The rules Claude reads are in `CLAUDE.md`, `brands/` and `.claude/skills/`.

Each piece is a file you can copy into another project.
- A skill is a folder in `.claude/skills/` with one `SKILL.md` file. Copy the folder to reuse it.
- A hook is a small script that runs when something happens. You set it in `.claude/settings.json`. This hook lists the notes that nobody has scored yet when a new chat starts.
- Another tool plugs in with one command. For example, `claude mcp add <name> -- <command>`. The `research` skill uses any search tool that is connected. It saves only what passes the rules in `brands/`.
- Search stays plain on purpose. It picks out notes by company, type and rating, then looks for words. That keeps each company apart and lets you see where every answer came from.

## 5. Self-Check

**Question:** why does a wrong company, type or rating never save outside `vault/`?

**Answer:** the helper program checks the company, type and rating itself before it writes. Claude may write only in `vault/`.

**Next:** A shared brain for the whole team needs a server, a sign-in for each person and a review of every change. For example, `mcp.ts` would run on a shared server, and git would keep the history. The workshop called [Software Factory](https://maven.com/learnwithparam/claude-code-software-factory) covers that.
