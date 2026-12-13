import assert from 'node:assert/strict';
import test from 'node:test';

import {
  isEditableByApp,
  isExistingStatusComment,
  isWeeklyDiscussionPost,
} from './selection.ts';

test('identifies the configured sticky weekly thread', () => {
  assert.equal(
    isWeeklyDiscussionPost(
      { authorName: 'AutoModerator', stickied: true, title: 'Weekly Discussion Thread - October 5' },
      'Weekly Discussion Thread',
    ),
    true,
  );
  assert.equal(
    isWeeklyDiscussionPost(
      { authorName: 'AutoModerator', stickied: false, title: 'Weekly Discussion Thread - October 5' },
      'Weekly Discussion Thread',
    ),
    false,
  );
});

test('matches the app account without case sensitivity', () => {
  assert.equal(isEditableByApp('rBostonBot', 'rbostonbot'), true);
  assert.equal(isEditableByApp('AutoModerator', 'rbostonbot'), false);
});

test('only reuses a marked comment owned by the app', () => {
  assert.equal(
    isExistingStatusComment(
      { authorName: 'rBostonBot', body: '### Boston Status Update ###\n\nLatest' },
      'rbostonbot',
    ),
    true,
  );
  assert.equal(
    isExistingStatusComment(
      { authorName: 'someone-else', body: '### Boston Status Update ###\n\nLatest' },
      'rbostonbot',
    ),
    false,
  );
});
