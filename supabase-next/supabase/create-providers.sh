# The Supabase CLI has no config.toml setting for custom providers, so this
# script creates them through the Auth admin API after `supabase start`.
# `supabase db reset` deletes them; run this script again to recreate them.
set -eu

eval "$(supabase status -o env)"
mockatoo="${MOCKATOO_URL:-https://app.mockatoo.globalunderdog.com}"

create() {
	body=$(mktemp)
	code=$(curl -sS -o "$body" -w '%{http_code}' -X POST \
		"$API_URL/auth/v1/admin/custom-providers" \
		-H "apikey: $SECRET_KEY" \
		-H "Authorization: Bearer $SECRET_KEY" \
		-H "Content-Type: application/json" \
		-d "$2")
	if [ "$code" = "200" ] || [ "$code" = "201" ]; then
		printf 'created %s\n' "$1"
	elif [ "$code" = "400" ] && grep -q '"error_code":"conflict"' "$body"; then
		printf '%s already exists\n' "$1"
	else
		cat "$body" >&2
		rm -f "$body"
		exit 1
	fi
	rm -f "$body"
}

google=$(printf '{
  "identifier": "custom:mockatoo-google",
  "name": "Mockatoo (Google)",
  "provider_type": "oidc",
  "client_id": "mockatoo",
  "client_secret": "mockatoo-secret",
  "issuer": "%s/google",
  "scopes": ["openid", "email", "profile"]
}' "$mockatoo")
create "custom:mockatoo-google" "$google"

microsoft=$(printf '{
  "identifier": "custom:mockatoo-microsoft",
  "name": "Mockatoo (Microsoft)",
  "provider_type": "oidc",
  "client_id": "mockatoo",
  "client_secret": "mockatoo-secret",
  "issuer": "%s/login.microsoftonline.com/00000000-0000-4000-8000-000000000001/v2.0",
  "scopes": ["openid", "email", "profile"]
}' "$mockatoo")
create "custom:mockatoo-microsoft" "$microsoft"

apple=$(printf '{
  "identifier": "custom:mockatoo-apple",
  "name": "Mockatoo (Apple)",
  "provider_type": "oidc",
  "client_id": "mockatoo",
  "client_secret": "mockatoo-secret",
  "issuer": "%s/apple",
  "scopes": ["openid", "email"]
}' "$mockatoo")
create "custom:mockatoo-apple" "$apple"
