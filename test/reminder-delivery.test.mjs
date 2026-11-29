import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sendReminderPush, sendReminderSms } from '../integrations/reminder-delivery.mjs';

test('SMS uses the configured template and accepts only provider confirmation', async () => {
  const config = { authKey: 'test', templateId: 'template', phone: '+919000000001', variables: { VAR1: 'sample' } };
  assert.equal(await sendReminderSms(config, async (url, request) => {
    assert.equal(url, 'https://control.msg91.com/api/v5/flow');
    assert.deepEqual(JSON.parse(request.body).recipients, [{ VAR1: 'sample', mobiles: '919000000001' }]);
    return Response.json({ type: 'success', message: 'test-id' });
  }), 'test-id');
  await assert.rejects(sendReminderSms(config, async () => Response.json({ type: 'error' })));
  await assert.rejects(sendReminderSms({ ...config, variables: { mobiles: '123' } }, () => assert.fail('Must not send')));
});

test('Firebase uses validation mode by default', async () => {
  let count = 0;
  await sendReminderPush({ projectId: 'test-project', assertion: 'test', deviceToken: 'test' }, async (url, request) => {
    if (++count === 1) {
      assert.equal(url, 'https://oauth2.googleapis.com/token');
      return Response.json({ access_token: 'test' });
    }
    assert.match(url, /fcm\.googleapis\.com/);
    assert.equal(JSON.parse(request.body).validate_only, true);
    return Response.json({ name: 'projects/test-project/messages/test' });
  });
  assert.equal(count, 2);
});
