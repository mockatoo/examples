import "./env.js";
import {
	All,
	Controller,
	Get,
	Module,
	Next,
	Param,
	Post,
	Req,
	Res,
} from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { PassportModule } from "@nestjs/passport";
import cookieSession from "cookie-session";
import type { NextFunction, Request, Response } from "express";
import { configurePassport, passport, providers } from "./auth.js";

const escapeHtml = (value: string) =>
	value.replace(
		/[&<>"']/g,
		(character) =>
			({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
				character
			] as string,
	);

const page = (email?: string, error?: string) => {
	const configuredProviders = providers();
	const defaultProvider = configuredProviders[0]?.id ?? "google";
	const providerButtons = configuredProviders
		.map(
			(provider) =>
				`<form method="get" action="/auth/${provider.id}"><button class="provider" type="submit"><span aria-hidden="true" class="logo ${provider.id}">${provider.name[0]}</span>Sign in with ${provider.name}</button></form>`,
		)
		.join("");
	const alert = error
		? `<p class="error" role="alert">Sign-in failed. Authorization was declined or could not be completed. Please try again.</p>`
		: "";
	const content = email
		? `<p class="signed-in">You are logged in as <strong>${escapeHtml(email)}</strong></p><form method="post" action="/sign-out"><button type="submit">Sign out</button></form>`
		: `<p>Choose a provider to sign in through Mockatoo's standard OAuth flow.</p>${alert}<form method="get" action="/auth/${defaultProvider}"><button type="submit">Sign in</button></form><div class="providers">${providerButtons}</div>`;
	return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>NestJS + Passport</title><style>
body{margin:0;background:#f4f5f2;color:#202a37;font:16px/1.6 system-ui,sans-serif}main{max-width:500px;margin:12vh auto;padding:32px;background:#fff;border-radius:16px;box-shadow:0 8px 30px #163c2e12}h1{font-size:28px;margin:.2rem 0 1rem}p{overflow-wrap:anywhere}.providers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.7rem;margin-top:1rem}button{background:#204f3d;color:#fff;border:0;border-radius:8px;padding:12px 20px;font:inherit;font-weight:650;cursor:pointer}button:hover{background:#163c2e}button:focus-visible{outline:3px solid #78af92;outline-offset:3px}.provider{width:100%;display:flex;align-items:center;justify-content:center;gap:.55rem;background:#fff;color:#204f3d;border:1px solid #c9d8ce;padding:.7rem .35rem;font-size:.9rem}.provider:hover{background:#edf4ef}.logo{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#e4ede7;color:#204f3d;font-size:.8rem;font-weight:800}.error{color:#8a2222;background:#fff0f0;border:1px solid #e5bcbc;border-radius:8px;padding:.7rem}.signed-in{margin-bottom:1.5rem}@media(max-width:540px){main{margin:24px;padding:24px}.providers{grid-template-columns:1fr}}
</style></head><body><main><p>Framework example</p><h1>NestJS + Passport</h1>${content}</main><script>
for (const button of document.querySelectorAll("form button")) {
	const label = button.innerHTML;
	button.form.addEventListener("submit", () => {
		button.disabled = true;
		button.textContent = "Please wait…";
	});
	window.addEventListener("pageshow", () => {
		button.disabled = false;
		button.innerHTML = label;
	});
}
</script></body></html>`;
};

@Controller()
class AppController {
	@Get()
	home(@Req() request: Request, @Res() response: Response) {
		const user = request.session?.user as { email?: string } | undefined;
		return response
			.type("html")
			.send(page(user?.email, request.query.error as string));
	}

	@Get("auth/:provider")
	start(
		@Param("provider") name: string,
		@Req() request: Request,
		@Res() response: Response,
		@Next() next: NextFunction,
	) {
		if (!providers().some((provider) => provider.id === name))
			return response.redirect("/?error=sign-in");
		return passport.authenticate(name)(request, response, next);
	}

	@All("auth/:provider/callback")
	callback(
		@Param("provider") name: string,
		@Req() request: Request,
		@Res() response: Response,
		@Next() next: NextFunction,
	) {
		if (!providers().some((provider) => provider.id === name))
			return response.redirect("/?error=sign-in");
		if (request.method === "POST") {
			Object.defineProperty(request, "query", {
				value: request.body,
				writable: true,
			});
		}
		return passport.authenticate(
			name,
			(error: unknown, user?: Express.User | false) => {
				if (error || !user) return response.redirect("/?error=sign-in");
				request.session = request.session || {};
				request.session.user = user;
				return response.redirect("/");
			},
		)(request, response, next);
	}

	@Post("sign-out")
	signOut(@Req() request: Request, @Res() response: Response) {
		request.session = null;
		return response.redirect("/");
	}
}

@Module({
	imports: [PassportModule.register({ session: false })],
	controllers: [AppController],
})
class AppModule {}

async function bootstrap() {
	const secret = process.env.SESSION_SECRET;
	if (!secret || secret.length < 32)
		throw new Error(
			"Set SESSION_SECRET to a random secret of at least 32 characters.",
		);
	await configurePassport();
	const app = await NestFactory.create(AppModule);
	app.use(
		cookieSession({
			name: "session",
			keys: [secret],
			maxAge: 60 * 60 * 1000,
			httpOnly: true,
			sameSite: "lax",
			secure: process.env.NODE_ENV === "production",
		}),
	);
	app.use(passport.initialize());
	await app.listen(Number(process.env.PORT) || 3000);
}

void bootstrap();
