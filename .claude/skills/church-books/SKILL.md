---
name: church-books
description: Use when researching people in a Treemapper family tree in Swedish church books or other archives - Riksarkivet, husförhörslängd, födelsebok, dödbok, grave registers - to find missing births, deaths, parents or siblings, settle conflicting dates, read a scanned page, or save such finds in the tree.
---

# Church books

A find is a reading on a page, a judgement on whether it is the same person, and a source that lets someone else check both.
Keep the three apart. Most mistakes so far came from a right reading put on the wrong person.

**Read first:** `knowledge/INDEX.md`, then `knowledge/research/backlog.md`. Scripts named here are in `.claude/skills/church-books/scripts/`. Where to look and how: [sources.md](sources.md).

## What you may do

| Without asking | Only after the owner's yes, for that very thing |
|---|---|
| Fill an EMPTY date or place when the book is clear | Add a person, also parents that are clear in a birth entry |
| Add sources, transcriptions, screenshots, notes | Change a date, place, name, parent or spouse that is there |
| Correct your own notes and citations | Merge, unlink or remove anyone |
| Read any open volume | Push to GitHub, merge a branch |

Ask with the candidates shown: who, from which page, what speaks against it.

**Never:** sign in yourself, type or fill in a password, accept terms, pass a captcha or robot check, or get round a login by reading the volume's microfilm copy under another id.

**Volumes that need a login:** the owner has an account at Riksarkivet and signs in themselves, in their own Chrome. While they are signed in, read those volumes like any other.
If a login page appears, skip the volume, write it down, go on, and ask the owner to sign in again at the end of the round.
At a robot check: stop, leave the tab open, tell the owner.

**The repo is public.** Living people, adoptions, crimes and doubts about who someone's father was go in the tree only, never in the repo, a commit
message or a web search. When unsure if someone is alive, treat them as alive.

## A round

1. **Look up** what the tree says: dates, parents, sources, notes. Work on a fresh copy (`master.sh copy`), since the owner edits too.
2. **Plan** which book answers the question, and set a limit (about 40 page views).
3. **Read** in a browser (no browser: give the owner the address), and take a picture of the page and a close-up of the entry.
4. **Judge** whether it is the same person (below).
5. **Check** every close-up with your own eyes before saving, also when a helper read it.
6. **Save**: rehearse, then live. Then open the pages and the issues list.
7. **Write down** the round in `MEMORY.md`, and what is left in the backlog, and commit both. Not found counts: which volume, which pages, how well read.
8. **Report** briefly: found, probable, not found, then numbered questions.

## Is it the same person?

Match on several independent things: name, date or age, farm, and **the role in the household**. The role is often the strongest.
"Enkan Swärmodren Catharina Pehrsdotter" on a farmer's page is the mother of his wife; that outweighed an age that was ten years off.

Quality is 3: everything fits. 2: surely the same person, one detail is off. 1: possible. 0: a lead.

Go down the table and take the first row that fits:

| What you have | Save as |
|---|---|
| Name, date or age, and farm or role all fit | The fact, quality 3 |
| Farm, role and name fit, one detail off | The fact, quality 2, with the detail that is off in the citation |
| Surely the same person, but two books give different facts | Keep the tree's value, cite both, say so in a note, look for a third book |
| Name and year fit, but nothing ties them to the farm or family | Source with quality 1 and a note. No facts |
| Only an index, a member tree or a relative's tree | A lead. Find the page |

- Look for the rival: is there another person with the same name, born in the same parish those years?
- An age at death in years, months and days gives a birth date to test. An age in whole years is often wrong by several.
- Absent from a list proves nothing by itself: infants were left out, pages are faint. Say what you read and how well.
- A woman keeps her patronymic. A patronymic that differs in one entry only is usually the clerk's slip; compare several years.
- An empty month column means the month written higher up. Find it on the page, and the next one below.

## Transcribing

Write what stands there, in the book's spelling, `[?]` after a doubtful reading, `[ ]` around what you add. Whole entry, witnesses too.

## Saving

Ask the owner for the server's ssh name and set `TREEMAPPER_HOST`. Finds are a small file:

```ts
// finds.mts: what the owner has said yes to, and what may be filled in
export default async (r) => {
  const s = r.source(
    { title: 'Dödbok Exempelby 1833, nr 31: änkan Karin Persdotter', parish: 'Exempelby', ref: 'SE/XXX/1/C I/6 (1820–1856)',
      volume: 'C0000001' /* viewer id */, image: 234, page: '1833, nr 31, s. 458',
      text: 'No 31. Storgården. Enkan Swärmodren Carin Pehrsdotter. [Octob. död] 13, [begr.] 20. Wattusot. 79 [år].',
      pictures: ['exempelby-CI6-img234-closeup.jpg', 'exempelby-CI6-img234-page.jpg'] },
    ['I1', 'Död 13 oktober 1833. Åldern 79 stämmer inte med födelseåret 1764.', 2]); // who, what it says about them, quality
  // fill: completes the one DEAT that is there, and stops if it has a date already. add: makes a new fact.
  r.fill('I1', 'DEAT', { dateRaw: '13 OCT 1833', place: 'Storgården, Exempelby' });
  r.add('I1', 'BURI', { dateRaw: '20 OCT 1833' });
};
```

```bash
bash .claude/skills/church-books/scripts/save-round.sh round-64 finds.mts pictures/ <tree>          # rehearse
bash .claude/skills/church-books/scripts/save-round.sh round-64 finds.mts pictures/ <tree> --live   # backup, save, compare, upload
bash .claude/skills/church-books/scripts/master.sh pages <tree> I1
```

The kit in `round.mts` also has `change` (needs the old value), `person`, `couple`, `child`, `withoutParents`, `known`, `note`.
Text in the tree is Swedish; the repo is English. Dates are GEDCOM: `13 OCT 1833`, `ABT 1764`, `FROM 1907 TO 1909`.

## Common mistakes

| Mistake | Instead |
|---|---|
| Adding clear parents at once | Show them, ask |
| Turning "probable" into a fact because the family waits | Source and note, and say what would prove it |
| A ditto mark read as the wrong month | Follow it up to the written word, check the next row |
| The burial date saved as the death date | Two columns: `död`, `begr.` |
| Saving to the laptop's old copy | The master is on the server |
| Editing the database directly | Only through the kit, so that `audit_log` has it |
