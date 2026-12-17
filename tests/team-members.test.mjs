import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  DEFAULT_TEAM_MEMBERS,
  normalizeTeamImageUrl,
  normalizeTeamMember,
  resolvePublicTeamMembers,
} from '../src/data/teamMembers.js';

test('normalizeTeamImageUrl prefixes relative upload paths with a leading slash', () => {
  assert.equal(normalizeTeamImageUrl('uploads/manish-shahra.webp'), '/uploads/manish-shahra.webp');
  assert.equal(normalizeTeamImageUrl('/uploads/manish-shahra.webp'), '/uploads/manish-shahra.webp');
  assert.equal(
    normalizeTeamImageUrl('https://example.supabase.co/storage/v1/object/public/team-images/photo.webp'),
    'https://example.supabase.co/storage/v1/object/public/team-images/photo.webp'
  );
  assert.equal(normalizeTeamImageUrl(''), '/assets/logo-mark.webp');
});

test('resolvePublicTeamMembers falls back to defaults and hides hidden members', () => {
  const members = resolvePublicTeamMembers(null);
  assert.equal(members.length, DEFAULT_TEAM_MEMBERS.filter((m) => m.is_visible).length);
  assert.equal(members[0].name, 'Mr. Manish Shahra');
  assert.equal(members.some((m) => m.slug === 'akshay-chandre'), false);
});

test('resolvePublicTeamMembers sorts DB rows by sort_order and filters visibility', () => {
  const dbRows = [
    { id: '2', slug: 'b', name: 'Second Person', role: 'Director', image_url: '/uploads/b.webp', is_visible: true, sort_order: 2 },
    { id: '1', slug: 'a', name: 'First Person', role: 'MD', image_url: 'uploads/a.webp', is_visible: true, sort_order: 1 },
    { id: '3', slug: 'c', name: 'Hidden Person', role: 'VP', image_url: '/uploads/c.webp', is_visible: false, sort_order: 0 },
  ];
  const visible = resolvePublicTeamMembers(dbRows);
  assert.deepEqual(visible.map((m) => m.name), ['First Person', 'Second Person']);
  assert.equal(visible[0].img, '/uploads/a.webp');

  const normalized = normalizeTeamMember({ name: 'New Member', role: 'VP', bio: 'Short summary' });
  assert.equal(normalized.slug, 'new-member');
  assert.equal(normalized.fullBio, 'Short summary');
});
