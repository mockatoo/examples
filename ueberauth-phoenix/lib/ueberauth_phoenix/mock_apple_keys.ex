defmodule UeberauthPhoenix.MockAppleKeys do
  def fetch do
    origin = System.get_env("MOCKATOO_URL") || "https://app.mockatoo.globalunderdog.com"

    case HTTPoison.get(origin <> "/apple/auth/keys") do
      {:ok, %HTTPoison.Response{status_code: 200, body: body}} ->
        case Jason.decode(body) do
          {:ok, %{"keys" => keys}} -> {:ok, keys}
          _ -> {:error, :invalid_keys}
        end

      _ ->
        {:error, :invalid_response}
    end
  end
end
