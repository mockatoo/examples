import { MOCKATOO_URL } from "@mockatoo/connect-authjs";
import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { useEffect, useState } from "react";
import { getSession } from "start-authjs";
import { authConfig } from "../lib/auth.server";
import { ProviderLogo } from "../lib/provider-logo";
import { providers } from "../lib/providers";

const fetchSession = createServerFn({ method: "GET" }).handler(() =>
	getSession(getRequest(), authConfig),
);

export const Route = createFileRoute("/")({
	validateSearch: (search: Record<string, unknown>): { error?: string } =>
		typeof search.error === "string" ? { error: search.error } : {},
	loader: () => fetchSession(),
	component: Home,
});

// Posts to Auth.js's own sign-in and sign-out endpoints with a fresh CSRF token.
async function authAction(path: string) {
	const csrf = await fetch("/api/auth/csrf");
	if (!csrf.ok) throw new Error("Could not load the CSRF token");
	const { csrfToken } = await csrf.json();
	const response = await fetch(`/api/auth/${path}`, {
		method: "POST",
		headers: { "X-Auth-Return-Redirect": "1" },
		body: new URLSearchParams({ csrfToken, callbackUrl: "/" }),
	});
	if (!response.ok) throw new Error("The auth request failed");
	const { url } = await response.json();
	window.location.assign(url);
}

function Home() {
	const session = Route.useLoaderData();
	const { error } = Route.useSearch();
	const [pending, setPending] = useState(false);
	const [actionError, setActionError] = useState("");

	useEffect(() => {
		const resetPending = () => setPending(false);
		window.addEventListener("pageshow", resetPending);
		return () => window.removeEventListener("pageshow", resetPending);
	}, []);

	async function submit(path: string, failure: string) {
		setPending(true);
		setActionError("");
		try {
			await authAction(path);
		} catch {
			setActionError(failure);
			setPending(false);
		}
	}

	return (
		<main>
			<section className="card" aria-labelledby="title">
				<a
					className="brand"
					href="https://github.com/mockatoo/examples/tree/main/authjs-tanstack-start"
				>
					<span className="brand-logo" aria-hidden="true" />
					Mockatoo Auth.js TanStack Start Example
				</a>
				{actionError ? (
					<p role="alert" className="error">
						{actionError}
					</p>
				) : (
					error !== undefined && (
						<p role="alert" className="error">
							Sign-in failed. The provider did not complete sign-in. You may
							have declined the authorization request. Please try again.
						</p>
					)
				)}
				{session?.user ? (
					<>
						<p className="signed-in">You are logged in</p>
						<h1 id="title" className="session-title">
							Your session
						</h1>
						<p>{session.user.email || session.user.name}</p>
						<pre className="session-json">
							<code>{JSON.stringify(session, null, 2)}</code>
						</pre>
						<a
							className="cta"
							href={MOCKATOO_URL}
							target="_blank"
							rel="noopener noreferrer"
						>
							Explore Mockatoo
						</a>
						<button
							type="button"
							className="secondary"
							disabled={pending}
							onClick={() =>
								submit("signout", "Sign-out failed. Please try again.")
							}
						>
							Sign out
						</button>
					</>
				) : (
					<>
						<h1 id="title">Welcome back</h1>
						<p>
							Please sign in with one of the providers below. We will request
							access to your basic profile and email where available.
						</p>
						<div className="providers">
							{providers.map((provider) => (
								<div className="provider" key={provider.id}>
									<button
										type="button"
										disabled={pending}
										onClick={() =>
											submit(
												`signin/${provider.id}`,
												"Sign-in failed. Please try again.",
											)
										}
									>
										<ProviderLogo id={provider.id} />
										Sign in with {provider.name}
									</button>
								</div>
							))}
						</div>
					</>
				)}
			</section>
		</main>
	);
}
