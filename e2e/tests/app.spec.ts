import { test, expect } from '@playwright/test';

/**
 * メインページの基本的な動作を確認するテスト
 */
test.describe('メインページの動作確認', () => {

  test('初期表示が正しいこと', async ({ page }) => {
    // ページに遷移
    await page.goto('/');

    // タイトルの確認
    await expect(page).toHaveTitle(/Hello World/);

    // メインメッセージの確認
    const heading = page.locator('h1');
    await expect(heading).toContainText('Hello, HTMX + Alpine.js!');
  });

  test('Alpine.js による表示切替が動作すること', async ({ page }) => {
    await page.goto('/');

    // 最初は隠れているはずの要素を確認
    const alpineText = page.locator('text=これは Alpine.js によって制御されています。');
    await expect(alpineText).not.toBeVisible();

    // ボタンをクリック
    await page.click('button:has-text("Alpine.js で表示切替")');

    // 要素が表示されることを確認
    await expect(alpineText).toBeVisible();

    // 再度クリックして隠れることを確認
    await page.click('button:has-text("Alpine.js で表示切替")');
    await expect(alpineText).not.toBeVisible();
  });

  test('HTMX によるサーバーからのコンテンツ取得が動作すること', async ({ page }) => {
    await page.goto('/');

    // 初期状態のメッセージを確認
    const htmxResult = page.locator('#htmx-result');
    await expect(htmxResult).toContainText('ここにサーバーからのレスポンスが表示されます。');

    // HTMXボタンをクリック
    await page.click('button:has-text("HTMX でサーバーから取得")');

    // サーバーからのレスポンスが反映されたことを確認
    // ネットワークリクエストが発生するため、少し待機が必要な場合があるが、Playwrightのexpectは自動でリトライする
    await expect(htmxResult).toContainText('HTMXによってサーバーから取得されたコンテンツです。');
    await expect(htmxResult).toHaveClass(/text-red-500/);
  });

});
