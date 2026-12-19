defmodule UeberauthPhoenix.MockStrategies do
  # Ueberauth bakes provider options into its route map at compile time, so the
  # compile-time config in config/config.exs always registers these wrappers.
  # Each wrapper checks the mock mode at request time and delegates to the real
  # strategy in production, so real sign-ins never run mock-only code.
  def default_options(provider, strategy) do
    configured =
      :ueberauth
      |> Application.get_env(Ueberauth, [])
      |> Keyword.get(:providers, [])
      |> Keyword.get(provider, {strategy, []})
      |> elem(1)

    strategy.default_options() |> Keyword.merge(configured)
  end

  def mock_mode?, do: Application.get_env(:ueberauth_phoenix, :mock_mode, true)
end

defmodule UeberauthPhoenix.MockGoogle do
  import UeberauthPhoenix.MockStrategies, only: [mock_mode?: 0]

  def default_options,
    do: UeberauthPhoenix.MockStrategies.default_options(:google, Ueberauth.Strategy.Google)

  def run_request(conn, _options), do: Ueberauth.Strategy.run_request(conn, __MODULE__)
  def run_callback(conn, _options), do: Ueberauth.Strategy.run_callback(conn, __MODULE__)
  def handle_request!(conn), do: Ueberauth.Strategy.Google.handle_request!(conn)

  def handle_callback!(conn) do
    if mock_mode?() do
      # Mock-only: the real callback's userinfo call fails against real
      # Google, so its result is replaced with the claims from the
      # mock-signed id_token. Real mode delegates below, where the strategy
      # fetches Google's userinfo endpoint itself.
      result = Ueberauth.Strategy.Google.handle_callback!(conn)

      case result.private[:google_token] do
        %{other_params: %{"id_token" => id_token}} = token ->
          user = JOSE.JWT.peek_payload(id_token).fields

          %{result | assigns: Map.delete(result.assigns, :ueberauth_failure)}
          |> Plug.Conn.put_private(:google_token, token)
          |> Plug.Conn.put_private(:google_user, user)

        _ ->
          result
      end
    else
      Ueberauth.Strategy.Google.handle_callback!(conn)
    end
  end

  def handle_cleanup!(conn), do: Ueberauth.Strategy.Google.handle_cleanup!(conn)
  def uid(conn), do: Ueberauth.Strategy.Google.uid(conn)
  def info(conn), do: Ueberauth.Strategy.Google.info(conn)
  def credentials(conn), do: Ueberauth.Strategy.Google.credentials(conn)
  def extra(conn), do: Ueberauth.Strategy.Google.extra(conn)
end

defmodule UeberauthPhoenix.MockGithub do
  def default_options,
    do: UeberauthPhoenix.MockStrategies.default_options(:github, Ueberauth.Strategy.Github)

  def run_request(conn, _options), do: Ueberauth.Strategy.run_request(conn, __MODULE__)
  def run_callback(conn, _options), do: Ueberauth.Strategy.run_callback(conn, __MODULE__)
  def handle_request!(conn), do: Ueberauth.Strategy.Github.handle_request!(conn)
  def handle_callback!(conn), do: Ueberauth.Strategy.Github.handle_callback!(conn)
  def handle_cleanup!(conn), do: Ueberauth.Strategy.Github.handle_cleanup!(conn)
  def uid(conn), do: Ueberauth.Strategy.Github.uid(conn)
  def info(conn), do: Ueberauth.Strategy.Github.info(conn)
  def credentials(conn), do: Ueberauth.Strategy.Github.credentials(conn)
  def extra(conn), do: Ueberauth.Strategy.Github.extra(conn)
end

defmodule UeberauthPhoenix.MockApple do
  import UeberauthPhoenix.MockStrategies, only: [mock_mode?: 0]

  # Mock-only: Apple's token endpoint requires a client secret signed as a
  # JWT from a private key a test environment doesn't have, so the token
  # exchange is hand-rolled and the mock-signed id_token claims are read
  # without verification. Real mode delegates to the real strategy, which
  # verifies.
  def default_options,
    do: UeberauthPhoenix.MockStrategies.default_options(:apple, Ueberauth.Strategy.Apple)

  def run_request(conn, _options), do: Ueberauth.Strategy.run_request(conn, __MODULE__)
  def run_callback(conn, _options), do: Ueberauth.Strategy.run_callback(conn, __MODULE__)

  def handle_request!(conn), do: Ueberauth.Strategy.Apple.handle_request!(conn)

  def handle_callback!(%Plug.Conn{params: %{"code" => code, "id_token" => id_token}} = conn) do
    if mock_mode?() do
      claims = JOSE.JWT.peek_payload(id_token).fields
      config = Application.get_env(:ueberauth, Ueberauth.Strategy.Apple.OAuth, [])

      body =
        URI.encode_query(
          client_id: config[:client_id],
          client_secret: config[:client_secret],
          code: code,
          grant_type: "authorization_code",
          redirect_uri: Ueberauth.Strategy.Helpers.callback_url(conn)
        )

      case HTTPoison.post(config[:token_url], body, [
             {"content-type", "application/x-www-form-urlencoded"}
           ]) do
        {:ok, %HTTPoison.Response{status_code: 200, body: response}} ->
          token = response |> Jason.decode!() |> OAuth2.AccessToken.new()

          conn
          |> Plug.Conn.put_private(:apple_token, token)
          |> Plug.Conn.put_private(:apple_user, %{
            "uid" => claims["sub"],
            "email" => claims["email"]
          })

        _ ->
          Ueberauth.Strategy.Helpers.set_errors!(conn, [
            %Ueberauth.Failure.Error{message_key: "token", message: "Unable to exchange code"}
          ])
      end
    else
      Ueberauth.Strategy.Apple.handle_callback!(conn)
    end
  end

  def handle_callback!(conn), do: Ueberauth.Strategy.Apple.handle_callback!(conn)
  def handle_cleanup!(conn), do: Ueberauth.Strategy.Apple.handle_cleanup!(conn)
  def uid(conn), do: Ueberauth.Strategy.Apple.uid(conn)
  def info(conn), do: Ueberauth.Strategy.Apple.info(conn)
  def credentials(conn), do: Ueberauth.Strategy.Apple.credentials(conn)
  def extra(conn), do: Ueberauth.Strategy.Apple.extra(conn)
end

defmodule UeberauthPhoenix.MockFacebook do
  def default_options,
    do: UeberauthPhoenix.MockStrategies.default_options(:facebook, Ueberauth.Strategy.Facebook)

  def run_request(conn, _options), do: Ueberauth.Strategy.run_request(conn, __MODULE__)
  def run_callback(conn, _options), do: Ueberauth.Strategy.run_callback(conn, __MODULE__)
  def handle_request!(conn), do: Ueberauth.Strategy.Facebook.handle_request!(conn)
  def handle_callback!(conn), do: Ueberauth.Strategy.Facebook.handle_callback!(conn)
  def handle_cleanup!(conn), do: Ueberauth.Strategy.Facebook.handle_cleanup!(conn)
  def uid(conn), do: Ueberauth.Strategy.Facebook.uid(conn)
  def info(conn), do: Ueberauth.Strategy.Facebook.info(conn)
  def credentials(conn), do: Ueberauth.Strategy.Facebook.credentials(conn)
  def extra(conn), do: Ueberauth.Strategy.Facebook.extra(conn)
end
