import { useEffect, useMemo, useRef, useState } from 'react';
import type { TreeData } from '../../lib/tree';
import { flattenAncestors } from '../lib/ahnentafel';
import { displayName, t, tf } from '../lib/i18n';
import { lineTo } from '../lib/journeyScene';
import { BRANCH_LIGHT, JourneyStage } from '../lib/journeyStage';
import { viewOfTree } from '../lib/journeyTree';
import { lineAsTree } from '../lib/lineTree';
import { usePrefersReducedMotion } from '../lib/useReducedMotion';

/** Seconds it takes the tree to grow. */
const GROWING = 3;

/** The direct line as the tree the journey draws, without the journey. */
export default function LineTree({ data, onSelect, selectedId, otherwise }: {
  data: TreeData;
  onSelect: (personId: string) => void;
  selectedId: string | null;
  /** Shown where the browser cannot draw this. */
  otherwise: React.ReactNode;
}) {
  const still = usePrefersReducedMotion();
  const scene = useMemo(() => lineAsTree(flattenAncestors(data.ancestors, Infinity)), [data]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<JourneyStage | null>(null);
  const [drawable, setDrawable] = useState(true);
  const [pointed, setPointed] = useState<{ index: number; x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || scene.focus === null) return;
    const ground = scene.people[scene.focus]!.year;
    const oldest = scene.people[0]!.year;
    let stage: JourneyStage;
    try { stage = new JourneyStage(canvas, scene, ground, 'tree'); } catch { setDrawable(false); return; }
    stageRef.current = stage;
    const view = (year: number) => {
      const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
      const { target, distance } = viewOfTree(year, ground, aspect);
      // No controls lie over this one, so a wide picture can come closer.
      return { target, distance: distance * Math.min(1, Math.max(0.82, 1.42 - aspect * 0.3)) };
    };
    stage.flyTo(view(ground).target, { distance: view(ground).distance, tilt: 4, seconds: 0 });
    const sizes = new ResizeObserver(() => stage.resize(canvas.clientWidth, canvas.clientHeight));
    sizes.observe(canvas);

    let frame = 0;
    let grown = still ? 1 : 0;
    let before = performance.now();
    const draw = (now: number) => {
      const seconds = Math.min(0.1, (now - before) / 1000);
      before = now;
      grown = Math.min(1, grown + seconds / GROWING);
      const year = ground - (ground - oldest) * (1 - (1 - grown) ** 2);
      stage.setYear(year);
      stage.drift(9, view(year).target, view(year).distance, false);
      stage.render(seconds);
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); sizes.disconnect(); stage.dispose(); stageRef.current = null; };
  }, [scene, still]);

  // After the effect above, so that a new scene is lit as well.
  useEffect(() => {
    const index = scene.people.findIndex(p => p.id === selectedId);
    stageRef.current?.light(index < 0 ? [] : lineTo(scene.threads, index));
  }, [scene, selectedId, still]);

  const press = useRef<[number, number] | null>(null);
  const under = (e: React.PointerEvent) => {
    const box = canvasRef.current!.getBoundingClientRect();
    const [x, y] = [e.clientX - box.left, e.clientY - box.top];
    const index = stageRef.current?.pick(x, y) ?? null;
    return index === null ? null : { index, x, y };
  };
  if (!drawable) return otherwise;
  const person = pointed && scene.people[pointed.index];
  const leftward = pointed !== null && pointed.x > (canvasRef.current?.clientWidth ?? 0) / 2;

  return (
    <div className="dark relative min-h-0 flex-1 overflow-hidden rounded-lg border bg-[#070b14] text-white">
      <canvas
        ref={canvasRef} role="img" aria-label={tf('tree.lineTreeLabel', { name: displayName(data.focus) })}
        className={`absolute inset-0 size-full touch-none ${person ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'}`}
        onPointerDown={e => { press.current = [e.clientX, e.clientY]; setPointed(null); }}
        onPointerMove={e => { if (!e.buttons && e.pointerType === 'mouse') setPointed(under(e)); }}
        onPointerLeave={() => setPointed(null)}
        onPointerUp={e => {
          const from = press.current;
          press.current = null;
          if (!from || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 4) return;
          const id = scene.people[under(e)?.index ?? -1]?.id;
          if (id) onSelect(id);
        }}
      />
      {person && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute max-w-64 rounded-md border border-white/15 bg-[#0b1220]/95 px-2.5 py-1.5 text-sm shadow-xl"
          style={{ left: pointed!.x + (leftward ? -12 : 12), top: Math.max(4, pointed!.y - 44), transform: leftward ? 'translateX(-100%)' : undefined }}
        >
          <span className="font-medium">{person.name}</span>{' '}
          <span className="text-slate-300">{person.guessed ? t('tree.yearUnknown') : person.year}</span>
        </div>
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap gap-x-4 gap-y-1 bg-gradient-to-t from-black/85 to-transparent px-4 pb-3 pt-8 text-xs text-slate-200">
        {scene.grandparents.map(g => (
          <span key={g.branch} className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-1 w-5 rounded-full" style={{ background: BRANCH_LIGHT[g.branch] }} />
            {g.name}
          </span>
        ))}
        <span className="sm:ml-auto">{t('journey.help')}</span>
      </div>
    </div>
  );
}
