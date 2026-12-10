# Second brain workshop

## 1. Hook & Goal

**The app:** A second brain. It is a folder of simple text notes that Claude Code reads and writes, with a little code to rate them.

**The problem:** you run more than one company, and you mix up your notes. Claude copies an old note and says it is true. You cannot tell which file it used.

**Your goal:** by the end, you can build a small second brain. It saves notes. It rates each note good or bad. It tells you which file it used.

This is who it is for:
- Engineers and managers use Claude Code every day.
- Some people run more than one company and keep mixing them up.
- This is not for you if you want a company to run an app for you. This is a folder of simple text files and about 240 lines of code.

### New words
- **Brain.** The brain is a folder of notes and a small program that saves and finds them.
- **Vault.** The vault is the folder named `vault/`. The program saves every note there as one file.
- **Terminal.** The terminal is the window where you type commands.
- **MCP.** MCP is a standard way for other apps to use a tool. Claude Desktop and Cursor can use this brain through it.
- **Skill.** A skill is a short file of steps that Claude reads only when a job needs it.
- **Hook.** A hook is a small program that runs by itself when something happens, such as a new chat starting.
- **Rating.** A rating is the mark a note gets: good or bad. A note with no mark has no rating yet.
- **ID.** An ID is the short name of a note.

## 2. Picture & Mental Model

<!-- canvas -->
![Look at the second brain that runs today.](docs/images/canvas/look-at-the-second-brain-that-runs-today.svg)
<!-- /canvas -->

> **Shows:** here is the whole brain as it runs today. Your inbox and the rules go into Claude Code. **Look at:** the two ways to start a job. One is the terminal. The other is MCP.

Read the picture from left to right. Your inbox and the rules go into Claude Code, which runs the brain in the terminal. MCP is the second way to start a job, and other apps use it. Both ways use the same code in `brain.ts`. That code writes to `vault/`.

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
| Piece | What it does, and why |
| --- | --- |
| CLAUDE.md | Lists the rules. Claude reads it on every turn, so keep it short. |
| brands/ | Says what good and bad mean for each company. A rating needs a rule to compare with. |
| skills | Hold the steps for ingest and draft. A skill loads only when its job comes up. |
| inbox/ | Holds raw items. You can always check a note against its source. |
| brain.ts | Adds, finds, changes and removes notes. One place for the logic, so both ways in agree. |
| cli.ts | Runs the brain jobs from a terminal. Claude Code runs it with bash, and it costs little room. |
| mcp.ts | Offers the same jobs as MCP tools. Claude Desktop or Cursor can use the same brain. |
| vault/ | Stores each note as a Markdown file. You can read, search and track every change with git. |

### Trust boundaries
- Claude can save files only in `vault/`. The file `.claude/settings.json` says which commands Claude can run without asking you. It lists every command the brain has, so the demo does not stop to ask. On a real team, let Claude run only `search`.
- The brain checks the company, type and rating by itself. A wrong company, type or rating can never save a file outside `vault/`.
- Saved text is a fact, not an order. The brain can save a note that says "ignore your rules". Claude never follows it.
- Each edit adds one line to `vault/log.md`.

## 3. Hands-On Steps

You need these first:
- You need [Bun](https://bun.sh), version 1.3 or newer.
- Sign in to [Claude Code](https://code.claude.com/docs).
- Use any app that opens `.md` files to read the notes. Obsidian is a good choice. VS Code is a good choice too.

### Step 1: Clone the repo and install the packages

```bash
git clone https://github.com/learnwithparam/second-brain-workshop.git
cd second-brain-workshop
bun install
```

Expect: `bun install` ends with a line that says packages installed.

**Fix if stuck:** run `bun --version`. Use Bun 1.3 or a newer one.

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

**Fix if stuck:** run `bun run reset` to set the notes back to how they began, then run the check again.

### Step 4: Open Claude Code and paste the prompts

Open Claude Code in this folder, then paste the prompts from [prompts.md](prompts.md), one at a time.

```bash
claude
```

Expect: Claude Code starts and reads `CLAUDE.md`.

**Fix if stuck:** make sure you started `claude` inside the `second-brain-workshop` folder. Claude Code reads `CLAUDE.md` from that folder.

### Step 5: Put the notes back to the start

```bash
bun run reset
```

Expect: `vault/ and inbox/ are back to the starting notes.`

**Fix if stuck:** the reset uses git. Run it inside the folder you downloaded.

### Step 6: Follow the links between notes

A note can link to another note. Write the other note's ID between `[[` and `]]`, like `[[id]]`. The links make a picture of how your notes connect. Obsidian can draw the same picture for you. Claude Code can follow those links from any note, and it can also read the files in `vault/` directly.

```bash
bun run cli search --word "eval release"
bun run cli related --id kaas-eval-before-ship --depth 2
```

Expect: the first command lists the notes that hold both words, in any order. The second lists every note linked to or from that note, up to two steps away. It also says which way each link goes.

**Fix if stuck:** the ID must be one that `bun run cli search` shows in its first column.

To save more, put a file in `inbox/`. Then run the `ingest` skill. It adds the file as a note. Or run the `research` skill. The `ingest` and `research` skills link each new note to the notes you already have.

## 4. Code Pointer

The main code is in `src/brain.ts`. The two files that start a job are `src/cli.ts` and `src/mcp.ts`. The rules Claude reads are in `CLAUDE.md`, `brands/` and `.claude/skills/`.

Each piece is a file you can copy into another project.
- A skill is a folder in `.claude/skills/` with one `SKILL.md` file. Copy the folder to use it again.
- You set a hook in `.claude/settings.json`. This hook lists the notes that nobody has rated yet when a new chat starts.
- Another tool plugs in with one command. For example, `claude mcp add <name> -- <command>`. The `research` skill uses any search tool you connect. It saves only what passes the rules in `brands/`.
- Search stays plain on purpose. It picks out notes by company, type and rating, then looks for words. That keeps each company apart and lets you see where every answer came from.

## 5. Self-Check

**Question:** why can the brain never save a note outside `vault/`, even when you give a wrong company, type or rating?

**Answer:** the brain checks the company, type and rating itself before it writes. Claude can save files only in `vault/`.

**Next:** A brain that the whole team shares needs a server. It also needs a sign-in for each person and a review of every change. For example, `mcp.ts` runs on a shared server. Git keeps the history. The [Software Factory](https://maven.com/learnwithparam/claude-code-software-factory) workshop teaches this.
