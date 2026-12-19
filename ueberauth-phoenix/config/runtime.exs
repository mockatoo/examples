import Config

# Your app would switch on NODE_ENV, so production uses the real providers:
#   const useMock = process.env.NODE_ENV !== "production";
# This demo runs locally and in CI with NODE_ENV unset, so the mock stays
# active; a deployment that sets NODE_ENV=production uses the real providers.
# The committed .env sets MOCKATOO_FORCE=true; delete that line to switch.
use_mock =
  System.get_env("NODE_ENV") != "production" or
    System.get_env("MOCKATOO_FORCE") == "true"

origin =
  case System.get_env("MOCKATOO_URL") do
    value when is_binary(value) and value != "" -> value
    _ -> "https://app.mockatoo.globalunderdog.com"
  end

credential = fn provider, mock ->
  case System.get_env(provider) do
    value when is_binary(value) and value != "" ->
      value

    _ when mock ->
      if String.ends_with?(provider, "_CLIENT_SECRET"), do: "mockatoo-secret", else: "mockatoo"

    _ ->
      raise "Set #{provider} before starting the app"
  end
end

client = fn provider ->
  prefix = String.upcase(provider)

  {credential.(prefix <> "_CLIENT_ID", use_mock),
   credential.(prefix <> "_CLIENT_SECRET", use_mock)}
end

{google_id, google_secret} = client.("google")
{github_id, github_secret} = client.("github")
{apple_id, apple_secret} = client.("apple")
{facebook_id, facebook_secret} = client.("facebook")

config :ueberauth, Ueberauth.Strategy.Google.OAuth,
  client_id: google_id,
  client_secret: google_secret

config :ueberauth, Ueberauth.Strategy.Github.OAuth,
  client_id: github_id,
  client_secret: github_secret,
  headers: [{"user-agent", "ueberauth-phoenix-example"}]

config :ueberauth, Ueberauth.Strategy.Apple.OAuth,
  client_id: apple_id,
  client_secret: apple_secret

config :ueberauth, Ueberauth.Strategy.Facebook.OAuth,
  client_id: facebook_id,
  client_secret: facebook_secret

# Only the mock needs its endpoints spelled out; the strategies default to the
# real providers' URLs.
if use_mock do
  config :ueberauth, Ueberauth.Strategy.Google.OAuth,
    site: origin <> "/google",
    authorize_url: "/o/oauth2/v2/auth",
    token_url: origin <> "/google/token"

  config :ueberauth, Ueberauth.Strategy.Github.OAuth,
    site: origin <> "/github/api/v3",
    authorize_url: origin <> "/github/login/oauth/authorize",
    token_url: origin <> "/github/login/oauth/access_token"

  config :ueberauth, Ueberauth.Strategy.Apple.OAuth,
    site: origin <> "/apple",
    authorize_url: "/auth/authorize",
    token_url: origin <> "/apple/auth/token"

  config :ueberauth, Ueberauth.Strategy.Facebook.OAuth,
    site: origin <> "/facebook/graph",
    authorize_url: origin <> "/facebook/dialog/oauth",
    token_url: "/oauth/access_token",
    token_method: :get
end

secret_key_base =
  System.get_env("SESSION_SECRET")
  |> case do
    secret when is_binary(secret) and byte_size(secret) >= 64 -> secret
    _ -> raise "Set SESSION_SECRET to at least 64 characters in .env.local"
  end

port = String.to_integer(System.get_env("PORT") || "3000")

config :ueberauth_phoenix, UeberauthPhoenixWeb.Endpoint,
  secret_key_base: secret_key_base,
  http: [ip: {127, 0, 0, 1}, port: port],
  server: true

config :ueberauth_phoenix, :mock_mode, use_mock
