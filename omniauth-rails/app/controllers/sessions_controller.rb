class SessionsController < ApplicationController
  def create
    auth = request.env["omniauth.auth"]
    email = auth&.dig("info", "email")

    if email.to_s.empty?
      redirect_to "/?error=sign-in"
      return
    end

    reset_session
    session[:email] = email
    redirect_to "/"
  end

  def failure
    redirect_to "/?error=sign-in"
  end

  def destroy
    reset_session
    redirect_to "/"
  end
end
