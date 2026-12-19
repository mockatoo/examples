defmodule UeberauthPhoenixWeb.FetchSession do
  def init(options), do: options
  def call(conn, _options), do: Plug.Conn.fetch_session(conn)
end
