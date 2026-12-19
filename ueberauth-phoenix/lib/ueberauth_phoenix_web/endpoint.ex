defmodule UeberauthPhoenixWeb.Endpoint do
  use Phoenix.Endpoint, otp_app: :ueberauth_phoenix

  @session_options [
    store: :cookie,
    key: "_ueberauth_phoenix_session",
    signing_salt: "ueberauth-session",
    same_site: "Lax"
  ]

  plug(Plug.Static, at: "/", from: :ueberauth_phoenix, only: ~w(assets mockatoo-logo.png))
  plug(Plug.Session, @session_options)
  plug(Plug.Parsers, parsers: [:urlencoded], pass: ["*/*"])
  plug(UeberauthPhoenixWeb.FetchSession)
  plug(UeberauthPhoenixWeb.Router)
end
