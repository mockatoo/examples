import { NuxtAuthHandler } from "#auth";
import { authOptions } from "../../../lib/auth";

const config = useRuntimeConfig();

export default NuxtAuthHandler(
	authOptions(
		process.env.NODE_ENV !== "production" || config.mockatooForce,
		config.public.mockatooUrl,
	),
);
