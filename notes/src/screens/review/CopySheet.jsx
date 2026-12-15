// R05 — Copy with source (sheet). Copies only the selected row, never the whole scan.
// Output format: "Typo — Typographic Design · Reading list · Dec 12 · p. 1"
import { Box, T } from '../../components/primitives';
import { Button, Sheet } from '../../components/ui';
import { useNav } from '../../lib/nav';
import { useStore } from '../../state/store';
import { copyLine, MEANINGS, NOTE, WORDS } from '../../data/notes';

export default function CopySheet() {
  const { back, stack, replaceFrom } = useNav();
  const base = stack[stack.length - 2]?.id;
  const { word, recall } = useStore();
  const i = recall('note').selectedRow ?? 0;
  const w = WORDS(word.value)[i];
  const copy = async () => {
    try { await navigator.clipboard.writeText(copyLine(w, MEANINGS[i])); } catch { /* clipboard may be blocked in previews */ }
    replaceFrom(base || 'R02', 'R05b', 'fade');
  };
  return (
    <Sheet top={524} height={320} label="Copy with source">
      <T x={20} y={34} s="K19" c="var(--ink-strong)">Copy with source</T>
      <T x={20} y={94} s="B18" c="var(--ink-strong)">{`${w} — ${MEANINGS[i]}`}</T>
      <T x={20} y={124} s="M14" c="var(--ink-meta)">{`${NOTE.title} · ${NOTE.date} · p. 1`}</T>
      <Box x={20} y={158} w={350} h={1} bg="var(--hairline)" />
      <T x={20} y={172} s="M14" c="var(--ink-meta)">Only the selected text is copied.</T>
      <Button x={20} y={214} w={171} kind="secondary" label="Cancel" onTap={() => (base === 'R09' ? replaceFrom('R09', 'R02', 'fade') : back())} />
      <Button x={199} y={214} w={171} label="Copy" onTap={copy} />
    </Sheet>
  );
}
