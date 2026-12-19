import Config

# A real app would use the mock only outside production. This demo also sets
# MOCKATOO_FORCE=true so its production-like CI process still uses Mockatoo.
use_mock =
  System.get_env("NODE_ENV") != "production" or
    System.get_env("MOCKATOO_FORCE") == "true"

origin = System.get_env("MOCKATOO_URL") || "https://app.mockatoo.globalunderdog.com"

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
  client_secret: google_secret,
  site: origin <> "/google",
  authorize_url: "/o/oauth2/v2/auth",
  token_url: origin <> "/google/token"

config :ueberauth, Ueberauth.Strategy.Github.OAuth,
  client_id: github_id,
  client_secret: github_secret,
  site: origin <> "/github/api/v3",
  authorize_url: origin <> "/github/login/oauth/authorize",
  token_url: origin <> "/github/login/oauth/access_token",
  headers: [{"user-agent", "ueberauth-phoenix-example"}]

config :ueberauth, Ueberauth.Strategy.Apple.OAuth,
  client_id: apple_id,
  client_secret: apple_secret,
  site: origin <> "/apple",
  authorize_url: "/auth/authorize",
  token_url: origin <> "/apple/auth/token"

config :ueberauth, Ueberauth.Strategy.Facebook.OAuth,
  client_id: facebook_id,
  client_secret: facebook_secret,
  site: origin <> "/facebook/graph",
  authorize_url: origin <> "/facebook/dialog/oauth",
  token_url: "/oauth/access_token",
  token_method: :get

provider_options = [
  google: [
    default_scope: "openid profile email",
    userinfo_endpoint: origin <> "/google/v1/userinfo",
    state_param_cookie_same_site: "None"
  ],
  github: [default_scope: "user:email", state_param_cookie_same_site: "None"],
  apple: [
    default_scope: "name email",
    response_mode: "form_post",
    state_param_cookie_same_site: "None"
  ],
  facebook: [
    default_scope: "email,public_profile",
    profile_fields: "id,name,email",
    state_param_cookie_same_site: "None"
  ]
]

provider_options =
  if use_mock do
    Keyword.update!(provider_options, :apple, fn options ->
      Keyword.put(options, :public_keys, {UeberauthPhoenix.MockAppleKeys, :fetch, []})
    end)
  else
    provider_options
  end

config :ueberauth_phoenix, :mock_mode, use_mock

config :ueberauth, Ueberauth,
  providers:
    provider_options
    |> Enum.map(fn {name, options} ->
      strategy =
        case {use_mock, name} do
          {true, :google} -> UeberauthPhoenix.MockGoogle
          {true, :github} -> UeberauthPhoenix.MockGithub
          {true, :apple} -> UeberauthPhoenix.MockApple
          {true, :facebook} -> UeberauthPhoenix.MockFacebook
          {false, :google} -> Ueberauth.Strategy.Google
          {false, :github} -> Ueberauth.Strategy.Github
          {false, :apple} -> Ueberauth.Strategy.Apple
          {false, :facebook} -> Ueberauth.Strategy.Facebook
        end

      {name, {strategy, options}}
    end)

secret_key_base =
  System.get_env("SESSION_SECRET") || raise "Set SESSION_SECRET before starting the app"

port = String.to_integer(System.get_env("PORT") || "3000")

config :ueberauth_phoenix, UeberauthPhoenixWeb.Endpoint,
  secret_key_base: secret_key_base,
  http: [ip: {127, 0, 0, 1}, port: port],
  server: true
