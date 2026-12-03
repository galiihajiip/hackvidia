/** Shapes returned by the Aksa API (see ../../api/src/routes). */

export type Me = { id: string; name: string; handle: string; avatarUrl: string | null; bio: string | null };

export type Post = {
  id: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorAvatar: string | null;
  goalId: string | null;
  journeyGoal: string | null;
  journeyGradient: string | null;
  journeyDay: number | null;
  headline: string | null;
  content: string | null;
  photoUrl: string | null;
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
  createdAtMs: number;
};

export type Goal = {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  emoji: string | null;
  gradient: string | null;
  imageUrl: string | null;
  proofType: 'photo' | 'text';
  streak: number;
  totalDays: number;
  doneToday: boolean;
  createdAtMs: number;
};

export type HomeData = { goals: Goal[]; streak: number; activeDays: string[] };

export type Profile = Me & { followers: number; following: number; posts: number; isFollowing: boolean; streak: number };

export type Person = { id: string; name: string; handle: string; avatarUrl: string | null; bio?: string | null; isFollowing?: boolean };

export type Comment = { id: string; content: string; createdAtMs: number; authorId: string; authorName: string; authorAvatar: string | null };

export type DmThread = {
  id: string;
  lastMessageAt: number;
  peerId: string;
  peerName: string;
  peerAvatar: string | null;
  lastMessage: string | null;
  unread: number;
};

export type ChatMessage = { id: string; senderId: string; text: string; createdAtMs: number };

export type AppNotification = {
  id: string;
  type: string;
  body: string;
  href: string | null;
  read: boolean;
  createdAtMs: number;
  actorId: string | null;
  actorName: string | null;
  actorAvatar: string | null;
};
