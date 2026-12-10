import { providers } from "../lib/providers";
import { createClient } from "../lib/supabase";
import { signIn, signOut } from "./actions";
import { ProviderLogo } from "./provider-logo";
import SubmitButton from "./submit-button";

export default async function Page({
	searchParams,
}: {
	searchParams: Promise<{ error?: string }>;
}) {
	const supabase = await createClient();
	const [params, { data }] = await Promise.all([
		searchParams,
		supabase.auth.getClaims(),
	]);
	const email = data?.claims.email;
	return (
		<main>
			<section className="card" aria-labelledby="title">
				<a
					className="brand"
					href="https://github.com/mockatoo/examples/tree/main/supabase-next"
				>
					<span className="brand-logo" aria-hidden="true" />
					Mockatoo Supabase Next Example
				</a>
				{email ? (
					<>
						<h1 className="session-title" id="title">
							Signed in as
						</h1>
						<p className="email">{email}</p>
						<form action={signOut}>
							<SubmitButton className="secondary">Sign out</SubmitButton>
						</form>
					</>
				) : (
					<>
						<h1 id="title">Welcome back</h1>
						<p>
							Please sign in with one of the providers below. We will request
							access to your basic profile and email where available.
						</p>
						{params.error && (
							<p role="alert">
								{params.error === "access_denied"
									? "Sign-in failed because you cancelled it."
									: "Sign-in failed. Please try again."}
							</p>
						)}
						<div className="providers">
							{providers.map((provider) => (
								<div className="provider" key={provider.id}>
									<form action={signIn}>
										<input
											type="hidden"
											name="provider"
											value={provider.name}
										/>
										<SubmitButton>
											<ProviderLogo id={provider.logo} />
											{`Sign in with ${provider.name}`}
										</SubmitButton>
									</form>
								</div>
							))}
						</div>
					</>
				)}
			</section>
			<footer>Built with Supabase Auth and Mockatoo</footer>
		</main>
	);
}
