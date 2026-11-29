import { describe, expect, it } from 'vitest';
import { generatedTranslation, lookupGeneratedDictionary } from './generated-translations';

describe('generated translations', () => {
	it('uses English for unknown or absent locales and keeps French regional locales', () => {
		expect(generatedTranslation('es-ES', 'front.system.welcome.title')).toBe(
			'Welcome to SvelteKit'
		);
		expect(generatedTranslation(null, 'front.system.welcome.title')).toBe('Welcome to SvelteKit');
		expect(generatedTranslation('fr_CA', 'front.system.welcome.title')).toBe(
			'Bienvenue sur SvelteKit'
		);
	});
	it('resolves nested keys and rejects unsupported values', () => {
		const dictionary = { auth: { signIn: 'Connexion', count: 5 } };
		expect(lookupGeneratedDictionary(dictionary, 'auth.signIn')).toBe('Connexion');
		expect(lookupGeneratedDictionary(dictionary, 'auth.count')).toBeNull();
		expect(lookupGeneratedDictionary(dictionary, 'auth.unknown')).toBeNull();
		expect(lookupGeneratedDictionary(dictionary, '../unsafe')).toBeNull();
	});
	it('does not require generated files to exist for an initial build', () => {
		expect(generatedTranslation('fr', 'nonexistent.testing')).toBeNull();
		expect(generatedTranslation('fr', 'front.system.missing')).toBeNull();
		expect(generatedTranslation('fr', 'front.system.welcome.title')).toBe(
			'Bienvenue sur SvelteKit'
		);
		expect(generatedTranslation('en', 'front.system.welcome.docs')).toBe(
			'Visit the SvelteKit documentation'
		);
	});
});
