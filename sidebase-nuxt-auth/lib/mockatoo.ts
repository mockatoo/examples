// Optional origin override for Mockatoo's own tests; unset uses the hosted service.
export const mockatooUrl =
	process.env.MOCKATOO_URL || "https://app.mockatoo.globalunderdog.com";
