import { MOCKATOO_URL } from "@mockatoo/connect-better-auth";
import { createFileRoute } from "@tanstack/react-router";
import { SignIn } from "../components/sign-in";
import { getSession } from "../lib/auth.functions";

export const Route = createFileRoute("/")({
	validateSearch: (search: Record<string, unknown>): { error?: string } =>
		typeof search.error === "string" ? { error: search.error } : {},
	loader: () => getSession(),
	component: Home,
});

function Home() {
	const session = Route.useLoaderData();
	const { error } = Route.useSearch();
	return (
		<main>
			<section className="card" aria-labelledby="title">
				<a
					className="brand"
					href="https://github.com/mockatoo/examples/tree/main/better-auth-tanstack-start"
				>
					<span className="brand-logo" aria-hidden="true" />
					Mockatoo Better Auth TanStack Start Example
				</a>
				{session ? (
					<>
						<p className="signed-in">You are logged in</p>
						<h1 className="session-title" id="title">
							Your session
						</h1>
						<p className="email">{session.user.email}</p>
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
						<SignIn signedIn />
					</>
				) : (
					<>
						<h1 id="title">Welcome back</h1>
						<p>
							Please sign in with one of the providers below. We will request
							access to your basic profile and email where available.
						</p>
						<SignIn error={error} />
					</>
				)}
			</section>
			<footer>Built with Better Auth and Mockatoo</footer>
		</main>
	);
}
