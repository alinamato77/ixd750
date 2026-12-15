// L· — Collection screens (Work notes, Contracts, Reminders, Calendars, Shopping lists, Receipts)
import { IMAGES } from '../../assets';
import { BottomNav, HomeIndicator, PageHeader, StatusBar } from '../../components/chrome';
import { Img, Rule, T, Tap } from '../../components/primitives';
import { Button, Screen } from '../../components/ui';
import { useNav } from '../../lib/nav';
import { ROUTES } from '../../routes';

const ROUTED = new Set(Object.keys(ROUTES.Collection));

export const COLLECTIONS = {
  L_WORK: { title: 'Work notes', notes: [['Order sheet', 'Dec 11  ·  1 quantity to check', '6aaeae49'], ['Meeting notes', 'Dec 9', '8cd5c6d2'], ['Risk assessment notes', 'Oct 21', '35dfb60d']] },
  L_CONTRACTS: { title: 'Contracts', notes: [['Lease renewal', 'Nov 30', 'd96ce175']] },
  L_REMINDERS: { title: 'Reminders', notes: [['Today', 'Dec 13  ·  2 items', '27fbbc91'], ['Dentist', 'Dec 15', 'bd72d4f2']] },
  L_CALENDARS: { title: 'Calendars', notes: [['December plan', 'Dec 1', '0f13f29a']] },
  L_SHOPPING: { title: 'Shopping lists', notes: [['Groceries', 'Dec 12  ·  6 items', 'c5a9b1b2']] },
  L_RECEIPTS: { title: 'Receipts', notes: [['Expenses', 'Dec 11  ·  $40', 'b59fa946'], ['Pharmacy', 'Dec 3', '786edc01']] },
};

export function Collection({ id }) {
  const { route } = useNav();
  const c = COLLECTIONS[id];
  return (
    <Screen>
      <StatusBar />
      <PageHeader more="collection" title="Collections" pageTitle={c.title} subtitle={`${c.notes.length} note${c.notes.length > 1 ? 's' : ''}`} />
      {c.notes.map(([title, meta, thumb], i) => (
        <div key={title}>
          <Tap x={8} y={186 + i * 92} w={374} h={88} r={16} label={title} onTap={ROUTED.has(title) ? () => route('Collection', title) : undefined}>
            <Img hash={thumb} x={12} y={6} w={64} h={76} fit="cover" r={12} />
            <T x={92} y={22} s="K19" c="var(--ink-strong)">{title}</T>
            <T x={92} y={52} s="M14" c="var(--ink-meta)" style={{ whiteSpace: 'pre' }}>{meta}</T>
          </Tap>
          {i < c.notes.length - 1 && <Rule y={276 + i * 92} />}
        </div>
      ))}
      <Button x={20} y={680} w={171} label="Scan a page" clay={IMAGES.scanClay} onTap={() => route('Collection', 'scan')} />
      <Button x={199} y={681} w={171} kind="secondary" label="Add a note" onTap={() => route('Collection', 'add')} />
      <BottomNav />
      <HomeIndicator />
    </Screen>
  );
}

// One screen component per collection, so the route table can address each by id
export const collectionScreens = Object.fromEntries(Object.keys(COLLECTIONS).map((id) => [id, () => <Collection id={id} />]));
