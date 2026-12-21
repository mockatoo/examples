# Your app would switch on RAILS_ENV/NODE_ENV, so production uses the real providers:
#   use_mock = ENV["RAILS_ENV"] != "production" && ENV["NODE_ENV"] != "production"
# This demo runs locally and in CI with RAILS_ENV and NODE_ENV unset, so the mock
# stays active; its committed .env sets MOCKATOO_FORCE=true.
# Delete that line from .env before you ship.
use_mock =
  (ENV["NODE_ENV"] != "production" && ENV["RAILS_ENV"] != "production") ||
  ENV["MOCKATOO_FORCE"] == "true"

# Optional origin override for Mockatoo's own tests; unset uses the hosted service.
origin = ENV["MOCKATOO_URL"].to_s.empty? ? "https://app.mockatoo.globalunderdog.com" : ENV["MOCKATOO_URL"]

credential = lambda do |name|
  value = ENV[name].to_s
  return value unless value.empty?
  return name.end_with?("_CLIENT_SECRET") ? "mockatoo-secret" : "mockatoo" if use_mock

  raise "Set #{name} before starting the app"
end

OmniAuth.config.allowed_request_methods = [:post]
OmniAuth.config.on_failure = proc do |env|
  OmniAuth::FailureEndpoint.new(env).redirect_to_failure
end

if use_mock
  # omniauth-google-oauth2 hardcodes Google's userinfo and tokeninfo URLs and
  # validates the ID token issuer against accounts.google.com.
  class MockGoogleOauth2 < OmniAuth::Strategies::GoogleOauth2
    option :name, "google_oauth2"

    def raw_info
      @raw_info ||= access_token.get("#{options.client_options[:site]}/v1/userinfo").parsed
    end

    def token_info(_access_token)
      {}
    end
  end
end

Rails.application.config.middleware.use OmniAuth::Builder do
  google_options = {
    scope: "openid email profile"
  }
  github_options = {
    scope: "user:email"
  }
  facebook_options = {
    scope: "email,public_profile",
    info_fields: "email,name"
  }

  # Only the mock needs its endpoints spelled out; the gems default to the
  # real providers' URLs.
  if use_mock
    google_options[:skip_jwt] = true
    google_options[:client_options] = {
      site: "#{origin}/google",
      authorize_url: "#{origin}/google/o/oauth2/v2/auth",
      token_url: "#{origin}/google/token"
    }

    github_options[:client_options] = {
      site: "#{origin}/github/api/v3",
      authorize_url: "#{origin}/github/login/oauth/authorize",
      token_url: "#{origin}/github/login/oauth/access_token"
    }

    facebook_options[:client_options] = {
      site: "#{origin}/facebook/graph",
      authorize_url: "#{origin}/facebook/dialog/oauth",
      token_url: "#{origin}/facebook/graph/oauth/access_token"
    }

    provider MockGoogleOauth2, credential.call("GOOGLE_CLIENT_ID"), credential.call("GOOGLE_CLIENT_SECRET"), google_options
  else
    provider :google_oauth2, credential.call("GOOGLE_CLIENT_ID"), credential.call("GOOGLE_CLIENT_SECRET"), google_options
  end

  provider :github, credential.call("GITHUB_CLIENT_ID"), credential.call("GITHUB_CLIENT_SECRET"), github_options
  provider :facebook, credential.call("FACEBOOK_CLIENT_ID"), credential.call("FACEBOOK_CLIENT_SECRET"), facebook_options
end
