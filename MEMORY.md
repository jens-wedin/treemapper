# Treemapper — working notes

**Renamed 2026-08-12.** The app is *Treemapper*; the repository and the folder are
`treemapper`. The family tree inside it is still `wedin` — `trees/wedin.db`, the
id `wedin`, every `/wedin/...` address — because a tree is named after whoever is
in it. Environment variables are `TREEMAPPER_DB`, `TREEMAPPER_TREES_DIR`,
`TREEMAPPER_MEDIA_DIR`, `TREEMAPPER_E2E`; browser preferences are
`treemapper-*`, with the two older names still read once and migrated.

_Last updated: 2026-08-16. All six spec phases are built, plus tree UX work, a
shadcn theme, Statistics, multiple family trees, the tree in every URL, sources
you can write out and cite by hand, several rounds of data repair, the move to
English, GEDCOM 7.0 export, per-person research links to the external archives —
and the project is now published open-source on GitHub._


## Round 46 (2027-01-01): more of the nameless, and a doubt about Per Ersson

Sources S501092-S501103. Round 47, with the user's yes (backup `-47`): I503637 = Catharina Olofsdotter (her older
sister Chatarina I503636 died 1766); I500948 merged into I500946 Karin Jonsdotter (Johansdotter in 1872); I501657 -> I501622; I500587 ->
I502825. NOT merged: I502095, I502097, I502099 -> I501651; the user wants facts, and the Sundborn book names only the father. I501456 was stillborn, no name or sex.
No father named: I501009, I501011, I501013 (Hudiksvall).
**Per Ersson I500266, in the direct line:** Hassela's birth book for his birthday has Per, son of Greta Olofsdotter Mackia in Kölsjön, not of
Karin Persdotter Valkoinen I500330. If that is him, 14 ancestors leave the line and the journey's 1814 chapter (Finnskogen) is about
somebody else. Round 49 (S501104-S501106): the household book 1840-57 p. 71
calls Greta's son "Per Ericsson", b. 6/2 1834, so she is almost certainly his mother; probable grandparents Olof Persson Mackia (b. 1782)
and Brita Persdotter (b. 1786), Kölfors. Round 50, with the user's yes (backup `-50`): Per
unlinked from F500086, Greta I505202 added as his mother (F501279); Karin and "Okänd" I500329 stay in the tree without him; the journey's
1814 chapter is now Greta 1834 (old file in `backups/`). Unread: A I/8 (C0031171), A I/9 (C0031172), the marriage 1864.

## Round 44 (2027-01-01): people without a name (83)

Sources S501088-S501091. Entered in round 45 with the user's yes: I503152 = Catharina; I501622 = Margareta, probably Larsdotter.
The book names no father: I501013 (household book p. 492 is next), I500308. Brita Andersdotter I501922 is not in Enånger's birth book on
26 Apr 1839 (C0030704 img 137-139).
Empty copies merged in round 45 (user's yes; backup `before-night-45`): I503256 + I503257 -> I501159; I501556 -> I501082; I501140 -> I500606. Probable, check a book first:
I500587 -> I502825 (Tuna 1858); I502095, I502097, I502099 -> I501651 (Sundborn 1735-43).
Still unread: Söderala 1825, Väddö 1806, Gudmundrå 1817, Alnö 1893 (images 110-114 of A0010751 seen at page size), Arnäs Jan 1766 (next img 75 of C0032642).

## Round 42 (2027-01-01): Erik Nilsson in Nyland really is two lines' ancestor

Sources S501081-S501086. Indal C/3 (C0033076) names Erik Nilsson I500702 and Karin Månsdotter I500703 as parents of both Nils I500685
(27 Aug 1753, img 53) and Kristina I500704 (24 Dec 1763, img 83); married 20 Oct 1751 (img 12), added. Nils as father of Erik 1775 is
probable only. Daughter Sara I505201, 6 Aug 1756 (img 61), added in round 43 with the user's yes.
Margit's tree, done with the user's yes (backup `marget-och-hjalmar.db.before-agren`): Anna Lisa Ågren I500066 unlinked from F500026;
true parents Gustaf Ågren I500514 (day labourer) and Anna Jansdotter I500515, F500129, Svartnäs (Svärdsjö C/4, C0014073 img 152; son's
birth C/5, C0014074 img 82). Seven births "Siller." -> Sillerud (C0038783 img 38, 61) and "Gbga." -> Gillberga (C0037319 img 109).
I500067's birthplace is now Svartnäs (user's yes). Open there: Johanna Maria 14 Sep 1847 is six months after her brother (ask).
Next: Gustaf Ågren's household at Svartnäs (A I books; "J. Ågren" p. 16 and "L. E. Ågren" p. 29 in C0014024).
The archive began answering scripted image requests with 403: use the viewer.

## Round 41 (2027-01-01): 14 people added with Jens's yes

I505187-I505200, families F501275-F501278: the nine certain parents from rounds 38-39 and Jonas Tjärman's five other children (mother
not named in the estate, probably Karin). Live counts: persons 4408, families 1016, events 14415, sources 1080, citations 7215,
media 2233; direct line 537. Backup `-41`.

## Margit och Hjalmar (2027-01-01)

`trees/marget-och-hjalmar.journey.json` (git-ignored, copy in `backups/`) makes Ulla I500008 the person its journey, direct line and map
open with: `about` in `/api/trees` is the story's `person`. `lib/gazetteer/extra.ts` adds Vörå and its villages and some old spellings.

**Night round 1** (S500036-S500045, backup `-m5`), found but NOT added (ask):
- I500102 Carl Gustaf Petersson <- farmer Per Persson and Catrina Andersdotter, Stora Ottinge, Ösmo: certain.
- I500108 Maria Pärsdotter <- Per Andersson and Britta Olsdotter, Sillebotten: certain.
- I500115 Per Lundqvist <- crofter Matts Andersson and Anna Stina Berg, Lundkvarn, Tensta: nearly certain.
- I500138 Nils and I500162 August are NOT Maria Jansdotter's: mother Margareta Svensdotter, father the Nils Nilsson b. 9 Mar 1799 Sillerud
  who married Maria 30 Mar 1869. I500134 (b. 30 June 1799 Gillberga) is probably another man; the tree has mixed the two.
- I500175 Olof Jansson: 13 July 1807 is right, the second birth fact (15 July) is wrong.
- I500103 Brita Kristina Näslund: no father in the books, probably illegitimate; Sundsvall's birth book for 1844 is lost.
Wedin tree: Greta I505202 <- Olof Pehrsson (Mackia) and Brita Pehrsdotter, Kölsjön, Hassela 1811 no. 8 (S501107): certain, ask.
Ockelbo's archive burned 1904; only the yearly SCB extracts can settle I500129.

**Night round 2** (S500046-S500053, backup `-m6`), NOT changed (ask):
- Two men named Nils Nilsson: certain. I500134 (30 June 1799, Högsäter, Gillberga) lived with Maria in 1855 and is Maja Kajsa's father. His
  son Nils b. 4 July 1841 is missing. Nils I500138 and August I500162 belong to the other one, Esbjörbyn. The 1869 wedding is the other
  Nils's too; Maria was probably a widow (not read: A I/19-21, C0037302-4).
- Lycksele: Margareta Burman buried 27 May 1733. By date, hers: children to 1732 incl. Petrus I500178; Catharina Sjöberg's: 1736 on.
  Twins in the tree of the same child: I500256/I500214, I500264 "Ulrik"/I500215 (a girl, Ulrica), I500260/I500216, I500261/I500217,
  I500257/I500218/I500222. I500258 and I500259 (nameless, about 1730-31) have no entry seen.
- I500103 Brita Kristina took the name Näslund probably from Eric Peter Näslund, Fillan, Skön, where she lived from about 1858.
- Södergren: none of the 1847 and 1853 births is in Svärdsjö's book; the family lived elsewhere.

**Night round 3** (S500054-S500062, backup `-m7`), NOT changed (ask):
- Matts Signal I500265 married BEATA Jakobsdotter Stenman I500411 (22 Jan 1804), already in the tree, not her dead sister Maria I500266:
  certain. Same parents, so the line behind does not change; only the wife in F500072. Two of ten baptisms read, both name Beata.
- I500103 Brita Kristina was a foster daughter of Erik Persson Näslund, Filla, Skön. "Näslund" I500105 as her father has no support.
- I500115 Per Lundqvist's parents are now certain: Mats Andersson (b. 1803, probably Dannemora) and Anna Stina Berg (b. 1804 Tierp).
Vörå's books open without login at digihakemisto.net; HisKi and SSHY's member pages do not.

**Night round 4** (S500063-S500070, backup `-m8`): the Södergren children from 1850 on were born at Iggesund, Njutånger (birthplaces filled in).
Ask: I500071 Pehr Eric's 12 Feb 1853 -> 13 Feb (twin of Carl Vilhelm). Johanna Maria I500068: 14 Sep 1847 is impossible, she is not in
Svärdsjö Sept 1847 nor Njutånger 1847-1849. Carl Gustaf Petersson I500102 ran away to America 1880 (Sundsvall A I/8a p. 144); Brita
Kristina goes on to p. 82 of the next book.

**Night round 5** (S500071-S500073, backup `-m9`): Maria Pärsdotter I500108 d. 20 July 1862 (filled in); Hulda I500033 was born before her
parents' wedding, Sven Larsson is her father, no "Sander" in the book; Jakob Edvard I500057 moved to Arbrå 1878. Missing from the tree:
I500072's wife Maja Lisa Åsberg (b. 31 May 1850 Film, m. 30 Nov 1875). Not found: Svartnäs in Svärdsjö A I/18 (C0014046), a Njutånger
death book for 1852, Sundsvall's books after 1891.

**Night round 6** (S500074-S500078, backup `-m10`): births and parents confirmed for I500058, I500108 (1807, not 1804), I500033, I500092,
I500093. Doubt: I500098 Brita Andersdotter (b. 1778 in the tree) was "between 20 and 25" in April 1820, so b. about 1795-1800.
Strand, Alnö, not found yet in A II a/1-4 (00173747-00173750).

**Night round 7** (S500079-S500081, backup `-m11`), NOT changed (ask): I500098 Brita Andersdotter b. 23 Apr 1798 (tree: 1778), <- Anders
Ersson (b. 1762) and Anna Jansdotter (b. 1768, d. 1820), Gallsjön/Skuggarvet: certain. Married 1818; children missing from the tree: Anna
Stina 1818, Anders 1822, Brita 1825. I500097 Göran: 26 Dec 1774 in the household book, 26 Feb in the tree; father probably Hans Aronsson.
Ockelbo SCB extracts, Strand (Alnö) and Brita Lidvall: looked for, not found.

**Night round 8** (S500082-S500088, backup `-m12`), NOT changed (ask): I500097 Göran b. 26 Dec 1774 (tree: 26 Feb), <- Hans Aronsson, mine
smith at Smedjebacken, Vika; brother Aron bapt. 23 Feb 1772. I500281 <- Anders Mårtensson Heinul + Maria Johansdotter. I500282 <- Erik
Henriksson Yrjas + Maria Mårtensdotter. I500140 Nils probably b. 20 Oct 1759 to Olof Olsson + Marit Olsdotter. I500173 Jan Olsson: no Jan
on 17 Jan 1769 in Sillerud C I/7. Confirmed: I500174, I500116.

**Night round 9** (S500089-S500093, backup `-m13`), NOT changed (ask): Burman, Piteå: I500249 Catharina b. 1738 has mother Maria Högberg, not
Anna Tornaeus; she and I500247 Elias (bapt. 3 Dec 1730), probably I500248 Jöns 1735, belong to a younger Erik Burman (the tree's father
I500245 d. 1725). I500141 Karin b. 4 Sept 1774 (tree: 2 Sept). I500140 Nils Olsson lived in NORRA Högsäter in 1799, and the Nils of 20 Oct
1759 was from SÖDRA, so that link is open. Confirmed: I500134, I500230. Not found yet: deaths of I500230 and I500231.

**Night round 10** (S500094-S500099, backup `-m14`), NOT changed (ask): I500247, I500248, I500249 belong to Erik JÖNSSON Burman and Maria
Högberg, m. 12 Dec 1727 (certain for Jöns and Catharina, probable for Elias); Anna Tornaeus was probably only godmother in 1735. I500245
d. 2 March 1725 (tree: 3 March), customs officer. I500173 Jan Olsson b. 17 Jan 1769 in the household book, died about 1812. I500140's
birth year 1759[?]. I500230 and I500231 alive in 1862, next book p. 246; daughter Maria b. 25 Dec 1833 is missing from the tree.

**Night round 11** (S500100-S500102, backup `-m15`): I500173 Jan Olsson d. 25 Feb 1813, Tobyn (filled in). Ask: I500193 and I500194 married
15 Feb 1719; the tree has 25 Mar 1735 on F500064, which is the date of his second marriage F500066. Dead ends: Vörå communion books stop at
1862 online, Sundsvall death books only from 1860, no adult Nils Olsson in Gillberga's or Sillerud's deaths for 1809 (I500140).

