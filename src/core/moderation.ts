import { reddit } from '@devvit/web/server';

export type CleanupResult = {
  checked: number;
  markedSpam: number;
};

export async function cleanCrowdControlComments(subredditName: string): Promise<CleanupResult> {
  const [comments, removalActions] = await Promise.all([
    reddit
      .getModQueue({ subreddit: subredditName, type: 'comment', limit: 25 })
      .all(),
    reddit
      .getModerationLog({ subredditName, type: 'removecomment', limit: 50, pageSize: 50 })
      .all(),
  ]);

  const redditRemovalIds = new Set(
    removalActions
      .filter((action) => action.moderatorName.toLocaleLowerCase('en-US') === 'reddit')
      .flatMap((action) => (action.target?.id ? [action.target.id] : [])),
  );

  const crowdControlComments = comments.filter(
    (comment) => comment.collapsedBecauseCrowdControl || redditRemovalIds.has(comment.id),
  );
  const results = await Promise.allSettled(
    crowdControlComments.map(async (comment) => await comment.remove(true)),
  );
  const failures = results.filter((result) => result.status === 'rejected');
  for (const failure of failures) {
    console.error('Failed to mark a Crowd Control comment as spam:', failure.reason);
  }

  return {
    checked: comments.length,
    markedSpam: results.length - failures.length,
  };
}
