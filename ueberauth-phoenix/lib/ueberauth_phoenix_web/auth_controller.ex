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
    redirect(conn, to: "/?error=sign-in")
  end

  def callback(conn, _params) do
    redirect(conn, to: "/?error=sign-in")
  end
end
