import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Map as MapIcon, Pause, Play, RotateCcw, SkipBack, SkipForward, TreeDeciduous, X } from 'lucide-react';
import { Link, useParams } from 'react-router';
import type { Chapter, JourneyData, JourneyPerson } from '../../lib/journey';
import { Button } from '../components/ui/button';
import { ApiError, apiUrl, fetchJson } from '../lib/api';
import { formatNumber, t, tf } from '../lib/i18n';
import { lineTo, startClock, tick, toScene, viewAt, type Clock } from '../lib/journeyScene';
import { BRANCH_LIGHT, JourneyStage } from '../lib/journeyStage';
import { viewOfTree } from '../lib/journeyTree';
import { useJourneyTreePreference } from '../lib/chartPreferences';
import { useTreeUrl } from '../lib/treeUrl';
import { usePrefersReducedMotion } from '../lib/useReducedMotion';

type Journey = JourneyData & { person: string; chapters: Chapter[] };

/** The clock never starts earlier: the few before it are already there. */
const EARLIEST = 1500;
const LINES = ['ff', 'fm', 'mf', 'mm'] as const;

export default function JourneyPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<Journey | null>(null);
  const [problem, setProblem] = useState<'nobody' | 'failed' | null>(null);

  useEffect(() => {
    let current = true;
    setData(null);
    setProblem(null);
    fetchJson<Journey>(`/api/journey${id ? `?person=${encodeURIComponent(id)}` : ''}`)
      .then(d => { if (current) setData(d); })
      .catch((e: unknown) => { if (current) setProblem(e instanceof ApiError && e.status === 400 ? 'nobody' : 'failed'); });
    return () => { current = false; };
  }, [id]);
  useEffect(() => { document.title = `${t('journey.title')} – ${t('appTitle')}`; });

  const link = useTreeUrl();
  if (problem) {
    return (
      <div className="mx-auto max-w-2xl space-y-3 py-10">
        <h1 className="text-2xl font-semibold">{t('journey.title')}</h1>
        <p role="alert">{t(`journey.${problem}`)}</p>
        {problem === 'nobody' && <Link className="underline underline-offset-2" to={link('/tree')}>{t('journey.toTree')}</Link>}
      </div>
    );
  }
  if (!data) return <div className="h-[75vh] animate-pulse rounded-lg bg-muted" aria-busy="true" />;
  return <Telling key={data.person} data={data} />;
}

