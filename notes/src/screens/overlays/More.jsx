// More (⋯) — right drawer, one item list per context (§6e). Items that point to the current screen are hidden.
import { motion } from 'framer-motion';
import { Box, Icon, T, Tap } from '../../components/primitives';
import { RightDrawer } from '../../components/ui';
import { useNav } from '../../lib/nav';

const NOTE = [
  ['THIS NOTE', [['edit', 'Edit note', 'edit', 'R04'], ['template', 'Change template', 'template', 'Q04'], ['original', 'Original page', 'eye', 'R03'], ['copy', 'Copy with source', 'copy', 'R05'], ['export', 'Export & share', 'export', 'R10']]],
  ['REVIEW', [['check', 'Check words', 'search-doc', 'R06'], ['askTeammate', 'Ask a teammate', 'people', 'W03'], ['history', 'History', 'clock', 'W11']]],
];
export const MORE = {
  note: { title: 'Note', groups: NOTE },
  collection: { title: 'Collection', groups: [['THIS COLLECTION', [['addNote', 'Add a note', 'plus', 'Q01'], ['scan', 'Scan a page', 'scan', 'C01'], ['template', 'Choose template', 'template', 'Q04'], ['search', 'Search', 'search', 'S01']]]] },
  scan: { title: 'Scan', groups: [['SCAN', [['language', 'Recognition language', 'globe', 'P02'], ['privacy', 'AI and privacy', 'shield', 'P03']]]] },
  workspace: { title: 'Workspace', groups: [['THIS REVIEW', [['workspace', 'Workspace', 'people', 'W01'], ['askTeammate', 'Ask a teammate', 'people', 'W03'], ['history', 'History', 'clock', 'W11'], ['export', 'Export & share', 'export', 'R10']]]] },
  profile: { title: 'Profile', groups: [['PROFILE', [['avatar', 'Choose avatar', 'avatar', 'P05'], ['notebooks', 'Notebooks', 'pages', 'P04'], ['language', 'Recognition language', 'globe', 'P02'], ['privacy', 'AI and privacy', 'shield', 'P03']]]] },
};

export default function More({ params = {} }) {
  const { route, back, stack } = useNav();
  const ctx = MORE[params.ctx] || MORE.note;
  let b = stack.length - 1;
  while (b > 0 && stack[b].overlay) b--;
  const here = stack[b]?.id;
  let y = 142;
  return (
    <RightDrawer label={`${ctx.title} actions`}>
      <Tap x={20} y={70} w={44} h={44} r={22} fx="darken" label="Close" onTap={back} style={{ background: 'var(--surface-subtle)' }}>
        <Icon name="chevron-right" x={10} y={10} size={24} />
      </Tap>
      <T x={76} y={76} s="B24" lh={30} c="var(--ink-strong)">{ctx.title}</T>
      {ctx.groups.map(([label, items], gi) => {
        const visible = items.filter((it) => it[3] !== here);
        const top = gi === 0 ? 142 : Math.max(y + 12, 418);
        y = top + 24 + visible.length * 48;
        return (
          <div key={label}>
            <T x={30} y={top} s="B12" ls="0.48px" c="var(--ink-label)">{label}</T>
            {visible.map(([key, text, icon], i) => (
              <motion.div key={key} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0, transition: { delay: 0.06 + (gi * 5 + i) * 0.025 } }}
                style={{ position: 'absolute', left: 16, top: top + 24 + i * 48, width: 284, height: 48 }}>
                <Tap x={0} y={0} w={284} h={48} r={14} label={text} onTap={() => route('More', key)}>
                  <Icon name={icon} x={14} y={12} size={24} color="var(--ink-strong)" />
                  <T x={52} y={14} s="B15" c="var(--ink-strong)">{text}</T>
                </Tap>
              </motion.div>
            ))}
            {gi < ctx.groups.length - 1 && <Box x={30} y={y + 4} w={256} h={1} bg="rgba(10,10,10,0.08)" />}
          </div>
        );
      })}
    </RightDrawer>
  );
}
