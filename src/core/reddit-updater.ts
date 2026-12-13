import { reddit } from '@devvit/web/server';

import { STATUS_MARKER } from './content.ts';
import {
  isEditableByApp,
  isExistingStatusComment,
  isWeeklyDiscussionPost,
} from './selection.ts';

export type UpdateResult =
  | { action: 'comment-created'; postId: string }
  | { action: 'comment-edited'; commentId: string; postId: string }
  | { action: 'post-edited'; postId: string }
  | { action: 'post-not-found' };

export async function updateWeeklyDiscussion(options: {
  appSlug: string;
  subredditName: string;
  text: string;
  titleText: string;
}): Promise<UpdateResult> {
  const posts = await reddit
    .getHotPosts({ subredditName: options.subredditName, limit: 10, pageSize: 10 })
    .all();
  const weeklyPost = posts.find((post) => isWeeklyDiscussionPost(post, options.titleText));

  if (!weeklyPost) return { action: 'post-not-found' };

  if (isEditableByApp(weeklyPost.authorName, options.appSlug)) {
    await weeklyPost.edit({ text: options.text });
    return { action: 'post-edited', postId: weeklyPost.id };
  }

  const comments = await reddit
    .getComments({ postId: weeklyPost.id, limit: 500, pageSize: 100 })
    .all();
  const existingComment = comments.find((comment) =>
    isExistingStatusComment(comment, options.appSlug),
  );

  if (existingComment) {
    await existingComment.edit({ text: options.text, runAs: 'APP' });
    return {
      action: 'comment-edited',
      commentId: existingComment.id,
      postId: weeklyPost.id,
    };
  }

  const comment = await reddit.submitComment({
    id: weeklyPost.id,
    text: options.text,
    runAs: 'APP',
  });
  if (!comment.body.includes(STATUS_MARKER)) {
    console.warn(`Created status comment ${comment.id}, but the returned body lacks the marker.`);
  }
  return { action: 'comment-created', postId: weeklyPost.id };
}
