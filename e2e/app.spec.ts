import { expect, test } from '@playwright/test'
import { loginAs } from './auth-helper'

test.describe.configure({ mode: 'serial' })

test('anonymous home is publicly browsable', async ({ page }) => {
  await page.goto('/en')
  await expect(page).toHaveURL(/\/(en)?$/)
  await expect(page.getByText('Find your future across East Africa')).toBeVisible()
})

test('anonymous private area (dashboard) redirects to login with next param', async ({ page }) => {
  await page.goto('/en/dashboard')
  await expect(page).toHaveURL(/\/login\?next=%2Fen%2Fdashboard/)
  await expect(page.getByText('Continue with Google')).toBeVisible()
})

test('anonymous admin area is gated', async ({ page }) => {
  await page.goto('/en/admin')
  await expect(page).toHaveURL(/\/login/)
})

test('locale: arabic login renders RTL', async ({ page }) => {
  await page.goto('/ar/login')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page.getByText('المتابعة عبر Google')).toBeVisible()
})

test('student home renders the 7 upgraded sections', async ({ page }) => {
  await loginAs(page, 'student')
  await page.goto('/en')
  await expect(page.getByText('Students helped')).toBeVisible()
  await expect(page.getByText('Next application deadline')).toBeVisible()
  await expect(page.getByText('Scholarships & Funding')).toBeVisible()
  await expect(page.getByText('Explore universities across East Africa')).toBeVisible()
})

test('student visa page renders requirements for Uganda', async ({ page }) => {
  await loginAs(page, 'student')
  await page.goto('/en/visa/uganda')
  await expect(page.getByText('Student Pass').first()).toBeVisible()
  await expect(page.getByText('Processing time')).toBeVisible()
})

test('full apply journey: profile, document upload, submit', async ({ page }) => {
  await loginAs(page, 'student')
  await page.goto('/en/apply')

  await page.getByPlaceholder('e.g. Amina Yusuf').fill('E2E Student')
  await page.getByPlaceholder('you@example.com').fill('e2e.student@test.eau')
  await page.getByPlaceholder('+256 700 000 000').fill('+256700000000')
  await page.getByLabel('Home country').selectOption({ label: 'Kenya' })
  await page.getByPlaceholder("e.g. St. Mary's College").fill('E2E High School')
  await page.getByPlaceholder('e.g. 2026').fill('2025')
  await page.getByLabel('Field of study').selectOption({ index: 1 })
  await page.getByRole('button', { name: 'Save profile' }).click()
  await expect(page.getByRole('button', { name: 'Edit' })).toBeVisible()

  await page.setInputFiles('input[type=file]', {
    name: 'transcript.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.4 test'),
  })
  await expect(page.getByText('transcript.pdf')).toBeVisible()

  await page.locator('label', { hasText: 'University *' }).locator('select').selectOption({ value: 'university-of-nairobi' })
  await page.locator('label', { hasText: 'Program *' }).locator('select').selectOption({ index: 1 })
  await page.locator('label', { hasText: 'Intake' }).locator('select').selectOption({ index: 0 })
  await page.getByRole('button', { name: 'Submit application' }).click()
  await expect(page.getByText(/Application submitted/)).toBeVisible()
})

test('admin outbox shows applications with forward and CSV export', async ({ page }) => {
  await loginAs(page, 'admin')
  await page.goto('/en/admin')
  await expect(page.getByText('Export CSV')).toBeVisible()
  await expect(page.getByText('Forward to university').first()).toBeVisible()
  await expect(page.getByText('University contact').first()).toBeVisible()
})