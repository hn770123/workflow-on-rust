# ビルドステージ
# edition2024 および依存関係の要求を満たすため、Rust 1.88 以上のイメージを使用
FROM rust:1.85-slim AS builder

WORKDIR /app

# 依存関係のキャッシュ効率化のため、まずは Cargo.toml と Lock ファイルをコピー
COPY Cargo.toml Cargo.lock ./

# 空の main.rs を作成してビルドすることで依存関係を先にコンパイルする
RUN mkdir src && echo "fn main() {}" > src/main.rs && cargo build --release && rm -rf src

# ソースコードとテンプレートをコピー
COPY src ./src
COPY templates ./templates

# ソースコードが更新されたことを認識させるため touch する
RUN touch src/main.rs

# アプリケーションのビルド
RUN cargo build --release

# 実行ステージ
FROM debian:bookworm-slim

WORKDIR /app

# 必要なランタイムライブラリのインストール (ヘルスチェック用のcurlを含む)
RUN apt-get update && apt-get install -y ca-certificates curl && rm -rf /var/lib/apt/lists/*

# ビルド成果物のコピー
COPY --from=builder /app/target/release/app .
COPY templates ./templates

# 実行
EXPOSE 3000
CMD ["./app"]