**Night round 12** (S500103-S500108, backup `-m16`): I500095 confirmed (birth, parents, death). Göran and Brita F500038 m. 1818 (filled in;
the book's "29/2" is no real date). Ask: I500096 Anna Greta Örn d. 11 Oct 1843 (tree: 12 Nov), b. 1791 in the death book (tree: 1790).
I500174 Annika married again, Nils Andersson b. 1776, alive 1826. Probable, one step further back: Anders Ersson b. 29 Mar 1762 Övertänger <-
Eric Ericsson + Sara Larsdotter; Anna Jansdotter b. 20 Jan 1768 Backabro <- Jan Olsson + Anna Hansdotter (days differ from Sundborn's book).

**Night round 13** (S500109-S500112, backup `-m17`): confirmed I500096's birth (30 Apr 1790, so the year in the tree stands), I500092's and
I500093's deaths. I500174 moved to Egenäs in 1830. Doubt: no Per b. 17 Apr 1769 in Svärdsjö C/3 (I500405); that day has an Eric, son of Jan
Ersson and Karin Samuelsdotter at Svartnäs bruk.

**Night round 14** (S500113-S500116, backup `-m18`): filled in I500406 Elisabeth d. 26 July 1802, F500101 m. 1791. Ask: I500405 Per b. 16 June
1769 (tree: 17 Apr), <- Jan (Johan) Broman + Anna Nilsdotter, Västra Svartnäs: certain. I500407 Anders d. 25 Dec 1804, b. 13 Jan 1795. Not
found: I500408 Eric Örn's death in Bollnäs on 23 June 1822, I500289 Daniel Olsson's in Sillerud 1814.

**Night round 15** (S500117-S500119, backup `-m19`): confirmed I500097's death (the death book too has b. 26 Dec 1774) and the 1788
marriage of I500408 and I500409. Not found: I500098 after 1830, I500408's birth in Bollnäs in 1764, I500289 in Blomskog's deaths for 1814.

**Night round 16** (S500120-S500124, backup `-m20`). Ask: I500079 Christina b. 18 Jan 1772 (tree: 15th, which is another Christina one row
up). I500387 Anna d. 19 May 1796 (tree: 19 June), b. 11 Nov 1740 (tree: 24th), <- Eric Nilsson + Anna Jonsdotter; her husband I500386 was
Olof Olsson. But whether I500350 Johan Segerberg (b. 1757) is their son is NOT proved: a Johan b. 22 Aug 1757 in the same village has Olof
Jansson + Kerstin Hansdotter. I500352 Eric <- probably Jacob Mårtensson + Kerstin Olsdotter, Ramsberg.

**Night round 17** (S500125-S500129, backup `-m21`). Ask: I500350 Johan Segerberg is NOT a son of I500386 and I500387 (their household
1767-1774 has no Johan, and only Daniel and Stina lived in 1796), so F500097 should lose him; real parents not found. CORRECTION to round
16: I500387's birth in the tree, 24 Nov 1740, is right; her mother is Anna Andersdotter in the birth book, Jonsdotter in the death book.
I500386 = Olof Olofsson b. 26 Jan 1732. I500352 Eric was 53 in 1771, so b. about 1718: the Ramsberg birth of 1723 is now doubtful.
I500084 confirmed (b. 3 Jan 1720, d. 13 Apr 1811, regimental provost).

**Night round 18** (S500130-S500132, backup `-m22`): I500350's parents still unknown. The Johan b. 22 Aug 1757 died the next day; the only
other 1757 boy with a father Olof is Johan b. 12 Sept, son of the marksman Olof Lindman and Anna Bovin: possible, not proved. I500352 Eric
b. 1724 in the household book, so the Ramsberg birth of 2 Feb 1723 is probable again.

**Night round 19** (S500133-S500136, backup `-m23`): Härnösand burials (C I/1, C0032988, gives burial dates, not deaths). I500276 Lars
Westman buried 7 Apr 1743 aged 69, councillor. I500277 Sara Höök buried Sept 1761 aged 96, no day, before the 20th: the tree's 30 Sept is
doubtful. I500241 Margareta Hubert buried 29 Dec 1765 aged 95, so b. about 1670, not 1676. I500513 Anna buried 26 June 1791. Still not
found: I500512 Anders Mattsson and the Bromans' deaths (Svärdsjö F/3 unread).

**Night round 20** (S500137-S500142, backup `-m24`): more Härnösand burials. I500186, I500189, I500185 confirmed, I500191 probable; the tree's
"death" days are burial days. I500243 Ingrid: an unmarried Ingrid Söderberg, 63, was buried 18 Dec 1760, which fits her age; the tree has
Mar 1744 in Solna (Solna unread). I500278 Olof Westman, postmaster: wife Catharina Hornæa[?] buried 23 Apr 1751 with a stillborn son, not in
the tree. To check: F500063 is dated 4 Aug 1772 but its children were born from 1732. I500512 Anders Mattsson not in the deaths Jan
1794-May 1796.

**Night round 21** (S500143-S500144, backup `-m25`). Ask: parents of I500405 are now proved by three books: Jan Broman b. 1743 Fellingsbro,
came 1766, and Anna Nilsdotter b. 1739; siblings Jacob b. 27 Dec 1773 and Greta Stina b. Sept 1777. Both alive in the early 1790s. I500187
Carl buried 30 Dec 1735, probable. Klockarnäs was not found in Svärdsjö A I/9-11.

**Night round 22** (S500145-S500147, backup `-m26`). Ask: F500063 (Veit Söderberg + Kristina Westman) m. 21 Nov 1728; its 4 Aug 1772 belongs
to his second marriage, F500070, where it is right. I500501 Daniel <- Pehr Clason, hammersmith at Finnåker, + Anna Andersdotter (born to
them 23 Mar 1738); probable brother Adolph b. 21 Oct 1743. That makes a brother Jan b. 1743 impossible unless his year is off. Jan
Broman's birth not found in Fellingsbro 1743.

**Night round 23** (S500148-S500152, backup `-m27`): Härnösand deaths confirmed for I500182, I500181, I500192, I500183 (1788-1860 is in E I/1,
C0032994). Ask: I500278 Olof Westman d. 26 May 1779 (tree: year only). Not on the tree's dates: I500279 Sara Westman 1778, I500244 Maria
Elizabet 1781. Jan Broman's birth is open: Johan b. 27 Aug 1742 Rockhammar (Anders Johansson, smith + Brita Andersdotter) or Johan b. 30 Mar
1742 Söderbyhammar (Nils Lutsson[?] + Anna Persdotter); nothing chooses between them.

**Night round 24** (S500153-S500156, backup `-m28`). Ask: I500089 Gabriel belongs to I500084 + I500085 (F500030), not to the nameless I500090
(F500034), who can then go. I500073 Johan b. in Sör Gersbo, Västerfärnebo (tree: Fermanbo, Ramnäs). I500074 birth and death confirmed; the
books write both Segelberg (1802) and Segerberg (1830, 1835), so leave the name. Not found on the tree's dates: I500078 Per's birth 19 Oct
1769 and death 13 May 1838 in Västerfärnebo; the wedding in Ramnäs 1825-1826.

**Night round 25** (S500157-S500161, backup `-m29`). Ask: I500078 Per d. 4 May 1838, drowned (tree: 13 May, the burial), b. 21 Dec 1769 at Ösby
(tree: 19 Oct, which the priest struck out); third wife Cathrina Jonsdotter Stenbäck not in the tree. I500086 Catharina b. 21 Sept 1748, d. 24
Jan 1799 (tree: years only), <- Jan Olsson, Hebo. I500077 Anna <- probably Jon Persson the younger + Gölin Jonsdotter, Njutånger. I500073's
death in Fläckebo fits but the leaf is burnt. Njutånger F/2 (deaths 1900) needs a login: leave it.

**Night round 26** (S500162-S500165, backup `-m30`). Ask: I500077 is Anna Juliana Jonsdotter (not Jansdotter), <- Jon Persson the younger, d.
about 1869, + Gölin Jonsdotter b. 9 June 1828 Berg, Jämtland: certain, the household books follow her to the wedding of 24 Dec 1882, which
the tree has. Sisters Greta 1854, Stina Lisa 1857, Inga Brita 1867; first child Julia Wilhelmina 3 Nov 1882-1883, not in the tree. I500079
b. 18 Jan 1772 now in two books; drowned 13 Apr 1827.

**Night round 27** (S500166-S500168, backup `-m31`): filled in F500088 m. 1 May 1864 Ovansjö (was empty). I500360 b. 17 Nov 1838 in the wedding
book (tree: 14th). Jon Persson the younger, father of I500077: b. 19 Sept 1826, d. 19 Sept 1869; also a son Per Olof 1862. Probable, not
saved: he is Jonas, son of Per Ersson + Margareta Olofsdotter (Njutånger C/3 img 143), m. 19 Nov 1854 "Juliana" Jönsdotter (img 38).

**Night round 28** (S500169-S500173, backup `-m32`). Ask: I500360 b. 17 Nov 1838 (tree: 14th; birth, wedding and death books agree). Gölin
<- Jöns Jönsson, crofter, + Märta Olofsdotter, Bergsviken, Berg: certain. Jon Persson the younger <- probably Per Ersson b. 28 Apr 1785, d.
Feb 1827, + Margareta Olofsdotter b. 18 May 1790. I500361 and her parents confirmed.

**Night round 29** (S500174-S500177, backup `-m33`): Jon Persson <- Per Ersson + Margareta Olofsdotter (d. 5 Sept 1856) is now CERTAIN: same page,
Jonas moved "infra" and Jon came from "supra". Ask: F500090 m. 4 Apr 1831 (tree: 7 Apr); I500365 Anna Westberg <- Anders Wästberg, charcoal
burner, Lundbo. I500011 and I500094 confirmed with parents. Not found: I500369/I500370 in the Svärdsjö household book A I/27 (C0014055).

**Night round 30** (S500178-S500185, backup `-m34`), all on I500077's line or confirmations. Per Ersson b. 28 Apr 1785 <- Eric Nilsson +
Kjerstin Johansdotter, Mårtsjö[?] (probable: page has no year); Margareta b. 18 May 1790 <- Olof Ersson + [first name unread] Persdotter
(certain); they m. 25 Oct 1811, Per d. 16 Feb 1827. Jöns Jönsson b. 28 Feb 1802 + Märta Olofsdotter b. Jan 1805, m. 17 Feb 1828; his
parents Jöns Jönsson b. 1773 + Gölin Andersdotter b. 30 June 1768 (certain). I500012 and F500023's wedding confirmed.

**Night round 31** (S500186-S500189, backup `-m35`). Margareta's mother is Ingrid Persdotter b. 1748[?], her father Olof Ersson b. 1756
(certain). Ask: I500179 Kristina Söderberg b. 18 Oct 1738 (tree: 11 Sept, which is another Christina on the page). I500176's birth and
I500179's death confirmed. Not found: Sundsvall deaths 1831 and 1846.

**Night round 32** (S500190-S500192, backup `-m36`). I500176 + I500177: banns 5 May 1811 Sundsvall (kept in Selånger C/3, C0033350); wedding day
not found, so the family's date is left empty. Härnösand has no weddings 12 Feb 1762-Dec 1765 (gap), so F500062's 1762 can't be checked.
I500156's birth confirmed, but she is doubtful as I500140's mother (48 at his birth; the baptism says Marit Olsdotter). Ask.

**Night round 33** (S500193-S500197, backup `-m37`). Per Ersson's home: Eric Nilsson b. Jan 1740, d. 4 Apr 1789 Mörtsjö (parents Nils Jöransson +
Margareta [?]) + Kerstin Johansdotter b. 1742 Vik; the couple's son Per b. 1785 is certain, that he is the Per in S. Kyrkbyn is strong but the
move isn't read. Ask: I500156 is not the wife in Södra Högsäter, she is Marit Olsdotter b. 1727, daughter of Olof Persson b. 1692 + Marit
b. 1698; Olof b. 1727 (tree: 1731). Open: the 1759 son is written Pär there, so I500140's link is only probable. I500301 and I500302 confirmed.

**Night round 34** (S500198-S500204, backup `-m38`), Vörå. Deaths of I500301, I500302, I500316, I500317 and I500319, and I500316's birth with
parents, all confirmed. Ask: I500319 Beata b. 19 June 1701 (tree: 19 July; baptised 1st Sunday after Trinity). Not found: I500318 Henrik's
death on 8 Mar 1750. Not checkable: I500317's birth, Feb 1688 (the book starts in May).

**Night round 35** (S500205-S500208, backup `-m39`; five older notes of mine corrected, see audit_log). I500140 Nils Olsson SOLVED: father
I500155 Olof Olsson, b. 1731 in Stavnäs (tree: Gillberga), alderman; mother almost certainly his first wife Elin Andersdotter b. ~1732, d.
1785. I500156 is the second wife (after 1785), a stepmother, so I500157/I500158 are not ancestors. The Oct 1759 baptism (S500085) and the
couple b. 1727 (S500195) are another family. Ask: Elin as mother; Olof's birthplace; siblings Kerstin 1761, Marit 1764, Olof 1767, Cajsa 1770.
I500318 Henrik d. 3 Aug[?] 1750 (tree: 8 Mar); no birth on 5 June 1698 in the book.

**Night round 36** (S500209-S500213, backup `-m40`). Elin Andersdotter d. 18 Feb 1785, aged 47[?]. Nils's baptism is not in Stavnäs around 4 Sep
1759 and he is not among Gillberga's deaths of 1809 as far as read (tree: d. 1809). Ågren children I500366, I500395, I500396, I500397
confirmed in Hille C/4; empty birthplaces filled in for I500395 and I500396. Not in Hille: I500398 on 24 June 1849. I500365's mother is
probably Anna Hammarsten b. ~1792, wife of Anders Wästberg.

**Night round 37** (S500214-S500222, backup `-m41`). Six Lundqvist siblings confirmed in Sundsvall; ask: I500225 Carl Peter b. 16 Aug 1879
(tree: 18 Aug, his baptism). I500365 Anna Westberg <- Anders Wästberg + Anna Hammarsten b. ~1792 (certain); her empty birthplace filled in,
Oslättsfors. I500128 and I500129 Sundgren: birth dates right, so their death dates (before birth) are wrong. Ockelbo's own books burned in
1904; the yearly SCB extracts SE/RA/420401/01 "Ugglebo" replace them.

**Night round 38** (S500223-S500226, backup `-m42`). I500125 and I500126 confirmed (SCB extracts 1872, 1874). I500364 Erik Ågren b. 20 Aug 1806
confirmed, empty birthplace filled in (Skarftorpet); his mother is "Stina Jonsdotter" (b. ~1773) in 1806 and 1813, the tree has Christina
Chatarina Hellman I500400: open. Not found: I500127 on 14 Jan 1877 (nos. 1-42), the deaths of I500128 (Åmot 1880) and I500129 (16 Sep 1882).

**Night round 39** (S500227-S500230, backup `-m43`), Hille. I500399 Eric Gustaf Ågren d. 13 May 1837 confirmed; empty places filled in (b.
Gävle, d. Mårdäng). Ask: I500400 is "Stina Jonsdotter" b. 1773 in four entries, alive as a widow in 1840, so the name Hellman and d. 1837 are
wrong; an infant granddaughter Christina Cathrina d. 14 May 1837. Add: Anders Wästberg b. 23 July[?] 1785 + Anna Hammarsten b. 21 Apr[?] 1792
(certain), m. 25 Oct 1812 (probable), her father master smith Eric Hammarsten; Ågren children Jan Olof 1835-36, Anna Erica[?] 1841.

**Night round 40** (S500231-S500236, backup `-m44`). Ask: I500080, I500082, I500083 move from nameless I500081 (F500028) to I500074 Maria
Charlotta Segerberg (F500025), then remove I500081: three birth entries in Ramnäs C/2 name her (certain). Anna Hammarsten b. 21 Apr 1792 <-
Eric Hammarsten + Brita Helena Ersdotter, and Anders b. 23 July 1785 Skarftorpet <- Anders Persson + Anna Andersdotter (both probable).
Christina Cathrina Ågren 25 Mar-14 May 1837, child of I500364/I500365 (certain). Not found: Stina Jonsdotter's death 1841-42.

**Night round 41** (S500237-S500247, backup `-m45`), Vörå. Seven Stenman siblings' births and four deaths all match the tree, same parents
I500293/I500294 throughout. I500412 Brita was 5 months old on 13 May 1781, so b. about Dec 1780 (tree: 1781); birth entry not found.

**Night round 42** (S500248-S500251, backup `-m46`). Ask: I500068 Johanna Maria b. 14 Sep 1848, not 1847 (certain; empty birthplace Svartnäs
filled in, my own note rewritten); Lars I500402 and his children are written Modin, not Modig, in 1854 and 1858. I500364 d. 5 June 1849, I500403
(born outside marriage) and I500404 confirmed. Lars and Anna Westberg married between Oct 1854 and Oct 1858: wedding not looked for. Not found:
I500068's death in Svärdsjö F/5 1850 nos. 1-80, Stina Jonsdotter's death 1841-49.

**Night round 43** (S500252-S500255, backup `-m47`), Säfsnäs. The whole Bång household (I500453/I500454 and nine children) matches the tree;
both 17 September birthdays (I500452 1842, I500455 1846) are right. Nine empty places and the empty wedding year 1834 (F500116) filled in. Ask:
add I500453's parents, juryman Mats Matsson in Säfsbyn + Greta Zachrisdotter (named in his 1853 death entry, certain).

**Night round 44** (S500256-S500258, backup `-m48`), Säfsnäs. I500453's birth entry (29 Mar 1808) confirms the parents Mats Matsson + Greta
Zachrisdotter; I500454 b. 24 Jan 1813 Västansjö confirmed, mother "Stina Jansdotter" (tree: Kristina Johansdotter); F500116 m. 31 Dec 1834 filled
in. Doubt: I500463 Nils Jansson Bruse 1744-1845 is implausible. Not read: A I/8 (C0014094) p. 100 and from p. 106, Västansjö; A I/7.

**Day round 45** (S500259-S500260, backup `-m49`), grave registers, asked for by the user. Deaths and burials filled in for I500019 and I500027
from SvenskaGravar.se and Gravar.se, matched on full name and birth date. I500013 not found in either (married name unknown). I500113 cannot
be a child of I500013 (born seven months earlier); possibly a husband entered as a child: ask the user.

**Day round 46** (backups `-m50`, `-m51`, `-m52`; Wedin `-n52`), with the user's yes. Done: parents added for I500077 (and both pairs of
grandparents), I500365, I500453, I500115, I500102, I500108, I500098, I500405, I500501, I500387 (new I500516-I500541); I500081 merged into
I500074; I500105 removed; I500138 and I500162 moved to the other Nils Nilsson I500516 + Margareta Svensdotter I500517; I500411 is the wife in
F500072; I500113 unlinked from F500007 (he had his own wife, I500486); I500400 renamed Stina Jonsdotter; 19 dates corrected, one double birth
and three wrong death dates removed. Wedin: I505203 + I505204 parents and I505205 husband of I505202. Errors on the issues page: 16 -> 6.
Possible lead for I500112: a Per Arne Andersson b. 5 May 1927, d. 28 Feb 1970, Sköns Norra kyrkogård (one day off, not proved).

**Day round 47** (backup `-m53`), with the user's yes. Fjellstrom twins merged: I500256 -> I500214, I500264 -> I500215 (a girl), I500260 ->
I500216, I500217 -> I500261, I500257 + I500222 -> I500218; children to 1732 under Margareta Burman F500064, from 1736 under Catharina Sjöberg
F500066. The 1869 wedding moved from F500048 to I500516 + I500135. I500090 merged into I500085. Great-grandparents of I500077 added
(I500542-I500545). Only certain ones; Eric Nilsson + Kerstin Johansdotter, parents of I500520, are very probable and not added.

**Day round 48** (backup `-m54`), with the user's yes: I500546 Elin Andersdotter added as I500140's mother (F500146); full dates on I500086,
I500278, I500407; birthplaces of I500155 (Stavnäs) and I500073 (Sör Gersbo). Then (backup `-m55`) I500247-I500249
moved to the new couple I500547 Erik Jönsson Burman + I500548 Maria Högberg, m. 12 Dec 1727; Elias I500247 is only probable, noted on him.
No errors left on the issues page.

**Day round 49** (backup `-m56`), with the user's yes: I500402-I500404 renamed Modin; 39 certain siblings, children and spouses added
(I500549-I500587). Left out as uncertain: Anna Erica[?] Ågren 1841, Catharina Hornæa[?], Eric Stiernberg[?], Adolph (I500501), Stina 1775.

**Day round 50** (backup `-m57`), with the user's yes: I500401 moved to I500364 + I500365 (b. 25 Mar 1837); I500350 Johan Segelberg unlinked from F500097, so he
has no parents now; Hans Aronsson I500588 added as I500097's father in F500039, where his mother I500099 already stood. Then (backup
`-m58`): I500386 renamed Olof Olofsson, b. 26 Jan 1732, m. 1757, mother Christina Olofsdotter I500589; Aron Hansson I500590, bapt. 23 Feb 1772, added;
I500091 renamed Sara Larsdotter.

**Day round 51** (backup `-m59`), with the user's yes: the 71 people on the alive-too-old list (born 1673-1900) marked dead, no date. The user
also said yes to go on reading books for those without a source, closest to Margit and Hjalmar first.

**Day round 52** (backup `-m60`): I500010's birth entry (Sundsvall C I/6, 00205208 img 238) and the household of I500057 + I500058 in Arbrå A I/20b
(C0030444 img 209) saved; they moved to Alnö 5 Dec 1882. I500059 b. 1880 Ljusdal (22 Mar or 22 Jul). Ask: daughter Anna Charlotta, b. 25 Dec 1881,
d. 27 Aug 1882. I500009 is not among 1907 nos. 1-48 in C I/5 (00205207 img 261-266).

**Day round 53** (backup `-m61`): S500263-S500267 (Alnö A I/10b p. 673, Långserud B I/6, Sundsvall A I/8a p. 150, A II a/1 p. 86, C I/5 1907 no. 125).
I500101 d. 20 May 1882 Sundsvall; I500059 b. 22 Mar 1880; I500061 b. 22 Jul 1883. Ask: I500064's birth date and second name, a sister b. 1899 in
S500266, and the family link F500012 (read the source texts first).

**Day round 54** (backup `-m62`): S500268-S500270 (Sundsvall C I/4 1901, F/1 1882 no. 88, Alnö A II a/1 p. 294). I500101 bur. 22 May 1882;
I500062 b. 25 Aug 1885. Next: Alnö A II a/4 fol. 1480 (from Nov 1896). Sundsvall A II a/7 (1912-) needs a login: left.

**Day round 55** (backup `-m63`), with the user's yes: S500271 (Sundsvall A II a/1 p. 82) saved; I500591 and I500592 added; I500064 b. 30 Jan 1911.
`addRelation` type `child` joins a parent's only family without asking: for a child with one known parent, use type `parent` from the child.

