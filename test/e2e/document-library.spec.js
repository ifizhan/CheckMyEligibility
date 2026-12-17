import { expect, test } from '@playwright/test';

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jDXsAAAAASUVORK5CYII=', 'base64');

test('Documents opens a browsable profile library with uploads and PDF page previews', async ({ page }) => {
  const primary = {
    id: 'owner-profile', primary: true, name: 'Library owner', email: 'library@example.invalid', categories: ['citizen'],
    state: 'Karnataka', district: 'Dakshina Kannada', requires_email_verification: false,
    details: { preferredLanguage: 'en', dateOfBirth: '1994-05-10', gender: 'Prefer not to disclose', mobile: '9876543210',
      country: 'India', occupationTypes: 'not-working' }
  };
  const child = { ...primary, id: 'second-profile', primary: false, profile_owner_id: primary.id, name: 'Family member' };
  const docs = new Map([[primary.id, []], [child.id, []]]);
  await page.route(url => url.pathname === '/api/account', route => {
    const query = new URL(route.request().url()).searchParams;
    if (query.get('view') === 'profiles') return route.fulfill({ json: { profiles: [primary, child] } });
    return route.fulfill({ json: { account: query.get('profile_id') === child.id ? child : primary } });
  });
  await page.route(url => url.pathname === '/api/documents', async route => {
    const query = new URL(route.request().url()).searchParams;
    const library = docs.get(query.get('profile_id'));
    expect(library).toBeDefined();
    if (route.request().method() === 'POST') {
      const headers = route.request().headers();
      expect(headers['x-document-consent']).toBe('1');
      expect(headers['content-type']).toBe('application/pdf');
      const file = { id: 'file-one', name: decodeURIComponent(headers['x-document-name']), state: 'ready',
        category: headers['x-document-category'], media_type: 'application/pdf' };
      library.push(file);
      return route.fulfill({ status: 201, json: { id: file.id } });
    }
    if (query.has('ticket')) return route.fulfill({ contentType: 'image/png', headers: { 'X-Document-Pages': '2' }, body: png });
    if (query.get('view') === 'access') {
      expect(library.some(doc => doc.id === query.get('id'))).toBe(true);
      expect(query.get('preview')).toBe('1');
      expect([1, 2]).toContain(Number(query.get('page')));
      query.delete('view');
      query.set('ticket', 'test-only');
      return route.fulfill({ json: { url: '/api/documents?' + query } });
    }
    return route.fulfill({ json: { configured: true, documents: library } });
  });

  await page.goto('/#home');
  const nav = page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Documents' });
  await nav.click();
  await expect(nav).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { name: 'Saved documents' })).toBeVisible();
  await expect(page.getByText('This profile has no documents yet.')).toBeVisible();
  await expect(page.locator('#vault-profile-name')).toHaveText('Library owner');
  await expect(page.locator('#vault-upload')).toBeHidden();
  await page.getByRole('button', { name: 'Add a document', exact: true }).click();
  const form = page.locator('#vault-upload');
  await form.getByLabel('Document name').fill('Family income certificate');
  await form.getByLabel('Category').selectOption('income');
  await form.getByLabel('Choose a file').setInputFiles({ name: 'certificate.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 synthetic fixture') });
  await form.getByRole('checkbox').check();
  await form.getByRole('button', { name: 'Screen and upload' }).click();
  await expect(page.getByText('Saved to this profile.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Family income certificate' })).toBeVisible();
  await page.getByLabel('Search documents').fill('other certificate');
  await expect(page.getByText('No matching documents.')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await page.getByRole('button', { name: 'View document' }).click();
  const preview = page.getByRole('dialog', { name: 'Family income certificate' });
  await expect(preview.getByRole('img')).toBeVisible();
  await expect(preview.getByText('Page 1 of 2')).toBeVisible();
  await preview.getByRole('button', { name: 'Next page' }).click();
  await expect(preview.getByText('Page 2 of 2')).toBeVisible();
  await page.goBack();
  await expect(preview).toBeHidden();
  await expect(page).toHaveURL(/#docs$/);

  await page.locator('#active-person').selectOption(child.id);
  await expect(page.locator('#vault-profile-name')).toHaveText('Family member');
  await expect(page.getByText('This profile has no documents yet.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Family income certificate' })).toHaveCount(0);
  await page.locator('#active-person').selectOption(primary.id);
  await expect(page.getByRole('heading', { name: 'Family income certificate' })).toBeVisible();
  await page.locator('#language').click();
  await expect(page.getByRole('heading', { name: 'ಉಳಿಸಿದ ದಾಖಲೆಗಳು' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'ದಾಖಲೆ ವೀಕ್ಷಿಸಿ' })).toBeVisible();
});
