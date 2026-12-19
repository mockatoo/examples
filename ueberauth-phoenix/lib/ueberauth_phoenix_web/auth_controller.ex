defmodule UeberauthPhoenixWeb.AuthController do
  use Phoenix.Controller

  def request(conn, _params), do: redirect(conn, to: "/")

  def callback(%{assigns: %{ueberauth_auth: auth}} = conn, _params) do
    conn
    |> Plug.Conn.fetch_session()
    |> put_session(:email, auth.info.email)
    |> redirect(to: "/")
  end

  def callback(%{assigns: %{ueberauth_failure: failure}} = conn, _params) do
    require Logger
    Logger.error("Ueberauth failure: #{inspect(failure)}")
    failed_response(conn)
  end

  def callback(conn, _params) do
    failed_response(conn)
  end

  defp failed_response(conn) do
    body = """
    <!doctype html><html lang="en"><head><meta charset="utf-8"><title>Sign-in failed</title></head>
    <body><main><p role="alert">Sign-in failed. Try again.</p><a href="/">Back to sign in</a></main></body></html>
    """

    conn
    |> Plug.Conn.put_resp_content_type("text/html")
    |> Plug.Conn.send_resp(200, body)
  end
end
