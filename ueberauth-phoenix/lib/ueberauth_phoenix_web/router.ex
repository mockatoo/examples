defmodule UeberauthPhoenixWeb.Router do
  use Phoenix.Router
  import Plug.Conn

  @session_options [
    store: :cookie,
    key: "_ueberauth_phoenix_session",
    signing_salt: "ueberauth-session",
    same_site: "Lax"
  ]

  pipeline :browser do
    plug(Plug.Session, @session_options)
    plug(:accepts, ["html"])
    plug(:fetch_query_params)
    plug(:fetch_session)
  end

  pipeline :auth do
    plug(Ueberauth)
  end

  scope "/", UeberauthPhoenixWeb do
    pipe_through([:browser])

    get("/", PageController, :index)
    post("/sign-out", PageController, :sign_out)
  end

  scope "/", UeberauthPhoenixWeb do
    pipe_through([:browser, :auth])

    get("/auth/:provider", AuthController, :request)
    get("/auth/:provider/callback", AuthController, :callback)
    post("/auth/:provider/callback", AuthController, :callback)
  end
end
