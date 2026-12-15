// N01 — Expenses (receipt scan + reading sheet)
import { IMAGES } from '../../assets';
import { BottomNav, GlassBack, HomeIndicator, MoreButton, Portrait, StatusBar } from '../../components/chrome';
import { ReadingSheet, ScanHeader } from '../../components/note';
import { Box, T } from '../../components/primitives';
import { Screen } from '../../components/ui';

const ROWS = [['Train', '$24'], ['Lunch', '$16'], ['Total', '$40']];

export default function Expenses() {
  return (
    <Screen>
      <ScanHeader hash={IMAGES.expensesReceipt} page={false} />
      <ReadingSheet label="Receipts" title="Expenses" meta={'Dec 11   /   Receipts   ·   Page 1'} onExpand={false}>
        <T x={24} y={142} s="B12" c="var(--ink-label)">ITEM</T>
        <T x={313} y={142} s="B12" c="var(--ink-label)">AMOUNT</T>
        {ROWS.map(([item, amount], i) => (
          <div key={item}>
            <Box x={24} y={162 + i * 48} w={342} h={1} bg="#e3e3e3" />
            <T x={24} y={174 + i * 48} s="B18" c="var(--ink-strong)">{item}</T>
            <T x={266} y={174 + i * 48} w={100} s="B18" al="right" c="var(--ink-strong)">{amount}</T>
          </div>
        ))}
      </ReadingSheet>
      <StatusBar />
      <Portrait />
      <GlassBack light />
      <MoreButton ctx="note" light />
      <BottomNav active="none" />
      <HomeIndicator />
    </Screen>
  );
}
