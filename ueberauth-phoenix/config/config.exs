import Config

config :ueberauth, Ueberauth,
  base_path: "/auth",
  providers: [
    google: {UeberauthPhoenix.MockGoogle, [default_scope: "openid profile email"]},
    github: {UeberauthPhoenix.MockGithub, [default_scope: "user:email"]},
    apple:
      {UeberauthPhoenix.MockApple,
       [
         default_scope: "name email",
         response_mode: "form_post",
         callback_methods: ["GET", "POST"]
       ]},
    facebook:
      {UeberauthPhoenix.MockFacebook,
       [default_scope: "email,public_profile", profile_fields: "id,name,email"]}
  ]

config :ueberauth_phoenix, UeberauthPhoenixWeb.Endpoint,
  render_errors: [formats: [html: UeberauthPhoenixWeb.ErrorHTML]],
  pubsub_server: UeberauthPhoenix.PubSub,
  live_view: [signing_salt: "ueberauth-phoenix"]

config :phoenix, :json_library, Jason
