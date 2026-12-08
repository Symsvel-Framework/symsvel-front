<script lang="ts">
	import { provideProjectBrand } from '../lib/branding';
	import { onMount, type Component, type Snippet } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { apiBaseUrl } from '../lib/api/client';
	import { menuLocale } from '../lib/menu-locale';
	import {
		maintenanceState,
		probeMaintenance,
		requiresMaintenanceScreen
	} from '../lib/api/maintenance';
	import { generatedTranslation } from '../lib/i18n/generated-translations';
	import MaintenanceScreen from '#lib/maintenance/MaintenanceScreen.svelte';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	const brandName = provideProjectBrand();
	// Optional native GDPR entry, synchronized by Tooling, not a hard dependency.
	const PrivacyLayout = import.meta.glob<
		Component<{
			scope: 'app' | 'front';
			language?: string;
			showFooter?: boolean;
			children: Snippet;
		}>
	>('../lib/modules/gdpr/LayoutRuntime.svelte', { eager: true, import: 'default' })[
		'../lib/modules/gdpr/LayoutRuntime.svelte'
	];
	const MenuOutlet = import.meta.glob<Component<{ locale: string; placement: string }>>(
		'../lib/modules/menus/MenuOutlet.svelte',
		{ eager: true, import: 'default' }
	)['../lib/modules/menus/MenuOutlet.svelte'];
	const PrivacyRuntime = import.meta.glob<Component<{ scope: 'app' | 'front'; language?: string }>>(
		'../lib/modules/gdpr/Runtime.svelte',
		{ eager: true, import: 'default' }
	)['../lib/modules/gdpr/Runtime.svelte'];

	let ready = $state(false);
	let language = $state('en');
	const editorialLocale = $derived(
		menuLocale(
			language,
			String(page.route.id) === '/pages/[locale]/[slug]'
				? ((page.params as Record<string, string>).locale ?? '')
				: undefined
		)
	);
	const maintenanceRoute = $derived(
		(page.route.id ?? page.url.pathname).replace(/\/$/, '') === '/maintenance'
	);
	const blocked = $derived(requiresMaintenanceScreen($maintenanceState));
	const waiting = $derived(
		generatedTranslation(language, 'front.system.maintenance.waiting') ?? ''
	);

	onMount(() => {
		language = navigator.language;
		const controller = new AbortController();
		let pending = false;
		const check = async () => {
			if (pending || controller.signal.aborted) return;
			pending = true;
			try {
				await probeMaintenance(apiBaseUrl(), controller.signal);
			} finally {
				pending = false;
				if (!controller.signal.aborted) ready = true;
			}
		};
		void check();
		const interval = window.setInterval(() => {
			if (maintenanceRoute || blocked) void check();
		}, 5000);
		window.addEventListener('focus', check);
		return () => {
			controller.abort();
			window.clearInterval(interval);
			window.removeEventListener('focus', check);
		};
	});

	$effect(() => {
		if (!ready) return;
		if (blocked && !maintenanceRoute) {
			void goto(resolve('/maintenance'), { replaceState: true });
		} else if (maintenanceRoute && $maintenanceState === 'open') {
			void goto(resolve('/'), { replaceState: true });
		}
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	{#if !maintenanceRoute && !blocked}<title>{$brandName}</title>{/if}
</svelte:head>

{#snippet content()}
	{#if MenuOutlet}
		<MenuOutlet locale={editorialLocale} placement="shell.main" />
	{/if}
	{@render children()}
	{#if MenuOutlet}
		<MenuOutlet locale={editorialLocale} placement="shell.footer" />
	{/if}
{/snippet}

{#if maintenanceRoute}
	{@render children()}
{:else if blocked}
	<MaintenanceScreen />
{:else if !ready}
	<p role="status">{waiting}</p>
{:else if PrivacyLayout}
	<PrivacyLayout
		scope="front"
		language={typeof navigator === 'undefined' ? 'en' : navigator.language}
	>
		{@render content()}
	</PrivacyLayout>
{:else}
	{@render content()}
	{#if PrivacyRuntime}
		<PrivacyRuntime
			scope="front"
			language={typeof navigator === 'undefined' ? 'en' : navigator.language}
		/>
	{/if}
{/if}
