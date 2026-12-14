import test from 'node:test';
import assert from 'node:assert/strict';
import { findSmartMatches, transferTimeHour, UserProfile } from './smart_match';

test('Smart match algorithm identifies reciprocal barter match', () => {
  // Alice: teaches 1 (Python), wants 2 (English)
  const alice: UserProfile = {
    id: 1,
    username: 'alice',
    teachSkillIds: [1],
    learnSkillIds: [2],
    timeBalance: 3,
  };

  // Bob: teaches 2 (English), wants 1 (Python) -> 100% reciprocal match!
  const bob: UserProfile = {
    id: 2,
    username: 'bob',
    teachSkillIds: [2],
    learnSkillIds: [1],
    timeBalance: 2,
  };

  // Charlie: teaches 3 (Guitar), wants 2 (English) -> not reciprocal with Alice
  const charlie: UserProfile = {
    id: 3,
    username: 'charlie',
    teachSkillIds: [3],
    learnSkillIds: [2],
    timeBalance: 1,
  };

  const matches = findSmartMatches(alice, [alice, bob, charlie]);

  assert.equal(matches.length, 1);
  assert.equal(matches[0].partnerUsername, 'bob');
  assert.deepEqual(matches[0].theyTeachMeSkillIds, [2]);
  assert.deepEqual(matches[0].theyWantFromMeSkillIds, [1]);
  assert.equal(matches[0].synergyScore, 2);
});

test('Time banking hour transfer operates correctly', () => {
  const result = transferTimeHour(3, 1);
  assert.equal(result.success, true);
  assert.equal(result.newStudentBalance, 2);
  assert.equal(result.newTeacherBalance, 2);
});

test('Time banking rejects transfer when student balance is 0', () => {
  const result = transferTimeHour(0, 1);
  assert.equal(result.success, false);
  assert.match(result.error || '', /Недостаточно часов/);
});
