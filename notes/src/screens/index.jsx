// Screen registry: route id → component. IDs match the Figma frame names on hi-fi//v6.3.
import { Blurred, Camera, ChoosePhoto } from './capture/Camera';
import Consent from './capture/Consent';
import Crop from './capture/Crop';
import { DraftLong, DraftTable, DraftText } from './capture/Drafts';
import Reading from './capture/Reading';
import { AIUnavailable, CouldNotRead, ImageSaved, Saved } from './capture/Results';
import SaveNote from './capture/SaveNote';
import AskAI, { S03, S04, S05 } from './home/AskAI';
import { collectionScreens } from './home/Collection';
import Drawer from './home/Drawer';
import Expenses from './home/Expenses';
import Home from './home/Home';
import Search from './home/Search';
import { FormatColor, FormatText } from './overlays/Format';
import More from './overlays/More';
import { P01, P02, P03, P04, P05 } from './profile/Profile';
import { CanvasEditor, ChecklistEditor, ChooseTemplate, Discard, HandwritingEditor, MemoEditor, NotebookEditor, QuickCreate, SavedChecklist, TextEditor } from './quick/Quick';
import CheckQuantity from './review/CheckQuantity';
import { CheckWordMulti, CorrectWord, LowConfidence, ReviewSuggestion } from './review/CheckWord';
import CopySheet from './review/CopySheet';
import EditNote from './review/EditNote';
import Export from './review/Export';
import Inbox from './review/Inbox';
import { R02, R02b, R05b, R09, R09m, R11, R11e } from './review/Note';
import { OriginalPage, SourceUnavailable } from './review/OriginalPage';
import { W01, W02, W03, W04, W05, W06, W07, W07b, W08, W09, W10, W10b, W11 } from './work/Work';
import { O01, O02, O03 } from './profile/Onboarding';

export const SCREENS = {
  // Home
  H01: Home, Drawer, S01: Search, S02: AskAI, S03, S04, S05, N01: Expenses, ...collectionScreens,
  More, FormatText, FormatColor,
  // Review & Reuse
  R01: Inbox, R11, R11e, R02, R02b, R03: OriginalPage, R03b: SourceUnavailable, R04: EditNote, R05: CopySheet, R05b,
  R06: ReviewSuggestion, R07: CorrectWord, R06m: CheckWordMulti, R06m3: () => <CheckWordMulti params={{ index: 2 }} />, R06L: LowConfidence, R08: CheckQuantity, R09, R09m, R10: Export,
  // Capture
  C01: Camera, C01b: ChoosePhoto, C02: (p) => <Camera {...p} params={{ detected: true }} />, C03: Blurred, C04: Crop, C04a: Consent, C05: Reading,
  C06: DraftText, C06L: DraftLong, C07: DraftTable, C08: SaveNote, C09: CouldNotRead, C09b: AIUnavailable, C10: Saved, C10b: ImageSaved,
  // Quick Note
  Q01: QuickCreate, Q02T: TextEditor, Q02H: HandwritingEditor, Q02K: ChecklistEditor, Q02C: CanvasEditor, Q02D: Discard,
  Q03: SavedChecklist, Q04: ChooseTemplate, Q05M: MemoEditor, Q05N: NotebookEditor,
  // Collaborate & Verify
  W01, W02, W03, W04, W05, W06, W07, W07b, W08, W09, W10, W10b, W11,
  // Profile
  P01, P02, P03, P04, P05,
  // First run
  O01, O02, O03,
};
