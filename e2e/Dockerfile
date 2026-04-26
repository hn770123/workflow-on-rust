# Microsoft提供のPlaywrightイメージを使用
FROM mcr.microsoft.com/playwright:v1.49.0-noble

# 作業ディレクトリの設定
WORKDIR /e2e

# 依存関係ファイルのコピー
COPY package.json package-lock.json* ./

# 依存関係のインストール (npm ci を推奨)
RUN npm ci || npm install

# テストコードなどのコピー
COPY . .

# テストの実行コマンド
# BASE_URL は実行時に環境変数で指定することを想定
CMD ["npm", "test"]
