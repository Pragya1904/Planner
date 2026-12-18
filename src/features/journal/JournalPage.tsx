import { XP } from '@core/activity/activity';
import { useRecordActivity } from '@core/activity/useRecordActivity';
import { useDaily } from '@core/data/useDaily';
import { useMood } from '@core/mood/useMood';
import { LoadState } from '@shared/LoadState';
import { MoodPicker } from '@shared/MoodPicker';
import { moodFor } from '@shared/moods';
import { dayName, hasContent, toDraft, type JournalDay } from './journal';
import { JournalEditor } from './JournalEditor';
import { MoodCalendar } from './MoodCalendar';
import './journal.css';

const RECENT = 10;

export default function JournalPage() {
  const journal = useDaily<JournalDay>('journalDays');
  const mood = useMood();
  const ready = journal.status === 'ready' && mood.status === 'ready';
  const saved = toDraft(journal.entry);

  useRecordActivity(
    journal.today,
    hasContent(saved) ? { set: { journal: XP.journal } } : { clear: ['journal'] },
    [],
    ready,
  );

  if (!ready) {
    return (
      <LoadState
        what="Journal"
        failed={journal.status === 'failed' || mood.status === 'failed'}
        onRetry={() => {
          journal.retry();
          mood.retry();
        }}
      />
    );
  }

  const recent = journal.days
    .filter((day) => day.id < journal.today && hasContent(toDraft(day)))
    .sort((a, b) => b.id.localeCompare(a.id))
    .slice(0, RECENT);

  return (
    <>
      <h1>Journal</h1>
      <div className="journal">
        <section className="panel">
          <h2>{dayName(journal.today)}</h2>
          <MoodPicker mood={mood.entry?.mood} energy={mood.entry?.energy} onChange={mood.update} />
          <JournalEditor key={journal.today} saved={saved} onSave={journal.update} />
        </section>
        <section className="panel">
          <MoodCalendar today={journal.today} moods={mood.days} />
        </section>
        <section className="panel journal__recent">
          <h2>Recent entries</h2>
          {recent.length === 0 && <p>Entries from earlier days will appear here.</p>}
          {recent.map((day) => (
            <article key={day.id}>
              <h3>
                {dayName(day.id)} {moodFor(mood.days.find((m) => m.id === day.id)?.mood)?.face}
              </h3>
              <ul>
                {day.good.filter(Boolean).map((thing, index) => (
                  <li key={index}>{thing}</li>
                ))}
              </ul>
              {day.text && <p>{day.text}</p>}
            </article>
          ))}
        </section>
      </div>
    </>
  );
}
