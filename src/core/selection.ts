import { STATUS_MARKER } from './content.ts';

export type PostSummary = {
  authorName: string;
  stickied: boolean;
  title: string;
};

export type CommentSummary = {
  authorName: string;
  body: string;
};

export function sameUsername(left: string, right: string): boolean {
  return left.localeCompare(right, undefined, { sensitivity: 'accent' }) === 0;
}

export function isWeeklyDiscussionPost(post: PostSummary, titleText: string): boolean {
  return post.stickied && post.title.includes(titleText);
}

export function isEditableByApp(authorName: string, appSlug: string): boolean {
  return sameUsername(authorName, appSlug);
}

export function isExistingStatusComment(comment: CommentSummary, appSlug: string): boolean {
  return isEditableByApp(comment.authorName, appSlug) && comment.body.includes(STATUS_MARKER);
}
