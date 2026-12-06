import { observeMaintenance } from './maintenance';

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

/** Native public JSON transport. No credentials; observe every response, including errors. */
export async function publicApi<T>(path: string, signal?: AbortSignal): Promise<T> {
	if (!/^\/(?:api|apiopen)(?:\/|\?|$)/.test(path) || /[\\\r\n]/.test(path)) {
		throw new Error('Public API paths must be root-relative.');
	}
	const response = await fetch(apiBaseUrl() + path, {
		credentials: 'omit',
		signal,
		headers: { Accept: 'application/json' }
	});
	const payload: unknown = await response.json().catch(() => undefined);
	observeMaintenance(response, payload);
	if (!response.ok) throw new Error('Public API request failed.');
	return payload as T;
}