**Day round 56** (backup `-m64`): S500272-S500276, the Alnö pages of I500057 + I500058: Gustafsberg 1882-1898 (page headed Alvik 1896-98), Strand
2 Nov 1898-1908, then Skön 4 Dec 1908. Then (`-m65`, user's yes):
the old RESI Strand of I500057 now 1898-1908; I500059's wife I500593 and daughter I500594 added. I500046 b. 1932 cannot be I500033's child; the user does not know the parents.

**Day round 57** (backup `-m66`): S500277-S500280. I500134 d. 4 Dec 1861 Norra Högsäter (Gillberga A I/20 p. 186; cause not looked up, F I/2);
I500530 b. 5 Feb 1794 Söderstugan, Ösmo (first misread as Södertälje), I500531 b. 30 Jun 1803 Utö (Ösmo A I/16a p. 56). Then (`-m67`, user's yes):
I500102 b. 5 Sept 1842; six siblings I500595-I500600; the RESI Esbjörbyn 1866-70 moved from I500134 to I500516. Ask: Catrina's probable mother Catharina Persdotter b. 1764 Muskö[?]. Skön A II b/1 S pages: I500057 not found; try A II b/2 and A II a/4.

**Day round 58** (backup `-m68`): S500281-S500283. I500057 + I500058 lived at Valknyt, Skön, from Dec 1908 (A II a/2 p. 652; on to "N.B. 1715").
Then (`-m69`,
user's yes): I500530's parents I500601 + I500602 and sister I500603; I500531's parents I500604 + I500605; I500062's wife I500606, children I500607-608.

**Day round 59** (backup `-m70`): S500284-S500288. I500059 at Johannedal, Skön, 1907-1909, then Avesta 21 May 1909 (A II a/3 p. 1618). I500057
probably at plot 3, Valknyt. I500601 b. 3 Sept 1761, m. 6 Nov 1785; I500604 b. 23 Mar 1757 Utö; I500605 b. 1764 Muskö, possible parents only in a note.
Then (`-m71`, user's yes): I500601's parents I500609 + I500610, and I500059's son I500611.

**Day round 60** (backup `-m72`): S500289-S500292. I500059 to Avesta 25 Jun 1909 (next: A II a/3a, 00187212, img 57, p. 741); I500601 d. 9 Feb 1825;
I500604 d. 1810; I500602 alive 1826 (deaths: Ösmo C I/6, C0029793, from img 216), probable parents Per Månsson + Karin Persdotter in a note, ask.
Skön F/4 (00204729, page N at about img N+5) is open: deaths 1912-14 not read, no name register. I500609 + I500610: wedding before 1761 not
searched; Ösmo A I/4a = C0029746, A I/4b = C0029747. I500604 + I500605: no wedding in Utö 1781-1802; try Muskö C I/1 (C0029498).

**Day round 61** (backup `-m73`): I500059's family in Avesta, A II a/3a p. 741 and 762 (kv. Pilen 3 from 1910; goes on at p. 1550 in a later
volume). I500593 born in Skön by this book, Umeå in the tree: ask. Skön F/4 read to the end of 1914: no death of I500057 or I500058.
Gränja in Ösmo A I/5 (1766-80) has no Per Månsson; next A I/4a and A I/4b (1752-65).

**Day round 62** (backup `-m74`, the first on the server): S500295-S500297. I500593: Skön C/4 has an Olga Augusta b. 6 Nov 1878 in Korsta (possible only;
Umeå landsförsamling Oct 1878 not read). I500602: the man in Gränja is Pär Matsson in A I/4a (1755, 1757), Månsson in the birth book; gone by 1758.
Ösmo deaths 1827 to Aug 1831 have no Anna Persdotter of Ottinge (go on from img 230). Own scripts must send an `Origin` header to upload pictures.

**Day round 63** (backup `-m75`): I500605 d. 13 Oct 1833 in Stora Ottinge. I500593 is the daughter of Hans Petter Pettersson (b. 1830 Umeå) and Anna
Brita Sjöblom (b. 1840 Skön) in Korsta, Skön A I/8a p. 313; no such birth in Umeå landsförsamling Oct 1878. Then (`-m76`, user's yes): birthplace
Korsta, Skön; parents I500612 + I500613 (F500161), siblings I500614-I500617. Gränja 1752-57 always has Pär Matsson. I500602's death not found 1827-1837: go on in Ösmo C I/6 from img 244, or the household book after 1830.

**Round 64** (backup `-round-64`, first with the skill's scripts): S500302-S500307. I500602 d. 7 Feb 1838, and the age in days gives 13 Oct 1756: she is
the Anna of Gränja b. 14 Oct. Korsta: I500612 + I500613 m. 29 Dec 1863, to Alnö 13 Dec 1895 (Alvik[?]); I500615 to the USA 20 Sep 1895; I500617 d. 31 Mar 1884;
I500614 m. 24 Jun 1886 the teacher Lars August Rudling[?], b. 5 Mar 1858 Härnösand, three children.
**Round 65** (backup `-round-65`): I500602 b. 14 Oct 1756 (S500308), parents I500618 Per Matsson + I500619 Karin Persdotter. I500614's husband I500620 and
children I500621-I500623 added. 587 persons, 151 families.

**Rounds 66-68** (backups `-round-66` to `-round-68`): the Korsta family lived in Öde, Alnö, from 16 Dec 1895: I500613 d. 6 Oct 1900 (probably in Sundsvall), I500612
d. 13 Dec 1902. I500530 d. 6 Jul 1868 Klövsta; Sjöängen 1851-62. I500531 in Lund 1871, Grönsta 1872-77 with the daughter I500599, no death found (birth book 30 Jun,
later books 30 Aug: left). Gudmundrå E I/2 1896 img 13, 14, 16: I500616 not there, the wedding is in Alnö E I/3.
**Rounds 69-70** (backups `-round-69`, `-round-70`): added I500624 Johan Hilmer Forsberg, I500625 Jan Petter Lindgren (d. 1 Apr 1886), I500626 Ida Adamina. I500531
d. 10 Oct 1887 Grönsta, blind, in the daughter's household. Her birth stays 30 Jun 1803 (christened 1 Jul). 590 persons, 153 families.

**Round 71** (backup `-round-71`), the first with the owner signed in at Riksarkivet, which opened Sundsvall A II a/7 and Alnö F/4: I500103 d. 10 Jan 1916
at the Sundsvall workhouse. I500612's entry gives no cause. I500104 m. 24 Nov 1918. I500032 moved to Skönsmon 28 Mar 1924.

**The master moved to a server on 2 January 2027** (Mackie, branch `feat/mackie`, data folder `/data`, one container at a time). The trees and
pictures on the laptop are a copy from that day: save new finds on the server. Files copied there must belong to user 1000, or the app can read but not save.

**Plan for the night of 1-2 January 2027** (488 people, 120 in Ulla's direct line, 9 with a church book as source at the start;
backup `marget-och-hjalmar.db.before-the-night`). One book helper at a time, in this order:
1. Youngest gaps in the direct line: Näslund I500105 has no first name; parents of Carl Gustaf Petersson I500102 (Ösmo 1842), Per
   Lundqvist I500115 (Tensta 1837) and Maria Pärsdotter I500108 (Sillerud 1807).
2. Births that cannot all be right: Södergren 1847 and 1853, Nils/Johanna 1833 and August/Stina 1844-45 (Gillberga, Långserud), Anna
   Karolina Sundgren I500129 (dies before she is born), Olof Jansson I500175 (13 or 15 July 1807).
3. Vörå: Maria Jakobsdotter Stenman I500266 died as a baby in 1775, so she is not the mother of the Signal children (1803-1821).
4. Lycksele: Pehr Fjellström's children by Margareta Burman (d. 1733) and by Catharina Sjöberg (m. 1735) are mixed up, some twice;
   Erik Burman I500245 d. 1725 has children born 1730-1738.
5. Missing death dates and birthplaces in the direct line, then the other line ends, then the side branches.
Done without asking: empty dates and places, sources, transcriptions, pictures, notes. Everything else is collected for the morning.

## Round 40 (2027-01-01): batch 7 of the line ends, no new parents

Source S501080: Per Nilsson I502334's household, Stornäset, Alnö A I/2 p. 127 (C0032570 img 145), born 19/8 1775 or 1774; parents not named.
Hellberg I500160: also not in Grangärde C/5 30 May-Dec 1781 (img 122-126); unread are 1781 nos. 1-67 and all of 1783. Ludvika's own book
starts Sept 1788. Lars Pehrsson I503412: not in Banafjäl, Grundsunda A I/2 pp. 163-175 (C0032838 img 182-195); next Kasa p. 138 and A I/1.
Next for Per: Alnö A I/1 1770-1802 (C0032569). NOT started: Stina Johansdotter I503413, the Lycksele parents, Maria Larsdotter I505158
in Näs. MyHeritage citations often give the book page: read them before searching a book.

## Round 39 (2027-01-01): batch 6 of the line ends, parents NOT added yet (ask)

Sources S501069-S501079. Jonas Tjärman I505070 (7 Oct 1739-6 July 1812; patronymic Persson) <- cottager Pär Jonsson and Brigitta
Pärsdotter, Tjärna, Bjuråker: certain. Karin Olofsdotter I505184 (9 Feb 1741-15 Apr 1811) <- soldier Olof Pärsson Orre and Giertrud
Andersdotter, Västansjö: certain. Married 9 Nov 1777. Five more children named in his estate 1812, not in the tree: Per, Lars, Olof,
Jonas Blåt[s], Brita. Erik Källman I501898 <- Pär Eriksson and Lisa Olofsdotter, probable. Per Nilsson I502334 <- navy seaman Nils
Wiberg and Carin Persdotter, Alnö, 29 Aug 1774, only possible: the household book has 19 Aug 1775, his age at death says 28 Aug 1774.
Lars Pehrsson I503412, Banafjäl, weak. Jan Gustaf Hellberg I500160 is not among the 1782 births in Grangärde; try Ludvika.
Live counts: persons 4394, events 14395, sources 1079, citations 7198, media 2231. Backup `-39`.

## Round 38 (2027-01-01): batch 5 of the line ends, parents NOT added yet (ask)

Sources S501064-S501068, S500911 completed. Carin Hansdotter I502612 <- settler Hans Olofsson and Karin Persdotter, Stakholmen, Hassela
(certain). Maria Krokström I502214: father farmhand Anders Krokström, married Annika Gulliksdotter I503163 5 Jan 1787 in Billingsfors
(certain; he goes in F500738). Jan Gustaf Hellberg I500160: mother Christina Johansdotter (death book), father Hällberg, first name Gustaf
only from "Gustafsson"; birth entry in Grangärde C/5 (C0012672) not read yet. Erik Källman I501898: died in Strömbacka, buried 31 Dec
1808; his age points to Jan 1753, not 14 Dec 1753. Dead ends: Ovanåker births start 1804, Malung 1775; Margta I502571 not found in
Delsbo 1764 (from no. 30) to 1767. Live counts: persons 4394, events 14390, sources 1068, citations 7183. Backup `-38`.

## Round 37 (2027-01-01): 44 ancestors added with Jens's yes

I505143-I505186, families F501251-F501274: the certain parents from rounds 33-36, plus Jan Jansson I505185 and Anna Jansdotter I505186 as
parents of Hans Jansson I505135. Direct line 485 -> 528. Anders Pihl I500599 now has only Hans as parent (F501273); Märta I505136 stays
Hans's wife and mother of the other six. Corrected: birthplaces of I504378 (Näs, Säbrå) and I505053 (Västansjö), death of I503576
(22 Dec 1819), births of I503039 (24 July 1753) and I504185 (1756), surname of I502571 (Jonsdotter), exact births of I505137-I505141, and
I505139 is Anna Lisa. Sources S501059-S501063. 38 of the new people have no birth date, so the consistency page lists them.
Still only probable, NOT added: parents of I502055, I504379, I503163, and Samuel I504184's mother Maja Jansdotter.
Live counts: persons 4394, families 1012, family_children 3429, events 14389, sources 1063, citations 7174, media 2201. Backup `-37`.

## Round 36 (2027-01-01): five more line ends, parents NOT added yet (ask)

Sources S501049-S501058. Certain: Pher Mårtensson Gren I504212 <- farmer Mårten Persson and Carin Larsdotter, Slättäng, Delsbo (marriage book;
the birth 20 Dec 1768 in Långede is only very probable). Margta I502571 <- Jon Olofsson and Margta Hindriksdotter, Wi, Delsbo: she is
JONSDOTTER, "Ersson" is her husband's name (ask); probably not born 1765. Carin Jonsdotter I505053: mother Karin Olofsdotter; born in
Västansjö, the tree says Näset. Samuel Eriksson I504184 <- charcoal burner Eric Samuelsson b. 1735, Finnstuga, Voxna; mother Maja
Jansdotter probable (his 1759 birth is in Ovanåker). Probable: Annika Gulliksdotter I503163 <- Gullik Svensson [?] and Anna Olsdotter,
Steneby, 29 Oct 1758. Brita Matsdotter I504185 was born 1756, not 1747 (ask); mother perhaps Lisa Nilsdotter b. 1719 Malung.
Marriage dates filled in: F500983 25 Oct 1778, F500993 11 Nov 1792. Live counts: persons 4350, events 14330, sources 1058,
citations 7120, media 2196. Backup `-36`.

## Round 35 (2027-01-01): six more line ends, parents NOT added yet (ask)

Sources S501040-S501048 on the children. Brita Mårtensdotter I503039 <- Mårten Abramsson and Märta Ersdotter, Mo, Dal; born 24 JULY 1753 in
two books (the tree says April: wrong, ask). Olof Ersson I503038 <- Eric Ersson and Margeta Olsdotter, Åhlsta [?], Dal (the tree says Ärsta;
witnesses lived in Ersta). Margareta Nilsdotter I503031 <- farmer Nils Hansson and Gunnila Olofsdotter, Nordembro, Hassela. Halvard Bergman
I502213 <- Nils Andersson and Anna Halfwardsdotter, Berg, Ödskölt (move to Laxarby unchecked). Elisabet Israelsdotter I504471 <- Israel
Hindriksson and Sara Andersdotter b. 1740, Åmsele, Lycksele. Jacob Andersson I504470 <- Anders Jacobsson b. 1714 and Märet Olofsdotter
b. 1722, Siksele. Not found: Per Malander I500687 (Ullånger births missing 1737-1744), Cathrina Jansdotter I502580 (no such birth 22 May
1741 in Norrbärke), Per Stålberg I502579 (year only). F500623 is odd: marriage dated 1815, but Cathrina died 1808.
Live counts: persons 4350, sources 1048, citations 7105, media 2181. Backup `-35`.

## Round 34 (2027-01-01): eight more line ends, parents NOT added yet (ask)

Sources S501031-S501039 on the children. Jonas Ericson I502616 <- Eric Jonsson and Anna Larsdotter, Överkovland, Sättna. Olof Matsson I504378
<- Mathias Brünnii [?] and Maria Larsdotter b. 1712, Näs, SÄBRÅ (the tree says Anundsjö: wrong, ask). Märta Jonsdotter I504379, only
probable <- skipper Jonas Fornbom and Lisa Larsdotter [?], Fränsta, Torp. Anna Jonsdotter I504241 <- Jon Olofsson, Billa, Själevad.
Per Jacobsson I504240 <- Jacob Jonsson, Österbillsjö, Själevad (no mothers there; household books start 1791). Jonas Jonsson I503575 <-
Jon Jonsson and Karin Sakrisdotter, Byn, Delsbo. Carin Olofsdotter I503576 (d. 22 Dec 1819) <- soldier Olof Hansson Falk and Anna
Persdotter, Hagen, Delsbo. Margareta Mattsdotter I500688 <- Matts Ersson and Karin Johansdotter, Hump, Ullånger. Ingrid I504889 is now
certain (Harmånger household book: Ilsbo 1783 3-7). Anna Ericsdotter I502055 still probable: not in Gamsäter in Bergsjö A I/11 pp.
131-134. Live counts: persons 4350, sources 1039, citations 7095, media 2171. Backup `-34`.

## Round 33 (2027-01-01): parents at seven line ends, NOT added yet (ask)

Sources S501024-S501030 are on the children. Parents found: Sven Jonsson I502054 <- farmer Jon Ericsson and Brita Svensdotter (25), Gamsäter,
Bergsjö. Anna Ericsdotter I502055 (probable) <- Erik Carlsson and Anna Olofsdotter (26), Ängsäter, Ljusdal. Göran Olsson I500677 <- Olof
Larsson and Lisa Göransdotter, Vänna, Timrå. Anna Märta Persdotter I500678 <- Pehr Ericsson and Christina Pehrsdotter, Öden, Timrå. Ingrid
Olsdotter I504889 (probable, book says 2 July) <- farmer Olof Olofsson and Cherstin Andersdotter, Högland, Ilsbo. Johannes Olsson I502555
<- juryman Olof Olsson and Britta Olofsdotter, Gälsnäs, Vårvik (the tree writes Värvik). Catharina Larsdotter I502556 <- Lars Larsson and
Maria Eriksdotter (35?), Sannerud, Laxarby. Live counts: persons 4350, sources 1030, citations 7085, media 2160. Backup `-33`.

## Round 32 (2027-01-01): Anders Pihl was born before the wedding

Hans Jansson and Märta (Margeta) Olofsdotter m. 26 Dec 1786 in Ore (S501022, S501023). Anders, b. 1783, is "oäkta" in Voxna A I/2 p. 69,
so Märta is NOT proven as his mother; he is not in Ore C/2 Mar 1782 - Feb 1784. ASK: unlink her from him? Hans's parents, not added
yet, ASK: collier Jan Jansson, Öfverbo, and Anna Jansdotter. Siblings' exact births in Voxna C/1 (C0032443), ASK: Johannes 14 June
1790 img 100, Greta 8 [?] June 1794 img 110, Anna (Lisa) 30 Oct 1796 img 116, Anna 31 Oct 1798 img 120, Hans 2 Apr 1801 img 124.
Live counts: persons 4350, events 14328, sources 1023, citations 7078, media 2153. Backup `wedin.db.before-night-32`.

## Round 31 and the line ends (2027-01-01)

Added with Jens's yes: Hans Jansson I505135 and Märta Olofsdotter I505136 (F501250) with six children I505137-I505142; I500599 is now
"Anders Hansson Pihl"; Karin I500330 and Britta I500352 born in Norra Åskogsberg. Live counts: persons 4350, families 988,
family_children 3406, events 14327, sources 1021, citations 7074, media 2148. Backup `wedin.db.before-night-31`.

**Jens asked for the parents at the end of every line.** 485 in the direct line incl. Jens, 246 line ends: 98 born after 1700, 73 in
1650-1699, 75 older. `backups/line-ends.py` (git-ignored) lists them, youngest first. Work from the youngest, those with an exact date and
parish first: Sven Jonsson I502054 (Bergsjö 1796), Anna Ericsdotter I502055 (Ljusdal 1795), Göran Olsson I500677 and Anna Märta
Persdotter I500678 (Timrå), Ingrid Olsdotter I504889 (Ilsbo 1783), Johannes Olsson I502555 (Värvik 1785), Catharina Larsdotter I502556
(Laxarby 1799). Parents are shown to Jens before they are added.

## Round 30 (2027-01-01): Anders Pihl's parents, Karin's birthplace

- Anders Hansson Pihl I500599: parents FOUND in Voxna A I/2 (C0032427) p. 157 -> p. 69 (S501018, S501019): day labourer Hans Jansson
  b. 1758 Voxna and Märta Olofsdotter b. about 1759 (Ore beside her), Öfverbo. Siblings Johannes 1790, Greta 1794, Anna 1796-1797,
  Anna 1798, Hans Apr 1801, Christopher 1804. NOT added yet: ask. All of 1783 in Voxna C/1 read, no birth: try Ore. Another unmarried
  Anders Hansson b. 1780 Ore in the same book is a different man.
- Karin I500330 and Britta I500352 Valkoinen: N. Åskogsberg, not Rosastorp, when they were born (S500571). Places not changed: ask.
- Holm (SE/HLA/1010074): births start 1748, deaths and household books 1803, so Sven Olofsson 1737 and Erik Mattsson 1730 cannot be
  checked there. Johan Eriksson I500765 (b. 1630, father b. 1618): nothing for or against; Liden C/1 Jan-June 1719 unread.
- Live counts: persons 4342, events 14310, sources 1021, citations 7066, media 2146. Backup `wedin.db.before-night-30`.

## Round 29 (2027-01-01): Anders Pihl's death

I500599 Anders (Hansson Pihl in the books; the tree still has no surname) d. 30 June 1875 Frisbo, aged 92 (S501016, S501017). Born 1783
in Voxna says every household book, never a day. Voxna C/1 (C0032443) img 78-79, 1782 to Jan 1783: no Anders with a father Hans,
partly illegible. Unread: the rest of 1783, and Voxna household books for a Hans. Live counts after: persons 4342, events 14310,
sources 1017, citations 7058, media 2139. Backup `wedin.db.before-night-29`.

## Journey through time (2027-01-01, on `main`)

The years run **backwards** from the person's birth, and every light lies **on** the map at its birthplace. Height as time was tried
three ways and dropped: Jens read it as dots under the surface, then as dots in the air. `src/lib/journeyTree.ts` is the other shape (Settings, `treemapper-journey-tree`).

three.js page at `/wedin/journey`. `lib/journey.ts` (data, living people lose name and id), `src/lib/journeyScene.ts` (pure geometry and
the clock that stops at chapters), `src/lib/journeyStage.ts` (three.js), `src/pages/JourneyPage.tsx`. Eight chapters, in Swedish, in
`trees/wedin.journey.json`: git-ignored, so back it up with the database. Screenshots need a real GPU flag in Playwright
(`--use-angle=metal`). Ideas left: sound, editing chapters in the app, video export. An impossible parent age it showed:
Erik Björnsson b. 1618, father of Johan Eriksson b. 1630. (The parents of Sven Olofsson b. 1737 and Erik Mattsson b. 1730 are only
"between 1600 and 1699" in the tree; the page took that for 1600 until `tooWide` in `lib/journey.ts`.)

## Birthplace map (2026-12-31)

Sixth tab on the tree page, `?view=map`, `&only=line` for the direct line. `lib/geocode.ts` finds a birthplace in a list
that ships with the app (`scripts/build-gazetteer.ts` rebuilds it from GeoNames SE.txt + cities15000.txt): the parish anchors,
the village is sought within 40 km, and a toss-up is reported as ambiguous, never guessed. In wedin.db 3137 of 3493 written
birthplaces are placed, 762 people have none. Not placed: mostly bare "Sverige", names several parishes share (Tuna, Nora,
Flistad, "Ulvvik 1") and small places in Norway and Finland, whose GeoNames files (30 MB) were left out.
`lib/birthplaces.ts` also gives each person a branch: ancestors as in the charts, others by the ancestor they descend from;
about half the tree married in or is not linked, and is grey. Client: `src/lib/mapView.ts` (arithmetic), `baseMap.ts` (canvas).

## Direct line view (2026-12-31)

Since 2027-01-01 a Chart / Tree switch (`useLineTreePreference`, `treemapper-line-tree`) draws it with the journey's scene:
`src/lib/lineTree.ts` shapes the page's own ancestors for `JourneyStage`, so living people keep their names here, unlike on the journey.

Fifth tab on the tree page, `?view=line`: every known father and mother, 16 generations and 455 people from I500003
(560 cards, as cousins married). `src/lib/lineLayout.ts` and `LineChart.tsx`; design in `docs/superpowers/specs/`.
`up=all` on `/api/tree/:id` stops at 30 generations. `getTree` now reads parents and dates a generation at a time: `events`
has no index on `owner_id`, so per-person subqueries scan the whole table (2.2 s before, 0.06 s after).

## Change history on the start page (2026-12-31)

`lib/history.ts` groups `audit_log` by local day; `/api/history`, `/history`.
100+ changes of one kind without a minute's pause count as one clean-up and are
not listed by person (the name search still finds them). The log has rows for
6-16 August and from 28 December 2026 only; nothing was changed in between.
Known: added facts are listed without their date and place, and the top menu
scrolls sideways on a phone on every page.

## Research-elsewhere links on the person page (2026-08-16)

A **Research elsewhere** section sits high on the person page (under the header,
above Photos) with four outline buttons that open a pre-filled search for the
person in a new tab: **Riksarkivet**, **FamilySearch**, **Geneanet**,
**Google**. All URL-building is a pure function, `src/lib/researchLinks.ts`
(`researchLinks(subject) → { id, label, url }[]`), unit-tested in
`researchLinks.test.ts`; `src/components/ResearchLinks.tsx` renders it and
`PersonPage.tsx` passes `givenName / surname / birthYear / birthPlace`. e2e cover
in `e2e/research-links.spec.ts`.

Schemes, verified against the live sites 2026-08 (browser extension was down, so
Riksarkivet was checked by fetching candidate URLs, not by a live search — worth
a real click-through if they ever look wrong):
- **FamilySearch** — full deep link, separate fields: `www.familysearch.org/
  search/record/results?q.givenName=&q.surname=&q.birthLikeDate.from/.to=&q.birthLikePlace=`.
- **Geneanet** — individuals search `en.geneanet.org/fonds/individus/?go=1&
  prenom=<given>&nom=<surname>` (+ `type_periode=between&from=&to=<year>` when a
  birth year is known); `en.` so it opens in English.
- **Riksarkivet** — free-text search `sok.riksarkivet.se/fritext?Sokord=<name>`
  (the path/param the endpoint accepted; it's the searchable surface the
  husförhörslängder sit behind — a name alone can't deep-link a volume).
- **Google** — `google.com/search?q=<name place year>`.

_ArkivDigital was in the first cut but pulled 2026-08-16 (no public pre-fillable
search — its app is behind login) and replaced with Geneanet._

Decisions: searches use the **maiden `surname`, never `marriedName`** (records
index people under their birth name); site names are proper nouns, not
translated — only the heading (`person.researchElsewhere`) and the sr-only
`person.opensNewTab` are in the dictionaries. Plain `<a>` links, nothing sent
until clicked (matters for the living people in the tree). To add a site: one
builder function + one row in `researchLinks()`.

## Reading Riksarkivet's scans (2026-12-28)

- Birth books (C series) answer 403 to scripts but open in an ordinary Chrome
  window at `https://sok.riksarkivet.se/bildvisning/<volume>_<5-digit image>`.
  Do not script around the block.
- The viewer zooms from the address: append `?z=1#?cv=<image-1>&xywh=x,y,w,h`.
  Changing only the part after `#` does not reload, hence the dummy `?z=`.
- Series codes differ by parish (`C/3` here, `C I/4` there). Look a volume up
  before concluding that it is missing.
- An age at death in years, months and days gives a birth date to test. It found
  a date with day and month swapped, which the birth book then confirmed.
- When a page is used, transcribe it into the source's `transcription` field
  (`[?]` marks a doubtful reading) and attach the screenshot to the person.

## Consistency errors (2026-12-29)

Down from 167 errors to 54 outstanding (five more are dismissed with a note).

- 30 were false: the detector read `BET 1700 AND 1799` as 1700. It now compares
  the nearest ends of the spans (`birthSpan` / `deathSpan` in `lib/issues.ts`);
  plain dates keep their old fingerprints.
- Century slips corrected: I500763 (christened 1695), I502650 (baptised 1770),
  I503592 Selma Berglund (born 1868, S500545) and I501279 Anna Lovisa Ullström
  (died 1959, S500546).
- Dates copied from another event or person removed from I500712, I500979,
  I501873, I500777, I500365, I502376 and I502680.
- Merged: I500951 into I504669 (Salomon Melin, unlinked from F500246); I501054
  and I501056 into I503258 (Brita Lisa Werme); I501376 into I504002 (Ulrika
  Hedblom, still with two birthplaces and residences after her death).

Settled: Brita Lisa Werme I503258 was born in wedlock on 20 Nov 1816 (S500549).
The clerk wrote her mother as "Torngren", aged 32; the 1821 entry for Greta
(S500550) has the same wife as Brita Fernlund, 37. The father-only family F500760
is now empty and can stay. Kajsa Brita Persdotter I501289 (died 1941) and Ruben
Ullström I501280 (died 1992) dated from the grave register (S500547, S500548).

Merged I502808 into I501055 (Greta Werme). Removed stray facts belonging to
namesakes or parents: I500122 (the 1878-1882 entry is about a sister Maria, born
29 Apr and died 16 Sep 1882, who is not in the tree), I504064, I503192, I504505,
I504435, I501304, and the death 1683 of I501576 (married 1701, eight children).

Unlinked from impossible parents, so they now have none: I503391 (born
Värmland), I501950 (born Skåne), I504533, I503918-I503921 (Grundel), I500366 and
I502755. Five Valkoinen children recorded under both Olof I500347 (F500090) and
his parents (F500547) were merged and kept under F500090.

Lidman sisters settled from the books (S500551-S500555): I503941 is Carolina
*Lovisa*, born 1841 (nothing known after her birth); I503947 Carolina Gustafva
lived nine days in 1854; I503944 is *Christina* Gustafva, born 16 May 1855, and
all the 1881-1911 homes are hers. She married Johan Olof Granstedt
(I504890) on 23 Oct 1877; he and two children, I504891 and I504892, were added
from the same page (F501164). Olof I500347 died 17 May 1806 aged 77 (S500556),
so born about 1729. His son I502190 married Annica Hansdotter (I504893,
F501165) on 26 Sep 1779 (S500557); the book does not name the groom's parents.
Their seven children (I504894-I504900) were added from the birth, death and
household books (S500558-S500569). Johan has only the year 1779: no baptism was
seen in the 1779-80 pages. The births of 1790-92, most of 1793-94 and after early
1798 were not read, and the adult children's deaths were not looked for.

Britta Nilsdotter I500376 was attached to the wrong family (backup
`wedin.db.before-britta`). The 1792 birth book makes her the child of Nils Persson
(I504925) and Karin Arvidsdotter (I504926, F501172) in Bastvalen, not of Nils
Olofson in Rosastorp, who died in 1787. Those three are now an island. Catrina
I500364 does belong to Rosastorp: her mother is her husband's "svarmor" in 1811-15
(S500630). Her birth is now just 1786, because the 1 March 1786 baptism is a Karin
in Mellmark (S500633). Sources S500626-S500633.

Olof Persson Sikainen I502176 lost his 1744 marriage (backup
`wedin.db.before-olof`): it probably belongs to another Olof Persson in Ostmark
village (S500634-S500636). His 1726 death is only from Geni. The book that would
prove it, Fryksande C I/1 1707-1732 (C0037196), needs a Riksarkivet login; it would
also settle whether his sisters Anna I502174 and Annika I504363, both born
13 Feb 1715, are one person or twins.

Nordin, 2026-12-29 (backup `wedin.db.before-nordin`, sources S500645-S500651,
errors 1 -> 0): Johan Erik Nordin I504787 was born out of wedlock on 9 Jan 1821 to
the widow Stina Hansdotter I504802 (Natra C/1, image 71), father unknown; now in his
own family F501177. That he is the Erik Nordin of Hemso is probable, not proven: no
move after Norrtjarn is found. Nils Pehrsson I504801 was the son of the widow Anna
Pehrsdotter in Skule (new, I504928), not of the Resele couple F501142; his father's
full name is unknown. Three more children added, I504929-I504931.

Still needs research: Nils Pehrsson's father, and Erik Nordin between 1834 and 1840.

Undated deaths, 2026-12-29 (backup `wedin.db.before-forss`, sources
S500652-S500653): 702 people had a bare "dead: Y" from the import. That says
"dead, date unknown", so `death-without-date` is now `info`, not `warning`.
Fixed: four empty death entries beside a dated one, three dates found in the
tree's own text, and Ellen Rode (I500144, I503117), whose "death" read "Aktiv
2013". Jon Larsson Forss I500597 was in the tree three times, his wife I500598
three times and daughter Brita I500098 twice; all merged. The death book
(C0030536 image 184) gives him other parents (F501179), birth 4 Jun 1810, death
on the night of 24-25 Dec 1860 and a second wife I504934 (F501180).
Follow-up (backup `wedin.db.before-forsman-nyberg`, sources S500654-S500658): Lars
I500601 is Jon's son after all (b. 18 Mar 1840, d. 30 Mar 1840); Lars Olof I504935
(b. 10 Jun 1843) added; the unconnected old parents I500600/I503568 and F500838
deleted. The Forsman (F500405) and Nyberg (F500609) families, imported twice, are
merged. Possible duplicates 307 -> 291. About 65 family pairs still look imported
twice; some are false (F500115/F500547 was separated on purpose). Not found: Stina
Johansdotter I503413 (alive 1872, Mo) and Eric Hansson Backvall I502603 (alive
~1870, Hassela).

Voxna, 2026-12-29 (backup `wedin.db.before-voxna`, sources S500659-S500672, 48
duplicate people removed, possible duplicates 291 -> 245, which is 126 distinct pairs
since most are reported from both sides). F500637 folded into F500142, F500616 into
F500075, F500457 into F500256; also the Per Erik Nyberg (F500053), Warja (F500592) and
Westberg (F500901) couples, and F500611's four children into F500609.
- Read each date against a second record. Anna Greta I501757 looked like 1 Apr 1779;
  page order and her age in the 1862 death book both give 7 Apr.
- Maria I501755 was four records. Her death, 19 Oct 1860, is unconfirmed: not in Voxna's
  book. The Asby burial of 1 Apr 1837 was an unmarried maid of 59 and is removed.
- The wedding of Abraham I500547 was 11 Oct 1767, not April.
- Not duplicates: I502396/I502397 and I503569/I503570 are husband and wife.

Seven branches, 2026-12-29 (backup `wedin.db.before-branches`, 75 duplicate people
removed, persons 4379 -> 4304, possible duplicates 245 -> 121): branches imported twice,
with their twice-entered parents, plus Ellen Naslund, Ellen Rode and the parents of
I500989. Where two copies disagreed both values were kept, so some people now show two
dates, places or sets of parents.

Church books, 2026-12-29 (backup `wedin.db.before-churchbooks`, sources S500673-S500693,
30 duplicate people removed, persons 4304 -> 4274, possible duplicates 121 -> 74). Written
to the tree; the first id is not always the survivor:
- Nils Erik Naslund I502333=I504658: b. 3 Nov 1874, illegitimate son of Stina Erika
  Strandberg I501381 (Timra C/3, A0003852 img 59). F500565 are his grandparents.
- Anders Ericsson I501363=I501366: mother Cajsa, so F500364, as are Ingrid 1767 and
  Lars 1779 (Flistad C/3, C0050145 img 57, 50, 60).
- Hans Hansson I500516=I502661: 8 Apr 1700 - 5 Apr 1782; Anna Hansdotter
  I500517=I502662: 19 Mar 1718 - 27 Nov 1797 (Ore C0013519 img 58, C0013525 img 18, 42).
- Thomsdotter sisters: Lisa, Christina and Anna belong to F500132, not F500476. Indirect
  evidence only: no book names their parents. Christina d. 24 Mar 1794, wife of Henrik
  Jansson; Anna d. 18 Nov 1809, 74, Homna (Voxna C0032443 img 165, C0032444 img 156).
- Anders Johansson I500293/294/297/I502464: d. 21 Oct 1781 (C0032443 img 153).
- Daniel Werme I501946=I502849: b. 16 Oct 1762 (Enanger C0030703 img 48).
- Hans Olofsson I503677=I503960: d. 29 Mar 1837 (Skelleftea C0034392 img 56).
- Margareta Svensdotter I500739=I500877: b. 1 Aug 1749 (Holm C0032930 img 9).
- Jon Eriksson I502083=I502675: d. 28 Dec 1816 (Liden C0033115 img 207).
- Olof Jonsson I501996=I502452=I503283: b. 17 Apr 1721, mother Sara Svensdotter, d. 27
  Aug 1786 (Liden C0033114 img 59, 122). 4 Aug 1774 (img 114) is Olof Pehrsson.
- Johan Ludvig Grundel I503914=I503915: b. 5 Jun 1809 (Forshem 00192782 img 29).
- Johanna Lovisa Creutzer I501927=I501928 and her stillborn twin I501926=I501929: 8 Jun
  1845 (Torso C0052941 img 52). Her death (19 Jul or 17 Aug 1902) needs a login.
- Karin Eriksdotter is two sisters: b. 6 Feb 1708 (bapt. 9), d. 1715, I503371=I503379;
  b. 8 Nov 1718, d. 1793, I503374=I503378=I503380 (Odensvi C0028382 img 92, 123).
  I503377 mixed them (1708 birth, 1793 death) and went into the 1718 sister.
- Survivors that differ from the first id: I502849 (Daniel Werme), I502464 (Anders).
- Follow-up (backup `wedin.db.before-jan-jansson`, persons 4274 -> 4267): Anna's husband Jan
  Jansson I500289 was three records and four children were doubled; all in F500077 now. Jan
  keeps two birth dates (24 / 28 Jun 1729). Britta Sikainen I503010 keeps an undated death;
  8 Oct 1760 was Brita Thomsdotter's I501071.
- Doubled siblings (backup `wedin.db.before-siblings`, persons 4267 -> 4244) merged in F500203,
  F500446, F500433, F500425, F500623, F500229 and F500189. Mikael, Gregor, Susanna and Simon
  Gropp keep two birth years each.
- Church-book check (backup `wedin.db.before-hellberg-werme`, sources S500694-S500697,
  persons 4244 -> 4242): Anna Werme I502431 into I501637; Carl Reinhold Hellberg I502574
  into I500826. His birth date stays uncertain (1 May 1813 from the age at death, Jan 1812
  in the household book) and no baptism was found in Hedemora, Norrbarke, Soderbarke or
  Norberg. Only the pages around late Jan 1812 and 1 May 1813 were read there, not the
  whole years. Sven Nilsson I500878 (Holm) unlinked from F500427:
  8 Dec 1639 is another Sven, baptised at Lot, Ostergotland. F500427 is now an unconnected
  family of six, left in the tree on purpose.
- "Alive but too old" (backup `wedin.db.before-too-old`): 624 people born 1904 or earlier got
  an undated death (`DEAT Y`), by age alone, not from a record.
- The last four, born 1914-1915 (backup `wedin.db.before-karin-sundberg`, sources
  S500698-S500705, mostly dellenportalen.se): Karin Sundberg I500324 d. 5 Apr 2007, new
  husband Johan Einar Berglund I504936 (F501181). Hildegard I500043, Tore Sjogren I502520 and
  Gurli I502186 have undated deaths, inferred because Sweden's oldest living person was born
  later. I502792 Per Daniel Hammarstedt's birth corrected from his wedding day to 27 Mar 1916
  (backup `wedin.db.before-per-daniel`).
- Left over: F500490 and F500678
  (Werme) are probably one couple. Grundel keeps two deaths (before 1820 / 20 Jul 1859),
  Hans Olofsson two birthplaces. Christina Thomsdotter's husband Henrik Jansson I502002
  is not linked to her.

Raisainen, 2026-12-29 (backup `wedin.db.before-raisainen`, sources S500637-S500638,
errors 15 -> 12): Ole I504869, Elin I504870 and Kari I504871 moved from F501161 to a
new second marriage of Jens I504865, F501173 with Catrine Lofhougen I504927. Grue
church book 1712-1748 (Digitalarkivet source 9149, open without login) proves only
that Jens had a living, unnamed wife on 22 May 1712; Catrine's name and the marriage
about 1700 come from member trees (FamilySearch), and some trees keep Margareta alive
until 1712. FamilySearch also lists a son Jens b. 1705, not added.

Mineur / de Fala, 2026-12-29 (backup `wedin.db.before-mineur`, sources
S500639-S500640, errors 12 -> 4). F500432 had two generations in one marriage; it is
now Collin Jacques de Fala I501627 and Johanna Mineur I501567, and the founder Jacques
de Fala I501625 (d. 1625) has his own family F501174. Merged: I501626 into I501625,
I504129 into Jacques Mineur I501541. Anthoine I501563 moved to the second wife Anna
Joransdotter (F500417), probable only. Gunnilbo C/1 (A0011658) images 76 and 78 show
the burials of "Phalanders moder" 1672 and "Jacob Phallan" 1673. Open:
- The rival wife Malin Broms comes from a member tree and is unproven.

De Fala marriages, Ohrman, Holm and Torsaker, 2026-12-29 (backup
`wedin.db.before-falaohrman`, sources S500641-S500644, errors 4 -> 1):
- Fellingsbro C/1 (C0000217) image 76 has "Jacob Jacobss. och Johana Antonij dotter",
  February 1645, day read as 16 (a Sunday; first digit faint). Norrkoping S:t Olai C I/1
  (C0017418) image 43 has Jakob I501629 marrying Ingial Matzdotter 17 June 1653, father as
  guarantor. She is the existing I502401 Ingegerd, so no new wife was added. Jakob is now
  b. ABT 1630 in F501175 with only his father I501627; his mother is unknown.
- Nameless Ohrman daughter I501833 deleted (not in Ore's 1716 births, father d. 1700);
  duplicate Barbro I503843 merged into I501128.
- Karin Olofsdotter I500886 has no known parents. Her former "mother" Karin Larsdotter
  I502628 is probably her granddaughter through Lars Nilsson I502629 (member tree only;
  Holm's books start in 1748).
- Erik Jonsson I502007 and Cecilia I502008 were executed 1 June 1675 (Torsaker). His false
  birth is gone. Elin I501248's parents are doubtful; she is not among the 1718 deaths.
- The issues page has no errors left (2026-12-29); only warnings remain.
- Volume ids without the search page: data.riksarkivet.se/api/records?text=<parish> gives
  the archive code, and the OAI-PMH record for that code lists every volume's viewer id.

Night of 2026-12-29 (backups `wedin.db.before-valkoinen-deaths` and
`wedin.db.before-night-1` to `-4`, sources S500570-S500599, errors 54 -> 44). Deaths:
Annica Hansdotter 1815, Hindrik 1814, Johan 3 Jan 1847; Hans moved to Norway in
1828 and Britta in 1808; Olof I504897 not found. Ostmark has no death book
1811-1821. Birth dates corrected from the books: I503603, I502958, I502373,
I500239, I501520 and I501328, I504794.

The owner approved the four groups on 2026-12-29 (backup
`wedin.db.before-four-groups`, errors 44 -> 19):
- Merged: I504517 into I502488, I504519 into I502492, I501520 into I501328,
  I503603 into I503725, I502959 and I503284 into I502958, I502894 into I501179.
- Moved: I502995-I502997 to their mother Johanna I502988 (F501166); I502895 and
  I502896 to I502972 (F500697); I501907 and I501908 to the new second wife
  Kerstin Ersdotter I504901 (F501167); I501230 to the new Eric Ersson I504902 and
  Cajsa Hansdotter I504903 (F501168); I504695 to her mother only (F501169).
- Split: Anna Josefina Soderlund I504904 has the 1900 home and 1908 marriage that
  were on I503153. Eight facts belonging to others were removed.

Left by those merges, for the owner to settle:
- The Forsman family had been entered three times. Both extra copies are merged into
  I501327, I501328 and F500358 with ten children (approved 2026-12-29, backups
  `wedin.db.before-forsman` and `-3`). Births settled from the books the same day
  (S500600-S500606, backup `wedin.db.before-forsman-births`).
  I501334 renamed Axel Petrus and I501333 Anna Olivia's birthplace moved from Byske
  to Sandön on the owner's yes (S500607, backup `wedin.db.before-axel-anna`).
  Hilma I501331 is not in Nora's 1868 birth book; her place rests
  on the household book. Karl Georg I501329 was baptised Carl Theodor [?].
- I502958 has two sets of parents: Jon Olofsson twice (I502451, I503273) and two
  mothers (I500889, I501617). The 1712 book names only the father.
- Differing dates kept side by side: I503725 born 11 (book) or 16 Mar 1787;
  I502958 born 17 Dec (book) or 4 Apr 1712, died 30 Sep or 30 Dec 1787; I501179
  born 3 or 13 Apr 1825, died 1895 or 26 Jan 1898.
- I502894 had been entered as her own son's wife. F500685 now has no wife and only
  Franz I502897, probably Anders Olof's brother Frans Erik I501374.
- F501071 (infant I501130 and a nameless wife I504518) and F500336 have no children.

- The two Gretas are split (approved 2026-12-29, backup `wedin.db.before-gretas`,
  S500608-S500613, errors 19 -> 18): I503746 is Greta *Lisa*, died 29 Mar 1819 aged
  1 year 19 days; her sister Greta Stina I504905, born 29 May 1819, married Östen
  Andersson I504906 in 1843 (F501170).
- Anders Valkoinen and the Holmselet and Klutmark families (approved 2026-12-29,
  backup `wedin.db.before-anders-greta-kin`, S500614-S500625, errors 18 -> 17):
  I502594 is merged into I502197, born 17 Nov 1771, died in Närke 1810, son of
  I500347 and I500348. The 1845 death was another Anders Olsson, of Svenskkärn
  (wife Marit Ersdotter). Added: his wife Gertrud Nilsdotter I504907 and four
  children (F501171); Greta Stina's death 30 Mar 1876 and Östen's 21 Jan 1878; their
  eight children I504912-I504919; five Klutmark sisters I504920-I504924. Anna Maria
  I504920 was born before the marriage, so Lars may not be her father (noted on her).
  Not added: three sons-in-law (Jonas Nilsson Marklund, Per Anton Renlund, Johan
  Anton Zakrisson) and the grandchildren, all in S500620 and the 1881-90 book
  (C0034364, images 54-55). Lisa Cajsa's birth day differs between the books.

Residences just outside a life are often the household book's period, not an
error; those are dismissed with a note, not deleted.

Where to look: `sok.riksarkivet.se` search now has a captcha, but its image
viewer opens without one and `scan.py`'s OAI catalogue (`oai-pmh.riksarkivet.se`)
turns a reference code into a volume id. Volumes under 110 years old need a
login. SvenskaGravar.se covers Säbrå and gives dates for later deaths.

## Night review of the remaining issues (2026-12-30)

Approved and applied the same day (backup `backups/wedin.db.before-night-review`):
the four church-book fixes below, seven doubled families and three grandchildren
merged. 4243 -> 4198 persons, 945 -> 931 families, sources S500706-S500712 with
transcriptions and page pictures. I501354 was renamed from Maria Eriksdotter to Anna
Maria Arvidsdotter. Merging kept one event per date and left real conflicts in place.

Applied afterwards (backup `backups/wedin.db.before-werme-lund`, 4198 -> 4196 persons):
Cathrina Werme I502761 merged into Karin I502760; Sofia Jacobsdotter I503765 merged
into Sophia I503599; Johan August Lund I501346 unlinked from Peter Eriksson's family
F500362 (he stays Beata's husband, F500361, parents unknown); the Bromö residence
1856-62 and its household citation moved from Peter I501353 to Petter I501428.

Then 31 groups of duplicates merged (backup `backups/wedin.db.before-31-duplicates`,
4196 -> 4164 persons, 931 -> 926 families): one record per person, one event per date.
Anna Elisabet Werme I502807 is now only under Erik Werme + Lisa Lindberg; the nameless
husbands I501242/I501246 of Lisa Jönsdotter I500761 were folded into Jöns Mårtensson
I500760. Afterwards (backup `wedin.db.before-lisbetha-irma`, 4161 persons) the third,
I501244, went the same way, and Lisbetha I501243 into I501834 and I500475 into I500042
(one person, confirmed by Jens). Sources S500713-S500715:
Sophia I503599 baptised 25 May 1784, birth day unreadable (28 May removed); Petter
I501428 born 27 May 1786 in Karlskoga, died 18 Nov 1861 (the household record's 24 May
and 10 Nov are wrong), parents Eric Ersson I504937 and Annika Pehrsdotter I504938 added.

Left apart: Anders Hansson I501135/I503842 (same birth 24 Mar 1737, deaths in Grebbestad
Dec 1807 and Ore Mar 1807).

Still open: Jonas Werme I502762 fits no fifth child; Sara Catarina Berg born 1726 or
1727; Jonas Westerstrom (since settled, below); Svea Maria I500182 (3 Apr 1889) and
I504103 (31 July 1889) are probably one. F500715 is an empty family left under Per
Persson Mellberg.

Then eight corrections from the birth books (backup `backups/wedin.db.before-eight-fixes`,
4161 -> 4163 persons, 925 -> 928 families, sources S500716-S500724 with transcriptions
and pictures):
- Nils Einar Winlöf I501039 is Gerda Kristina's (I501038) son, no father named.
- Oskar Albin Hugo I500197 merged into I500163; Svea Maria I500182 into I504103 (born
  31 July 1889); nameless I500180 into I500176, and the then empty F500059 deleted.
- Jonas Westerström I501166 born 1 June 1751 at Västanån, Älvkarleby, not Ljusdal.
- Karl Johan I501505 and Frans Ludvig Samuelsson I501504 (born 1868) are brothers;
  new parents I504939 + I504940 (her birth, abt 1840, comes from her stated ages).
- Jonas, Lars and Erik I500472-I500474 belong to the works shoemaker Erich Jonsson
  I504941 at Långvind, not Eric Enlund. Two mothers: Karin Pädersdotter I504942 (1743)
  and Margeta Larsdotter I504943 (1747, 1749). That it is one and the same Erich with
  two wives is likely, not proven.
- Daniel Olofsson I503728 and Johan Johansson I501857 unlinked from impossible parents.
  Daniel's real ones, Olof Svensson I504944 + Elisabet Jacobsdotter I504945 of Fantbo,
  come from Skinnskatteberg C/4 image 34 (S500725; backup `before-daniel-parents`);
  he had been given a Skellefteå couple of the same names. Johan's are not looked up.
- The undated Gustaf Larsson I504105 merged into I504101 (backup `before-gustaf-larsson`).

Still open: Jon Jonsson I503600 was not born in 1752; his parents F500859 fit, but
Arnäs has a gap in births from June 1782 to Feb 1786. I501223's parents need a login
(Harmånger C I/10).

Then six of the remaining "parents too young" children (backup
`backups/wedin.db.before-young-parents`, 4164 -> 4168 persons, 928 -> 932 families,
sources S500726-S500733):
- Sigfrid Nikolaus Nyberg I504461 merged into I502069: born 1899, not 1889.
- Vilhelmina Amanda I502019 born 1844, Wilhelm Wassberg I502016 born 1820 (parents
  I504946 + I504947 added); Christina Mathilda I502018 has no named father.
- Lars Pehrsson I503412 born 1804. Martha, Jacob, Brita and Katharina (I503825-I503827,
  I503690) are Olof Jacobsson's (I504948); for Brita and Katharina that is inferred.
- Nils Olofsson I503817 belongs to an Ekshärad couple, I504949 + I504950.

What is left cannot be checked in birth books: seven people born 1600-1645, Jan Jansson
I500988 (Knista's start in 1769), Ingrid Karlsdotter I502928 (no birthplace). Mikael and
Gregorius Gropp (I501992, I501986) each carry a second, later birth year that would fit.

Then the "parent too old" list (backup `backups/wedin.db.before-old-parents`, 4168 -> 4169
persons, 932 -> 934 families, sources S500734-S500738):
- Gustaf Elof Ossian Hammarstedt I502391 is Selma Matilda's (I502389) son, no named father.
- Gudmund Wiklander I501283 is the son of Hans Wiklander I504951 and, by inference (age,
  godmother, her married name), Anna Catharina I504595 -- not of her parents.
- Sara Kindberg I502182 born 22 Feb 1791; Erik Olof Källman I501891 born 7 Sep 1856.
- Fathers of about 66 confirmed in the books, so these warnings are real but harmless:
  Lars Kindberg, Erik Källman, Lars Hultberg.
- The check itself was wrong for ranges: it now uses the latest birth year the date allows,
  which cleared four warnings about "BET 1600 AND 1699" parents.
The three confirmed fathers are dismissed with a note naming the book. The e2e tests about
problems no longer lean on real errors: `e2e/fixtures.ts` adds invented people (I9900xx) to
the `.e2e/` copy, because nine tests broke once the real ones had been cleaned up.

Still open: Olof Nilsson I503511 (1704, mother would be 57), Pehr Berglund I503594 (father's
1752 is wrong), Lars Helmer Persson I504633 (no parish), Carl Ludvig Bertling I503891 (Norway).

**Siblings too close and married too young** (backup `before-siblings-married`, sources
S500739-S500748): Kerstin Eriksdotter I501689 born 7 Jan 1745, Anna Fernlund I502438 24 Nov 1789;
Margreta/Karin I502607/I502608 (now Ersdotter) and Olof/Matts Hansson I502273/I502274 are twins.
Nils Persson I503880 moved to new parents I504952 + I504953 (Tysslinge). Elna Westman I500167 is
1909 and Hertha I501446 "AFT 1911", both from household book AIIa:5 p. 1526; the birth entries were
not found. Anders Persson I501713 and Lars Valkoinen I502194 were unlinked and have no parents.
Impossible dates removed, old values kept in notes: births of Susanna Gropp I501991 and Anders
I501897, marriages F500276 and F500647. Erik Källman I501420 had two wives called Anna Larsdotter:
I501900 (1796-1840) and I501421 (born about 1818). Do not merge them.
Four sibling warnings remain: Gropp (Danzig/Wunsiedel), Creutzer (Norway), Beck/Vaill (Illinois),
and one pair only the family can settle. F500647's marriage needs Gnarp E I/4 (login).

**More than one birth date (2026-12-30).** All 45 cleared; 15 people settled in church books (S500749-S500765,
screenshots 731-737, 739-745, 747-749). Backup `backups/wedin.db.before-multiple-births`. What is not obvious from the data:
- Erik Olof Nyberg was two brothers: I504691 is the one born 1865, I504954 the one who died aged 6 in 1858.
- Catharina I500295 moved from Anna Thomsdotter (F500077) to the first wife I504357 (F501023), because the
  father's death entry gives 7 children with the first wife and 10 with Anna. Six of the first wife's seven
  children are still missing from the tree.
- No book found, so judgement calls with the other value in the person's note: the Gropps I501992, I501986,
  I502745 and I502743; I502476, I502477, I500777, I501975, I500879.
- Mikael Gropp I501992 (1645) now gives a new "parents too young" warning: his mother Susanna I502743 is down as
  born 1630, and the parents' marriage as about 1646. Her burial entry supports 1630, so his 1645 is
  the doubtful one.
- Lead: Indal A I/9 gives the Nyberg marriage as 22 June 1852, the tree 20 June.

**More than one death date (2026-12-30).** 16 of 19 cleared (S500766-S500770, screenshots 750, 752-756).
Backup `backups/wedin.db.before-multiple-deaths`. What is not obvious from the data:
- Three left open on purpose: Karin Jonsdotter I500779 (about 1710 or 1737; no Holm book found before 1748),
  Elisabet Valkoinen I502200 (1761 or 1772; not seen in Fryksände F I/1, images 28-30 and 49-50) and Johanna
  Creutzer I501927 (1902; not in Halmstad F I/3 for August, Steninge C I/6 `00138205` needs a login).
- Dora Wicklund I504402 rests on the FamilySearch tree, Johan Ludvig Grundel I503914 on logic (a master tailor
  did not die before 1820). No Filipstad town death book for 1859 was found.
- Hindrik Werme I502398's death entry of 1745 is a life story: it gave his parents, his birth year and a second
  wife. It counts 4 children with the first wife and 6 with the second; six more were added
  afterwards, see the next section.
- Hedblom I501368 is Frans Olof in Norrbo A I/11 (pages 126 and 334); the tree had Jonas Olof.
- Sara Catarina Berg I502400 got her parents, I504955 and I504956 (backup `wedin.db.before-berg-parents`).

**Hindrik Werme's children and the last "parents too young" (2026-12-30).** Sources S500771-S500783,
screenshots 759, 765-770, 772-776, 778. Backup `backups/wedin.db.before-hindrik-children`. 346 -> 345 warnings.
- Six children added, I504960-I504965. Enånger C/2 was read for October 1714 - March 1745; two sons and a daughter
  of the second marriage are not there. Päder I504962 is uncertain: the book calls his mother Karin Jonsdotter.
  Another Hindrich Werme in the same book is Hindrich Olofsson, married to Karin Michelsdotter.
- Eric Anders Werme I501945 is back to 19 February 1717, from the birth book; 1716 came from his death entry.
- Karl Jonsson Dresk I502926 and his wife I502927 are "before 1692", an estimate: he was a godparent in 1706.
- The baptism of 20 May 1666 belonged to Gert Gropp, not Mikael. Susanna I502743 is called the widow of *Simon*
  Gropp in 1680; Simon was probably her son.
- The 12 left have no book that settles them. Gunnilbo starts in 1660, no Knista book was found for 1704-1709, and
  Nils Olofsson I502545 (1813, probably 1833) is not in Timrå in December 1833.

**Births without a date**, 2026-12-30 (backup `wedin.db.before-undated-births`, sources S500784-S500796, 38
pictures, screenshots 779-801). 59 -> 45 `birth-without-date`, 345 -> 331 warnings. Ten got a date, four were duplicates.
- Dated: I500495, I500496, I500839, I502324-I502326, I503232 (obituary), I503484 (day 28-30 Nov is hard to read),
  I504294, and I504642 (year only: the month is lost in the page edge).
- Merged: I500840 into I503340, I503983 into I501178, I504099 into I501669, I504100 into I501671.
- Added Anna Strandberg I504966, born and died 1 Nov 1834. Anna Johansdotter I502459 is 26 Aug 1739, very likely;
  the Knista book does not name the mother.
- Ulrika Grundel I503482 is not among the seven children of I503480/I502425 born 1827-1840 in Torsö (C0052940,
  C0052941). She may be the mother entered twice, or Georg Wilhelm Grundel's Ulrica, born 8 Jan 1836.
- Susanna Gropp I501991: the burial of 4 Jul 1742 (C0009123 img 57) is "Eric Stockhus hustru", 65, which would put
  her birth after her father's death. Not used.
- Isaac, Brita and Anders Jansson I502645-I502647 are not on the Knista pages read for 1738 to early 1741
  (C0002030); Voxna starts in 1759.
- Not looked up: I501997, I500438, I500439. The rest are placeholders, too early, or have nothing to search on.
- Riksarkivet's census search asks for a robot check; the page viewer does not. Hudiksvall birth entries give the
  household book page (`Hf. p.`), which is the quick way to a whole family.

**People without a birth entry**, 2026-12-30 (backup `wedin.db.before-births-261`, sources S500797-S500816, 67
pictures, screenshots 803-897). 261 -> 243 `missing-birth`, 330 -> 312 warnings.
- Births added to 17: I501354, I502084, I502555, I502556, I502803, I502804, I503927, I504117, I504118, I504275,
  I504889, I504939, I504953; year only for I501834, I502938 (baptism only), I503926 and I504952.
- I502632 is 11 Jan 1833 and I504940 16 Sep 1839. I502060 merged into I502059. Anders Winlöf I500953 died 28 May 1855.
- Ten burial dates moved out of the place text. I501542 "Midsommardagen 1692" is 24 June. I504851 was buried 14 Sep
  1712 but has a death of 11 Mar 1712: unresolved. I502938's death, 24 Apr 1737, is the burial date in the book.
- Anna Stina I501276 had the wrong parents, from an index hit for a girl in Ovansjö. Nianfors C/1 says Erik Ersson and
  Lisa Palm in Näcksjö. I501726 and I501727 were renamed to them, because there is no audited way to delete a person.
- Chersten I503818 and Marit I503820 (Nås) and the Foldereid children in the same family look wrongly linked.
- Hans Petter Wiklander I504951, born 7 May 1834 in Wike, Stigsjö (S500817 C/4 C0033529 img 37; S500818 household
  A I/6 C0033521 img 223). Parents added: Gudmund Ersson I504967 (13 Apr 1794 - 16 Jun 1863), Stina Brita Hansdotter
  I504968. Backup `wedin.db.before-wiklander-palm`.
- Not found: Eric Ersson I504902 (Häverö A I/7a and
  A I/8, not on the Västernäs pages read); the Nyland family I500675 (not in Indal A I/4). Karin Källman is not in Bjuråker C/3.
- About 69 have nothing to search on.
- 21 children from the same book pages added, I504969-I504989 (backup `wedin.db.before-book-children`, S500819 and
  S500820). Kajsa and Lisa I504988-I504989 are Johannes Olsson I502555's from before Catharina: own family F501199,
  mother unknown.
- Two Pehr and Stina couples were mixed up by a Smart Match (backup `wedin.db.before-tysslinge`). Tysslinge: Pehr Olsson
  I504952 and Stina Nilsdotter I504953, with I503881-I503884 moved to them. Stina is the daughter of I503875 and
  I503876, born 12 Apr 1761 in Vårberg (C/3 C0001435 img 13, S500821). Umeå: I503606 and Maja Stina I503607, who keep
  only Anna Maria I503597; Maja Stina's own birth and parents are unknown.

**Karl Petter Jonsson's parents** (2026-12-31, backup `before-karl-petter`, S500822-S500828). Hissjön had two boys
  called Carl Petter in Feb 1814. I503591 (b. 6 Feb) is the son of Jon Andersson I504990 and Johanna Johansdotter
  I504991, not of Jon Jonsson and Anna Maria Pehrsdotter (their boy was born on the 14th). Family F500851 is deleted;
  Anna Maria I503597 died a baby on 15 Dec 1793, so she was never Jan Jonsson's wife (his real wife is below). Maja Stina I503607 got
  her birth (1761, day not in the book), her marriage (9 Mar 1788) and parents I504992/I504993. Seven children from a
  Smart Match left Olof Mattsson's family F500260: Chersten I503818 and Marit I503820 (Nås, book not checked, no
  parents now) and five Hagans from Foldereid, Norway, now under Ole Hagan I504994, whose name is only inferred.
  **Added after that** (backup `before-pehr-olofsson`, S500829): Pehr Olofsson I503606's parents Olof Persson I504995
  and Anna Persdotter I504996 (F501203) and four children I504997-I505000 (F500856), years only.
  **Hissjön families entered** (backup `before-hissjon`, S500830-S500835; Umeå landsförsamling, SE/HLA/1010219):
  - Jon Andersson I504990: b. 19 Oct 1782 in Strömbäck, to Anders Jonsson I505001 and Margareta Israelsdotter I505002
    (F501204). **Likely, not proven**: a note on Jon says why, and the birth citation has quality 2.
  - Johanna Johansdotter I504991: 1785 from the household books. Not in the 1785 births of Umeå landsförsamling or
    Bygdeå (C/3 `C0034039`, images 28-33). Sons Johan I505003 (1810) and Anders I505004 (Mar 1812, day hard to read).
  - Jan Jonsson I503596's wife is Anna Maria Pehrsdotter I505005, b. 1793 (F501205), children I505006-I505010. She is
    NOT I503597, who died a baby in 1793; the duplicate list shows the pair, do not merge them.
  - Added 2026-12-31 (backup `before-night-1231`): Jan's four younger children I505011-I505014 and Jon's sisters
    I505015-I505017. The pair I503597/I505005 is dismissed. Still not entered: Jan's siblings (S500834). Jan's wife is
    probably Pehr Andersson and Greta Sophia Olofsdotter's daughter (A I/11b p. 759, `C0034488_00391`).

**Night of 2026-12-31: all issue categories gone through.** Backups, in order: `before-night-1231`, `before-spellings`,
`before-jernkrok`, `before-settled`, `before-hassela`, `before-westerstrom`, `before-strandberg`.

- *Spellings*: about 1,500 place names normalised, 27 names corrected, 10 repeated marriage facts deleted; 36 spelling
  pairs that are right as they stand dismissed. Dismissal notes are in Swedish.
- *Salomon Jernkrok I500499*: seven children (I500616, I502633-I502638) moved from his second wife Helena I500594 to
  his first, Carin Eriksdotter I503508 (d. 12 Dec 1868).
- *Dated from church books* (S500842-S500849): Jon Jonsson I503600 born 1782, not 1752; Andrette I500159 and Anders
  I500157 d. 1873; Samuel Strandberg I502319 d. 1851 (day unreadable); Inga Sophia Strandberg I502321 d. 16 Mar 1858,
  not 1857; Per Ersson I500266 and Sigrid I500267 alive in 1909.
- *Karl Johan Edvard Westerström I500118* d. 14 Jan 1908, only from "änka 1908-01-14" in his wife's death place. Not in
  Gällivare F/3 for Jan-Feb 1908; the Hassela and Bjuråker books for 1908 need a login.
- *Read without result*: Hassela F/2 deaths Jan 1868-1887 for Christina Hellberg I500156 and Eric Hansson I502603
  (1888-1894, images 105 on, unread); Timrå C/2 deaths 1842-1863 for Jon Strandberg I502314 and Anna Märta Persdotter
  I500678 (before 1842, and 1864 on, unread); Timrå births 1840-1845 for Nils Olofsson I502545; Sättna deaths 1761-1776
  for Magdalena Nilsdotter I500731.
- *Merged after the user's yes* (backup `before-kersti`): Sikainen I503011 into I504355, I503012 into I504356 (F500476).
- *Ålén, not Åhlen/Åhlin*: Karl Ålén I502694's four children (F500647, F500648) now carry his spelling.
- *Added* (backup `before-new-people`, S500842, S500843, S500850, S500851): Westerström daughters I505018 and I505019,
  birth months worked out from age at death; Lars Viktor Söder I505020 (F501206) with I505021-I505023; Jon Jonsson
  I503600's nine children I505024-I505032, births from Arnäs C/3 C0032643 (S500852-S500860, backup `before-arnas-births`). Lisa Stina
  I505024's entry calls the mother Ersdotter and its month is overwritten, so her date is approximate. In that book
  1810 starts at image 165, 1812 at 174, 1813 at 181, 1822 at 261, 1824 at 279, 1826 at 298, 1830 at about 345.
  Followed to 1872 (S500861-S500869, backup `before-stybbersmark-deaths`): deaths of I503600 (30 Nov 1855), I503601 (7 Feb 1871) and
  I505030 (11 May 1850), marriage of F500850 (1 Oct 1854). Pages: A I/7 C0032627 img 238; A I/8 C0032628 img 297; A I/9b C0032630
  img 31-32; A I/10b C0032632 img 111 (Stybbersmark is p. 110-118, img = page + 1 up to p. 115; no register at the front);
  C/4 C0032644 also holds deaths and weddings before 1862 (use its table of contents: deaths 1850 img 294, 1855 img 308-309,
  weddings 1854 img 304); deaths from 1862 are F/1 A0012758 (1871 img 54).
  *Added after the user's yes* (S500870-S500879, backup `before-johan-martensson`): I505031's husband Johan Mårtensson I505033 and
  his seven children. He married twice: I505034 and I505035 are from his first marriage (F501207), I505036-I505040
  are I505031's (F501208, wedding 12 Nov 1852). Household books are wrong on I505034's birth year (1846, not 1847).
  *Then added after a yes* (S500880-S500885, backup `before-maja-cajsa`): first wife Maja Cajsa Olofsdotter I505041 (baptised Maria
  Catharina, 16 Oct 1821 in Täfra; married 17 Sep 1843, died 24 Oct 1849), their son Mårten I505042 (12 Oct - 15 Nov 1845; the
  household book's dates are wrong) and Johan's parents I505043 and I505044 (F501209, proved by his 1816 birth entry, C/3 img 215).
  Not added, needs a yes: Maja Cajsa's parents Olof Andersson and Maria Johansdotter in Täfra (C/3 img 260); a likely sister of
  Johan, Anna Lisa Mårtensdotter in Smedsbyn, married 1843 to Johannes Andersson in Brunsnäs (C/4 img 244, no. 15).
  C/3 1815 Oct is img 206, 1816 Apr img 215 (new film roll between), 1821 Oct img 260. C/4 weddings 1843 start at img 243.
  F/1 A0012758: Dec 1862 img 10, Dec 1863 img 15, Dec 1864 img 22, Dec 1865 img 26. Unread: where I503594 moved
  14 Apr 1857 (looks like Gideå, 1010044); A I/8 p. 45 (Jonas), p. 59 (Cathrina Sophia), p. 505 (Sara Maglena).
  Next cluster Umeå lfs: Håkan's children in Överboda I503699-I503712. I503699 Jakob b. 1733 and I503703 Margareta b. 1738 have
  younger siblings of the same name, so look for their deaths before Sep 1740 and Nov 1746.
  Håkan Jakobsson I503697's children in Överboda (backup `before-hakan-overboda`, S500886-S500890). Umeå lfs C/1 is
  C0034531 (deaths 1733 img 185, 1734 img 186, 1735 img 189-191), C/2 is C0034532 (births 1738 img 53-58; deaths 1736
  img 201, 1737 img 203, 1738 img 205, 1739 img 207, 1740 img 212, 1741 img 216, 1742 img 217, 1743 img 219, 1744 img 223,
  1745 img 225, 1746 img 226, 1747 img 227, 1748 img 229, 1749 img 231, 1750 img 233, 1751 img 241, 1752 img 243,
  1753 img 244-245, where the deaths end). Settled: Margareta I503703's birth, Sven I503700, Jakob I503704,
  Catarina I503709 (d. 29 Dec 1750), Dordea I504073 (listed 16 Jan 1737).
  - Decided by the user (backup `before-overboda-deaths`, S500891): I503703 d. ABT 7 APR 1739, though C/2 img 206 has the
    entry on the 1738 page, before her birth; the reasons are in her note. Her married name Matsson, without a husband, is
    unexplained and may belong to I503708. I504072's death date, copied from the wife, is removed. Dordea I504073's
    16 Jan 1737 is now a burial, with the death ABT JAN 1737.
  - Not found, at page scale: Jakob I503699's death 1733-1740.
  - The daughters (backup `before-overboda-daughters`, S500892-S500896): the household is in A I/6 C0034481 img 127
    (p. 115, Öfwerbodan no. 4; the village is img 125-127, Klabböle not located, Röbäck 92, Kåddis 110, Vännäs 150, Sävar 235).
    Margareta I503708, Catarina I503710 and Magdalena I503711 are there to 1767, Helena I503707 to 1766: none died a child.
    Marriages in C/3 C0034533: 1763 img 318, 1766 img 320, 1768 img 321, 1770 img 322, 1772 img 323, 1774 img 324-325,
    1775 img 325-326, 1776 img 327, 1778 img 329, 1780 img 331, 1782 img 333. Cited: Israel I503608 20 Sep 1772,
    Natanael I503702 and Helena Hansdotter 27 Oct 1774, Helena I503707 (father's name overwritten) and Anders Burström
    22 [?] Oct 1775, Magdalena I503711 and Anders Ersson of Klabböle 3 Dec 1775. The three
    spouses are added (I505045-I505047, F501210-F501212, backup `before-overboda-spouses`); Burström with a note of doubt.
  - Open: Israel's wife I503609 may be the wrong Anna Olofsdotter: the book says Överboda, the tree Bygdeträsk. Read her
    death in 1828 first. Not enlarged yet: Erik I503705, banns 15 Feb 1767 (img 320); Jakob I503706, autumn 1776 (img 327).
  - No marriage for Margareta or Catarina Sep 1763 - Sep 1782. Unread: C/3 deaths, later marriages, Margareta's death
    in 1807 (Nordmaling).
- *Screenshots*: save at full scale. A `scale` below 1 also shrinks the saved file; media 1693-1701 had to be retaken.
- About 1,330 deaths without a date remain. Most need one church book each.

**Settled in church books** (screenshots 529, 531, 533, 535-538, attached):

- *Marta Jonsdotter I502958* belongs only to F500494 (Jon Olofsson + Sara). Liden
  C/1 C0033114: image 54, born 17 Dec 1712 in Åsen, father Jon Olofsson; image 32,
  Jon in Åsen married Sara Svensdotter of Vike in 1711; image 31, Margreta
  Svensdotter married Olof Vincentsson in Boda 22 Oct 1705. F500764 is therefore wrong.
- *Eric Werme I501945 = I502844*. Enånger C/3 C0030703 image 173: died 27 May 1781,
  buried 4 June, born 15 May 1716 (the tree says 19 Feb 1717), parents Hinric
  Henricsson Werme and Carin Eriksdotter, married 1745, five children: three sons,
  two daughters. That fits F500678; Jonas I502762 does not fit (Cathrina I502761 was Karin).
- *Peter Eriksson and Maria Eriksdotter are two couples.* Flistad C/4 C0050146
  image 16: Anders, 9 Oct 1817, mother Anna Maria Arvidsdotter, Råvelsgården. Torsö
  C/3 C0052940 image 121: Erik, 2 June 1817, mother Maria Eriksdotter, 22, Bromö. So
  the wife in F500362 is wrong; do not merge I501354's family into F500385.
- *Lars Larsson's children*: Säbrå C/2 C0033629 image 122, Lars, 10 Mar 1792, mother
  Christina Olofsdotter. The second wife I504377 was born 1787, so this is the first
  wife I504384 (d. 1809, F501037). The five after him (1794-1805) follow by date only.

**Looked for and not found:** Jonas Westerström in Ljusdal on 29 Apr or 1 June 1751
(C0031668 images 80-81; his parents lived in Älvkarleby, look there); Nils Olofsson
I502545 in Timrå in December 1833 (C0033665 image 14; the theory was 1813 for 1833).

**From the household records already cited:** I500256/I500436, I501224/I501226 and
I500181/I504102 are each one child, entered once under the grandparents and once
under the parent.
- **Night of 2027-01-01, rounds 1 and 2** (backups `before-night-0101`, `before-night-1`, `before-night-2`). Empty dates were
  filled; anything that would change an existing value was only cited and is waiting for the user's yes or no.
  - **Täfra, Arnäs (S500897-S500906):** new I505048 Anna Lisa Mårtensdotter b. 17 Jul 1823 (F501209), and Maja Cajsa I505041's parents
    I505049 Olof Andersson and I505050 Maria Johansdotter (F501213). A I/5 C0032625 img 374 p. 351; A I/6 C0032626 img 362 p. 329;
    births C/3 C0032643 Oct 1822 img 270, Jan 1823 img 271, Jul 1823 img 275.
  - **Överboda, Umeå lfs:** deaths F/1 C0034544 Aug 1827 img 156, 1828 img 158-160. A I/12c C0034492 p. 680 img 120; A I/12b C0034491
    Degersjön p. 406 img 97; A I/11b C0034488 p. 470 img 98; A I/11a C0034487 Degersjö p. 273 img 297; A I/9 C0034484 Kassjön p. 193
    img 214. Nordmaling F/1 C0034230 1807 img 168-170. Births C/2 C0034532 1751 img 164-168 and Jan-Feb 1752 img 173-174 were read
    without finding Israel's wife I503609.
  - **Deaths filled (S500907-S500918):** I504275 Lars Larsson 26 Dec 1825 and I504889 Ingrid Olsdotter 5 Feb 1849 (Harmånger C I/4
    C0031148 img 221 and 257; deaths are in the birth volume), I501874 Catharina Stålberg 12 Dec 1847 (Bjuråker F/2 C0030536 img 47).
  - **Warnings checked:** I504633 Lars Helmer's father really was 66 (Gnarp C/8 00195023 img 42, A II a/1 b A0022649 img 187), so that
    warning is correct data. I502508 Joseph Creutzer is b. 1809 in Torsö A I/5 C0052929 img 120. I502545 Nils Olofsson is probably
    b. 2 Jan 1837 (Timrå C/2 C0033665 img 23; Dec 1837-1842, img 24-38, unread). I504531 Malin is not among the 1712 deaths
    (Nordingrå C/2 C0033253 img 128; 1711 and 1713 unread).
  - **Read without result:** Hassela F/2 A0018085 img 105-120 (1888 to about Mar 1891) for I502603 Eric Hansson (alive 1877) and I500156
    Christina Hellberg (alive May 1885). Delsbo has no death book listed between spring 1819 (C/3 C0030661) and 1862 (F/1).
  - The two "possible duplicate" pairs I502396/I502397 and I503569/I503570 are married couples, not duplicates.
  - **Rounds 3 and 4** (backups `before-night-3`, `before-night-4`, S500919-S500928). Indal siblings I500863-I500867: household A I/5
    C0033066 img 256 p. 224; births C/3 C0033076 img 166, 172, 175, 179, 181; C/4 C0033077 img 36, 38, 47, 51. I500867 Erik is taken as
    the son b. 1815, since the one b. 1808 is not in the household. I504932 Lars Forss d. 5 Nov 1848 (Bjuråker F/2 C0030536 img 49).
    His wife from 1808 was Carin Jonsdotter (same volume img 69), so Jon I500597's mother I504933 is probably wrong: asked, not changed.
  - **Read without result, rounds 3 and 4:** Hassela F/2 A0018085 img 61-141 (Jul 1876 to Nov 1894) for I502603 and I500156; F/3 needs a login.
    Östmark for I500330 Karin: in A I/28 C0039738 img 48 (1881-85), not in deaths F I/2 00054968 img 54-74 (Aug 1885 to Jan 1890);
    img 53 and earlier are unread and the likeliest place. Borg siblings: Norrbo C/7 needs a login. Knista C/1 C0002030 img 26, 28, 42-44
    and 68-75, most only in overview. Arvid Söderström I502902: Hassela C/3 C0031180 img 159, 161, 180 only.
  - **Round 5** (backup `before-night-5`, S500929-S500939). Östmark: I500330 Karin d. 14 Apr 1890 (F I/2 00054968 img 76) and her sister
    I500352 Britta d. 24 Mar 1888 (img 64); Karin's birth 4 Feb 1814 is right (C I/1 C0039742 img 139), the 20 Sep 1814 in later books is
    another Karin. I500438 Olof Olofsson b. 20 May 1697 (Enånger C/1 C0030701 img 29, very likely). I501897 Anders Källman b. 16 Jul 1829
    (Bjuråker A I/10 C0030510 img 508, C/3 C0030530 img 230). I500759 Ingrid b. 25 Aug 1767 (Sättna C/3 C0033652 img 37).
  - **Read without result, round 5:** Brita Nilsdotter I500439: a Brita of Nils Hammar in Bölan, b. 17 Jan 1704 (C0030701 img 43), has the
    wrong mother. Aurora Gunilla I500949: not in Enånger A I/11 C0030692 img 328 or A I/12 C0030693 img 382. Enånger deaths: C/2 C0030702.
  - **Round 6** (backup `before-night-6`, S500940-S500946). Enånger's death books are full obituaries (birth date, parents, marriage):
    C/2 C0030702 1749 img 182, 1753 img 188, 1754 img 189; C/3 C0030703 1758 img 136, 1761 img 140. From them: I500438 Olof Olofsson
    d. 22 Feb 1749, his wife I500439 Brita 1684-5 Dec 1761 (so not the Brita b. 1704), F500112 married 18 Oct 1723, I500442 Karin
    1675-6 Apr 1753, I502264 Lars d. 15 Mar 1754, I502263 Jöns Styf d. 31 Jan 1758. I500599 "Anders" is the charcoal burner Anders
    Hansson Pihl, b. 1783 Voxna (Bjuråker A I/7c C0030504 img 77 p. 68). He is not I504090, a son of Daniel, though the app suggests it.
    I504176 Samuel Pihl d. 23 Dec 1890 (Bjuråker F/3 A0014562 img 100).
  - **Read without result, round 6:** Bjuråker F/3 A0014562 img 72-110 (Apr 1885 to Nov 1892) for I500156 and I502603. Sundborn for
    I500919/I500920: A I/4 C0013987, samples only; Folkärna F/1 C0012513 (1749-1776) unread.
  - **Round 7** (backup `before-night-7`, S500947-S500956). Enånger obituaries, C/2 C0030702 and C/3 C0030703, read as overviews
    for 1712-1800 (C/2 img 125-191, C/3 img 134-204). Filled: I503831 Måns Jönsson d. 17 Oct 1800 (C/3 img 204), I504964 Karin Werme
    d. 2 Aug 1732 and I504958 Magdalena 1655-23 Sep 1732 (C/2 img 154), I504965 Daniel Werme d. 26 Feb 1761 (C/3 img 140), I504959 Karin
    1701-18 Aug 1777 (C/3 img 165), marriages F500899, F500740, F500490. I500441 Olof Jönsson d. 10 Mar 1712 (C/2 img 125).
  - **Not in those pages:** I502260-I502262, I500561, I504960-I504963, I502760, I502762, I503170-I503172, I500959, I500964, I500490,
    I500960, I500986, I500443, I500444. Next: F/1 C0030710 from img 15 (1806-1861) for those born after 1740; C/2 before img 125.
  - **Round 8** (backup `before-night-8`, S500957-S500961). I500490 Lars Westrin d. 28 Mar 1823 (Enånger F/1 C0030710 img 57). I501945 Eric
    Werme's birth 19 Feb 1717 is right (C/2 C0030702 img 41). **Salomon Fernlund's wife I500104 is probably two women mixed up:** Enånger
    F/1 img 38 (1812 no. 6) says b. 1 May 1752 at Långvind, parents Eric Jonsson and Margta Larsdotter (I504941/I504943?), d. 25 Mar 1812.
    The tree's b. 1761, m. 1792 and d. 1834 are from Sundborn. Nothing moved: the user decides.
  - **Read without result, round 8:** Enånger F/1 C0030710 img 15-98 (1806 to Oct 1856) for I500959, I500960, I500964, I500986, I501961,
    I501963, I502760, I502762, I503170-I503172. Voxna C/1 C0032443 img 79-81 has no Anders Pihl in 1783. Folkärna F/1 C0012513 img 9-38.
    Anders Pihl moved from Moviken to Frisbo about 1823 (Bjuråker A I/8c C0030507 img 68); A I/10 to A I/12 are unread for him.
  - **Round 9** (backup `before-night-9`, S500962-S500971): **I500104 is two women, settled.** Salomon Fernlund's wife: b. 1 May 1752 (Enånger
    C/2 C0030702 img 114), m. 27 Dec 1778 (C/3 C0030703 img 22), household book A I/4 C0030680 img 230. The Sundborn woman, b. 1761, m. Eric
    Jansson 1792 (E I/2 C0014015 img 24), d. 1834 childless (F/5 C0014021 img 27). Done, see below: move I500104 from F500044 to F501186
    and give the Sundborn facts to a new person. Erich Jonsson I504941 is one man with two wives (same parents in both weddings); filled
    I504942 1711-1744, I504943 1713-1786 and both marriages. Not found: Erich's own birth and death.
  - **Approved and done 2027-01-01** (backup `before-night-10`): I500104 split. She now has Salomon's wife's dates and sits in F501186
    (I504941 + I504943); the Sundborn woman is the new I505051 in F500044, married to the new I505052 Eric Jansson (F501214,
    31 May 1792), with her three sources and pictures. Nine dates corrected from the books: deaths of I503609, I504320, I500441, I502399,
    I503168 (and burial), I503167, I500489; births of I501895, I501896. Then, backup
    `before-night-11`: I503708 d. 16 Jan 1807, I502604 d. 27 Jul 1866, I502508 b. Jun 1809, I502545 b. 2 Jan 1837 (three warnings gone).
    Then, backup `before-night-12`: Jon Forss I500597 moved from Brita I504933 to the new I505053 Carin Jonsdotter (F501215, m. 18 Aug 1808;
    probable, his 1860 obituary says Brita), and I504531's impossible death year 1712 removed. Then, backup
    `before-night-13`: 17 parents named in the obituaries and weddings added, I505054-I505070 (F501216-F501224), all in the direct line.
    Then, backup
    `before-night-14`: 17 children the books name added to seven families, I505071-I505087 (S500972-S500981). Then, backup
    `before-night-15`: eight spouses added, I505088-I505095 (F501225-F501232, S500982). Then, backup
    `before-night-16`: 11 more relatives, I505096-I505106 (F501233-F501238). The user does not know the answers on I500096 or the pair
    I500048/I501209; both doubts are noted on the people, so do not ask again. Version 1.5.0 released.
  - **Lars Forss's parents confirmed** (backup `before-night-17`, S500983-S500985): I505068 Olof Forssell/Forss b. 1750 or 1752 in Forsa,
    I505069 Kjerstin b. 1748. Galtström has its own books (C/1 C0032800; births 1781 img 75), household books only from 1807. Lars I504932
    corrected to 9 Dec 1781 (birth book; later books say 5 Dec), siblings Juliana I505107 and Pehr I505108 added (backup `before-night-18`). 
    Forsa (backup `before-night-19`, S500988-S500990): Olof b. 8 Aug 1752 in Lund, Kjerstin b. 4 Dec 1748 in Långbyn, m. 5 Nov 1780.
    Parents added (backup `before-night-20`): I505109 Lars Olsson (b. 7 Feb 1731) + I505110 Gölin Pålsdotter, with Olof's
    brother Pål I505113; I505111 Pär Jonsson + I505112 Gölin Larsdotter. Forsa
    volumes: C/2 C0030755 (1737-1774), C/3 C0030756, E I/1 C0030761, A I/8 C0030729, A I/9 C0030730. Pehr 1789 not in Forsa's
    1789 births. Riksarkivet's search page asks for a robot check after heavy use: only the user may complete it. 
    Their dates (backup `before-night-21`, S500993-S500999): Lars, from Harmånger, m. 5 Apr 1752 Gölin (2 Apr 1733 - 17 Dec 1784); Pär
    m. 15 Jun 1746, d. 6 Jul 1753; Gölin Larsdotter b. Nov 1702, from Medelpad, moved to Bjuråker 1791. Added (backup `before-night-22`, S501000-S501001):
    Gölin Pålsdotter's parents Pål Jansson I505114 (1704-1782) + Karin Larsdotter I505115 (1697-1782); his parents Jan Olsson I505116 +
    Karin Pålsdotter I505117 in Glimsta, Hög; hers Lars Olsson I505118 + Gölin Olofsdotter I505119 in Lund; Olof's brothers Jan I505120
    and Lars I505121.
    Then (backup `before-night-23`, S501002-S501003): Lars b. in the village Forsa in Harmånger; parents Olof Larsson (Flygare?) +
    Margeta Jonsdotter(?), added as I505122 and I505123 (backup `before-night-24`). Pehr 15 Apr 1789 - 23 Nov 1798. Hög has no birth book before 1729. Bjuråker deaths
    F/1 C0030535 read Jan 1793-Feb 1800 without Gölin Larsdotter, Olof or Kjerstin; Apr-Dec 1792 seems missing. The Forss family is not
    on the pages read of Änga 1800-1810 (A I/5a pp. 18, 23, 25-29; 19-22 and 24 unread). 
    Harmånger C I/2 C0031146 and Forsa C/1 C0030754 (backup `before-night-25`, S501004-S501006): Olof Larsson Flygare, boatswain, b. about
    Jan 1691, d. 15 Oct 1737, m. 3rd 7 Jan 1728 Margeta Jonsdotter (from Fräne, Forsa). Added (backup
    `before-night-26`, S501007-S501010): his parents Lars Larsson Flygare I505124 (1655-1723) + Malin Olsdotter I505125 (d. 1739; her own
    burial entry alone says Jonsdotter and names parents Jon Olsson + Sigrid Olsdotter, left out on purpose), Lars's parents Lars
    Pehrsson Wattrangius I505129 + Kerstin Olofsdotter I505130, Olof's sister Kerstin I505128, wives Karin I505126 and Brita I505131
    Svensdotter, son Sven I505127. Read without
    finding them: Margeta in Harmånger deaths Oct 1737-May 1754 and marriages to Dec 1743; Olof Forss and Kjerstin in Bjuråker deaths
    Jan 1793-Oct 1802 and Änga 1800-1810 pp. 18-29. Unread: C0031146 from img 162, Forsa deaths for Margeta, C0030535 from img 52.
    Added (backup `before-night-27`): I505132 Grels Mårtensson (1670 - 25 Jun 1743, C0031146 img 139-140), Kerstin I505128's husband; they had one daughter. Still to ask: a few birthplaces. Riksarkivet took about a minute to load; `curl` gets 403 there.
  - **Erich Jonsson I504941 searched 2027-01-01** (backup `before-night-28`). Entered as ABT 1716; probable birth 26 Feb 1716: Enånger C/2 C0030702 img 39, son of
    Jon Erichson and Anna Nilsdotter in Långvind, but the child's name is lost at the page edge. Siblings added: Nils I505133 b. 21 Dec
    1712 (img 36), Anna I505134 b. 22 Dec 1719 (img 45), d. 20 Mar 1800 in Heda (C/3 C0030703 img 203), widow of Eric Nyberg(?). His death is not in
    Enånger 28 May 1786 - late July 1803 (C0030703 img 186-204, C0030710 img 9-11, overviews). Unread: births before Sept 1710.

## The Jernkrok/Fernlund family (2026-12-28)

Seven pages are saved as S500532-S500538. Merged with the owner's approval
(backup `backups/wedin.db.before-jernkrok-merge`): Jonas into I500097,
Margareta/Greta into I500190, Anders into I500101 (born 11 Nov 1784, no father
recorded in the birth book), his father into I500105 and mother into I500106.

**Katarina (I500102) died 30 Aug 1873** in Strömbacka (S500542-S500544; backup
`backups/wedin.db.before-katarina-1873`). The death book gives her age as 74, a
slip for 84: the household book it points to (A I/15b `C0030520`, p. 398 = image
65) has her born 1789 and died 30/8 73. She came back from Tuna in 1871.

I500594 Helena, Salomon Jernkrok's second wife, had the first wife's death date
(12 Dec 1868, I503508 Carin). Removed: the same page has Helena marrying in 1870.
Her real death date is not known.

Settled from the books (S500539-S500541; backup
`backups/wedin.db.before-jernkrok-children`): I500106 Brita Olofsdotter born
18 Nov 1759; I500798 merged into I500590 Brita Lisa; I500592 "N Winlöf" merged
into I500950 Nils Jonsson Winlöf; four unnamed children deleted (I500505,
I500804, I501048, I502842), because Catharina was born alone in 1828 and the
1861 death book counts exactly the nine named children. A new automatic match
may offer the unnamed ones again; do not accept them.

Done the same day: half-sisters merged into I502717 and I502718, F500659 removed
(backup `backups/wedin.db.before-half-sisters-winlof`).

Norrbo (`SE/HLA/1010144`): C/3 `C0031847` holds births (1816 = image 96, 1828 =
image 116) and deaths (1830 = image 215); household book A I/8 is `C0031840`.

## GEDCOM 7.0 export + per-tree format (2026-08-13)

A tree now exports as **GEDCOM 5.5.1 or 7.0**, chosen by a per-tree setting
(`tree_meta.gedcom_format`, default **7.0**) shown in Settings; the export API
(`?format=`) and CLI (`--format=`) honour it. The 5.5.1 output is byte-for-byte
unchanged. The 7.0 writer drops `CHAR`/`GEDC.FORM`, uses `CONT`-only continuation,
IANA media types, **multimedia records (`0 @M@ OBJE` / `1 FILE` / `2 FORM` / `2
TITL`) referenced by `1 OBJE @M@` pointers**, and a `SCHMA` block declaring every
`_extension` tag. One serializer, version-aware at ~8 seams (`lib/gedcomExport.ts`,
`lib/gedcom/mediaType.ts`, `lib/gedcom/extensions.ts`). The importer reads our own
7.0 multimedia back so 7.0 round-trips losslessly through our parser.

**Externally validated:** the 7.0 output passes FamilySearch's official
`g7validation.json` via the `gedcom7code/js-gedcom` validator (run **offline** — no
upload) with **0 errors** (only benign "unregistered extension" warnings for our
SCHMA-documented custom tags). The real `wedin.db` 7.0 export was structurally
checked on a copy (4 511 persons, 19 distinct `_extension` tags all SCHMA-declared,
media `FORM` = image/jpeg + application/pdf). See README → "Validating GEDCOM 7.0
output" for the offline recipe.

**P2 — GEDZIP (`.gdz`) export: DONE (2026-08-14).** `buildGedzip(db)` (`lib/gedcom/gedzip.ts`,
using **fflate**) zips `gedcom.ged` (7.0) plus the tree's downloaded photos, rewriting each
bundled photo's `FILE` payload to `<id>.<form>` (undownloaded stay URLs). Exposed as
`?container=gdz` (API), `--gdz` (CLI), and a Settings "Download GEDZIP" link. Externally
validated: a synthetic `.gdz`'s `gedcom.ged` passes `js-gedcom` with **0 errors**. GEDZIP is
7.0-only. GEDZIP *import* is P4.

**Still open (spec's later phases, not started):**
- **P3 — full 7.0 *import*** (foreign files): version/encoding detection (UTF-16, reject
  ANSEL), `SNOTE`→`shared_notes`, calendar-keyword dates, `SCHMA` resolution. Fixture:
  `maximal70.ged` (from gedcom.io) — a stress test on 2026-08-14 confirmed our parser/mapper
  ingest it without crashing but **drop** the records we don't model (SNOTE/SUBM/REPO) while
  keeping pointers to them, so re-export leaves **dangling pointers** — exactly what
  `shared_notes` + record-preservation fix. Other foreign-input edges for P3: null `media.form`
  round-trips as `application/octet-stream`; `@M{id}@` xref could collide with a foreign `@M<n>@`;
  `NO` (negative assertion) is mis-mapped as an event; shared media isn't de-duplicated on import.
- **P4 — GEDZIP *import*** (`.gdz` unzip + media extraction; map bundle entry `<id>.<form>` back to
  media, files into `media/<tree>/`). Reference: `maximal70.gdz`.
- Promoting our extension tags to standard 7.0 structures (`_MARNM`→`NAME`/`TYPE`,
  `_UID`→`UID`) is deliberately deferred — they round-trip losslessly as raw for now.

## Every database lives in `trees/` (2026-08-12)

The default tree moved from `wedin.db` at the repository root to
`trees/wedin.db`, so all family databases sit in one folder. `TREEMAPPER_DB`
still overrides it (the tests and `dev:e2e` point it at a copy). `defaultDbPath()`
falls back to `trees/wedin.db`; the same literal is the default in `db/client.ts`,
the `/api/health` endpoint, `drizzle.config.ts` and the data scripts.

Because the default now sits inside the scanned directory, `listTrees` skips the
file equal to `defaultDbPath()` so it is listed once, as the default — covered by
a test in `lib/trees.test.ts` ("the default database living inside the trees
directory"). e2e mirrors the layout: `global-setup` copies `trees/wedin.db` into
`.e2e/trees/`, and `dev:e2e` serves `.e2e/trees/wedin.db`.

Loose `wedin.db.before-*` snapshots were moved from the root into `backups/`. The
moved file is byte-identical (sha256 verified, 4 511 persons); 719 unit tests and
the `trees` e2e spec green after the move.

## Countries on places (2026-08-12)

`Settings → Countries` fills in the country of a place that names none, one
approval at a time. **The tree teaches itself**: 7 871 places pair a parish with
a country, so `Bjuråker` is a lookup, not a guess. Nothing reaches the network.

**Finished 2026-08-12. The queue is empty — 0 stated, 0 learned, 0
quarantined.** Places naming a country went from 7 871 to 11 098 of 11 309 —
**98.1%**, up from 70%. 3 241 events updated across two passes, every one
audit-logged; 22 inferences rejected.

What is left is 137 places, 211 rows, and none of it is inferable:

- ~31 are records the export joined (`Hemsö, Västernorrland, Sweden, Hemsö,
  Västernorrland, Sverige`, and one spanning Wyoming and Minnesota). They need
  **splitting**, which is a different job.
- The rest have no evidence at all: `Bjr.`, `Lax.`, `Email`, `Unknown`,
  `Same Place`, `Loppi`, `Lahti`, `Kiruna`.

`Census` is gone — 28 residence events deleted 2026-08-12 by
`scripts/drop-census-events.ts`, all recoverable from `audit_log`. MyHeritage
writes the *source* into the place column, so it was never a place. The script
matches the whole place and never a substring.

The **Left for you** section on the page shows exactly what
`scripts/country-report.ts` prints — 112 places, 148 rows — with person links.
The two are kept in step deliberately; if they disagree, one of them is wrong.

**`lib/countryProposals.ts` keys sets with `\0`, not a space** (so does
`lib/merge.ts`). A scripted edit that retypes the key with a space compiles,
passes typecheck, and silently stops every rejection matching. It cost half an
hour: `grep` was also swallowing output, which made the file look empty of the
word `rejected` when it was not.

**Check what an abbreviation is before deleting it.** Asked to remove the 11
`Th.` records the same way as `Census`, they turned out to be *birth* events
with exact dates, and `Th.` was Thorsö — the parish all 11 siblings lived in.
`scripts/expand-place.ts <tree> <short> <full>` takes both halves as arguments
and asserts nothing. All six are done — Th.→Torsö, Ha.→Hassela, Bjr.→Bjuråker,
Lax.→Laxarby, Trå.→Timrå, Svall.→Sundsvall, 40 records and every one a **birth**.
Each took the form that parish already carries most often in the tree, rather
than a form I chose.

`Ha.` had already become `Ha., Sverige` in the country pass, so the match had to
be against that. An abbreviation that has been through one repair is no longer
the string you remember.

Note the audit_log clock runs behind the shell's — filter generously when
checking whether a write landed, or it looks like nothing happened. `npx tsx scripts/country-report.ts wedin` prints all
of it without opening the app.

Things worth not rediscovering:

- **Edit distance is the untrustworthy tier and stays quarantined.** Reading all
  125 of its matches found seven wrong countries — `Belgien (BEL)` → Norway, a
  South African place → Sweden, and Halden/Larvik/Namsos (all Norwegian) →
  Sweden. Do not add an approve-all to that section; an e2e test asserts there
  isn't one.
- **Two country names, and they must not be swapped.** `countryName()` → Swedish,
  written into the data. `countryLabel()` → the reader's language, shown on
  screen. Both appear on this page at once.
- **`mutateJson` casts, it does not wrap.** It reads the body as
  `{ ok, warnings, data }`, so an endpoint returning a bare `{ changed: 3 }`
  gives `undefined` in the browser and the caller's destructure throws into its
  own catch — which looks exactly like a network failure. Every mutation
  endpoint must return the envelope. Unit and API tests both passed while this
  was broken; only e2e caught it.
- Every place links to whoever carries it, because **rejecting fixes nothing** —
  it only stops the offer. The link is the route to the record. Family events
  resolve to husband ?? wife; a marriage has no page.
- **A tidy version of a broken record is worse than a visibly broken one.** A
  country named as its own segment more than once is the export having joined
  two records — `Hemsö, Västernorrland, Sweden, Hemsö, Västernorrland, Sverige`.
  Removing one country leaves the place still doubled. Refused, not tidied, the
  same as when the two halves name different countries.
- The queue proposes only when the **country** changes. It used to offer
  whitespace fixes too, because `withCountryLast` collapses spacing on the way
  through — 12 of 59 proposals were double spaces.
- **A county code is data.** `Hassela (X)` says which Hassela; rebuilding a
  segment from its unbracketed text dropped it. Nine proposals would have
  deleted one.
- **A queue's e2e tests must build their own data.** The first version asserted
  on `Bjertrå` and `Vattingen`; four tests broke the moment the queue was
  cleared, because the feature had removed exactly what they were watching. They
  now create a person and three places per test — and a *different* parish per
  test, since a rejection is remembered by place text and hid the place from the
  test that ran next.
- `countryFromPlace` now reads all 697 ISO names, not the hand-written 21.
  `Sydafrika`, `Chile`, `Brazil` and `Tjeckien` were all in this tree and none
  counted as naming a country. It still trusts only the **last segment**.
- Only **rejections** persist (`place_country_rejections`, keyed by the place
  text, no fingerprint to orphan). Proposals are recomputed each request.
- The real database was **not** touched by any of this work: counts verified
  before and after, `place_country_rejections` still 0.

## Published to GitHub (2026-08-13)

Public at `github.com/jens-wedin/treemapper` under the MIT license. Git history
was rewritten with `git filter-repo` before the push:

- **The four `wedin.db.before-*` backup blobs are purged from every commit.**
  They held living relatives and had sat in history since `ccc1f22`. `*.db`,
  `*.db.*` and `backups/` are gitignored, so nothing shaped like a database can
  come back.
- **Real family names were scrubbed from the tracked docs and their history**
  and replaced with synthetic placeholders — the example tree is `Andersson`,
  example people are names like `Karl Johan Fredrik Lindqvist`. The real
  databases stay local and gitignored: the public repo holds code, not a family.
- The README was rewritten as a tight public overview (not the old design
  notes), and the internal planning docs under `docs/superpowers/` were
  gitignored **and purged from history**. `filter-repo` drops the `origin`
  remote after a rewrite — re-add it before pushing. `wedin` deliberately stays
  as the default tree id in the code.

Check history stays clean before any future force-push:

```bash
git log --all --diff-filter=A --name-only -- '*.db*' 'backups/*'
```

## Where the work lives

`main` carries the whole history: it was fast-forwarded up to the `statistik`
work at publication, so the two point at the same commit and GitHub serves
`main`. The old `feat/phase1-scaffold-import` branch is an ancestor with nothing
unique left on it.

## Countries in places (2026-08-12)

`PLAC` is free text in GEDCOM with **no controlled vocabulary** — the standard
gives a position (last segment, largest jurisdiction) and nothing else — so
canonicalising is entirely our decision. Sweden was written nine ways; it is now
`Sverige` and nothing else, 7 454 places.

**Canonical is the Swedish name.** `Sverige`, `Norge`, `Tyskland`. A place name
is data and stays as written; display stays language-independent because the
flags and statistics go through the ISO code, not the text.

Two traps, both found by measuring rather than by reasoning:

- **US state codes sit in the same position as Swedish county codes.** `WI`,
  `MN`, `AZ`, `TX`, `IL`, `CA`, `VA`, `IN`, `NV` all appear as a last segment.
  A rule reading "one or two letters at the end means a county code" would have
  moved Wisconsin to Sweden. `impliedCountry()` checks the **closed set** of 21
  county codes exactly; none of them collides with a US state code, and that is
  the only reason the rule is safe. Never match a shape here.
- **England and Scotland map to `GB` for the flag but are not spellings of
  Storbritannien.** The first dry run would have renamed six rows and thrown
  away the more precise thing the record said. `isSubdivisionName()` protects
  them, and the same applies to `Holland`.

**Two country names, and they must not be confused.** `countryName()` in
`lib/places.ts` gives the Swedish name and is what gets **written into a place
string** — the register's language. `countryLabel()` in `src/lib/i18n` goes
through `Intl.DisplayNames` and is what is **shown** — the reader's language.
So the statistics say "Sweden" in English and "Schweden" in German while the
place text says `Sverige` throughout, and the country select's options are
translated while the box beside it is not. That is the project's rule showing
through, not a bug.

Still true, and still deliberate: **a parish name is not evidence of a country.**
Only an explicit county code counts. 3 444 places still name no country.

Applied 2026-08-12 to all trees — 4 024 rows in wedin, 280 in Andersson — event counts identical, `backups/wedin.db.before-places`.

Not touched, and a real inconsistency if you want it next: the province and
parish spellings themselves (`Gävleborg` vs `Gävleborgs län`, `Alnö` vs
`Alnön`). Much larger job.

## Dates have one shape (2026-08-12)

`lib/gedcomDate.ts` is now the only module that reads or writes a GEDCOM date,
and `events.date_raw` stays the single source of truth — canonical GEDCOM, with
`date_year` derived. **Nothing structured is stored beside it on purpose**: two
representations of one date can disagree, and the text is what has to survive an
export round trip.

The measurement that shaped the work: of 12 025 dated events, 2 387 were
*displaying* raw GEDCOM keywords because `QUALIFIERS` had no `between`, `from`
or `to` — a bigger problem by volume than the 49 rows that were genuinely
malformed. **The biggest date problem was a display bug, not a data one.** A
unit test had `expect(formatGedcomDate('BET 1916 AND 1928')).toBe('BET 1916 and
1928')` written into it as the expectation, which is how it survived; that is
the retro-fitted-test failure mode CLAUDE.md warns about, caught in the wild.

Three decisions worth not re-litigating:

- **A bare `TO 1965` is parsed as a period with an open start, never as
  "before".** Ten rows had it and they split evenly: five `DEAT TO 1803` mean
  *died by then*, five `OCCU/RESI/EDUC TO 1965` mean *until then*. The parser
  records what is written; `lib/dateCleanup.ts` makes the type-aware call.
- **Seven rows carry a qualifier nested inside a range** (`BET AFT 31 JAN 1762
  AND BEF 31 DEC 1762`). Valid GEDCOM that one `qualifier` field cannot hold. A
  per-part flag for seven rows would leak through the writer, the formatter and
  the input alike, so they fail to parse and are left completely alone —
  `looksLikeGedcom()` is what tells them apart from `arbrå`.
- **`INFANT` and `arbrå` are the same shape.** One is an age at death, one is a
  parish in the date column. Any rule that sorted one into the place column
  would be guessing at the other, so both went to the description and the dry
  run listed them for a human.

`scripts/date-report.ts` is read-only and worth re-running after any change to
the parser: it round-trips every date in every tree and reports what would be
rewritten. It is what proved the parser before anything was built on it.

**Applied 2026-08-12** to all three trees — 2 370 / 136 / 1 rows, event counts
identical, `backups/wedin.db.before-dates` (+ `-wal`, `-shm`). Nine dates remain
unreadable in `wedin.db`: the seven nested qualifiers, plus `31 juli` and
`6 aug.` — day and month with no year, which GEDCOM cannot express either.

Three rows lost a year from the sortable column because their text was
ambiguous: `30 jan. 2009 kl 17.06`, `25 ... 1738`, `30 ... 1738`. The text is in
each event's description and they are quick to re-enter by hand now that the
control exists.

**Not done:** the `unparseable-date` detector the spec calls for. Nothing yet
surfaces a bad date typed through the escape hatch.

## The person page's editing pattern (2026-08-12)

One pattern now, everywhere on the page: **the section's adding action sits on
the heading line, and the per-row controls are icons at the end of the row.**
*Add citation* already worked that way; *Add event* and *Add child / partner /
parent* were moved up to match, and the per-event *Edit*/*Remove* pair became a
pencil and a bin.

The part worth not undoing: an icon has no accessible name, so
`EventActions` names each button after what it acts on — `Remove Birth 15 Apr
1942`, via `edit.editNamed` / `edit.removeNamed` and `tf()`. A page with a
dozen events would otherwise hand a screen reader a dozen buttons called
*Edit*. The same string goes on `title` for a mouse. `EventActions` is shared
by `EventEditor` and `MarriageEditor`, so the wedding — which lives on the
family, not the person — behaves identically.

`EventEditor` renders its own `<h2>`, taking `title` as a prop, because the add
button and the `adding` state belong together and lifting that state into
`PersonPage` would have bought nothing.

The e2e check for this is geometric — the add button's `y` within 24px of its
heading's `y`, for all three sections — since "moved to the heading" is a fact
about layout that no text assertion would catch.

## The project is written in English (2026-08-11)

Jens asked for this so the repo can go on GitHub and be read by people who do
not speak Swedish: script output, test names, source language, URLs. Code,
comments, tests, routes, query parameters, storage keys, element ids and
terminal output are English. **The family data is Swedish and stays Swedish** —
names, places, notes, GEDCOM bodies, and the `sv` dictionary.

Decisions worth not re-litigating:

- **Clean break on URLs, no redirects.** `/wedin/personer` → `/wedin/people`;
  `trad`/`statistik`/`konsekvens`/`kallor`/`kalla`/`installningar` →
  `tree`/`statistics`/`issues`/`sources`/`source`/`settings`. A Swedish path
  now parses as an unknown tree and `rescueUrl` lands it on that tree's home
  page. The Swedish words stay in `RESERVED`, so a tree named "Källor" cannot
  occupy an address an old link points at.
- **Query parameters too**: `kategori`/`grad`/`avfardade`/`fodd`/`ort`/`upp`/
  `ned`/`vy` → `category`/`severity`/`dismissed`/`born`/`place`/`up`/`down`/
  `view`.
- **Storage keys were renamed with a migration.** `readPreference(key,
  legacyKey)` in `src/lib/storage.ts` reads the old Swedish name once and moves
  the value. Without it, renaming would have silently reset Jens's theme,
  language and open tree. Worth keeping until every browser has opened once.
- **Issue categories are codes, not sentences.** See Languages below. This was
  safe only because all three databases had **zero dismissals** — the
  fingerprint hashes the category, so with dismissals present this would have
  needed a migration. Re-check before touching fingerprints again.

Verification that mattered: the old and new detectors were run side by side on
all three real databases — 2 714, 288 and 2 problems, the same people flagged —
and every row count was identical before and after the whole job.

## The tree is in the address (2026-08-09)

Every page is `/<tree>/<page>`: `/wedin/people?q=jens+wedin`,
`/andersson/person/I500001`. **A link means one thing.**

Before this the tree lived only in `localStorage`, so `/person/I500001` meant
whichever tree the picker was last left on. That is not a hypothetical: Jens
pasted two person URLs, I resolved them against the wrong tree, and produced a
confident, coherent, wrong answer about his own family. Read
`src/lib/treeUrl.ts` before touching routing.

Decisions worth not re-litigating:

- **A tree's id comes from its database filename, never its display name.**
  `wedin.db` → `wedin`. Renaming a tree therefore cannot break a saved link.
  `default` still resolves as a legacy alias for the CLI and old browser state.
- **Route names are reserved ids** (`people`, `tree`, `source` …, plus the
  retired Swedish ones) so `/people` can only mean the People page.
- **Two kinds of bad address need opposite treatment.** `/people` is *missing*
  a tree → put one in front. `/deleted-tree/people` is *wrong* → swap it out.
  Prefixing the second gives `/wedin/deleted-tree/people`, which is no page.
- **The tree is adopted during render, not in an effect.** A page fetches on
  mount; an effect runs after that fetch has already gone out under the previous
  tree. `adoptTree()` sets it synchronously above the routes.
- Guards compare **resolved paths, not strings**. Once `wedin` and `default`
  both mean one file, a string check stops protecting it — the same shape as the
  `..%2Fwedin` traversal fixed the day before.

## Sources you can actually use (2026-08-11)

- **Transcription** on a source is the document written out, separate from
  **Note**, which is what *you* say about it. Maps to GEDCOM `SOUR.TEXT`
  and round-trips (there is a test with multi-line French, because CONC/CONT
  splitting is what mangles long text).
- **Fixed on the way:** the importer fell `TEXT` back into `note`, so 478 of 520
  sources held MyHeritage's own blurbs where a remark of your own belongs.
  `scripts/split-source-text.ts` separates them, moving only rows whose note
  provably came from a TEXT node — checked against raw tags, not guessed.
- **New source** and **Delete source** exist now; before, sources could only
  arrive by import. Deletion refuses while anything cites the source and says
  how many; 515 of 521 are cited, the heaviest 875 times.
- **Citations can be made by hand**, from either side. Every one of the 5 804
  imported citations was created by the importer and nothing in the app could
  add one — so a transcription was an island.

## Photos, one folder per tree (2026-08-10)

`media/wedin/`, `media/andersson/`. Media ids are per-database
integers, so **every tree owns a media 1**; the original tree used to sit loose
in `media/`, which is exactly where a collision would land on the photographs
that cannot be re-downloaded. `npm run media -- <tree>` downloads a tree's
photos; `scripts/move-media-into-tree-folder.ts` migrates an old layout by
rename, never copy.

## Data repair (2026-08-09 … 11)

- **Andersson: 504 → 486 people, 0 duplicate findings.** One branch
  imported twice, showing at three levels: Jens himself, his grandparents
  (invisible to the detector because one copy said "Anders Andersson" and the
  other "Anders **Bertil** Andersson"), and six Bergqvist children recorded
  under both of Anders Bergqvist's wives. The last were assigned by arithmetic:
  Karin was 6 in 1719, Elisabet died in 1733.
- **wedin.db: 220 duplicate event rows removed** across 58 people — leftovers
  from merges made before the engine stopped copying identical facts. Distinct
  facts before and after: 14 363 both times.
- `scripts/dedupe-events.ts`, `detach-child.ts`, `move-child.ts`,
  `drop-phantom-family.ts` all dry-run by default and write to the change log.

**The detector cannot see duplicates whose names differ.** Every hidden pair
found this week was one spelling variant apart. There are more in `wedin.db` —
Ingrid Katarina Nyström is two records (I501539/I501619), her father "Karl" in
one and "Carl" in the other.

## An incident worth remembering (2026-08-11)

A source titled "Test" appeared in the **real `wedin.db`** during a Playwright
run. Removed, and `/api/health` now reports which database the server is
serving, with an e2e test asserting it is the `.e2e/` copy and vite refusing to
start an e2e run pointed at the development port. I never identified the test
that did it — if it recurs, that guard is what will say so.

## Statistics (2026-08-08)

`/statistics` tells the family's story in numbers — deliberately *not* a
completeness dashboard, which is the consistency bench's job. Five query modules in
`lib/statistics/` (relatives, lives, names, families, places), composed by
`index.ts`, served by `api/statistics.ts`, rendered by `StatisticsPage` with one
component per section. Spec and plan:
`docs/superpowers/specs/2026-08-08-statistics-design.md`,
`docs/superpowers/plans/2026-08-08-statistics-page.md`.

Two decisions worth not re-litigating:

- **Scope is the bowtie** — a person's own ancestors ∪ own descendants. Walking
  parent *and* child links repeatedly reaches 4 070 of 4 561 people, which made
  the scoped view identical to the unscoped one. Bowtie gives 251 for Sven-Erik.
  The walk is BFS in JS (8 ms load, 0 ms walk); the recursive CTE took **4.5 s**.
- **Aggregate in JS, not SQL.** A scoped request filters by up to 4 561 ids;
  binding those as SQL parameters risks the variable limit and forces two code
  paths. Loading the rows and reducing them is a few ms and gives one path.

Guards that keep data errors out of the story, both mirroring Konsekvens:
lifespans ignore ages over 110 (three people, max 118) and spouse age gaps
ignore over 50 years (two couples: 61 and 111). Every figure states the
population it rests on — and note that the age gap rests on *couples with two
birth years* (772), not on *dated marriages* (435); mixing those up was a real
bug. Birth places group on the first comma part, which is approximate by design.

## Theme (2026-08-08)

shadcn preset `b2bkjK7NVw` → `radix-luma` / `olive`, applied with
`npx shadcn@latest init --preset … --pointer --force --no-reinstall`. Use **npx,
not pnpm dlx** — the repo is npm and pnpm would add a second lockfile. Existing
UI components were deliberately not reinstalled; they follow the theme through
its CSS variables anyway. The chart colours (`--chart-1…5`) come from the preset;
the tree's branch colours and grey canvas are fixed values outside the theme.

## Tree views (2026-08-07)

Four views on `/trad/:id`, chosen in the toolbar and stored in `?vy=`:
**Family** (the original), **Pedigree**, **Fan chart** and
**Lista**. The two ancestor views are built on `src/lib/ahnentafel.ts`
(numbering + the four branch colours) and share `useChartViewport`,
`PersonCard`, `ChartToolbar`, the flag preference and `TreePersonPanel`.
Layout maths lives in `pedigreeLayout.ts` and `fanLayout.ts`, both pure and
unit-tested. Plan: `docs/superpowers/plans/2026-08-07-pedigree-and-fan-views.md`.

Fan gotchas that took a fix: `<textPath>` follows the path direction, so arc
labels on the lower half need the arc drawn backwards; radial labels on the
left half need a 180° flip and `text-anchor: end`; and labels must be truncated
to the arc length their slice actually has, or they bleed into neighbours.

## Languages (2026-08-07, source language flipped 2026-08-11)

UI in en/sv/de/es. **English is the source language and the fallback**;
`src/lib/i18n/dictionaries.ts` leads with `en`, and `Dict = typeof en`. A browser
with no stored preference opens in English. `src/lib/i18n/index.ts` is the store:
`t()` stays a plain function reading a module variable, and `useLanguage()` in
`App` re-renders the tree on change. Event labels, month names, date qualifiers
and number grouping are per language. A test asserts all four dictionaries have
identical key sets — add a key to English and it tells you which translations
are missing.

**Consistency problems and the change history are translated too**, since
2026-08-11. The detector reports a code plus the values behind it
(`child-born-after-parent-died` with `{child, childBirth, role, parent,
parentDeath}`) and `src/lib/issueText.ts` builds the sentence. `role` resolves to
both `{role}` and `{roleOwner}` because Swedish wants a possessive where English
wants a preposition — do not simplify that away.

**Citations are in the change history** since 2026-12-28. A new kind of audit row
needs two things in `lib/issueLog.ts`: a sentence in `describeAudit` and a line in
`buildPersonLog`'s `mentions`, or the person page silently leaves it out. Still
missing: citations removed by deleting their source, which are logged only inside
the source's own row.

Not translated on purpose: record content — names, places, notes. That is
genealogical data, not UI.

## Data integrity fixes (2026-08-08)

Three real defects, all found by checking output against the real database
rather than trusting the tests:

- **MyHeritage never writes `CONT`.** All 10 190 continuations in the export are
  `CONC`, including the ones meaning "new line", so citations arrived as
  `Sven-Erik WedinKön: ManHemvist: Sundsvall`. The parser now reads a `CONC`
  after a line that never reached the limit as a line break. **The limit is
  counted in bytes** — "ö" costs two, so a full line can be 196 characters, and
  measuring characters put breaks inside words. `npm run repair-conc` fixed the
  existing database without re-importing (which would have discarded hand
  edits): it only rewrites a field when the sole difference is where breaks
  fall, and skips anything in `audit_log`. 1 108 fields repaired.
- **Export lost 3 519 citations' text.** The mapper lifts `TEXT` out of `DATA`
  and keeps `DATA`'s other children in `raw_tags`; the exporter wrote those back
  as *two* `DATA` nodes and the reader kept the last, which had no text. Now one
  node. With a stray `CR` also cleaned at parse time, the round trip is finally
  exact: all seven tables byte-identical.
- **Notes are HTML, escaped twice over.** `src/lib/richText.ts` decodes until it
  settles, then strips only *known* tag names — `<Privat>` is MyHeritage's
  placeholder for a living relative and a generic "looks like a tag" rule ate it.
  Display-only; the stored value is untouched so export stays lossless.

## Current state

- **Data** (`wedin.db`): 4 511 people, 979 families, 14 357 events, 5 805
  citations, 521 sources, 977 photos. Two further trees: Andersson
  (486 people) and Test (3).
- **Tests**: 604 vitest + 87 Playwright e2e, all green. The e2e suite runs with
  one worker — the specs share `.e2e.db` and would race. `tsc -b` clean.
- **Consistency**: 2 714 problems in `wedin.db`, 288 in Andersson, 2 in
  Test. Zero dismissals anywhere.

## Built (see docs/superpowers/plans/ for the per-phase plans)

1. Import + photos — GEDCOM parser, mapper, import CLI with a count check,
   photo download, `refresh-media`.
2. Browse — person list, person page, i18n.
3. Tree — SVG + d3-hierarchy, list view.
4. Editing — fields, events, relations, audit_log.
5. The consistency bench — 28 detectors, a review queue, the merge engine.
6. Sources + export — source pages, GEDCOM 5.5.1 export (round-trip verified).

Plus a UX round on the tree (2026-08-07): portraits on the cards, narrower cards
with the picture on top, country flags with an on/off toggle, partners drawn as
a couple with a marriage line, absolute zoom, a full-screen layout, and a person
panel on click.

## Gotchas worth remembering

- **A doc claim is only as true as the code.** The README and this file said the
  data tools were "dry-run by default"; `import`, `media` and `export` are not —
  they write immediately, and a code review caught the false safety promise.
  Only the repair/normalisation scripts gate on `--apply`.
- **Drizzle raw SQL**: an interpolated `${persons.id}` inside a `sql` fragment
  renders unqualified and binds to the wrong table in a correlated subquery.
  Write the qualifier literally (`persons.id`). Bit us in `lib/queries.ts`.
- **zod 4** `z.record(z.enum(...), v)` requires *every* enum key — it silently
  rejected the UI's empty `fieldChoices` and broke every merge. Use
  `z.object({...}).partial()`.
- **`I88888888`** is a MyHeritage placeholder person ("Unassociated photos").
  Detectors skip it and id generation ignores ids ≥ 10 000 000, but it still
  shows up in person search.
- **`1 DEAT Y`**: the `Y` is a GEDCOM flag, not text. Kept in the database for
  lossless export, filtered from display via `eventDescription()` in i18n.
- **e2e mutates data** → runs against `.e2e.db` (copied from `wedin.db` by
  `e2e/global-setup.ts`) on ports 5199/3199. Never point it at the real db.
- Reading `.e2e.db` right after a run can show pre-mutation state while SQLite
  checkpoints its WAL — not a bug.
- Playwright `.check()`/`.uncheck()` fight React checkboxes driven by URL state;
  use `.click()` + `toBeChecked()`.
- `wedin.db` lives in the **repo root**, not `db/`.
- **`sqlite3 -readonly` fails on a WAL database with no `-shm`** ("unable to
  open database file (14)") and prints *nothing* — easy to misread as "verified,
  no rows". Drop `-readonly` when checking a copy.
- **Copy `-wal` and `-shm` with the `.db`.** `e2e/global-setup.ts` copied only
  the main file for months, so the suite tested a stale snapshot; fixing it made
  three tests fail on data Jens had since cleaned up.
- **The i18n key-parity test does not catch a key in the wrong namespace.** It
  checks the four dictionaries agree with each other, not that `t()` looks where
  the key sits. Twice this week keys landed beside `category:` — which is
  `issues`, not `sources` — and rendered as raw key names.
- **A `<label>` wrapping a `<select>` takes the chosen option into its
  accessible name**, so the field announces itself as "Visa Alla (58)". Use
  `htmlFor` + `id`.
- Compare checksums with the **same algorithm** on both sides. `md5` before and
  `shasum` after is not a comparison; use file mtimes for "was this touched".
- **The unit tests run in node, which has no `localStorage`.** Every preference
  read is inside a try/catch, so those paths were passing by never reaching
  storage at all. `vitest.setup.ts` now installs an in-memory stub.
- **An untyped `Map` turns everything read from it into `any`.**
  `new Map(cond ? entries : [])` in `lib/issueLog.ts` widened to `Map<any, any>`
  and hid a field that no longer existed — it compiled for a while and failed
  only at runtime. Give a `Map` its type arguments.
- **Don't require the same placeholders in every translation.** Languages need
  different constructions; the test that matters is that each placeholder a
  template uses actually gets filled.
- **Scratch `.spec.ts` files anywhere in the repo get picked up by vitest.**
  A screenshot spec parked in `.baseline/` failed the unit run.
- **A glob needs the filename to *end* in the pattern.** `*.db` does not match
  `wedin.db.before-merge`. Check ignore rules by listing what is **tracked**
  (`git ls-files | grep …`), never by reading the patterns and assuming.
- **A passing test on code you expected to fail is a finding, not a relief.**
  Six storage tests passed because the environment had no `localStorage` and the
  defensive catch handed back the default.

## Open threads

- **`statistik` is unmerged** into `feat/phase1-scaffold-import`. It now carries
  the whole week's work, not just statistics.
- **Hidden duplicates in `wedin.db`.** The name+year detector misses pairs one
  spelling apart. Ingrid Katarina Nyström (I501539 / I501619) is a known one.
  A sweep for same-birth-date, near-identical-name records is the natural next
  data job — but show Jens candidates before merging anything.
- **Andersson leftovers:** Erik Andersson (b. 1839) is now childless and
  is probably Anders's *grandfather*, a generation collapsed at import; two
  people are attached to no family at all; Karin Elisabet Bergqvist has two
  death dates (1763 and 1812) and a christening eight days before her birth.
- **Immigration events that are moves within Sweden.** MyHeritage mapped
  Swedish parish moves onto `IMMI`, so "Immigration · Mariestad · 1849" is a
  household move. Relabelling would mean overriding the export; ask first.
- **The scan of a document cannot be attached to its source.**
  `media.ownerType` is `person | family`. Jens chose to hang scans on a person
  for now; widening it is a small migration when he wants it.
- **Backups in `backups/`** from this week's repairs — safe to delete once the
  data is trusted. Also the older `wedin.db.before-*` files in the repo root.
- **Jens has more UX/UI feedback coming** — that is the natural next work. The
  first round (2026-08-12) was the person page's editing controls. Two places
  still use the old shape and are the obvious next candidates if he wants the
  pattern carried further: the citation lines, whose *Remove citation* is a
  word inside a sentence, and `AddRelativeDialog` in the tree chart, whose
  relation buttons have no icons.
- **Commit messages are English from 2026-08-11 onward.** Earlier history is
  Swedish and is not being rewritten.
- **API error messages are English strings, not translated.** They reach the
  user as raw text through `err.message`; doing it properly needs error codes
  and dictionary entries. Known gap, written down in the spec.
- The live MyHeritage tree drifted after the July export. Decide whether to
  re-import from a fresh cleaned export before doing serious editing here.
