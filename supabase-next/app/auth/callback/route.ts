import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "../../../lib/supabase";

export async function GET(request: NextRequest) {
	const { searchParams, origin } = new URL(request.url);
	const error = searchParams.get("error");
	if (error)
		return NextResponse.redirect(
			new URL(`/?error=${encodeURIComponent(error)}`, origin),
		);
	const code = searchParams.get("code");
	if (!code)
		return NextResponse.redirect(new URL("/?error=missing_code", origin));
	const supabase = await createClient();
	const { error: exchangeError } =
		await supabase.auth.exchangeCodeForSession(code);
	if (exchangeError)
		return NextResponse.redirect(
			new URL(
				`/?error=${encodeURIComponent(exchangeError.code ?? "exchange_failed")}`,
				origin,
			),
		);
	return NextResponse.redirect(new URL("/", origin));
}
