const { test, expect } = require('@playwright/test');
const path = require('path');
const { pathToFileURL } = require('url');

const APP = pathToFileURL(path.join(__dirname, '..', 'app', 'index.html')).href;

async function issue(page, { books, member = 'student', fine = false }) {
  await page.goto(APP);
  await page.selectOption('#memberType', member);
  await page.fill('#books', String(books));
  if (fine) await page.check('#fine');
  await page.click('#issueBtn');
}

const ACCEPTED = 'Books issued successfully';
const REJECTED = 'Issue rejected';

test('TC-01 Student issues 3 books with no fine', async ({ page }) => {
  await issue(page, { books: 3 });
  await expect(page.locator('#result')).toHaveText(ACCEPTED);
});

test('TC-03 Student with unpaid fine is rejected', async ({ page }) => {
  await issue(page, { books: 3, fine: true });
  await expect(page.locator('#result')).toHaveText(REJECTED);
});

test('TC-05 Student requesting 8 books is rejected', async ({ page }) => {
  await issue(page, { books: 8 });
  await expect(page.locator('#result')).toHaveText(REJECTED);
});

test('TC-06 Faculty issues 8 books with no fine', async ({ page }) => {
  await issue(page, { books: 8, member: 'faculty' });
  await expect(page.locator('#result')).toHaveText(ACCEPTED);
});

test('TC-09 Student at upper bound (5) is accepted', async ({ page }) => {
  await issue(page, { books: 5 });
  await expect(page.locator('#result')).toHaveText(ACCEPTED);
});

test('TC-10 Student above upper bound (6) is rejected', async ({ page }) => {
  await issue(page, { books: 6 });
  await expect(page.locator('#result')).toHaveText(REJECTED);
});

test('TC-12 Faculty at upper bound (10) is accepted', async ({ page }) => {
  await issue(page, { books: 10, member: 'faculty' });
  await expect(page.locator('#result')).toHaveText(ACCEPTED);
});

test('TC-13 Faculty above upper bound (11) is rejected', async ({ page }) => {
  await issue(page, { books: 11, member: 'faculty' });
  await expect(page.locator('#result')).toHaveText(REJECTED);
});

test('TC-15 Zero books is rejected', async ({ page }) => {
  await issue(page, { books: 0 });
  await expect(page.locator('#result')).toHaveText(REJECTED);
});

test('TC-19 Non-numeric input is rejected', async ({ page }) => {
  await issue(page, { books: 'abc' });
  await expect(page.locator('#result')).toHaveText(REJECTED);
});
