// C09 — Could not read (retry reuses the same scan) · C10 — Saved · C10b — Image saved
import { IMAGES } from '../../assets';
import { HomeIndicator, PageHeader, StatusBar } from '../../components/chrome';
import { Celebration } from '../../components/Celebration';
import { Img, T } from '../../components/primitives';
import { Button, Screen } from '../../components/ui';
import { useNav } from '../../lib/nav';
import { useStore } from '../../state/store';

export function CouldNotRead() {
  const { route, replace } = useNav();
  const { photo } = useStore();
  return (
    <Screen>
      <StatusBar />
      <PageHeader title="Scan" more="scan" />
      <Img hash={photo || IMAGES.italianVerbs} x={95} y={120} w={200} h={266} fit="cover" r={18} />
      <Img hash={IMAGES.signCross} x={267} y={104} w={48} h={48} />
      <T x={20} y={420} w={350} s="K19" al="center" c="var(--ink-strong)">Couldn’t read this page</T>
      <T x={20} y={454} w={350} s="M15" al="center" c="#393939">The handwriting is too faint. Your scan is kept.</T>
      <Button y={686} kind="secondary" label="Save image only" onTap={() => route('C09', 'saveImageOnly')} />
      <Button y={747} label="Retry same scan" onTap={() => replace('C05', 'fade')} />
      <HomeIndicator />
    </Screen>
  );
}

export function Saved({ params = {} }) {
  const { route } = useNav();
  const { word, quantity } = useStore();
  const order = params.doc === 'order';
  const title = params.title || (order ? 'Order sheet' : 'Reading list');
  const category = params.category || (order ? 'Work notes' : 'Notebooks');
  const open = !order ? 'R11' : null;
  const issue = order
    ? (quantity.status === 'needs' ? '1 quantity to check' : 'All checked')
    : (word.status === 'needs' ? '1 word to check' : 'All words checked');
  return (
    <Screen>
      <StatusBar />
      <PageHeader title="Scan" more="scan" />
      <Celebration lines={[
        { y: 430, node: <T w={390} s="K22" al="center" c="var(--ink-strong)">{`Saved to ${category}`}</T> },
        { y: 468, node: <T w={390} s="M15" al="center" c="#393939" style={{ whiteSpace: 'pre' }}>{`${title}  ·  ${issue}`}</T> },
        { y: 686, node: <Button x={20} y={0} kind="secondary" label="Back to Home" onTap={() => route('C10', 'home')} /> },
        { y: 747, node: <Button x={20} y={0} label="Open note" onTap={() => (open ? route('C10', 'openNote') : route('R01', 'reviewQuantity'))} /> },
      ]} />
      <HomeIndicator />
    </Screen>
  );
}

export function ImageSaved() {
  const { route } = useNav();
  return (
    <Screen>
      <StatusBar />
      <PageHeader title="Scan" more="scan" />
      <Celebration lines={[
        { y: 430, node: <T w={390} s="K22" al="center" c="var(--ink-strong)">Image saved</T> },
        { y: 468, node: <T w={390} s="M15" al="center" c="#393939">Saved to Notebooks as an image.</T> },
        { y: 686, node: <Button x={20} y={0} kind="secondary" label="Back to Home" onTap={() => route('C10b', 'home')} /> },
        { y: 747, node: <Button x={20} y={0} label="Open image" onTap={() => route('C10b', 'openImage')} /> },
      ]} />
      <HomeIndicator />
    </Screen>
  );
}

/** C09b — AI not responding (offline / timeout). The scan is kept; try again or keep the image. */
export function AIUnavailable() {
  const { route, replace } = useNav();
  const { photo } = useStore();
  return (
    <Screen>
      <StatusBar />
      <PageHeader title="Scan" more="scan" />
      <Img hash={photo || IMAGES.italianVerbs} x={95} y={120} w={200} h={266} fit="cover" r={18} />
      <Img hash={IMAGES.signWarning} x={267} y={104} w={48} h={48} />
      <T x={20} y={420} w={350} s="K19" al="center" c="var(--ink-strong)">AI isn’t responding</T>
      <T x={20} y={454} w={350} s="M15" al="center" c="#393939">Check your connection. Your scan is saved.</T>
      <Button y={687} kind="secondary" label="Save image only" onTap={() => route('C09b', 'saveImageOnly')} />
      <Button y={747} label="Try again" onTap={() => replace('C05', 'fade')} />
      <HomeIndicator />
    </Screen>
  );
}
