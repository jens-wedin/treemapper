# Where to look

## Riksarkivet

Free to read without login up to about 110 years back; some volumes, mostly newer ones, ask for one. The owner has an account and signs in
themselves in Chrome; see SKILL.md.

**Find the archive code and the volume** (the search page has a captcha, the catalogue hasn't):

```bash
python3 .claude/skills/church-books/scripts/volumes.py find Ösmo               # SE/SSA/1592
python3 .claude/skills/church-books/scripts/volumes.py SE/SSA/1592 A 1840 1850 # viewer ids, series A
```

`(no scan)` or "Sekretess" means it can't be read online. `A` covers A I and A II; every volume that overlaps the years is listed.
Check the county: several parishes share a name.

**Open an image** in an ordinary browser window: `https://sok.riksarkivet.se/bildvisning/<viewer id>_<image, 5 digits>`.
Scripts get 403 there. Don't work around it. Zoom from the address with `?z=1#?cv=<image-1>&xywh=x,y,w,h`; change the `z` too, or nothing reloads.

| Series | Swedish | Gives |
|---|---|---|
| A I | Husförhörslängd, to about 1895 | The household: roles, birth date and parish, moves, deaths |
| A II a | Församlingsbok, from about 1895 | The same, later |
| B | In- och utflyttningslängd | Date, from where, to where, page in the household book |
| C | Födelse- och dopbok | Parents, farm, witnesses. Often deaths and weddings too, in small or old parishes |
| E | Lysnings- och vigselbok | Wedding, both farms, sometimes the fathers |
| F | Död- och begravningsbok | Death, burial, cause, age, often the role |
| SE/RA/420401/01 | SCB:s årliga utdrag, 1860 on | Copies of births, weddings, deaths: when a parish archive has burned |

The numbering differs: `C/3` in one parish is `C I/4` in another.

**Finding the page.** Look for a register first (`register` in the volume list, or the first and last images). Otherwise: page number and image
number run together, so open one image, work out the difference, jump, adjust. A household book refers to the page in the next one.
Farms are in the order of the examination districts, often two volumes per period (`a` north, `b` south).

**Reading.** `"` or `–` repeats the row above. Crossed out means moved or dead, not wrong. `Enk.` widow, `H.`/`Hu.` wife, `S.`/`D:r` son/daughter,
`Dr.` farmhand, `Pig.` maid, `Inh.` lodger, `f.d.` former, `Ibm`/`Ibidem` same farm, `abs.` absent, `odöpt` not baptised, `o.ä.` born outside marriage.
Years are often two digits: `64 9/3`. Birth dates in household books are copied from book to book with errors; the birth book is
the better witness, though not proof: a month written as a ditto mark can be off. To change the tree, ask.

## Others

| Source | For | Note |
|---|---|---|
| svenskagravar.se, gravar.se | Deaths and burials, mostly after 1900 | Needs full name and birth date to match. Search only for people known to be dead |
| dellenportalen.se | Northern Hälsingland: farms, ironworks, emigrants | Local research: good leads, often with dates |
| digitalarkivet.no | Norway | Open scans and transcriptions |
| digihakemisto.net | Finland | Many books open without login; HisKi has only an index |
| FamilySearch, Geneanet, Geni, WikiTree, MyHeritage | Leads | Member trees copy each other. Never the only source |
| ArkivDigital, Sveriges dödbok | Later deaths | Needs a subscription: ask the owner to look |

Type a living person's name into none of them.

Sundsvall has a register of the women in its parish books, A II b/4 (F0013984, 1914-29), with the folio and the date of death or move.
