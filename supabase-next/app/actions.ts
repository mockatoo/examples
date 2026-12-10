"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { providers } from "../lib/providers";
import { createClient } from "../lib/supabase";

export async function signIn(formData: FormData) {
	const provider = providers.find((p) => p.name === formData.get("provider"));
	if (!provider) redirect("/?error=unknown_provider");
	const headerList = await headers();
	const host = headerList.get("host");
	if (!host) redirect("/?error=oauth_error");
	const proto = headerList.get("x-forwarded-proto") ?? "http";
	const supabase = await createClient();
	const { data, error } = await supabase.auth.signInWithOAuth({
		provider: provider.id,
		options: { redirectTo: `${proto}://${host}/auth/callback` },
	});
	if (error)
		redirect(`/?error=${encodeURIComponent(error.code ?? "oauth_error")}`);
	redirect(data.url);
}

export async function signOut() {
	const supabase = await createClient();
	await supabase.auth.signOut();
	redirect("/");
}
