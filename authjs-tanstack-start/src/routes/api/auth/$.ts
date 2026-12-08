import { createFileRoute } from "@tanstack/react-router";
import { StartAuthJS } from "start-authjs";
import { authConfig } from "../../../lib/auth.server";

const { GET, POST } = StartAuthJS(authConfig);

export const Route = createFileRoute("/api/auth/$")({
	server: {
		handlers: {
			GET: ({ request }) => GET({ request }),
			POST: ({ request }) => POST({ request }),
		},
	},
});
