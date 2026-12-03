import type { ComponentType, SVGProps } from 'react';
import {
  AddCircleIcon,
  AltArrowDownIcon,
  AltArrowLeftIcon,
  AltArrowRightIcon,
  AltArrowUpIcon,
  BellIcon,
  BellOffIcon,
  BookmarkIcon,
  CalendarIcon,
  ChatRoundIcon,
  CheckCircleIcon,
  ClockCircleIcon,
  CloseCircleIcon,
  CompassIcon,
  CopyIcon,
  CrownMinimalisticIcon,
  FireIcon,
  ForwardRightIcon,
  GiftIcon,
  GlobalIcon,
  HeartIcon,
  HomeIcon,
  InfoCircleIcon,
  LetterIcon,
  LockKeyholeIcon,
  LogoutIcon,
  MagnifierIcon,
  MenuDotsIcon,
  Palette2Icon,
  PenIcon,
  ArrowUpIcon,
  QuestionCircleIcon,
  RefreshIcon,
  SettingsIcon,
  ShareIcon,
  ShieldCheckIcon,
  StarIcon,
  TrashBinMinimalisticIcon,
  UserCircleIcon,
  UserPlusIcon,
  UsersGroupRoundedIcon,
} from '@solar-icons/react/linear';
import {
  ChatRoundIcon as ChatRoundBold,
  CheckCircleIcon as CheckCircleBold,
  CompassIcon as CompassBold,
  FireIcon as FireBold,
  HeartIcon as HeartBold,
  HomeIcon as HomeBold,

  UserCircleIcon as UserCircleBold,
} from '@solar-icons/react/bold';

/**
 * Same icon names as the native app's icon registry (a Solar icon wrapper).
 * Full native name → Solar component map: docs/recovery/reference/icon-map.json.
 * Explicit imports keep the bundle small; add entries here as screens are ported.
 */
type SolarIcon = ComponentType<SVGProps<SVGSVGElement> & { size?: number | string; color?: string; strokeWidth?: number }>;

const ICONS: Record<string, SolarIcon> = {
  home: HomeIcon,
  homeBold: HomeBold,
  compass: CompassIcon,
  'compass-bold': CompassBold,
  chat: ChatRoundIcon,
  chatRound: ChatRoundIcon,
  chatRoundBold: ChatRoundBold,
  userCircle: UserCircleIcon,
  userCircleBold: UserCircleBold,
  usersGroup: UsersGroupRoundedIcon,
  userPlus: UserPlusIcon,
  bell: BellIcon,
  bellOff: BellOffIcon,
  settings: SettingsIcon,
  menuDots: MenuDotsIcon,
  plus: AddCircleIcon,
  addCircle: AddCircleIcon,
  close: CloseCircleIcon,
  check: CheckCircleIcon,
  checkBold: CheckCircleBold,
  clock: ClockCircleIcon,
  heart: HeartIcon,
  heartBold: HeartBold,
  share: ShareIcon,
  'forward-right': ForwardRightIcon,
  pen: PenIcon,
  copy: CopyIcon,
  search: MagnifierIcon,
  fire: FireIcon,
  fireBold: FireBold,
  star: StarIcon,
  send: ArrowUpIcon,
  sendBold: ArrowUpIcon,
  altArrowLeft: AltArrowLeftIcon,
  altArrowRight: AltArrowRightIcon,
  altArrowDown: AltArrowDownIcon,
  altArrowUp: AltArrowUpIcon,
  logout: LogoutIcon,
  global: GlobalIcon,
  lock: LockKeyholeIcon,
  shield: ShieldCheckIcon,
  bookmark: BookmarkIcon,
  info: InfoCircleIcon,
  question: QuestionCircleIcon,
  letter: LetterIcon,
  gift: GiftIcon,
  palette: Palette2Icon,
  calendar: CalendarIcon,
  crown: CrownMinimalisticIcon,
  refresh: RefreshIcon,
  trash: TrashBinMinimalisticIcon,
};

export function Icon({ name, size = 24, className, strokeWidth = 1.5 }: { name: string; size?: number; className?: string; strokeWidth?: number }) {
  const C = ICONS[name];
  if (!C) {
    if (import.meta.env.DEV) console.warn(`[Icon] "${name}" not registered in Icon.tsx`);
    return <span style={{ width: size, height: size }} className={`inline-block ${className ?? ''}`} />;
  }
  return <C size={size} color="currentColor" strokeWidth={strokeWidth} className={className} aria-hidden />;
}
