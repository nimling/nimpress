import { test, expect } from '@playwright/test'
import { open } from './helpers'

test('the hero example renders the band', async ({ page }) => {
  const errors = await open(page, 'examples/hero')
  await expect(page.locator('.np-hero')).toBeVisible()
  expect(errors).toEqual([])
})

test('the changelog collection expands an entry from its hash', async ({ page }) => {
  const errors = await open(page, 'changelog#v2.4.0')
  await expect(page.locator('.np-changelog-entry-heading').first()).toBeVisible()
  await expect(page.locator('.np-changelog-entry-title', { hasText: 'Seven new page types' })).toBeVisible()
  expect(errors).toEqual([])
})

test('the changelog collection expands and collapses every entry', async ({ page }) => {
  const errors = await open(page, 'changelog')
  await expect(page.locator('.np-changelog-section').first()).toBeVisible()
  await page.getByRole('button', { name: 'Expand every entry' }).click()
  await expect(page.locator('.np-changelog-section:not(.open)')).toHaveCount(0)
  await page.getByRole('button', { name: 'Collapse every entry' }).click()
  await expect(page.locator('.np-changelog-section.open')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('the openapi example lists operations', async ({ page }) => {
  const errors = await open(page, 'examples/openapi')
  await expect(page.locator('.np-op-summary').first()).toBeVisible()
  await page.getByRole('button', { name: 'Collapse every group' }).click()
  await expect(page.locator('.np-tag-card:not(.collapsed)')).toHaveCount(0)
  await page.getByRole('button', { name: 'Expand every group' }).click()
  await expect(page.locator('.np-tag-card.collapsed')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('the mermaid example renders a diagram', async ({ page }) => {
  const errors = await open(page, 'examples/mermaid')
  await expect(page.locator('.np-mermaid-stage svg').first()).toBeVisible({ timeout: 15_000 })
  expect(errors).toEqual([])
})

test('the d2 example draws fenced and linked diagrams', async ({ page }) => {
  const errors = await open(page, 'examples/d2')
  const diagrams = page.locator('.np-d2-stage svg.np-d2-svg')
  await expect(diagrams).toHaveCount(4)
  await expect(diagrams.first().locator('.np-d2-shape')).toHaveCount(4)
  await expect(diagrams.nth(2).locator('.np-d2-row-name', { hasText: 'user_id' })).toBeVisible()
  await expect(page.locator('.np-d2-viewport[aria-label="Platform overview"]')).toBeVisible()
  await expect(page.locator('.np-diagram-error')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('the schema viewer mounts the diagram behind its shield', async ({ page }) => {
  const errors = await open(page, 'examples/schema-viewer')
  await expect(page.locator('.np-dbml-host').first()).toBeVisible({ timeout: 15_000 })
  expect(errors).toEqual([])
})
