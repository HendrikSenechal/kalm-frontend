import { useState } from 'react';
import useSWR from 'swr';
import { ArrowRight, CloudRain, Link2, Sprout, Sun } from 'lucide-react';
import Advice from '../components/advice.jsx';
import Dropdown from '../components/dropdown.jsx';
import { HelpNumbers } from '../components/help.jsx';
import { WriteReport } from '../components/report.jsx';
import { Card, CardTitle, Empty, LinkButton, Page, Waiting } from '../components/ui.jsx';
import { useAuth } from '../contexts/auth.js';
import { addDays, shortDay } from '../lib/dates.js';
import { weekName, weekToWrite, writable } from '../lib/report.js';
import { TONES } from '../lib/tones.js';

// "next" is only in the first reports: now there's more advice
const PARTS = [
  { key: 'good', title: 'What went well', icon: Sun, tone: TONES.guide },
  { key: 'hard', title: 'What was harder', icon: CloudRain, tone: TONES.sleep },
  { key: 'links', title: 'What went together', icon: Link2, tone: TONES.mood },
  { key: 'next', title: 'For the coming week', icon: Sprout, tone: TONES.habits },
];

/** What the AI made of your weeks, one at a time. */
export default function Report() {
  const { user } = useAuth();
  const { data, error } = useSWR('reports');
  const [week, setWeek] = useState(null);
  if (!data) return <Waiting error={error} />;

  const report = data.items.find((one) => one.week === week) ?? data.items[0];
  const again = report && writable(report.week);
  // The one that can be made but isn't there yet
  const missing = user.aiReady && !data.items.some((one) => writable(one.week) === weekToWrite());
  const show = (made) => setWeek(made.week);

  return (
    <Page tone={TONES.assistant} title="Weekly report" back="/track">
      {data.items.length > 1 && <Dropdown label="Week" className="self-start" options={data.items.map((one) => ({ value: one.week, label: weekName(one.week) }))} value={report.week} onChange={setWeek} />}
      {missing && <WriteReport week={weekToWrite()} onDone={show} />}
      {report ? (
        <>
          {report.crisis && (
            <Card>
              <p className="mb-3">This week sounds very heavy. You don't have to carry it alone: please talk to someone today.</p>
              <HelpNumbers />
            </Card>
          )}
          <Card>
            <p className="text-sm text-soft">{weekName(report.week)}{report.madeOn <= addDays(report.week, 6) && `, up to ${shortDay(report.madeOn)}`}</p>
            <h2 className="mb-2 text-xl font-bold wrap-break-word">{report.headline}</h2>
            <p className="wrap-break-word">{report.summary}</p>
          </Card>
          {PARTS.filter(({ key }) => report[key]?.length).map(({ key, title, icon, tone }) => (
            <Card key={key} className={tone}>
              <CardTitle icon={icon}>{title}</CardTitle>
              <ul className="flex flex-col gap-2.5">{report[key].map((line) => <li key={line} className="wrap-break-word">{line}</li>)}</ul>
            </Card>
          ))}
          {report.advice && <Advice key={report.id} advice={report.advice} />}
          <div className="flex flex-wrap items-start gap-2">
            {user.aiReady && <LinkButton small to="/assistant">Talk about it<ArrowRight className="size-4" /></LinkButton>}
            {again && user.aiReady && <WriteReport key={report.week} week={again} again onDone={show} />}
          </div>
          <p className="text-xs text-soft">Written by AI from what you tracked, so it can be wrong. Things that go together don't have to cause each other.</p>
        </>
      ) : <Empty>{user.aiReady ? 'Your first report comes on Monday, or right now if you like.' : 'The report needs an AI key.'}</Empty>}
    </Page>
  );
}
