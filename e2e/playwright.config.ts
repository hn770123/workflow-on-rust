import { defineConfig, devices } from '@playwright/test';

/**
 * Playwrightの設定ファイル
 * 日本語のコメントを含めています。
 */
export default defineConfig({
  testDir: './tests',
  /* テストを並列で実行するかどうか */
  fullyParallel: true,
  /* CI環境では fail on focus を強制する */
  forbidOnly: !!process.env.CI,
  /* リトライ回数 */
  retries: process.env.CI ? 2 : 0,
  /* 並列実行のワーカー数 */
  workers: process.env.CI ? 1 : undefined,
  /* レポートの形式 */
  reporter: 'html',
  /* 各テストの共通設定 */
  use: {
    /* ターゲットとなるベースURL。Docker環境などでは環境変数で上書き可能 */
    baseURL: process.env.BASE_URL || 'http://localhost:3000',

    /* 失敗した時にトレースを保存する */
    trace: 'on-first-retry',
  },

  /* 各ブラウザでの実行設定 */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
