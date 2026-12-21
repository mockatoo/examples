require_relative "boot"

require "action_controller/railtie"
require "action_view/railtie"

Bundler.require(*Rails.groups)

module OmniauthRailsExample
  class Application < Rails::Application
    config.load_defaults 7.2
    config.eager_load = ENV["RAILS_ENV"] == "production"
    config.consider_all_requests_local = false
    config.public_file_server.enabled = true
    config.hosts.clear

    config.session_store :cookie_store, key: "_omniauth_rails_session"
    config.middleware.use ActionDispatch::Cookies
    config.middleware.use ActionDispatch::Session::CookieStore, key: "_omniauth_rails_session"

    session_secret = ENV["SESSION_SECRET"].to_s
    if session_secret.length < 32
      raise "Set SESSION_SECRET to at least 32 characters in .env.local"
    end

    config.secret_key_base = session_secret

    logger = ActiveSupport::Logger.new($stdout)
    logger.formatter = proc { |_severity, _datetime, _progname, msg| "#{msg}\n" }
    config.logger = ActiveSupport::TaggedLogging.new(logger)
    config.log_level = :info
  end
end
