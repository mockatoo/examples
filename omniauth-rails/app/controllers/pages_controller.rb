class PagesController < ApplicationController
  def index
    @email = session[:email]
    @error = params[:error]
  end
end
