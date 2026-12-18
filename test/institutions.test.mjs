import { test } from 'node:test';
import assert from 'node:assert/strict';
import directory from '../datasets/karnataka-institutions.json' with { type: 'json' };
import lgd from '../datasets/lgd-locations.json' with { type: 'json' };
import schools from '../datasets/karnataka-schools.json' with { type: 'json' };
import cbseSchools from '../datasets/karnataka-schools-saras.json' with { type: 'json' };
import { institutionCourse, searchInstitutions } from '../src/institution-directory.js';

test('Karnataka institution search prioritizes the district and filters verified course groups', () => {
  const course = institutionCourse({ education: 'Undergraduate', degree: 'B.Tech' });
  const engineering = searchInstitutions(directory.entries, { district: 'Mangalore', course });
  assert.equal(engineering[0][2], 'Dakshina Kannada');
  assert.ok(engineering.every(row => row[4].includes('engineering')));
  assert.match(searchInstitutions(directory.entries, { course, query: 'pace' })[0][1], /P A COLLEGE OF ENGINEERING/i);
  const nursing = searchInstitutions(directory.entries, {
    course: institutionCourse({ education: 'Undergraduate', degree: 'B.Sc Nursing' }), district: 'Dakshina Kannada'
  });
  assert.ok(nursing.some(row => row[6] === 'nursing-bsc'));
  assert.ok(nursing.every(row => row[4].includes('nursing-bsc')));
  assert.ok(searchInstitutions(directory.entries, { course: 'pharmacy', query: 'Karavali' }).length);
  assert.ok(searchInstitutions(directory.entries, { course: 'dentistry', query: 'Shetty' }).length);
  assert.deepEqual(searchInstitutions(directory.entries, { course, state: 'Kerala' }), []);
  const districts = new Set(lgd.districts.filter(([, , state]) => state === '29').map(([, name]) => name));
  assert.deepEqual(new Set(directory.entries.map(row => row[2]).filter(Boolean)), districts);
});

test('school search includes the verified Mountain View listing and spelling variants', () => {
  const results = searchInstitutions(cbseSchools.entries, { course: 'school', query: 'Mountain View' });
  assert.equal(results.length, 2);
  assert.equal(results.find(row => row[0] === 'saras-830530')[2], 'Chikkamagaluru');
});

test('regional school listings support board and district search', () => {
  assert.equal(schools.entries.length, 56);
  const matches = searchInstitutions(schools.entries, { course: 'school', district: 'Dakshina Kannada', board: 'cbse' });
  assert.equal(matches[0][2], 'Dakshina Kannada');
  assert.ok(matches[0][1].includes('Vidyalaya'));
  assert.deepEqual(searchInstitutions(schools.entries, { course: 'school', board: 'karnataka' }), []);
  assert.deepEqual(searchInstitutions(schools.entries, { course: 'engineering' }), []);
});
