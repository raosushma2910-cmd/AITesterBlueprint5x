import { expect, test } from '@playwright/test'

test('opens the dashboard and navigates to job pipeline', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('CareerPilot')
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
  await page.getByRole('link', { name: 'Job Pipeline' }).click()
  await expect(page.getByRole('heading', { name: 'Job Applications' })).toBeVisible()
})

test('opens responsive mobile navigation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/dashboard')
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible()
})

test('quick add opens the job form and profile opens settings', async ({ page }) => {
  await page.goto('/dashboard')
  await page.getByRole('button', { name: 'Quick Add', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Job Applications' })).toBeVisible()
  await expect(page.getByRole('dialog', { name: 'Add job application' })).toBeVisible()

  await page.getByRole('button', { name: 'Close' }).click()
  await page.getByRole('button', { name: 'Open profile settings' }).click()
  await expect(page.getByRole('heading', { name: 'Settings & Backup' })).toBeVisible()
})

test('notifications button opens follow-ups', async ({ page }) => {
  await page.goto('/dashboard')
  await page.getByRole('button', { name: 'Notifications' }).click()
  await expect(page.getByRole('heading', { name: 'Follow-ups & Calendar' })).toBeVisible()
})
