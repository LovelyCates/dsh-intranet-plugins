window.__ModuleLoader__.load({
	id: "@lukstei/dsh-client-favicon",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		// src/client/favicon.ts
		const COLOR_INACTIVE = "rgba(128, 128, 128, 0.25)";
		const COLOR_RUNNING = "#00C853";
		const COLOR_REVIEW = "#FF9800";
		const COLOR_ALERT = "#EF4444";
		const COLOR_IDLE_PIP = COLOR_INACTIVE;
		const REVIEW_ORDER = [
			0,
			7,
			1,
			6,
			2,
			5,
			3,
			4
		];
		const RUNNING_ORDER = [
			4,
			5,
			3,
			6,
			2,
			7,
			1,
			0
		];
		function generateFaviconSvg({ running = 0, review = 0, alert = 0 } = {}) {
			const safeRunning = Math.max(0, Math.floor(running));
			const safeReview = Math.max(0, Math.floor(review));
			const safeAlert = Math.max(0, Math.floor(alert));
			const totalTicks = 8;
			const rInner = 3.7;
			const rOuter = 6.6;
			let ticks = "";
			for (let i = 0; i < totalTicks; i++) {
				const rad = (i * 45 - 90) * (Math.PI / 180);
				const x1 = (8 + rInner * Math.cos(rad)).toFixed(2);
				const y1 = (8 + rInner * Math.sin(rad)).toFixed(2);
				const x2 = (8 + rOuter * Math.cos(rad)).toFixed(2);
				const y2 = (8 + rOuter * Math.sin(rad)).toFixed(2);
				let strokeColor = COLOR_INACTIVE;
				if (RUNNING_ORDER.indexOf(i) < safeRunning) strokeColor = COLOR_RUNNING;
				else if (REVIEW_ORDER.indexOf(i) < Math.min(safeReview, totalTicks - safeRunning)) strokeColor = COLOR_REVIEW;
				ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${strokeColor}" stroke-width="2.6" stroke-linecap="round" />`;
			}
			const reviewOverflow = safeReview > Math.max(0, totalTicks - safeRunning);
			return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" shape-rendering="geometricPrecision">${ticks}${safeAlert > 0 ? `<circle cx="8" cy="8" r="2.4" fill="${COLOR_ALERT}" />` : reviewOverflow ? `<circle cx="8" cy="8" r="2.4" fill="${COLOR_REVIEW}" />` : `<circle cx="8" cy="8" r="1.8" fill="${COLOR_IDLE_PIP}" />`}</svg>`;
		}
		/**
		* Purpose: Render an SVG data URI displaying an 8-radial status badge with central alert/overflow pip.
		* Contract:
		* - Inputs: optional FaviconBadgeOptions ({ running, review, alert }).
		* - Outputs: SVG data URI string formatted as data:image/svg+xml,...
		* - Throws / Errors: Never throws.
		*/
		function renderFaviconBadgeUri(options = {}) {
			const svg = generateFaviconSvg(options);
			return `data:image/svg+xml,${encodeURIComponent(svg)}`;
		}
		// src/client/index.tsx
		const inject = ["sessions", "uiSession"];
		function apply(ctx) {
			const sessions = ctx.sessions;
			const originals = [...document.querySelectorAll("link[rel~='icon']")].map((link) => ({
				link,
				href: link.getAttribute("href")
			}));
			let created = null;
			let reviewCount = 0;
			const restore = () => {
				for (const { link, href } of originals) if (href === null) link.removeAttribute("href");
				else link.setAttribute("href", href);
				if (created !== null) {
					created.remove();
					created = null;
				}
			};
			const update = () => {
				const list = sessions.list.getSnapshot();
				const statuses = ctx.uiSession.sessionStatus.getSnapshot();
				const ids = /* @__PURE__ */ new Set([...list.ids, ...statuses.keys()]);
				let running = 0;
				let alerts = 0;
				for (const id of ids) {
					const status = statuses.get(id);
					const summary = list.byId[id];
					if (status !== void 0 && status.pendingInteraction !== void 0) alerts++;
					if (status !== void 0 && status.running !== void 0 ? status.running : summary !== void 0 && summary.running) running++;
				}
				if (running === 0 && alerts === 0 && reviewCount === 0) {
					restore();
					return;
				}
				const uri = renderFaviconBadgeUri({
					running,
					review: reviewCount,
					alert: alerts
				});
				if (originals.length > 0) for (const { link } of originals) link.href = uri;
				else {
					if (created === null) {
						created = document.createElement("link");
						created.rel = "icon";
						created.type = "image/svg+xml";
						document.head.appendChild(created);
					}
					created.href = uri;
				}
			};
			ctx.provide("faviconBadge", { setBadge: (badge) => {
				reviewCount = badge.reviewCount;
				update();
			} });
			ctx.effect(() => {
				update();
				const offList = sessions.list.subscribe(update);
				const offStatus = ctx.uiSession.sessionStatus.subscribe(update);
				return () => {
					offList();
					offStatus();
					restore();
				};
			}, "favicon: status badges");
		}
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});
