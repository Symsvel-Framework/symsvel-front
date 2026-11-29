<script lang="ts">
	import { onMount } from 'svelte';
	import { generatedTranslation } from '../lib/i18n/generated-translations';

	// Front has no account or token: use a static English fallback until hydration.
	let language = $state('en');
	onMount(() => {
		language = navigator.language;
	});
	const title = $derived(
		generatedTranslation(language, 'front.system.welcome.title') ?? 'Welcome to SvelteKit'
	);
	const docs = $derived(
		generatedTranslation(language, 'front.system.welcome.docs') ??
			'Visit the SvelteKit documentation'
	);
</script>

<h1>{title}</h1>
<p><a href="https://svelte.dev/docs/kit">{docs}</a></p>