function Telling({ data }: { data: Journey }) {
  const link = useTreeUrl();
  const still = usePrefersReducedMotion();
  const [wantsTree, setWantsTree] = useJourneyTreePreference();
  const asTree = wantsTree && data.focus !== null;
  const { people } = data;
  // The years run backwards, so the latest chapter is told first.
  const chapters = useMemo(() => [...data.chapters].sort((a, b) => b.year - a.year), [data.chapters]);
  // It begins with the birth of the person it is about.
  const end = Math.max(data.focus === null ? new Date().getFullYear() : people[data.focus]!.year, EARLIEST);
  const begin = Math.min(end, Math.max(EARLIEST, people[0]?.year ?? EARLIEST));

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<JourneyStage | null>(null);
  const clock = useRef<Clock>(startClock(end));
  const [year, setYear] = useState(end);
  const [chapter, setChapter] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [drawable, setDrawable] = useState(true);
  const playingRef = useRef(playing);
  playingRef.current = playing;

  const focus = data.focus === null ? null : people[data.focus]!;
  const name = focus?.name ?? '';
  const indexOf = useMemo(() => new Map(people.flatMap((p, i) => (p.id ? [[p.id, i] as const] : []))), [people]);
  /** The person and their ancestors: all that the tree shows. */
  const line = useMemo(() => new Set([...data.threads.flat(), ...(data.focus === null ? [] : [data.focus])]), [data]);
  const born = useMemo(() => {
    let n = 0;
    people.forEach((p, i) => { if (p.year >= year && p.year <= end && (!asTree || line.has(i))) n++; });
    return n;
  }, [people, year, end, asTree, line]);

  const threadsFrom = useCallback((index: number | undefined | null) =>
    (index === undefined || index === null ? [] : lineTo(data.threads, index)), [data.threads]);

  /** Everything that changes when a chapter opens or closes. */
  const open = useCallback((index: number | null) => {
    setChapter(index);
    setPicked(null);
    const stage = stageRef.current;
    if (!stage) return;
    const told = index === null ? undefined : chapters[index];
    stage.light(threadsFrom(told?.person ? indexOf.get(told.person) : null));
    if (!told) return;
    if (asTree) {
      const who = told.person ? indexOf.get(told.person) : undefined;
      if (who === undefined || !line.has(who)) return;
      const [x, y, z] = stage.spot(who);
      stage.flyTo([x - 6, y * 0.8 + 2, z], { distance: 40, turn: index! % 2 ? -14 : 12, tilt: 4, seconds: still ? 0 : 3 });
      return;
    }
    const [x, z] = toScene(told.lon, told.lat);
    // The text lies over the left side, so the place is put to the right of it.
    stage.flyTo([x, 0, z], {
      distance: 26, turn: index! % 2 ? -24 : 20, tilt: 44, seconds: still ? 0 : 3,
    });
  }, [asTree, chapters, indexOf, line, still, threadsFrom]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    let stage: JourneyStage;
    try { stage = new JourneyStage(canvas, data, end, asTree ? 'tree' : 'map'); } catch { setDrawable(false); return; }
    stageRef.current = stage;
    const goesSouth = [...line].some(i => people[i]!.lat < 54);
    const viewOf = (y: number) => (asTree ? viewOfTree(y, end, canvas.clientWidth / canvas.clientHeight) : viewAt(y, end, goesSouth));
    stage.flyTo(viewOf(end).target, { distance: viewOf(end).distance, turn: asTree ? 0 : -8, tilt: asTree ? 4 : 50, seconds: 0 });
    const sizes = new ResizeObserver(() => stage.resize(canvas.clientWidth, canvas.clientHeight));
    sizes.observe(canvas);

    let frame = 0;
    let before = performance.now();
    let shown = clock.current.chapter;
    const draw = (now: number) => {
      const seconds = Math.min(0.1, (now - before) / 1000);
      before = now;
      if (playingRef.current) {
        clock.current = tick(clock.current, seconds, chapters, begin);
        if (clock.current.done) { setPlaying(false); playingRef.current = false; }
      }
      const { year: y, chapter: c } = clock.current;
      if (c !== shown) { shown = c; open(c); }
      stage.setYear(y);
      setYear(Math.ceil(y));
      if (c === null) {
        const view = viewOf(y);
        stage.drift(still ? 9 : seconds, view.target, view.distance, playingRef.current && !still);
      }
      stage.render(seconds);
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); sizes.disconnect(); stage.dispose(); stageRef.current = null; };
  }, [data, asTree, chapters, begin, end, line, open, people, still]);

  const goTo = (index: number) => {
    const told = chapters[index];
    if (!told) return;
    clock.current = { ...startClock(told.year), chapter: index, hold: still ? Infinity : 20, next: index };
  };
  const scrub = (to: number) => {
    setPlaying(false);
    if (stageRef.current) stageRef.current.steered = false;
    clock.current = startClock(to);
  };
  const play = () => {
    if (clock.current.done) clock.current = startClock(end);
    if (stageRef.current) stageRef.current.steered = false;
    setPicked(null);
    setPlaying(p => !p);
  };
  /** Ends the chapter at once. */
  const resume = () => { clock.current = { ...clock.current, hold: 0 }; if (stageRef.current) stageRef.current.steered = false; setPlaying(true); };

  const upcoming = chapters.findIndex(c => c.year < year || year === end);
  const nextChapter = chapter !== null ? chapter + 1 : upcoming === -1 ? chapters.length : upcoming;
  const previousChapter = chapter !== null ? chapter - 1 : nextChapter - 1;

  const press = useRef<[number, number] | null>(null);
  const pick = (e: React.PointerEvent) => {
    const from = press.current;
    press.current = null;
    if (!from || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 4) return;
    const box = canvasRef.current!.getBoundingClientRect();
    const found = stageRef.current?.pick(e.clientX - box.left, e.clientY - box.top) ?? null;
    setPicked(found);
    if (found !== null) setPlaying(false);
    stageRef.current?.light(threadsFrom(found));
  };
  const unpick = () => { setPicked(null); stageRef.current?.light([]); };

  const told = chapter === null ? null : chapters[chapter]!;
  const person = picked === null ? null : people[picked]!;

  return (
    <div className="space-y-2 pb-10">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 lg:flex-nowrap">
        <h1 className="shrink-0 text-lg font-semibold">{t('journey.title')}</h1>
        <p className="order-last w-full text-sm leading-tight text-muted-foreground lg:order-none lg:w-auto lg:min-w-0 lg:flex-1">{tf(asTree ? 'journey.introTree' : 'journey.intro', { name })}</p>
        {data.focus !== null && drawable && (
          <div role="group" aria-label={t('journey.shape')} className="ml-auto flex rounded-md border p-0.5">
            {([['journey.map', MapIcon, false], ['journey.tree', TreeDeciduous, true]] as const).map(([label, Icon, value]) => (
              <Button
                key={label} size="sm" variant={asTree === value ? 'secondary' : 'ghost'} className="h-7"
                aria-pressed={asTree === value} onClick={() => setWantsTree(value)}
              >
                <Icon aria-hidden="true" />{t(label)}
              </Button>
            ))}
          </div>
        )}
      </div>

      {drawable ? (
        <div className="dark relative h-[calc(100vh-11rem)] lg:h-[calc(100vh-8.25rem)] min-h-[30rem] overflow-hidden rounded-lg border bg-[#070b14] text-white">
          <canvas
            ref={canvasRef} role="img" aria-label={t(asTree ? 'journey.sceneLabelTree' : 'journey.sceneLabel')}
            className="absolute inset-0 size-full cursor-grab touch-none active:cursor-grabbing"
            onPointerDown={e => { press.current = [e.clientX, e.clientY]; }} onPointerUp={pick}
          />

          <div className="pointer-events-none absolute right-5 top-3 text-right">
            <div className="font-serif text-6xl font-light tabular-nums drop-shadow-[0_2px_8px_#000] sm:text-7xl" aria-hidden="true">{year}</div>
            <div className="text-sm text-slate-300">{tf('journey.born', { n: formatNumber(born) })}</div>
          </div>

          <div aria-live="polite" className="pointer-events-none absolute inset-x-3 bottom-40 flex max-h-[48%] sm:inset-x-auto sm:bottom-auto sm:left-4 sm:top-4 sm:max-h-[calc(100%-8rem)] sm:w-96">
            {told && (
              <article className="pointer-events-auto animate-in fade-in slide-in-from-left-4 flex flex-col rounded-lg border border-white/15 bg-[#0b1220]/90 shadow-2xl duration-500 motion-reduce:animate-none">
                <div className="min-h-0 space-y-3 overflow-y-auto p-5 pb-3"><ChapterBody chapter={told} link={link} indexOf={indexOf} people={people} /></div>
                <div className="px-5 pb-4"><Button size="sm" variant="secondary" onClick={resume}>{t('journey.resume')}</Button></div>
              </article>
            )}
            {!told && person && (
              <div className="pointer-events-auto relative h-fit space-y-1 rounded-lg border border-white/15 bg-[#0b1220]/90 p-4 pr-12 shadow-2xl">
                <p className="font-medium">{person.name ?? t('journey.living')}</p>
                <p className="text-sm text-slate-300">
                  {person.place ? tf('journey.bornIn', { year: person.year, place: person.place }) : tf('journey.bornYear', { year: person.year })}
                </p>
                {person.guessed && <p className="text-sm text-slate-300">{t('journey.guessed')}</p>}
                {person.id && <Link className="text-sm underline underline-offset-2" to={link(`/person/${person.id}`)}>{tf('journey.openPerson', { name: person.name ?? '' })}</Link>}
                <Button size="icon" variant="ghost" className="absolute right-1 top-1" aria-label={t('journey.close')} onClick={unpick}><X aria-hidden="true" /></Button>
              </div>
            )}
          </div>

          <div className="absolute inset-x-0 bottom-0 space-y-2 bg-gradient-to-t from-black/85 to-transparent px-4 pb-3 pt-10">
            <div className="flex flex-wrap items-center gap-2">
              <Button size="icon" variant="ghost" aria-label={t('journey.previous')} disabled={previousChapter < 0} onClick={() => goTo(previousChapter)}><SkipBack aria-hidden="true" /></Button>
              <Button onClick={play} className="min-w-28">
                {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}{t(playing ? 'journey.pause' : 'journey.play')}
              </Button>
              <Button size="icon" variant="ghost" aria-label={t('journey.next')} disabled={nextChapter >= chapters.length} onClick={() => goTo(nextChapter)}><SkipForward aria-hidden="true" /></Button>
              <Button size="icon" variant="ghost" aria-label={t('journey.restart')} onClick={() => scrub(end)}><RotateCcw aria-hidden="true" /></Button>
              <div className="relative mx-2 min-w-48 flex-1">
                <input
                  type="range" min={0} max={end - begin} value={end - year} aria-label={t('journey.year')} aria-valuetext={String(year)}
                  onChange={e => scrub(end - Number(e.target.value))} className="block w-full accent-white"
                />
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-2 top-full h-2">
                  {chapters.map((c, i) => (
                    <span key={i} className={`absolute size-1.5 -translate-x-1/2 rounded-full ${c.year >= year ? 'bg-white' : 'bg-white/40'}`} style={{ left: `${(end - c.year) / (end - begin) * 100}%` }} />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
              {LINES.map(branch => <LineKey key={branch} data={data} branch={branch} />)}
              <span className="hidden sm:ml-auto sm:inline">{t('journey.help')}</span>
            </div>
          </div>
        </div>
      ) : <p role="status">{t('journey.noWebgl')}</p>}

      <section aria-labelledby="journey-text" className="mx-auto max-w-3xl space-y-6 pt-4">
        <h2 id="journey-text" className="text-xl font-semibold">{t('journey.story')}</h2>
        {chapters.length === 0 && <p className="text-muted-foreground">{t('journey.noChapters')}</p>}
        <ol className="space-y-8">
          {chapters.map((c, i) => <li key={i} className="space-y-3"><ChapterBody chapter={c} link={link} indexOf={indexOf} people={people} level={3} /></li>)}
        </ol>
      </section>
    </div>
  );
}

function ChapterBody({ chapter, link, indexOf, people, level = 2 }: {
  chapter: Chapter; link: (path: string) => string; indexOf: ReadonlyMap<string, number>; people: readonly JourneyPerson[]; level?: 2 | 3;
}) {
  const Heading = `h${level}` as const;
  const about = chapter.person === undefined ? undefined : people[indexOf.get(chapter.person) ?? -1];
  return (
    <>
      <div>
        <p className="text-sm tabular-nums opacity-75">{chapter.year}</p>
        <Heading className="font-serif text-xl font-medium">{chapter.title}</Heading>
      </div>
      {chapter.media !== undefined && (
        <figure className="space-y-1">
          <img src={apiUrl(`/api/media/${chapter.media}`)} alt={chapter.caption ?? ''} className="max-h-24 w-full sm:max-h-44 rounded object-cover object-center" />
          {chapter.caption && <figcaption className="text-xs opacity-75" aria-hidden="true">{chapter.caption}</figcaption>}
        </figure>
      )}
      <p className="leading-relaxed">{chapter.text}</p>
      {about?.id && <p><Link className="text-sm underline underline-offset-2" to={link(`/person/${about.id}`)}>{tf('journey.openPerson', { name: about.name ?? '' })}</Link></p>}
    </>
  );
}

/** Which grandparent a colour stands for. */
function LineKey({ data, branch }: { data: JourneyData; branch: typeof LINES[number] }) {
  const who = data.grandparents.find(g => g.branch === branch);
  if (!who) return null;
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className="h-1 w-5 rounded-full" style={{ background: BRANCH_LIGHT[branch] }} />
      {who.name}
    </span>
  );
}
