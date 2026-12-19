defmodule UeberauthPhoenix.MixProject do
  use Mix.Project

  def project do
    [
      app: :ueberauth_phoenix,
      version: "0.1.0",
      elixir: "~> 1.14",
      elixirc_paths: elixirc_paths(Mix.env()),
      start_permanent: Mix.env() == :prod,
      aliases: aliases(),
      deps: deps()
    ]
  end

  def application do
    [mod: {UeberauthPhoenix.Application, []}, extra_applications: [:logger, :crypto]]
  end

  defp elixirc_paths(:test), do: ["lib", "test/support"]
  defp elixirc_paths(_), do: ["lib"]

  defp deps do
    [
      {:phoenix, "1.7.18"},
      {:phoenix_template, "1.0.4"},
      {:phoenix_html, "4.1.1"},
      {:plug, "1.14.2"},
      {:plug_cowboy, "2.7.0"},
      {:jason, "1.4.1"},
      {:jose, "1.11.10"},
      {:ueberauth, "0.10.8"},
      {:ueberauth_google, "0.12.1"},
      {:ueberauth_github, "0.8.3"},
      {:ueberauth_apple, "0.6.1"},
      {:ueberauth_facebook, "0.10.0"},
      {:httpoison, "~> 2.3"},
      {:oauth2, "~> 2.1"}
    ]
  end

  defp aliases do
    [
      setup: ["deps.get"]
    ]
  end
end
