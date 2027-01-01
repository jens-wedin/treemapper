import { useJourneyTreePreference } from '../../lib/chartPreferences';
import { t } from '../../lib/i18n';

/** Whether the journey through time is drawn on the map or as a growing tree. */
export default function JourneyShape() {
  const [asTree, setAsTree] = useJourneyTreePreference();
  return (
    <section className="mt-6 rounded-lg border p-4">
      <h2 className="text-lg font-semibold">{t('journey.title')}</h2>
      <fieldset className="mt-2 space-y-2">
        <legend className="text-sm text-muted-foreground">{t('journey.shape')}</legend>
        {([['map', false], ['tree', true]] as const).map(([name, value]) => (
          <div key={name} className="flex items-start gap-2">
            <input
              type="radio" id={`journey-${name}`} name="journey-shape" className="mt-1"
              checked={asTree === value} onChange={() => setAsTree(value)}
            />
            <label htmlFor={`journey-${name}`}>{t(name === 'map' ? 'journey.asMap' : 'journey.asTree')}</label>
          </div>
        ))}
      </fieldset>
    </section>
  );
}
