/** Resolve the native Back origin; explicit build configuration takes precedence. */
export function apiBaseUrl(): string {
	const configured = import.meta.env.PUBLIC_API_URL?.trim();
	if (configured) return configured.replace(/\/$/, '');
	if (typeof window === 'undefined') {
		throw new Error('PUBLIC_API_URL is required outside the browser.');
	}
	const { protocol, hostname, port } = window.location;
	const backendHostname = hostname.startsWith('front.')
		? 'backend.' + hostname.slice(6)
		: hostname.startsWith('www.')
			? 'backend.' + hostname.slice(4)
			: hostname;
	return protocol + '//' + backendHostname + (port ? ':' + port : '');
}
