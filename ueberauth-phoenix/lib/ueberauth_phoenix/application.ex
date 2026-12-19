defmodule UeberauthPhoenix.Application do
  use Application

  @impl true
  def start(_type, _args) do
    children = [UeberauthPhoenixWeb.Endpoint]
    opts = [strategy: :one_for_one, name: UeberauthPhoenix.Supervisor]
    Supervisor.start_link(children, opts)
  end

  @impl true
  def config_change(changed, _new, removed) do
    UeberauthPhoenixWeb.Endpoint.config_change(changed, removed)
  end
end
