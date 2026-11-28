import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiBaseUrl } from './client';

afterEach(() => {
	vi.unstubAllEnvs();
	vi.unstubAllGlobals();
});

describe('Front Back origin', () => {
	it.each(['front.xt.local', 'www.xt.local'])(
		'resolves %s without build configuration',
		(hostname) => {
			vi.stubEnv('PUBLIC_API_URL', '');
			vi.stubGlobal('window', { location: { protocol: 'http:', hostname, port: '8080' } });
			expect(apiBaseUrl()).toBe('http://backend.xt.local:8080');
		}
	);
	it('uses the explicit origin for custom deployments', () => {
		vi.stubEnv('PUBLIC_API_URL', ' https://api.example.test/ ');
		expect(apiBaseUrl()).toBe('https://api.example.test');
	});
	it('fails outside the browser when no origin was configured', () => {
		vi.stubEnv('PUBLIC_API_URL', '');
		expect(() => apiBaseUrl()).toThrow('PUBLIC_API_URL');
	});
});
