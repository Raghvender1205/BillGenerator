import { test, expect, type BrowserContext, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const mock = 'http://127.0.0.1:54329'

async function session(context: BrowserContext, expired = false) {
  const expires = Math.floor(Date.now() / 1000) + (expired ? -3600 : 3600)
  const encode = (value: unknown) =>
    Buffer.from(JSON.stringify(value)).toString('base64url')
  const accessToken = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({
    sub: '00000000-0000-4000-8000-000000000001',
    aud: 'authenticated',
    role: 'authenticated',
    exp: expires,
    iat: expires - 3600,
    test_id: test.info().testId,
  })}.dGVzdA`
  await context.addCookies([
    {
      name: 'sb-127-auth-token',
      value: `base64-${encode({
        access_token: accessToken,
        refresh_token: test.info().testId,
        expires_at: expires,
        expires_in: 3600,
        token_type: 'bearer',
        user: { id: '00000000-0000-4000-8000-000000000001' },
      })}`,
      url: 'http://127.0.0.1:3100',
    },
  ])
}

async function downloadBill(page: Page) {
  await page.getByPlaceholder('e.g. Alex Morgan').fill('Offline Landlord')
  await page.getByPlaceholder('e.g. Jamie Parker').fill('Offline Tenant')
  await page
    .getByPlaceholder('Flat / house number, street, city, postal code')
    .fill('12 Garden Road')
  await page
    .getByLabel('Amount for Monthly rent', { exact: true })
    .fill('18000')
  await expect(page.locator('.editor-bottom [role="status"]')).toHaveText(
    'Draft saved in this browser',
  )
  const download = page.waitForEvent('download')
  await page
    .getByRole('button', { name: 'Download invoice', exact: true })
    .click()
  expect(
    (await readFile((await (await download).path())!))
      .subarray(0, 5)
      .toString(),
  ).toBe('%PDF-')
  await page.reload()
  await expect(page.getByPlaceholder('e.g. Alex Morgan')).toHaveValue(
    'Offline Landlord',
  )
}

test('a new guest creates a PDF without contacting unavailable Supabase', async ({
  page,
  request,
}) => {
  await request.get(
    `${mock}/__scenario?mode=down&id=${encodeURIComponent(test.info().testId)}`,
  )
  await page.goto('/')
  await downloadBill(page)
  expect(
    (await (await request.get(`${mock}/__scenario`)).json()).requests,
  ).toBe(0)
})

for (const expired of [false, true]) {
  test(`hanging Supabase falls back to guest with ${expired ? 'expired' : 'existing'} session cookies`, async ({
    page,
    context,
    request,
  }) => {
    await request.get(
      `${mock}/__scenario?mode=slow&id=${encodeURIComponent(test.info().testId)}`,
    )
    await session(context, expired)
    const started = Date.now()
    await page.goto('/')
    await expect(page.getByLabel('Invoice number')).toBeEnabled()
    expect(Date.now() - started).toBeLessThan(9000)
    expect(
      (await (await request.get(`${mock}/__scenario`)).json()).requests,
    ).toBeGreaterThan(0)
    await downloadBill(page)
    const protectedResponse = await request.get('/api/invoice?guest=1')
    expect(protectedResponse.status()).toBe(401)
  })
}

test('database failures offer guest mode without signing out or exposing cloud data', async ({
  page,
  context,
  request,
}) => {
  await request.get(
    `${mock}/__scenario?mode=profile-down&id=${encodeURIComponent(test.info().testId)}`,
  )
  await session(context)
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: 'We couldn’t load your account' }),
  ).toBeVisible()
  await page
    .getByRole('link', { name: 'Continue as guest', exact: true })
    .click()
  await expect(page).toHaveURL('/?guest=1')
  await expect(
    page.getByRole('link', { name: 'Sign in', exact: true }),
  ).toBeVisible()
  await downloadBill(page)
  expect(
    (await context.cookies()).some(
      (cookie) => cookie.name === 'sb-127-auth-token',
    ),
  ).toBe(true)
})

test('explicit guest mode skips auth even with session cookies and hanging Supabase', async ({
  page,
  context,
  request,
}) => {
  await request.get(
    `${mock}/__scenario?mode=slow&id=${encodeURIComponent(test.info().testId)}`,
  )
  await session(context, true)
  await page.goto('/?guest=1')
  await downloadBill(page)
  expect(
    (await (await request.get(`${mock}/__scenario`)).json()).requests,
  ).toBe(0)
})
