import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { supabaseEnv } from "./lib/supabase";

export async function proxy(request: NextRequest) {
	let response = NextResponse.next({ request });
	const { url, key } = supabaseEnv();
	const supabase = createServerClient(url, key, {
		cookies: {
			getAll() {
				return request.cookies.getAll();
			},
			setAll(cookiesToSet) {
				for (const { name, value } of cookiesToSet)
					request.cookies.set(name, value);
				response = NextResponse.next({ request });
				for (const { name, value, options } of cookiesToSet)
					response.cookies.set(name, value, options);
			},
		},
	});
	await supabase.auth.getClaims();
	return response;
}

export const config = {
	matcher: [
		"/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
	],
};
