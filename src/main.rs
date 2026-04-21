use askama::Template;
use axum::{
    http::StatusCode,
    response::{Html, IntoResponse, Response},
    routing::get,
    Router,
};
use lambda_http::{run, Error};
use std::env;
use std::net::SocketAddr;

/// 挨拶を表示するためのテンプレート
#[derive(Template)]
#[template(path = "hello.html")]
struct HelloTemplate {
    message: String,
}

/// AskamaテンプレートをAxumのレスポンスに変換するためのラッパー
struct HtmlTemplate<T>(T);

impl<T> IntoResponse for HtmlTemplate<T>
where
    T: Template,
{
    fn into_response(self) -> Response {
        match self.0.render() {
            Ok(html) => Html(html).into_response(),
            Err(err) => (
                StatusCode::INTERNAL_SERVER_ERROR,
                format!("Failed to render template. Error: {}", err),
            )
                .into_response(),
        }
    }
}

/// / へのアクセスをハンドルする
async fn hello_handler() -> impl IntoResponse {
    HtmlTemplate(HelloTemplate {
        message: "Hello, World!".to_string(),
    })
}

/// アプリケーションのルーターを作成する
fn app() -> Router {
    Router::new().route("/", get(hello_handler))
}

#[tokio::main]
async fn main() -> Result<(), Error> {
    // ログの初期化
    tracing_subscriber::fmt::init();

    let app = app();

    // AWS_LAMBDA_RUNTIME_API 環境変数が存在する場合は Lambda として動作
    if env::var("AWS_LAMBDA_RUNTIME_API").is_ok() {
        tracing::info!("Starting Lambda runtime");
        run(app).await?;
    } else {
        // それ以外の場合は通常の HTTP サーバーとして動作 (オンプレ/ローカル)
        let addr = SocketAddr::from(([0, 0, 0, 0], 3000));
        tracing::info!("Starting HTTP server on {}", addr);
        let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
        axum::serve(listener, app).await.unwrap();
    }

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::{
        body::Body,
        http::{Request, StatusCode},
    };
    use http_body_util::BodyExt; // for collect
    use tower::ServiceExt; // for oneshot

    #[tokio::test]
    async fn test_hello_world() {
        let app = app();

        let response = app
            .oneshot(Request::builder().uri("/").body(Body::empty()).unwrap())
            .await
            .unwrap();

        assert_eq!(response.status(), StatusCode::OK);

        let body = response.into_body().collect().await.unwrap().to_bytes();
        let body_str = String::from_utf8(body.to_vec()).unwrap();
        assert!(body_str.contains("<h1>Hello, World!</h1>"));
    }
}
