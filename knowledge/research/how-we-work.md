# How we work with the family trees

The owner decides about the family. The researcher reads, judges and proposes. Jens asked for short reports in plain words, with links, ending in
numbered questions; most answers are "yes", so each question has to say exactly what a yes does.

1. **Pick** from the [backlog](backlog.md), the people closest to the couple the tree is about first.
2. **Read** with the skill `church-books`: about 40 page views a round. What needs a login is read while the owner is signed in, otherwise left.
3. **Save** what is certain and only fills a gap. The rest becomes a source and a note.
4. **Ask** about people to add and facts to change, with the candidates shown.
5. **Save** the approved ones in a second, small round.
6. **Write** the round in `MEMORY.md` (backup name, source ids, what was not found), tick off the backlog, commit. Collect commits and push when
   the owner says yes: every push to `main` restarts the live app.

## With a helper

One helper at a time may read in the browser while the main session saves. Give it: the question, the archive code, volume ids and images, what the tree says,
a view limit per item, the folder and naming for screenshots (`<parish>-<volume>-img<N>-page` and `-closeup`), and the rules on logins and robot checks.
It writes nothing in the tree. Ask it to separate certain, probable and not found, and to say what it did not read. Then look at every close-up yourself:
the helper knows the page, not the family, and has passed over a find because it did not know who lived in the house.

## Where things are

- The master of the trees is on the server. The laptop's `trees/` is an old copy. Nothing of it is in git.
- `backups/` (ignored) has a copy of the tree from before each round.
- What is sensitive stands in the tree only. See the skill for what that means.
