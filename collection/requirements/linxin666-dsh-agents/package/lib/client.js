window.__ModuleLoader__.load({
	id: "@linxin666/dsh-agents",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		let _deepseek_ai_dsh_client_store = require("@deepseek-ai/dsh-client-store");
		//#region \0dsh-css:packages/dsh-agents/src/client/settings-card.module.css.mjs
		const css$1 = "._8nl6EG_card{--settings-card-radius:12px;--settings-card-header-pad:16px;--settings-card-header-gap:13px;--settings-card-title-size:15px;--settings-card-description-size:13px;--settings-card-body-inset:16px;--settings-card-motion:.18s;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);border-radius:var(--settings-card-radius);list-style:none;transition:border-color .16s,background .16s}._8nl6EG_card:hover{border-color:var(--dsw-alias-label-dimmed)}._8nl6EG_cardOpen{background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-label-dimmed)}._8nl6EG_cardNested{--settings-card-radius:10px;--settings-card-header-pad:10px 12px;--settings-card-header-gap:10px;--settings-card-title-size:13px;--settings-card-description-size:12px;--settings-card-body-inset:12px}._8nl6EG_cardNested ._8nl6EG_description{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}._8nl6EG_header{appearance:none;box-sizing:border-box;width:100%;font:inherit;color:inherit;text-align:left;cursor:pointer;border-radius:var(--settings-card-radius);align-items:center;gap:var(--settings-card-header-gap);padding:var(--settings-card-header-pad);background:0 0;border:0;display:flex}._8nl6EG_header:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}._8nl6EG_headerStatic{box-sizing:border-box;border-radius:var(--settings-card-radius);align-items:center;gap:var(--settings-card-header-gap);width:100%;padding:var(--settings-card-header-pad);display:flex}._8nl6EG_headText{flex-direction:column;flex:1;gap:4px;min-width:0;display:flex}._8nl6EG_mark{background:var(--dsw-alias-bg-module-platform);width:34px;height:34px;color:var(--dsw-alias-label-secondary);border-radius:10px;flex:none;place-items:center;transition:color .16s;display:grid}._8nl6EG_header:hover ._8nl6EG_mark,._8nl6EG_cardOpen ._8nl6EG_mark{color:var(--dsw-alias-label-primary)}._8nl6EG_name{color:var(--dsw-alias-label-primary);font-size:var(--settings-card-title-size);font-weight:600;line-height:1.4}._8nl6EG_description{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}._8nl6EG_headerAction{flex:none;align-items:center;display:inline-flex}._8nl6EG_chevron{color:var(--dsw-alias-label-tertiary);flex:none;width:16px;height:16px;transition:transform .16s,color .16s}._8nl6EG_header:hover ._8nl6EG_chevron{color:var(--dsw-alias-label-secondary)}._8nl6EG_chevronOpen{transform:rotate(180deg)}._8nl6EG_disclosure{opacity:0;transition:grid-template-rows var(--settings-card-motion) ease, opacity var(--settings-card-motion) ease;grid-template-rows:0fr;display:grid}._8nl6EG_disclosure[data-state=collapsed],._8nl6EG_disclosure[data-state=entering],._8nl6EG_disclosure[data-state=closing]{overflow:hidden}._8nl6EG_disclosure[data-state=entering],._8nl6EG_disclosure[data-state=shown]{opacity:1;grid-template-rows:1fr}._8nl6EG_disclosure>._8nl6EG_body{min-height:0}._8nl6EG_body{border-top:1px solid var(--dsw-alias-border-l2);margin:0 var(--settings-card-body-inset);padding-bottom:8px;container:_8nl6EG_settings-card/inline-size}._8nl6EG_readOnly{color:var(--dsw-alias-label-secondary);margin:12px 0 0;font-size:12px;line-height:1.5}._8nl6EG_notExposed{color:var(--dsw-alias-state-warn-primary);margin:12px 0 0;font-size:12px;line-height:1.5}._8nl6EG_failed{color:var(--dsw-alias-state-error-primary,#b42318);overflow-wrap:anywhere;margin:8px 0 4px;font-size:12px;line-height:18px}._8nl6EG_field{grid-template-columns:minmax(0,1fr) fit-content(50%);grid-template-areas:\"_8nl6EG_head _8nl6EG_control\"\"_8nl6EG_hint _8nl6EG_control\";align-items:center;gap:4px 24px;padding:16px 0;display:grid}._8nl6EG_field>._8nl6EG_head{grid-area:_8nl6EG_head}._8nl6EG_field>:is(._8nl6EG_hint,._8nl6EG_invalid){grid-area:_8nl6EG_hint}._8nl6EG_field>:not(._8nl6EG_head,._8nl6EG_hint,._8nl6EG_invalid){grid-area:_8nl6EG_control;justify-self:end;max-width:100%}._8nl6EG_field+._8nl6EG_field{border-top:1px solid var(--dsw-alias-border-l2)}._8nl6EG_head{align-items:center;gap:8px;display:flex}._8nl6EG_label{min-width:0;color:var(--dsw-alias-label-primary);flex:1;font-size:14px;font-weight:400;line-height:22px}._8nl6EG_badges{align-items:center;gap:8px;display:inline-flex}._8nl6EG_badge{white-space:nowrap;background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-secondary);border-radius:999px;padding:1px 8px;font-size:11px;font-weight:500;line-height:17px}._8nl6EG_reset{font:inherit;color:var(--dsw-alias-label-secondary);cursor:pointer;background:0 0;border:none;padding:0;font-size:12px;line-height:1.5}._8nl6EG_reset:hover:not(:disabled){color:var(--dsw-alias-label-primary)}._8nl6EG_reset:disabled{cursor:default}._8nl6EG_reset:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}._8nl6EG_segmentGroup{background:color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent);border-radius:8px;flex-wrap:wrap;align-items:center;gap:2px;padding:2px;display:inline-flex;position:relative}._8nl6EG_segment{appearance:none;color:var(--dsw-alias-label-secondary);font:inherit;white-space:nowrap;cursor:pointer;background:0 0;border:0;border-radius:7px;margin:0;padding:3px 12px;font-size:13px;font-weight:500;line-height:18px;transition:background-color .12s,color .12s}._8nl6EG_segment:hover:not(:disabled):not([data-active]){color:var(--dsw-alias-label-primary)}._8nl6EG_segmentGroup:not([data-pill])>._8nl6EG_segment[data-active],._8nl6EG_segmentGroup[data-pill]:before{background:var(--dsw-alias-bg-overlay,var(--dsw-alias-bg-layer-3));box-shadow:0 1px 2px #14141314}body[data-ds-dark-theme] ._8nl6EG_segmentGroup:not([data-pill])>._8nl6EG_segment[data-active],body[data-ds-dark-theme] ._8nl6EG_segmentGroup[data-pill]:before{box-shadow:none;background:#ffffff24}._8nl6EG_segment[data-active]{color:var(--dsw-alias-label-primary)}._8nl6EG_segmentGroup[data-pill]:before{content:\"\";width:var(--segment-pill-w,0px);height:var(--segment-pill-h,0px);transform:translate(var(--segment-pill-x,0px), var(--segment-pill-y,0px));pointer-events:none;border-radius:7px;transition:transform .24s cubic-bezier(.22,.61,.36,1),width .24s cubic-bezier(.22,.61,.36,1),height .24s cubic-bezier(.22,.61,.36,1);position:absolute;top:0;left:0}._8nl6EG_segmentGroup>*{z-index:1;position:relative}._8nl6EG_segment:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}._8nl6EG_segment:disabled{cursor:not-allowed;opacity:.45}._8nl6EG_segmentGroup[data-pill]:has(>._8nl6EG_segment:disabled):before{opacity:.45}._8nl6EG_input,._8nl6EG_select{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);height:34px;font:inherit;color:var(--dsw-alias-label-primary);border-radius:8px;padding:0 12px;font-size:13px;line-height:1.5}._8nl6EG_input:focus-visible,._8nl6EG_select:focus-visible{border-color:var(--dsw-alias-brand-primary);outline:none}._8nl6EG_input:disabled,._8nl6EG_select:disabled{color:var(--dsw-alias-label-tertiary);cursor:default}._8nl6EG_inputInvalid{border:1px solid var(--dsw-alias-state-error-primary,#b42318);background:var(--dsw-alias-bg-layer-3);height:34px;font:inherit;color:var(--dsw-alias-label-primary);border-radius:8px;padding:0 12px;font-size:13px;line-height:1.5}._8nl6EG_inputInvalid:focus-visible{outline:2px solid var(--dsw-alias-state-error-primary,#b42318);outline-offset:1px;border-color:var(--dsw-alias-state-error-primary,#b42318)}._8nl6EG_field>:is(._8nl6EG_input,._8nl6EG_inputInvalid,._8nl6EG_select,._8nl6EG_selectWrap,._8nl6EG_rangeAnchor){box-sizing:border-box;width:220px}._8nl6EG_rangeAnchor>:is(._8nl6EG_input,._8nl6EG_inputInvalid){box-sizing:border-box;width:100%}@container _8nl6EG_settings-card (width<=440px){._8nl6EG_field{grid-template-columns:minmax(0,1fr);grid-template-areas:\"_8nl6EG_head\"\"_8nl6EG_hint\"\"_8nl6EG_control\";row-gap:8px}._8nl6EG_field>:not(._8nl6EG_head,._8nl6EG_hint,._8nl6EG_invalid){justify-self:start}._8nl6EG_field>:is(._8nl6EG_input,._8nl6EG_inputInvalid,._8nl6EG_select,._8nl6EG_selectWrap,._8nl6EG_rangeAnchor){justify-self:stretch;width:auto}}._8nl6EG_selectWrap{position:relative}._8nl6EG_selectButton{appearance:none;text-align:left;cursor:pointer;justify-content:space-between;align-items:center;gap:8px;width:100%;display:flex}._8nl6EG_selectLabel{text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}._8nl6EG_selectChevron{color:var(--dsw-alias-label-tertiary);flex:none;transition:transform .16s}._8nl6EG_selectChevronOpen{transform:rotate(180deg)}._8nl6EG_selectPopup{z-index:40;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);max-height:240px;box-shadow:0 8px 24px var(--dsw-alias-bg-mask-2);opacity:0;border-radius:8px;flex-direction:column;padding:4px;transition:opacity .1s,transform .1s;display:flex;position:absolute;top:calc(100% + 4px);left:0;right:0;overflow-y:auto;transform:translateY(-4px)}._8nl6EG_selectPopupOpen{opacity:1;transform:none}._8nl6EG_selectPopupClose{opacity:0;pointer-events:none;transform:translateY(-4px)}._8nl6EG_rangeAnchor{display:inline-flex;position:relative}._8nl6EG_rangeBubble{z-index:40;box-sizing:border-box;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);width:220px;box-shadow:0 8px 24px var(--dsw-alias-bg-mask-2);opacity:0;visibility:hidden;border-radius:10px;padding:10px 12px 6px;transition:opacity .12s,transform .12s,visibility 0s linear .12s;position:absolute;right:0}._8nl6EG_rangeBubble[data-side=above]{bottom:calc(100% + 6px);transform:translateY(4px)}._8nl6EG_rangeBubble[data-side=below]{top:calc(100% + 6px);transform:translateY(-4px)}._8nl6EG_rangeBubble[data-open]{opacity:1;visibility:visible;transition:opacity .12s,transform .12s,visibility;transform:none}._8nl6EG_rangeSlider{appearance:none;cursor:pointer;background:0 0;width:100%;height:18px;margin:0;display:block}._8nl6EG_rangeSlider::-webkit-slider-runnable-track{background:linear-gradient(to right, var(--dsw-alias-brand-primary) var(--range-fill,0%), color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent) var(--range-fill,0%));border-radius:999px;height:4px}._8nl6EG_rangeSlider::-moz-range-track{background:color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent);border-radius:999px;height:4px}._8nl6EG_rangeSlider::-moz-range-progress{background:var(--dsw-alias-brand-primary);border-radius:999px;height:4px}._8nl6EG_rangeSlider::-webkit-slider-thumb{appearance:none;background:#fff;border:0;border-radius:50%;width:14px;height:14px;margin-top:-5px;transition:transform .12s;box-shadow:0 0 0 1px #0000001f,0 1px 3px #00000040}._8nl6EG_rangeSlider::-moz-range-thumb{background:#fff;border:0;border-radius:50%;width:14px;height:14px;box-shadow:0 0 0 1px #0000001f,0 1px 3px #00000040}._8nl6EG_rangeSlider:active::-webkit-slider-thumb{transform:scale(1.15)}._8nl6EG_rangeSlider:focus-visible{outline:none}._8nl6EG_rangeSlider:focus-visible::-webkit-slider-thumb{box-shadow:0 0 0 2px var(--dsw-alias-brand-primary)}._8nl6EG_rangeSlider:disabled{cursor:not-allowed}._8nl6EG_rangeEnds{color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;justify-content:space-between;margin-top:2px;font-size:11px;line-height:16px;display:flex}._8nl6EG_selectOption{color:var(--dsw-alias-label-primary);cursor:pointer;white-space:nowrap;text-overflow:ellipsis;border-radius:6px;flex-shrink:0;padding:6px 10px;font-size:13px;line-height:1.5;overflow:hidden}._8nl6EG_selectOption:hover,._8nl6EG_selectOptionActive{background:var(--dsw-alias-interactive-bg-hover)}._8nl6EG_selectOptionSelected{color:var(--dsw-alias-brand-primary);background:color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent);font-weight:500}._8nl6EG_invalid{color:var(--dsw-alias-state-error-primary,#b42318);margin:0;font-size:12px;line-height:18px}._8nl6EG_hint{color:var(--dsw-alias-label-secondary);margin:0;font-size:12px;line-height:18px}._8nl6EG_toggle{appearance:none;cursor:pointer;font:inherit;background:0 0;border:0;border-radius:999px;align-items:center;margin:0;padding:0;display:inline-flex}._8nl6EG_toggleTrack{background:var(--dsw-alias-label-dimmed);border-radius:999px;flex:none;width:36px;height:20px;transition:background-color .18s;position:relative}._8nl6EG_toggleThumb{--toggle-travel:16px;--toggle-overshoot:1px;background:var(--dsw-alias-bg-layer-3);border-radius:50%;width:16px;height:16px;transition:translate .18s;position:absolute;top:2px;left:2px;translate:0;box-shadow:0 1px 2px #1414132e}._8nl6EG_toggle[aria-checked=true] ._8nl6EG_toggleTrack{background:var(--dsw-alias-button-primary-fill,var(--dsw-alias-label-primary))}._8nl6EG_toggle[aria-checked=true] ._8nl6EG_toggleThumb{translate:var(--toggle-travel) 0;background:var(--dsw-alias-label-primary-foreground,var(--dsw-alias-bg-layer-3))}._8nl6EG_toggle[data-moved][aria-checked=true] ._8nl6EG_toggleThumb{animation:.35s cubic-bezier(.34,1.45,.64,1) both _8nl6EG_toggle-on}._8nl6EG_toggle[data-moved][aria-checked=false] ._8nl6EG_toggleThumb{animation:.35s cubic-bezier(.34,1.45,.64,1) both _8nl6EG_toggle-off}@keyframes _8nl6EG_toggle-on{0%{translate:0}55%{translate:calc(var(--toggle-travel) + var(--toggle-overshoot)) 0}80%,to{translate:var(--toggle-travel) 0}}@keyframes _8nl6EG_toggle-off{0%{translate:var(--toggle-travel) 0}55%{translate:calc(0px - var(--toggle-overshoot)) 0}80%,to{translate:0}}._8nl6EG_toggle:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}._8nl6EG_toggle:disabled{opacity:.45;cursor:not-allowed}@media (prefers-reduced-motion:reduce){._8nl6EG_card,._8nl6EG_header,._8nl6EG_mark,._8nl6EG_chevron,._8nl6EG_chevronOpen,._8nl6EG_rangeBubble,._8nl6EG_selectChevron,._8nl6EG_selectChevronOpen,._8nl6EG_selectPopup,._8nl6EG_toggleTrack,._8nl6EG_toggleThumb{transition:none}._8nl6EG_toggle[data-moved] ._8nl6EG_toggleThumb{animation:none}._8nl6EG_disclosure{transition-property:opacity}}";
		const tagId$1 = "@linxin666/dsh-agents/packages/dsh-agents/src/client/settings-card.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$1) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@linxin666/dsh-agents";
			tag.dataset.pluginCss = tagId$1;
			tag.textContent = css$1;
			document.head.appendChild(tag);
		}
		var settings_card_module_css_default = {
			"badge": "_8nl6EG_badge",
			"badges": "_8nl6EG_badges",
			"body": "_8nl6EG_body",
			"card": "_8nl6EG_card",
			"cardNested": "_8nl6EG_cardNested",
			"cardOpen": "_8nl6EG_cardOpen",
			"chevron": "_8nl6EG_chevron",
			"chevronOpen": "_8nl6EG_chevronOpen",
			"control": "_8nl6EG_control",
			"description": "_8nl6EG_description",
			"disclosure": "_8nl6EG_disclosure",
			"failed": "_8nl6EG_failed",
			"field": "_8nl6EG_field",
			"head": "_8nl6EG_head",
			"headText": "_8nl6EG_headText",
			"header": "_8nl6EG_header",
			"headerAction": "_8nl6EG_headerAction",
			"headerStatic": "_8nl6EG_headerStatic",
			"hint": "_8nl6EG_hint",
			"input": "_8nl6EG_input",
			"inputInvalid": "_8nl6EG_inputInvalid",
			"invalid": "_8nl6EG_invalid",
			"label": "_8nl6EG_label",
			"mark": "_8nl6EG_mark",
			"name": "_8nl6EG_name",
			"notExposed": "_8nl6EG_notExposed",
			"rangeAnchor": "_8nl6EG_rangeAnchor",
			"rangeBubble": "_8nl6EG_rangeBubble",
			"rangeEnds": "_8nl6EG_rangeEnds",
			"rangeSlider": "_8nl6EG_rangeSlider",
			"readOnly": "_8nl6EG_readOnly",
			"reset": "_8nl6EG_reset",
			"segment": "_8nl6EG_segment",
			"segmentGroup": "_8nl6EG_segmentGroup",
			"select": "_8nl6EG_select",
			"selectButton": "_8nl6EG_selectButton",
			"selectChevron": "_8nl6EG_selectChevron",
			"selectChevronOpen": "_8nl6EG_selectChevronOpen",
			"selectLabel": "_8nl6EG_selectLabel",
			"selectOption": "_8nl6EG_selectOption",
			"selectOptionActive": "_8nl6EG_selectOptionActive",
			"selectOptionSelected": "_8nl6EG_selectOptionSelected",
			"selectPopup": "_8nl6EG_selectPopup",
			"selectPopupClose": "_8nl6EG_selectPopupClose",
			"selectPopupOpen": "_8nl6EG_selectPopupOpen",
			"selectWrap": "_8nl6EG_selectWrap",
			"settings-card": "_8nl6EG_settings-card",
			"toggle": "_8nl6EG_toggle",
			"toggle-off": "_8nl6EG_toggle-off",
			"toggle-on": "_8nl6EG_toggle-on",
			"toggleThumb": "_8nl6EG_toggleThumb",
			"toggleTrack": "_8nl6EG_toggleTrack"
		};
		//#endregion
		//#region src/client/RangeBubble.tsx
		/**
		* Coarse adjustment for a bounded number: resting the pointer on the control
		* (or moving focus into it) raises a small bubble holding a slider across the
		* field's whole range, so a large change is one drag instead of many presses
		* or a retyped value. The control itself stays the precise entry.
		*
		* The bubble belongs to the anchor's subtree, so moving from the control onto
		* the bubble never counts as leaving. It opens after a short rest and closes a
		* moment after the pointer and focus have both gone, so crossing the control
		* on the way elsewhere does not flash it. While a drag is in progress the
		* bubble stays put even if the pointer strays off it.
		*
		* Dragging reports each value through `onInput`, so the field shows it live;
		* releasing the thumb, or a key press on it, reports `onCommit` once. The
		* bubble opens on the side of the control that has room inside the nearest
		* scrolling ancestor, so a row near the top of a settings page does not hang
		* its bubble under the page edge.
		*/
		//#endregion
		//#region src/client/SegmentGroup.tsx
		/**
		* The family's segmented control: a quiet track whose options share one
		* highlight that slides to the pressed option, instead of each option fading
		* its own background out and the next one in. The settings fields' small
		* choices and the Web Extensions TAB strip both render through it, so the two
		* read as one control.
		*
		* The caller builds the option buttons and marks the pressed one with
		* `data-active`; the group measures that button after every render and writes
		* its box as four custom properties, and the stylesheet draws the highlight
		* there (`.segmentGroup[data-pill]::before`). Attribute and first placement
		* land in the same task, so the highlight appears in place and only later
		* changes slide. A ResizeObserver re-measures when the group or an option
		* changes size: a longer locale, a font arriving, a container growing, a
		* strip wrapping onto a second line.
		*/
		/** The attribute marking a group whose highlight has been placed. */
		const PILL_ATTR = "data-pill";
		/** The pressed option, relative to the group. */
		const ACTIVE_SELECTOR = ":scope > [data-active]";
		const PILL_PROPERTIES = [
			"--segment-pill-x",
			"--segment-pill-y",
			"--segment-pill-w",
			"--segment-pill-h"
		];
		/**
		* Write the highlight's box from the pressed option's box, or take the
		* highlight off when nothing is pressed or the group has no layout yet.
		* The two boxes are read in viewport pixels and turned back into the group's
		* own CSS pixels, so a dialog that opens through a scale transform still
		* lands the highlight on its option.
		*/
		function placePill(group) {
			const item = group.querySelector(ACTIVE_SELECTOR);
			const box = group.getBoundingClientRect();
			if (item === null || group.offsetWidth === 0 || box.width === 0) {
				group.removeAttribute(PILL_ATTR);
				for (const property of PILL_PROPERTIES) group.style.removeProperty(property);
				return;
			}
			const scale = box.width / group.offsetWidth;
			const itemBox = item.getBoundingClientRect();
			[
				(itemBox.left - box.left) / scale - group.clientLeft,
				(itemBox.top - box.top) / scale - group.clientTop,
				itemBox.width / scale,
				itemBox.height / scale
			].forEach((value, index) => {
				group.style.setProperty(PILL_PROPERTIES[index], `${Math.round(value * 100) / 100}px`);
			});
			if (!group.hasAttribute(PILL_ATTR)) group.setAttribute(PILL_ATTR, "");
		}
		/**
		* Render a segmented track around the caller's option buttons.
		* @param props - the track's attributes (role, accessible name, key handler) and its options.
		* @returns the track.
		*/
		function SegmentGroup(props) {
			const { children, className, ...rest } = props;
			const group = (0, react.useRef)(null);
			const count = react.Children.count(children);
			(0, react.useLayoutEffect)(() => {
				if (group.current !== null) placePill(group.current);
			});
			(0, react.useLayoutEffect)(() => {
				const element = group.current;
				if (element === null || typeof ResizeObserver === "undefined") return void 0;
				const observer = new ResizeObserver(() => {
					placePill(element);
				});
				observer.observe(element);
				for (const item of Array.from(element.children)) observer.observe(item);
				return () => {
					observer.disconnect();
				};
			}, [count]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				...rest,
				ref: group,
				className: className === void 0 ? settings_card_module_css_default.segmentGroup : `${settings_card_module_css_default.segmentGroup} ${className}`,
				children
			});
		}
		//#endregion
		//#region src/client/PluginSettingsCard.tsx
		/**
		* Family-shared chrome for plugin settings cards: a disclosure header naming
		* the plugin and what its settings govern, the controls inside, and the line
		* that reports a refused write. A pick is written the moment it is made and a
		* typed value after a pause, so the card has no save button and nothing waits
		* on the reader. Renders nothing while the namespace is unavailable — a
		* deployment that does not compose the owning plugin should show no trace of
		* it. Inlined into each consumer's client bundle; mirrors the official
		* ui-plugin-config PluginCard in a self-contained slice.
		*
		* Every field inside the body is one settings row: the label and its hint on
		* the left, the control on the right, a hairline between two rows; a narrow
		* card stacks the control under the text (settings-card.module.css).
		*/
		/**
		* What a text field inside a card reaches without its plugin wiring it: write
		* the pending draft now (Enter, leaving the field) or put it back (Escape).
		* Picks need neither; they are written the moment they are made.
		*/
		const CardApply = (0, react.createContext)(null);
		/** Length of the body's disclosure motion; it matches `--settings-card-motion` on the card root. */
		const BODY_MOTION_MS = 180;
		/**
		* Render one plugin settings card.
		* @param props - the plugin's copy keys, its form state, and its controls.
		* @returns the card, or nothing while the namespace is still loading.
		*/
		function PluginSettingsCard(props) {
			const [open, setOpen] = (0, react.useState)(props.defaultOpen ?? true);
			const { state, alwaysOpen } = props;
			const expanded = alwaysOpen === true || open;
			const [bodyPhase, setBodyPhase] = (0, react.useState)(expanded ? "shown" : "hidden");
			const bodyRef = (0, react.useRef)(null);
			(0, react.useLayoutEffect)(() => {
				if (expanded) {
					if (bodyPhase === "hidden") setBodyPhase("collapsed");
					else if (bodyPhase === "collapsed") {
						const node = bodyRef.current;
						if (node !== null) node.offsetHeight;
						setBodyPhase("entering");
					} else if (bodyPhase === "closing") setBodyPhase("entering");
					return;
				}
				if (bodyPhase === "collapsed") setBodyPhase("hidden");
				else if (bodyPhase === "entering" || bodyPhase === "shown") setBodyPhase("closing");
			}, [expanded, bodyPhase]);
			(0, react.useEffect)(() => {
				if (bodyPhase !== "entering" && bodyPhase !== "closing") return;
				const timer = setTimeout(() => {
					setBodyPhase(bodyPhase === "entering" ? "shown" : "hidden");
				}, BODY_MOTION_MS);
				return () => {
					clearTimeout(timer);
				};
			}, [bodyPhase]);
			if (!state.available) return null;
			const title = props.t(props.titleKey);
			const description = props.t(props.descriptionKey);
			const descriptionTitle = props.descriptionTitleKey === void 0 ? description : props.t(props.descriptionTitleKey);
			const baseClass = expanded ? `${settings_card_module_css_default.cardOpen} ${settings_card_module_css_default.card}` : settings_card_module_css_default.card;
			const cardClass = props.density === "nested" ? `${baseClass} ${settings_card_module_css_default.cardNested}` : baseClass;
			/** The body region both legs share; a hidden phase renders nothing at all. */
			const bodyRegion = (content) => bodyPhase === "hidden" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: settings_card_module_css_default.disclosure,
				"data-state": bodyPhase,
				ref: bodyRef,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: settings_card_module_css_default.body,
					children: content
				})
			});
			const header = alwaysOpen === true ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: settings_card_module_css_default.headerStatic,
				children: [
					props.icon !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: settings_card_module_css_default.mark,
						"aria-hidden": "true",
						children: props.icon
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: settings_card_module_css_default.headText,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: settings_card_module_css_default.name,
							id: props.titleId,
							title,
							children: title
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: settings_card_module_css_default.description,
							title: descriptionTitle,
							children: props.descriptionNode ?? description
						})]
					}),
					props.headerAction !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: settings_card_module_css_default.headerAction,
						children: props.headerAction
					}) : null
				]
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				className: settings_card_module_css_default.header,
				"aria-expanded": open,
				"aria-label": `${props.t(open ? "settings.collapse" : "settings.expand")}: ${title}`,
				onClick: () => {
					setOpen(!open);
				},
				children: [
					props.icon !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: settings_card_module_css_default.mark,
						"aria-hidden": "true",
						children: props.icon
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: settings_card_module_css_default.headText,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: settings_card_module_css_default.name,
							id: props.titleId,
							title,
							children: title
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: settings_card_module_css_default.description,
							title: descriptionTitle,
							children: props.descriptionNode ?? description
						})]
					}),
					props.headerAction !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: settings_card_module_css_default.headerAction,
						children: props.headerAction
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
						width: "14",
						height: "14",
						viewBox: "0 0 14 14",
						fill: "none",
						xmlns: "http://www.w3.org/2000/svg",
						className: open ? `${settings_card_module_css_default.chevron} ${settings_card_module_css_default.chevronOpen}` : settings_card_module_css_default.chevron,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
							d: "M11.8486 5.5L11.4238 5.92383L8.69727 8.65137C8.44157 8.90706 8.21562 9.13382 8.01172 9.29785C7.79912 9.46883 7.55595 9.61756 7.25 9.66602C7.08435 9.69222 6.91565 9.69222 6.75 9.66602C6.44405 9.61756 6.20088 9.46883 5.98828 9.29785C5.78438 9.13382 5.55843 8.90706 5.30273 8.65137L2.57617 5.92383L2.15137 5.5L3 4.65137L3.42383 5.07617L6.15137 7.80273C6.42595 8.07732 6.59876 8.24849 6.74023 8.3623C6.87291 8.46904 6.92272 8.47813 6.9375 8.48047C6.97895 8.48703 7.02105 8.48703 7.0625 8.48047C7.07728 8.47813 7.12709 8.46904 7.25977 8.3623C7.40124 8.24849 7.57405 8.07732 7.84863 7.80273L10.5762 5.07617L11 4.65137L11.8486 5.5Z",
							fill: "currentColor"
						})
					})
				]
			});
			const notExposedNotice = state.exposed || props.hideNotExposedNotice === true ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: settings_card_module_css_default.notExposed,
				role: "status",
				children: props.t("settings.notExposed")
			});
			if (!state.exposed && props.renderChildrenWhenNotExposed !== true) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
				className: cardClass,
				children: [header, bodyRegion(notExposedNotice)]
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
				className: cardClass,
				children: [header, props.headerOnly !== true ? bodyRegion(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					notExposedNotice,
					!state.writable ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: settings_card_module_css_default.readOnly,
						role: "status",
						children: props.t("settings.readOnly")
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(CardApply.Provider, {
						value: {
							commit: props.onSave,
							revert: props.onDiscard
						},
						children: props.children
					}),
					props.hideFooter !== true && state.failed ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
						className: settings_card_module_css_default.failed,
						role: "status",
						children: [props.t("settings.saveFailed"), state.failedReason ? " - " + state.failedReason : ""]
					}) : null
				] })) : null]
			});
		}
		const NON_SKIN_BODY_MARKERS = /* @__PURE__ */ new Set(["dshSkinCenter", "dshSidebarCollapsed"]);
		function isSkinActive() {
			return Object.keys(document.body.dataset).some((key) => key.startsWith("dsh") && !NON_SKIN_BODY_MARKERS.has(key));
		}
		const SELECT_CLOSE_MS = 100;
		/**
		* The shared dual-mode select control. While an appearance skin is active it
		* renders the legacy native `<select>` untouched, so element-level skin
		* selectors keep working; under the default appearance it renders a
		* self-drawn `role="listbox"` popup whose open/close is transition-animated.
		* Cards reach it through BooleanField/ChoiceField; editors outside a card
		* (the side-card prefs) bind it directly through onEdit.
		* 双模式下拉框：皮肤激活时用原生 select，默认外观用自绘动画弹层。
		*/
		function SelectField(props) {
			const { id, options, value } = props;
			const [open, setOpen] = (0, react.useState)(false);
			const [closing, setClosing] = (0, react.useState)(false);
			const [phase, setPhase] = (0, react.useState)("initial");
			const [activeIndex, setActiveIndex] = (0, react.useState)(0);
			const closeTimer = (0, react.useRef)(void 0);
			const wrapRef = (0, react.useRef)(null);
			const popupRef = (0, react.useRef)(null);
			const currentIndex = () => {
				const index = options.findIndex((option) => option.value === value);
				return index >= 0 ? index : 0;
			};
			const close = (0, react.useCallback)(() => {
				if (closeTimer.current !== void 0) clearTimeout(closeTimer.current);
				setClosing(true);
				closeTimer.current = setTimeout(() => {
					setClosing(false);
					setOpen(false);
				}, SELECT_CLOSE_MS);
			}, []);
			const openPopup = () => {
				if (closeTimer.current !== void 0) clearTimeout(closeTimer.current);
				setActiveIndex(currentIndex());
				setPhase("initial");
				setClosing(false);
				setOpen(true);
			};
			const commit = (index) => {
				const option = options[index];
				if (option) props.onEdit(option.value);
				close();
			};
			const onTriggerClick = () => {
				if (props.disabled) return;
				if (open && !closing) close();
				else openPopup();
			};
			const onKeyDown = (event) => {
				if (props.disabled) return;
				const count = options.length;
				switch (event.key) {
					case "ArrowDown":
					case "ArrowUp":
					case "Enter":
					case " ":
						event.preventDefault();
						if (!open) openPopup();
						else if (!closing) if (event.key === "ArrowDown") setActiveIndex((index) => (index + 1) % count);
						else if (event.key === "ArrowUp") setActiveIndex((index) => (index - 1 + count) % count);
						else commit(activeIndex);
						break;
					case "Escape":
						if (open) {
							event.preventDefault();
							event.stopPropagation();
							close();
						}
						break;
					case "Tab":
						if (open) close();
						break;
				}
			};
			(0, react.useEffect)(() => () => {
				if (closeTimer.current !== void 0) clearTimeout(closeTimer.current);
			}, []);
			(0, react.useLayoutEffect)(() => {
				if (open && !closing && phase === "initial") {
					popupRef.current?.offsetHeight;
					setPhase("open");
				}
			}, [
				open,
				closing,
				phase
			]);
			(0, react.useEffect)(() => {
				if (!open) return;
				const onPointerDown = (event) => {
					const target = event.target;
					if (target instanceof Node && !wrapRef.current?.contains(target)) close();
				};
				document.addEventListener("pointerdown", onPointerDown);
				return () => document.removeEventListener("pointerdown", onPointerDown);
			}, [open, close]);
			(0, react.useEffect)(() => {
				if (props.disabled && open) close();
			}, [
				props.disabled,
				open,
				close
			]);
			if (isSkinActive()) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
				id,
				className: settings_card_module_css_default.select,
				value,
				disabled: props.disabled,
				onChange: (event) => {
					props.onEdit(event.target.value);
				},
				children: options.map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
					value: option.value,
					children: option.label
				}, option.value))
			});
			const label = options.find((option) => option.value === value)?.label ?? "";
			const popupClass = closing ? `${settings_card_module_css_default.selectPopup} ${settings_card_module_css_default.selectPopupClose}` : phase === "open" ? `${settings_card_module_css_default.selectPopup} ${settings_card_module_css_default.selectPopupOpen}` : settings_card_module_css_default.selectPopup;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: settings_card_module_css_default.selectWrap,
				ref: wrapRef,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					id,
					className: `${settings_card_module_css_default.select} ${settings_card_module_css_default.selectButton}`,
					disabled: props.disabled,
					"aria-haspopup": "listbox",
					"aria-expanded": open,
					"aria-activedescendant": open ? `${id}-o${activeIndex}` : void 0,
					"aria-invalid": props.invalid || void 0,
					onClick: onTriggerClick,
					onKeyDown,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: settings_card_module_css_default.selectLabel,
						children: label
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
						width: "14",
						height: "14",
						viewBox: "0 0 14 14",
						fill: "none",
						xmlns: "http://www.w3.org/2000/svg",
						className: open ? `${settings_card_module_css_default.selectChevron} ${settings_card_module_css_default.selectChevronOpen}` : settings_card_module_css_default.selectChevron,
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
							d: "M11.8486 5.5L11.4238 5.92383L8.69727 8.65137C8.44157 8.90706 8.21562 9.13382 8.01172 9.29785C7.79912 9.46883 7.55595 9.61756 7.25 9.66602C7.08435 9.69222 6.91565 9.69222 6.75 9.66602C6.44405 9.61756 6.20088 9.46883 5.98828 9.29785C5.78438 9.13382 5.55843 8.90706 5.30273 8.65137L2.57617 5.92383L2.15137 5.5L3 4.65137L3.42383 5.07617L6.15137 7.80273C6.42595 8.07732 6.59876 8.24849 6.74023 8.3623C6.87291 8.46904 6.92272 8.47813 6.9375 8.48047C6.97895 8.48703 7.02105 8.48703 7.0625 8.48047C7.07728 8.47813 7.12709 8.46904 7.25977 8.3623C7.40124 8.24849 7.57405 8.07732 7.84863 7.80273L10.5762 5.07617L11 4.65137L11.8486 5.5Z",
							fill: "currentColor"
						})
					})]
				}), open ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: popupClass,
					role: "listbox",
					ref: popupRef,
					children: options.map((option, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						id: `${id}-o${index}`,
						role: "option",
						"aria-selected": option.value === value,
						className: `${settings_card_module_css_default.selectOption}${option.value === value ? ` ${settings_card_module_css_default.selectOptionSelected}` : ""}${index === activeIndex && !closing ? ` ${settings_card_module_css_default.selectOptionActive}` : ""}`,
						onClick: () => {
							commit(index);
						},
						children: option.label
					}, option.value))
				}) : null]
			});
		}
		/**
		* A visible segmented group for a small set of mutually exclusive values.
		* Every option stays on screen, so inherit/on/off and short enum fields take
		* one click without opening a popup. The pressed option carries the group's
		* sliding highlight and `aria-pressed`; the group takes the field label as its
		* accessible name.
		*/
		function SegmentField(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentGroup, {
				id: props.id,
				role: "group",
				"aria-label": props.label,
				"aria-invalid": props.invalid || void 0,
				children: props.options.map((option, index) => {
					const active = option.value === props.value;
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: settings_card_module_css_default.segment,
						"aria-pressed": active,
						disabled: props.disabled,
						"data-active": active ? "" : void 0,
						"data-segment-index": index,
						onClick: () => {
							if (!active) props.onEdit(option.value);
						},
						children: option.label
					}, option.value);
				})
			});
		}
		/** A boolean field: 继承 / 开 / 关. */
		function BooleanField(props) {
			const segmented = props.presentation !== "select";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: settings_card_module_css_default.field,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: settings_card_module_css_default.head,
						children: [segmented ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: settings_card_module_css_default.label,
							children: props.label
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
							className: settings_card_module_css_default.label,
							htmlFor: props.id,
							children: props.label
						}), props.overridden ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: settings_card_module_css_default.badges,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: settings_card_module_css_default.badge,
								children: props.overriddenLabel
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: settings_card_module_css_default.reset,
								disabled: props.disabled,
								onClick: props.onReset,
								children: props.resetLabel
							})]
						}) : null]
					}),
					segmented ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentField, {
						id: props.id,
						label: props.label,
						options: [
							{
								value: "",
								label: props.inheritLabel
							},
							{
								value: "true",
								label: props.onLabel
							},
							{
								value: "false",
								label: props.offLabel
							}
						],
						value: props.text,
						disabled: props.disabled,
						invalid: props.invalid,
						onEdit: props.onEdit
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SelectField, {
						id: props.id,
						options: [
							{
								value: "",
								label: props.inheritLabel
							},
							{
								value: "true",
								label: props.onLabel
							},
							{
								value: "false",
								label: props.offLabel
							}
						],
						value: props.text,
						disabled: props.disabled,
						invalid: props.invalid,
						onEdit: props.onEdit
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: settings_card_module_css_default.hint,
						title: props.hintTitle,
						children: props.hint
					})
				]
			});
		}
		//#endregion
		//#region src/client/SquadMark.tsx
		/**
		* Render the agents card mark.
		* @returns the 18x18 linked-node mark, in the current text color.
		*/
		function SquadMark() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: "18",
				height: "18",
				viewBox: "0 0 18 18",
				fill: "none",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M 7.55 5.85 L 5.05 12.15 M 10.45 5.85 L 12.95 12.15 M 6.1 13.8 L 11.9 13.8",
						stroke: "currentColor",
						strokeWidth: "1.4",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "9",
						cy: "4.3",
						r: "2.15",
						fill: "currentColor"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "4",
						cy: "13.8",
						r: "2.15",
						fill: "currentColor"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "14",
						cy: "13.8",
						r: "2.15",
						fill: "currentColor"
					})
				]
			});
		}
		/** A boolean field, edited through true/false draft text. */
		function booleanField(field) {
			return {
				field,
				entry: "pick",
				format: (value) => typeof value === "boolean" ? String(value) : "",
				parse: (text) => {
					const trimmed = text.trim();
					if (trimmed === "") return { kind: "clear" };
					if (trimmed === "true") return {
						kind: "set",
						value: true
					};
					if (trimmed === "false") return {
						kind: "set",
						value: false
					};
				}
			};
		}
		/**
		* Applies one card's edits to one settings namespace as the reader makes them.
		*
		* The Host is the only authority on whether a value was accepted — its
		* validators own the constraints no schema can express — so the outcome is
		* read back from the section rather than predicted here. A write that did not
		* land puts each pick back to the stored value, the way a switch that could not
		* flip springs back, and keeps typed text so the reader can correct it instead
		* of retyping.
		*/
		var CardForm = class {
			scope;
			specs;
			staged = /* @__PURE__ */ new Map();
			listeners = /* @__PURE__ */ new Set();
			/** The form subscription installed in the constructor; released by dispose(). */
			disposeForm;
			disposed = false;
			/** The pending write of typed text, waiting for typing to pause. */
			typePause;
			saving = false;
			/** A save asked for while one was in flight; it runs once the first settles (#1754). */
			saveQueued = false;
			failed = false;
			failedReason;
			/** @param scope - the bound configuration form for this card's namespace. */
			constructor(scope, specs) {
				this.scope = scope;
				this.specs = new Map(specs.map((spec) => [spec.field, spec]));
				this.disposeForm = scope.subscribe(() => {
					this.publish();
				});
			}
			/**
			* Release the form subscription and every bound store listener. The card
			* must call this on teardown; later calls are no-ops.
			*/
			dispose() {
				if (this.disposed) return;
				this.disposed = true;
				clearTimeout(this.typePause);
				this.disposeForm();
				this.listeners.clear();
			}
			/** Publish a projection of this form, rebuilt whenever the form or a draft changes. */
			bind(project) {
				const store = (0, _deepseek_ai_dsh_client_store.createSnapshotStore)(project());
				this.listeners.add(() => {
					store.set(project());
				});
				return store;
			}
			/** Read the card-level state: what the Host serves, and what is still waiting to be written. */
			shell() {
				const snapshot = this.scope.getSnapshot();
				const plan = this.plan();
				return {
					available: snapshot.status !== "loading",
					exposed: snapshot.status === "ready",
					writable: snapshot.writable,
					dirty: plan.length > 0,
					invalid: plan.some((item) => item.judge === void 0),
					saving: this.saving,
					failed: this.failed,
					...this.failedReason === void 0 ? {} : { failedReason: this.failedReason }
				};
			}
			/** Read one field's state from the effective section and its staged draft. */
			field(field) {
				const spec = this.specOf(field);
				const staged = this.staged.get(field);
				if (staged === void 0) return {
					text: spec.format(this.sectionValue(field)),
					overridden: this.stored(field),
					invalid: false
				};
				const write = staged.clear ? { kind: "clear" } : spec.parse(staged.text);
				return {
					text: staged.text,
					overridden: write?.kind === "set",
					invalid: write === void 0
				};
			}
			/** The actions the card's slot registration injects. */
			actions() {
				return {
					edit: (field, text) => {
						this.stage(field, {
							text,
							clear: false
						});
					},
					resetField: (field) => {
						this.stage(field, {
							text: this.specOf(field).format(this.baseValue(field)),
							clear: true
						});
					},
					save: () => {
						this.applyNow();
					},
					discard: () => {
						clearTimeout(this.typePause);
						if (this.staged.size === 0 && !this.failed) return;
						this.staged.clear();
						this.failed = false;
						this.failedReason = void 0;
						this.publish();
					}
				};
			}
			/**
			* Run one write, and re-run it once if another was asked for while this one
			* was still in flight.
			*
			* A write is a Host round trip that also drives the profile reconcile, and
			* the Host runs it inside one exclusive transaction. Answering an edit that
			* arrives mid-flight by returning immediately dropped it with no explanation
			* (#1754). Serializing instead means an edit made while another write is
			* still settling is written against the settled state.
			* @returns settlement after the mutation and the read-back.
			*/
			async requestSave() {
				if (this.saving) {
					this.saveQueued = true;
					return;
				}
				await this.save();
				if (!this.saveQueued) return;
				this.saveQueued = false;
				await this.requestSave();
			}
			/**
			* Write every valid draft in one atomic form mutation, then re-seed from
			* what the Host accepted. A draft the field does not accept stays on screen,
			* unwritten, without holding the others back.
			*
			* The batch rides one mutate, so cross-field validate hooks (baseURL+model)
			* judge it as a unit: the Host either applies every write or refuses the
			* batch. The form contract answers a refusal or a skipped write with `false`
			* (it recovers with a fresh Host view instead of throwing), so the outcome is
			* judged twice: the answer itself, and then the settled snapshot read back
			* one planned write at a time. One missed write fails the whole batch. A
			* transport that rejects instead (the dsh-web bridge controller on a dead
			* connection) reports through the same failure path with its rejection
			* message. A batch that did not land puts its picks and clears back to the
			* stored value and keeps its typed text, so the reader can correct it.
			* @returns settlement after the mutation and the read-back.
			*/
			async save() {
				const valid = this.plan().filter((item) => item.judge !== void 0);
				if (valid.length === 0 || this.saving) return;
				const pending = /* @__PURE__ */ new Map();
				for (const item of valid) pending.set(item.field, this.staged.get(item.field));
				this.saving = true;
				this.failed = false;
				this.failedReason = void 0;
				this.publish();
				const ops = valid.map((item) => item.op.op === "set" ? {
					op: "set",
					path: [item.field],
					value: item.op.value
				} : {
					op: "unset",
					path: [item.field]
				});
				let failedReason;
				let accepted = false;
				try {
					accepted = await this.scope.mutate(ops);
				} catch (error) {
					failedReason = error instanceof Error ? error.message : String(error);
				}
				const landed = accepted && failedReason === void 0 && valid.every((item) => item.judge());
				for (const [field, before] of pending) {
					if (this.staged.get(field) !== before) continue;
					if (landed || before === void 0 || before.clear || this.specOf(field).entry === "pick") this.staged.delete(field);
				}
				this.saving = false;
				this.failed = !landed;
				this.failedReason = failedReason;
				this.publish();
			}
			/**
			* Every staged edit a write would carry. An entry whose draft is not a value
			* its field accepts carries no write: the form is still dirty, and the draft
			* stays on screen rather than being dropped. A staged edit that matches the
			* effective section is not a write at all.
			* @returns the planned writes, in the order the fields were staged.
			*/
			plan() {
				const plan = [];
				for (const [field, staged] of this.staged) {
					const spec = this.specOf(field);
					if (staged.clear) {
						if (this.stored(field)) plan.push({
							field,
							op: {
								field,
								op: "unset"
							},
							judge: () => this.landedUnset(field)
						});
						continue;
					}
					if (staged.text === spec.format(this.sectionValue(field))) continue;
					const write = spec.parse(staged.text);
					if (write === void 0) plan.push({
						field,
						op: {
							field,
							op: "unset"
						},
						judge: void 0
					});
					else if (write.kind === "clear") plan.push({
						field,
						op: {
							field,
							op: "unset"
						},
						judge: () => this.landedUnset(field)
					});
					else plan.push({
						field,
						op: {
							field,
							op: "set",
							value: write.value
						},
						judge: () => this.landedSet(field, write.value)
					});
				}
				return plan;
			}
			/**
			* Read-back judgment for a planned set: the user layer must hold the
			* intended value once the mutation has settled.
			*/
			landedSet(field, value) {
				if (this.specOf(field).secret) return true;
				return jsonValuesEqual(this.userLayer()?.[field], value);
			}
			/**
			* Read-back judgment for a planned unset: the field must be gone from the
			* user layer once the mutation has settled.
			*/
			landedUnset(field) {
				return !this.stored(field);
			}
			/**
			* Take one edit and schedule its write: a pick or a clear is written now,
			* typed text once typing has rested for TYPE_PAUSE_MS.
			*/
			stage(field, edit) {
				this.staged.set(field, edit);
				this.failed = false;
				this.failedReason = void 0;
				this.publish();
				if (edit.clear || this.specOf(field).entry === "pick") {
					this.applyNow();
					return;
				}
				clearTimeout(this.typePause);
				this.typePause = setTimeout(() => {
					this.applyNow();
				}, 600);
			}
			/** Write every pending draft now, taking the place of a waiting pause. */
			applyNow() {
				clearTimeout(this.typePause);
				this.typePause = void 0;
				if (this.disposed) return;
				this.requestSave();
			}
			specOf(field) {
				const spec = this.specs.get(field);
				if (spec === void 0) throw new Error(`settings card has no field ${field}`);
				return spec;
			}
			snapshotOf() {
				return this.scope.getSnapshot();
			}
			sectionValue(field) {
				return this.snapshotOf().value?.[field];
			}
			baseValue(field) {
				return this.snapshotOf().base?.[field];
			}
			userLayer() {
				return this.snapshotOf().user;
			}
			stored(field) {
				const user = this.userLayer();
				return user !== void 0 && Object.hasOwn(user, field);
			}
			publish() {
				for (const listener of this.listeners) listener();
			}
		};
		/** Structural equality for JSON settings values (primitives, arrays, plain objects). */
		function jsonValuesEqual(left, right) {
			if (Object.is(left, right)) return true;
			if (typeof left !== "object" || left === null || typeof right !== "object" || right === null) return false;
			if (Array.isArray(left) || Array.isArray(right)) {
				if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) return false;
				return left.every((item, index) => jsonValuesEqual(item, right[index]));
			}
			const a = left;
			const b = right;
			const keysA = Object.keys(a).filter((key) => a[key] !== void 0);
			const keysB = Object.keys(b).filter((key) => b[key] !== void 0);
			if (keysA.length !== keysB.length) return false;
			return keysA.every((key) => Object.hasOwn(b, key) && jsonValuesEqual(a[key], b[key]));
		}
		//#endregion
		//#region src/client/AgentsSettingsCard.tsx
		/** Bridges the `dsh-agents` settings form onto the card's staged form. */
		var AgentsSettingsCardController = class {
			form;
			store;
			/** @param scope - the bound configuration form of the entry that owns this namespace. */
			constructor(scope) {
				this.form = new CardForm(scope, [booleanField("announceToAgent")]);
				this.store = this.form.bind(() => this.projection());
			}
			projection() {
				return {
					...this.form.shell(),
					announceToAgent: this.form.field("announceToAgent")
				};
			}
			/**
			* Build the face the card's slot registration injects.
			* @returns the card's snapshot and its form actions.
			*/
			inject() {
				return {
					hooks: { agentsSettingsCard: this.store },
					...this.form.actions()
				};
			}
			/** Release the card's scope subscription and bound stores. */
			dispose() {
				this.form.dispose();
			}
		};
		/**
		* Render the agents card.
		* @param props - locale copy, the card snapshot, and its form actions.
		* @returns the card.
		*/
		function AgentsSettingsCard(props) {
			const { t } = props;
			const state = props.useAgentsSettingsCard((snapshot) => snapshot);
			const fieldProps = {
				overriddenLabel: t("settings.overridden"),
				resetLabel: t("settings.reset"),
				invalidLabel: t("settings.invalidValue"),
				disabled: !state.writable,
				inheritLabel: t("settings.inherit")
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(PluginSettingsCard, {
				t,
				titleKey: "settings.title",
				descriptionKey: "settings.description",
				icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SquadMark, {}),
				defaultOpen: false,
				state,
				renderChildrenWhenNotExposed: true,
				hideNotExposedNotice: true,
				onSave: props.save,
				onDiscard: props.discard,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: settings_card_module_css_default.field,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: settings_card_module_css_default.hint,
						children: t("settings.enabledNote")
					})
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BooleanField, {
					id: "settings-agents-announce",
					label: t("settings.announceToAgent"),
					hint: t("settings.announceToAgentHint"),
					onLabel: t("settings.on"),
					offLabel: t("settings.off"),
					...fieldProps,
					...state.announceToAgent,
					onEdit: (text) => {
						props.edit("announceToAgent", text);
					},
					onReset: () => {
						props.resetField("announceToAgent");
					}
				})]
			});
		}
		//#endregion
		//#region src/client/locales.ts
		/**
		* Copy of the agents sub-plugin: a zh-first dictionary with an English
		* companion, registered into the shell's locale service and read through one
		* tiny lookup so plain-DOM callers (the sidebar row label) follow the active
		* language without a reload.
		*
		* The dictionaries stay dependency-free on purpose: the browser bundle may
		* not value-import an SDK package, and the registration below is the only
		* place that touches `ctx.locale`.
		*/
		/** Locale namespace this plugin registers its dictionaries under. */
		const AGENTS_LOCALE_NAMESPACE = "dsh-agents";
		/** zh dictionary (key-set source of truth). */
		const zh = {
			"entry.label": "智能体",
			"agents.title": "智能体",
			"agents.subtitle": "小队是成员的集合，成员可以单独点播成会话",
			"agents.refresh": "刷新",
			"agents.loading": "正在读取小队…",
			"agents.retry": "重试",
			"error.title": "读取失败",
			"error.notMounted": "智能体的后台接口没有挂载：宿主没有加载这个插件，或该行启动失败。重启 DSH 服务后再试。",
			"error.unauthorized": "登录状态已失效，请刷新页面后重试。",
			"error.forbidden": "当前环境未通过同源校验：桌面外壳或反向代理可能没有传递浏览器标记。",
			"error.rejected": "后台拒绝了这次请求：{detail}",
			"error.unknownPreset": "成员钉住的预设在这个部署里不可用（预设不存在，或部署没有预设注册表），点播被拒绝。换一个预设，或确认宿主已经安装它。",
			"error.noWorkspace": "钉住的工作区已不可用，或不在宿主的工作区名录里，本次运行被拒绝。换一个可用的工作区，或改成不绑定走宿主默认目录。",
			"error.timeout": "后台 {seconds} 秒内没有响应，请稍后重试。",
			"error.unreachable": "连接不上本机 DSH 服务，请确认它仍在运行。",
			"error.unexpected": "后台返回了无法识别的响应（HTTP {status}）。",
			"error.unknown": "出现了未预期的错误，请重试。",
			"error.squadMissing": "这个小队已经不存在了，可能刚被删除。返回列表后重新选一个。",
			"error.leadCreateFailed": "宿主没能创建整队的 Lead 会话，整队没有启动。稍后重试，或先确认小队的工作区仍可用。",
			"error.leadPrepareFailed": "Lead 会话已经创建，但没能准备好：改名或首条消息失败，这次运行记为失败。可以从运行记录里打开这个会话查看。",
			"error.ledgerUnavailable": "小队账本现在读不到或写不进（被别的 DSH 进程占用、损坏或无法写入）。修好账本文件后再试。",
			"list.new": "新建小队",
			"list.empty": "还没有小队",
			"list.emptyHint": "把常用的智能体组成一个小队，之后就能一键点播。",
			"list.memberCount": "{count} 位成员",
			"list.open": "打开小队 {name}",
			"list.noDescription": "没有简介",
			"detail.back": "返回小队列表",
			"detail.members": "成员",
			"detail.addMember": "添加成员",
			"detail.editTeam": "编辑小队",
			"detail.deleteTeam": "删除小队",
			"detail.deleteTeamConfirm": "确认删除",
			"detail.cancel": "取消",
			"detail.workspace": "工作区：{name}",
			"detail.noWorkspace": "未绑定（用宿主默认目录）",
			"detail.membersEmpty": "这个小队还没有成员",
			"detail.membersEmptyHint": "成员至少要有名字；预设、权限、模型留空表示继承宿主默认。",
			"squad.runTitle": "整队运行",
			"squad.goalLabel": "目标（可选）",
			"squad.goalPlaceholder": "这一队要一起完成什么",
			"squad.leadPresetLabel": "Lead 预设",
			"squad.leadPresetInherit": "部署默认",
			"squad.run": "运行整队",
			"squad.running": "正在启动整队…",
			"squad.runStarted": "已启动 Lead 会话 {session}",
			"squad.liveTitle": "正在运行",
			"squad.liveNoRun": "还没有整队运行",
			"squad.liveNoRunHint": "运行整队后，Lead 和它派出的成员会出现在这里。",
			"squad.livePending": "队长还没有派出任何成员。",
			"squad.liveUnavailable": "这个部署没有把整队状态送到浏览器；运行记录仍然可用。",
			"squad.lead": "队长",
			"squad.teammate": "成员",
			"squad.status.running": "运行中",
			"squad.status.idle": "未运行",
			"squad.mode.oneShot": "一次性",
			"squad.mode.continuable": "可继续",
			"squad.mode.external": "外部",
			"squad.mode.unknown": "未知方式",
			"squad.historyTitle": "运行记录",
			"squad.historyEmpty": "还没有运行记录",
			"squad.kind.squad": "整队",
			"squad.kind.member": "成员",
			"squad.memberGone": "成员已删除",
			"squad.goalLine": "目标：{goal}",
			"member.preset": "预设",
			"member.permission": "权限",
			"member.model": "模型",
			"member.inherit": "继承",
			"member.run": "点播",
			"member.runAgain": "再点播",
			"member.running": "正在点播…",
			"member.openSession": "打开会话",
			"member.openSessionUnavailable": "这个部署没有可用的会话导航，暂时打不开会话。",
			"member.edit": "编辑成员",
			"member.delete": "删除成员",
			"member.deleteConfirm": "确认删除",
			"member.cancel": "取消",
			"member.status.running": "会话运行中",
			"member.status.settled": "会话已结束",
			"member.status.failed": "会话已失败",
			"member.runStarted": "已启动会话 {session}",
			"permission.read-only": "只读",
			"permission.workspace-write": "可写工作区",
			"permission.danger-full-access": "完全访问",
			"form.teamTitle": "小队信息",
			"form.memberTitle": "成员信息",
			"form.name": "名字",
			"form.namePlaceholder": "例如：架构评审",
			"form.description": "简介（可选）",
			"form.descriptionPlaceholder": "这个小队负责什么",
			"form.workspace": "工作区（可选）",
			"form.preset": "预设（可选）",
			"form.presetPlaceholder": "部署里的 agent preset id；留空表示继承",
			"form.permission": "权限（可选）",
			"form.permissionInherit": "继承宿主默认",
			"form.model": "模型（可选）",
			"form.modelUnlisted": "（不在当前模型目录中）",
			"form.reasoningEffort": "思考档位（可选）",
			"form.effortInherit": "模型默认",
			"form.effortNoLevels": "该模型没有声明思考档位",
			"form.effortUnlisted": "（不在当前档位列表中）",
			"form.brief": "简介（可选）",
			"form.briefPlaceholder": "这个成员擅长什么，一两句话说清",
			"form.save": "保存",
			"form.create": "创建",
			"form.cancel": "取消",
			"form.nameRequired": "名字不能为空",
			"form.leadPreset": "Lead 预设（可选）",
			"form.leadPresetPlaceholder": "部署里的 agent preset id；留空表示部署默认",
			"form.basics": "基本信息",
			"form.basicsHint": "名字必填；简介会显示在小队卡片上。两项都能之后改。",
			"form.nameHint": "显示在小队卡片和小队标题上。",
			"form.runtime": "运行环境",
			"form.runtimeHint": "决定整队运行时 Lead 会话用哪个工作区、哪套配置。两项都可以留空：工作区留空就用宿主默认的会话目录，配置留空就按宿主默认。",
			"form.generate": "自动生成简介",
			"form.generating": "正在生成…",
			"form.descriptionHint": "也可以自己写；点「自动生成简介」会按名字和这段文字起草。",
			"form.descriptionTemplate": "{name}\n职责：\n输入：\n产出：",
			"form.workspaceInherit": "不绑定（用宿主默认目录）",
			"form.workspaceUnlisted": "（不在宿主工作区名录中）",
			"form.workspaceHint": "不绑定就用宿主默认的会话目录，整队运行不再要求绑定工作区。",
			"form.leadPresetHint": "留空表示用部署默认的智能体配置。",
			"form.leadPresetHintTyped": "宿主没有上报预设名录，这里填预设 id。",
			"form.preview": "预览",
			"form.previewName": "未命名小队",
			"form.previewWorkspace": "工作区：{name}",
			"form.previewLead": "Lead：{name}",
			"error.describeUnavailable": "这个部署没有可用的模型路由，生成简介用不了；直接自己写就行。",
			"error.describeFailed": "模型没能写出简介：{detail}。直接自己写就行。",
			"settings.title": "智能体小队",
			"settings.description": "本插件对 agent 的公告。",
			"settings.enabledNote": "总开关在配置行上；关掉后小队账本、后台接口与整队运行时都停止。",
			"settings.announceToAgent": "公告给 agent",
			"settings.announceToAgentHint": "每一轮系统提示都带上能力、约束与触发词。",
			"settings.on": "开",
			"settings.off": "关",
			"settings.inherit": "继承",
			"settings.overridden": "已修改",
			"settings.reset": "恢复默认",
			"settings.invalidValue": "填一个可用的值。",
			"settings.notExposed": "这个版本的 DSH 没有开放智能体小队的设置。",
			"settings.readOnly": "设置只读。",
			"settings.expand": "展开设置",
			"settings.collapse": "收起设置",
			"settings.saveFailed": "没有保存成功。"
		};
		/** en dictionary (full mirror of the zh key set). */
		const en = {
			"entry.label": "Agents",
			"agents.title": "Agents",
			"agents.subtitle": "A squad groups members; start any member as its own session",
			"agents.refresh": "Refresh",
			"agents.loading": "Loading squads…",
			"agents.retry": "Try again",
			"error.title": "Could not load",
			"error.notMounted": "The agents Host routes are not mounted: DSH did not load this plugin, or its row failed during start. Restart the DSH service and try again.",
			"error.unauthorized": "Your sign-in expired. Reload the page and try again.",
			"error.forbidden": "This environment failed the same-origin check: the desktop shell or a reverse proxy may have dropped the browser marker.",
			"error.rejected": "The Host rejected this request: {detail}",
			"error.unknownPreset": "The member pins a preset this deployment cannot serve (the preset is unknown, or the deployment has no preset registry), so the run was refused. Pick another preset, or confirm the Host has it installed.",
			"error.noWorkspace": "The bound workspace is no longer available or is not in the Host workspace registry, so the run was refused. Bind a usable workspace, or bind none to run in the Host default directory.",
			"error.timeout": "The Host did not answer within {seconds}s. Try again later.",
			"error.unreachable": "Cannot reach the local DSH service. Confirm it is still running.",
			"error.unexpected": "The Host returned a response this page cannot read (HTTP {status}).",
			"error.unknown": "Something unexpected went wrong. Try again.",
			"error.squadMissing": "This squad no longer exists; it may have just been deleted. Go back to the list and pick another one.",
			"error.leadCreateFailed": "The Host could not create the squad Lead session, so the run did not start. Try again shortly, or confirm the squad workspace is still available.",
			"error.leadPrepareFailed": "The Lead session was created but could not be prepared: renaming it or queuing its first message failed, so this run is recorded as failed. Open it from the run history to look.",
			"error.ledgerUnavailable": "The squad ledger cannot be read or written right now (another DSH process owns it, it is corrupt, or it cannot be written). Fix the ledger file and try again.",
			"list.new": "New squad",
			"list.empty": "No squads yet",
			"list.emptyHint": "Group the agents you use together, then start any of them with one tap.",
			"list.memberCount": "{count} members",
			"list.open": "Open squad {name}",
			"list.noDescription": "No description",
			"detail.back": "Back to squads",
			"detail.members": "Members",
			"detail.addMember": "Add member",
			"detail.editTeam": "Edit squad",
			"detail.deleteTeam": "Delete squad",
			"detail.deleteTeamConfirm": "Confirm delete",
			"detail.cancel": "Cancel",
			"detail.workspace": "Workspace: {name}",
			"detail.noWorkspace": "None bound (Host default directory)",
			"detail.membersEmpty": "This squad has no members yet",
			"detail.membersEmptyHint": "A member needs a name; leaving preset, permission or model empty inherits the Host default.",
			"squad.runTitle": "Squad run",
			"squad.goalLabel": "Goal (optional)",
			"squad.goalPlaceholder": "What this squad must achieve together",
			"squad.leadPresetLabel": "Lead preset",
			"squad.leadPresetInherit": "Deployment default",
			"squad.run": "Run squad",
			"squad.running": "Starting the squad…",
			"squad.runStarted": "Lead session {session} started",
			"squad.liveTitle": "Running now",
			"squad.liveNoRun": "No squad run yet",
			"squad.liveNoRunHint": "Once the squad runs, the Lead and the teammates it spawns appear here.",
			"squad.livePending": "The Lead has not started any member yet.",
			"squad.liveUnavailable": "This deployment does not publish squad state to the browser; the run history still works.",
			"squad.lead": "Lead",
			"squad.teammate": "Teammate",
			"squad.status.running": "Running",
			"squad.status.idle": "Idle",
			"squad.mode.oneShot": "One-shot",
			"squad.mode.continuable": "Continuable",
			"squad.mode.external": "External",
			"squad.mode.unknown": "Unknown mode",
			"squad.historyTitle": "Run history",
			"squad.historyEmpty": "No runs yet",
			"squad.kind.squad": "Squad",
			"squad.kind.member": "Member",
			"squad.memberGone": "Member removed",
			"squad.goalLine": "Goal: {goal}",
			"member.preset": "Preset",
			"member.permission": "Permission",
			"member.model": "Model",
			"member.inherit": "Inherited",
			"member.run": "Run",
			"member.runAgain": "Run again",
			"member.running": "Starting…",
			"member.openSession": "Open session",
			"member.openSessionUnavailable": "This deployment serves no session navigation, so this session cannot be opened right now.",
			"member.edit": "Edit member",
			"member.delete": "Delete member",
			"member.deleteConfirm": "Confirm delete",
			"member.cancel": "Cancel",
			"member.status.running": "Session running",
			"member.status.settled": "Session settled",
			"member.status.failed": "Session failed",
			"member.runStarted": "Session {session} started",
			"permission.read-only": "Read only",
			"permission.workspace-write": "Workspace write",
			"permission.danger-full-access": "Full access",
			"form.teamTitle": "Squad details",
			"form.memberTitle": "Member details",
			"form.name": "Name",
			"form.namePlaceholder": "For example: architecture review",
			"form.description": "Description (optional)",
			"form.descriptionPlaceholder": "What this squad is for",
			"form.workspace": "Workspace (optional)",
			"form.preset": "Preset (optional)",
			"form.presetPlaceholder": "An agent preset id on this deployment; empty inherits",
			"form.permission": "Permission (optional)",
			"form.permissionInherit": "Inherit the Host default",
			"form.model": "Model (optional)",
			"form.modelUnlisted": " (not in the current model catalog)",
			"form.reasoningEffort": "Reasoning effort (optional)",
			"form.effortInherit": "Model default",
			"form.effortNoLevels": "This model declares no reasoning levels",
			"form.effortUnlisted": " (not in the current effort list)",
			"form.brief": "Brief (optional)",
			"form.briefPlaceholder": "What this member is good at, in one or two sentences",
			"form.save": "Save",
			"form.create": "Create",
			"form.cancel": "Cancel",
			"form.nameRequired": "A name is required",
			"form.leadPreset": "Lead preset (optional)",
			"form.leadPresetPlaceholder": "An agent preset id on this deployment; empty uses the deployment default",
			"form.basics": "Basics",
			"form.basicsHint": "A name is required; the description shows on the squad card. Both can change later.",
			"form.nameHint": "Shows on the squad card and on the squad title.",
			"form.runtime": "Runtime",
			"form.runtimeHint": "Which workspace and which configuration the Lead session runs as. Both may stay empty: an empty workspace uses the Host default session directory, and an empty configuration follows the Host default.",
			"form.generate": "Draft the description",
			"form.generating": "Drafting…",
			"form.descriptionHint": "You can write it yourself; the button drafts it from the name and this text.",
			"form.descriptionTemplate": "{name}\nPurpose:\nInputs:\nOutputs:",
			"form.workspaceInherit": "Bind none (Host default directory)",
			"form.workspaceUnlisted": " (not in the Host workspace list)",
			"form.workspaceHint": "Binding none runs the squad in the Host default session directory; a squad run no longer requires a workspace.",
			"form.leadPresetHint": "Empty uses the deployment default agent preset.",
			"form.leadPresetHintTyped": "This Host reports no preset list; type a preset id.",
			"form.preview": "Preview",
			"form.previewName": "Untitled squad",
			"form.previewWorkspace": "Workspace: {name}",
			"form.previewLead": "Lead: {name}",
			"error.describeUnavailable": "This deployment serves no model route, so a description cannot be drafted; write it yourself.",
			"error.describeFailed": "The model could not draft a description: {detail}. Write it yourself.",
			"settings.title": "Agent squads",
			"settings.description": "How this plugin announces itself to agents.",
			"settings.enabledNote": "The master switch is the profile row; off stops the squad ledger, its routes and the runtime.",
			"settings.announceToAgent": "Announce to agents",
			"settings.announceToAgentHint": "Every system prompt carries the capabilities, constraints and trigger words.",
			"settings.on": "On",
			"settings.off": "Off",
			"settings.inherit": "Inherit",
			"settings.overridden": "Changed",
			"settings.reset": "Reset to default",
			"settings.invalidValue": "Enter a value this field accepts.",
			"settings.notExposed": "This DSH version does not open the squad settings.",
			"settings.readOnly": "Settings are read-only.",
			"settings.expand": "Show settings",
			"settings.collapse": "Hide settings",
			"settings.saveFailed": "Not saved."
		};
		/** Active dictionary, picked by the document language at call time. */
		function dictionary() {
			return (typeof document !== "undefined" && document.documentElement.lang !== "" ? document.documentElement.lang : "zh").toLowerCase().startsWith("zh") ? zh : en;
		}
		/**
		* SDK translate seat wired by the plugin entry once `ctx.locale` is bound.
		* While present it reads the ACTIVE locale at call time, so the sidebar row
		* (whose label the shell re-resolves on every locale change) follows the
		* Language setting; the document-language pick above stays the unwired
		* fallback for tests and for early module-scope callers.
		*/
		let runtimeT;
		/** Wire the SDK translate seat; pass undefined to restore the document-language pick. */
		function setRuntimeTranslate(seat) {
			runtimeT = seat;
		}
		/** Translate a key with optional {name} template params. */
		function t(key, params) {
			if (runtimeT !== void 0) return runtimeT(key, params);
			let text = dictionary()[key];
			if (params !== void 0) for (const [name, value] of Object.entries(params)) text = text.split("{" + name + "}").join(value);
			return text;
		}
		/**
		* Register both dictionaries and wire the runtime translate seat.
		* A deployment without the locale service keeps the document-language
		* fallback instead of failing the plugin's apply.
		* @param ctx - client context (service: locale, optional).
		* @returns disposer restoring the fallback.
		*/
		function registerAgentLocales(ctx) {
			let locale;
			try {
				locale = ctx.locale;
			} catch {
				locale = void 0;
			}
			if (locale === void 0) return () => {};
			let dispose;
			try {
				dispose = locale.register(AGENTS_LOCALE_NAMESPACE, {
					zh,
					en
				});
				setRuntimeTranslate(locale.bind(AGENTS_LOCALE_NAMESPACE));
			} catch {
				return () => {};
			}
			return () => {
				setRuntimeTranslate(void 0);
				dispose();
			};
		}
		//#endregion
		//#region src/protocol.ts
		/**
		* Frozen wire contract of the dsh-agents plugin.
		*
		* Owns the API prefix, the six route shapes, and the ledger record types the
		* Host serves and the browser imports. This file is the single source of the
		* contract: the client half type-imports these declarations and never restates
		* them, and no route outside the list below may be registered.
		*
		* M2 scope: definitions (teams and their members), single-member runs, and the
		* whole-squad run that creates the Lead session. Every M2 addition is additive:
		* a field this build adds is optional, and every M1 route keeps its exact shape,
		* so the existing browser half keeps compiling and working unchanged.
		*
		* @module @linxin666/dsh-agents/protocol
		*/
		/**
		* Root-absolute Host prefix. The browser half drops the leading slash, exactly
		* like the task board's `TASK_BOARD_API_PREFIX`.
		*/
		const DSH_AGENTS_API_PREFIX = "/dsh-agents/api";
		/** Longest accepted team description. */
		const DESCRIPTION_MAX_LENGTH = 2e3;
		/** Longest accepted squad goal; it reaches the Lead through the system prompt. */
		const SQUAD_GOAL_MAX_LENGTH = 4e3;
		//#endregion
		//#region src/client/host-api.ts
		/**
		* Browser transport of the agents sub-plugin: a thin fetch layer over the
		* frozen wire contract.
		*
		* Every failure becomes an {@link AgentsApiError} with a stable class plus
		* copy from the locale dictionary, so the page never renders a raw fetch or
		* JSON parse message: an unmounted Host route, a refused run and a broken
		* response all read as sentences the user can act on.
		*/
		/**
		* The page is served with `<base href="./">`, so the browser half addresses
		* the routes DOCUMENT-RELATIVE: the Host registers the prefix root-absolute
		* and the client drops the leading slash, exactly like the task board.
		*/
		const CLIENT_API_PREFIX = DSH_AGENTS_API_PREFIX.slice(1);
		/** Ceiling for one request, matching the task board's transport budget. */
		const REQUEST_TIMEOUT_MS = 15e3;
		/**
		* Ceiling for one description draft. The Host may wait up to 90s for a model,
		* so this budget sits above it: the page must report the Host's own timeout,
		* never cut the call short and then blame the model.
		*/
		const DESCRIBE_TIMEOUT_MS = 95e3;
		const JSON_HEADERS = { accept: "application/json" };
		/** Transport failure carrying a stable class next to its user-facing message. */
		var AgentsApiError = class extends Error {
			failure;
			status;
			constructor(failure, message, status) {
				super(message);
				this.failure = failure;
				this.status = status;
				this.name = "AgentsApiError";
			}
		};
		/** Dictionary key per failure class. */
		const FAILURE_KEYS = {
			"not-mounted": "error.notMounted",
			"unauthorized": "error.unauthorized",
			"forbidden": "error.forbidden",
			"rejected": "error.rejected",
			"unknown-preset": "error.unknownPreset",
			"no-workspace": "error.noWorkspace",
			"describe-unavailable": "error.describeUnavailable",
			"describe-failed": "error.describeFailed",
			"squad-missing": "error.squadMissing",
			"lead-create-failed": "error.leadCreateFailed",
			"lead-prepare-failed": "error.leadPrepareFailed",
			"ledger-unavailable": "error.ledgerUnavailable",
			"timeout": "error.timeout",
			"unreachable": "error.unreachable",
			"unexpected": "error.unexpected"
		};
		/** Read the failure copy of one class, with the params that class needs. */
		function failureMessage(failure, params = {}) {
			return t(FAILURE_KEYS[failure], params);
		}
		/**
		* Host refusal codes that have their own class. The protocol's
		* `AGENTS_ERROR_CODES` is the list this table is checked against; every code
		* outside it stays a plain rejection carrying the Host's own sentence.
		*/
		const HOST_FAILURE_CODES = {
			"preset-registry-unavailable": "unknown-preset",
			"preset-unknown": "unknown-preset",
			"preset-unavailable": "unknown-preset",
			"workspace-unknown": "no-workspace",
			"workspace-unavailable": "no-workspace",
			"describe-unavailable": "describe-unavailable",
			"describe-failed": "describe-failed",
			"forbidden": "forbidden",
			"team-not-found": "squad-missing",
			"session-create-failed": "lead-create-failed",
			"session-rename-failed": "lead-prepare-failed",
			"session-prompt-failed": "lead-prepare-failed",
			"ledger-corrupt": "ledger-unavailable",
			"ledger-owned": "ledger-unavailable",
			"ledger-write-failed": "ledger-unavailable"
		};
		/** Read the stable code of one error body. */
		function hostErrorCode(body) {
			if (typeof body !== "object" || body === null) return void 0;
			const code = body.code;
			return typeof code === "string" && code !== "" ? code : void 0;
		}
		/** Read the bounded human sentence of one error body. */
		function hostErrorText(body) {
			if (typeof body !== "object" || body === null) return void 0;
			const text = body.error;
			return typeof text === "string" && text !== "" ? text : void 0;
		}
		/**
		* Read one Host response without ever handing a non-JSON body to JSON.parse:
		* the core webserver answers an unmounted route with the plain text
		* "not found", which would otherwise surface as a parse error in the page.
		*/
		async function readJson(response) {
			const text = await response.text();
			let parsed;
			let readable = false;
			if (text.trim() !== "") try {
				parsed = JSON.parse(text);
				readable = true;
			} catch {
				readable = false;
			}
			const code = readable ? hostErrorCode(parsed) : void 0;
			const detail = readable ? hostErrorText(parsed) ?? code : void 0;
			if (response.ok) {
				if (!readable) throw new AgentsApiError("unexpected", failureMessage("unexpected", { status: String(response.status) }), response.status);
				if (code !== void 0) throw new AgentsApiError("rejected", failureMessage("rejected", { detail: detail ?? code }), response.status);
				return parsed;
			}
			if (code !== void 0) {
				const known = HOST_FAILURE_CODES[code];
				if (known !== void 0) throw new AgentsApiError(known, failureMessage(known), response.status);
				throw new AgentsApiError("rejected", failureMessage("rejected", { detail: detail ?? code }), response.status);
			}
			if (response.status === 404) throw new AgentsApiError("not-mounted", failureMessage("not-mounted"), 404);
			if (response.status === 401) throw new AgentsApiError("unauthorized", failureMessage("unauthorized"), 401);
			if (response.status === 403) throw new AgentsApiError("forbidden", failureMessage("forbidden"), 403);
			throw new AgentsApiError("unexpected", failureMessage("unexpected", { status: String(response.status) }), response.status);
		}
		/** JSON POST init for one contract route. */
		function postInit(body) {
			return {
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "application/json"
				},
				body: JSON.stringify(body)
			};
		}
		/**
		* Send one request under the plugin's own timeout, forwarding the caller's
		* abort signal (the page cancels in-flight reads when it unmounts).
		* @param timeoutMs - this request's own budget; the model-backed routes get a
		*   longer one than the ledger reads.
		* @returns the Host response, whatever its status.
		*/
		async function sendWithTimeout(fetchImpl, path, init, signal, timeoutMs = REQUEST_TIMEOUT_MS) {
			const controller = new AbortController();
			const timer = globalThis.setTimeout(() => {
				controller.abort();
			}, timeoutMs);
			const forward = () => {
				controller.abort();
			};
			if (signal !== void 0) if (signal.aborted) controller.abort();
			else signal.addEventListener("abort", forward);
			try {
				return await fetchImpl(CLIENT_API_PREFIX + "/" + path, {
					...init,
					signal: controller.signal,
					cache: "no-store",
					credentials: "same-origin"
				});
			} catch (error) {
				if (signal !== void 0 && signal.aborted) throw error;
				if (controller.signal.aborted) throw new AgentsApiError("timeout", failureMessage("timeout", { seconds: String(Math.round(timeoutMs / 1e3)) }));
				throw new AgentsApiError("unreachable", failureMessage("unreachable"));
			} finally {
				globalThis.clearTimeout(timer);
				if (signal !== void 0) signal.removeEventListener("abort", forward);
			}
		}
		/**
		* Build the transport over one fetch implementation.
		* @param fetchImpl - fetch to use (injected by tests; the page uses the global).
		*/
		function createAgentsTransport(fetchImpl = fetch) {
			const send = (path, init, signal, timeoutMs) => sendWithTimeout(fetchImpl, path, init, signal, timeoutMs);
			return {
				async state(signal) {
					return readJson(await send("state", {
						method: "GET",
						headers: JSON_HEADERS
					}, signal));
				},
				async createTeam(team) {
					return (await readJson(await send("team", postInit({ team })))).team;
				},
				async deleteTeam(teamId) {
					await readJson(await send("team/delete", postInit({ teamId })));
				},
				async saveMember(teamId, member) {
					return (await readJson(await send("member", postInit({
						teamId,
						member
					})))).team;
				},
				async deleteMember(teamId, memberId) {
					return (await readJson(await send("member/delete", postInit({
						teamId,
						memberId
					})))).team;
				},
				async run(teamId, memberId, firstMessage) {
					return (await readJson(await send("run", postInit(firstMessage === void 0 ? {
						teamId,
						memberId
					} : {
						teamId,
						memberId,
						firstMessage
					})))).run;
				},
				async runSquad(request) {
					return (await readJson(await send("squad/run", postInit(request)))).run;
				},
				async describe(request, signal) {
					return (await readJson(await send("describe", postInit(request), signal, DESCRIBE_TIMEOUT_MS))).description;
				}
			};
		}
		/**
		* Turn any thrown value into the class plus copy the page renders. A value
		* that is not an {@link AgentsApiError} is a defect in this half, never a
		* Host answer, so it gets the generic sentence instead of its raw text.
		*/
		function failureOf(error) {
			if (error instanceof AgentsApiError) return {
				failure: error.failure,
				message: error.message
			};
			return {
				failure: "unexpected",
				message: t("error.unknown")
			};
		}
		//#endregion
		//#region src/client/model-options.ts
		/**
		* The two pickers of the member form: which model routes this Host published,
		* and which reasoning levels each route declares.
		*
		* Both fields read ONE catalog — the `models`/`efforts` pair of `GET /state` — so
		* the form can never offer a route or a level the Host did not publish. The
		* member's own stored pin is the deliberate exception: a value already stored
		* stays selectable and is labelled as unlisted, because a pin that silently
		* disappears from its own field is a pin the next save drops.
		*/
		/**
		* The model catalog the Host published.
		* @returns the rows, or undefined when the Host published none — an empty list
		*   is treated as none, so a picker never renders as "no model exists here".
		*/
		function modelsOf(state) {
			return Array.isArray(state.models) && state.models.length > 0 ? state.models : void 0;
		}
		/** The deployment-wide level list the Host published, under the same empty-is-none rule. */
		function effortsOf(state) {
			return Array.isArray(state.efforts) && state.efforts.length > 0 ? state.efforts : void 0;
		}
		/** The `provider/model` route one catalog row pins. */
		function routeOf(model) {
			return model.provider + "/" + model.model;
		}
		/** Append one row, skipping the inherit value and any value already listed. */
		function pushRow(rows, value, label) {
			if (value === "" || rows.some((row) => row.value === value)) return;
			rows.push({
				value,
				label
			});
		}
		/**
		* The rows of the model picker: every route the catalog offers, in catalog
		* order, keyed by the route a pin stores.
		*
		* A stored pin the catalog no longer lists is appended and labelled instead of
		* dropped: the member keeps the pin it has, the user can see what it is, and
		* choosing the inherit row is how it goes away.
		* @param models - the catalog rows.
		* @param pinned - the member's stored route, '' for no pin.
		* @returns the rows, without the inherit choice the caller renders first.
		*/
		function modelRows(models, pinned) {
			const rows = [];
			for (const model of models) {
				const route = routeOf(model);
				pushRow(rows, route, model.label ?? route);
			}
			pushRow(rows, pinned, pinned + t("form.modelUnlisted"));
			return rows;
		}
		/**
		* The model's own reasoning declaration, when the catalog describes this route.
		* @returns the declared levels — possibly none — or undefined when the catalog
		*   says nothing about the route (unpinned, or no longer listed).
		*/
		function declaredLevels(models, pinned) {
			return models?.find((model) => routeOf(model) === pinned)?.efforts;
		}
		/**
		* The levels the effort picker may offer for one model.
		*
		* A route the catalog describes speaks for itself: its own declared levels, or
		* none at all. A route it does not describe falls back to the deployment-wide
		* list the Host published — still the Host's own list, never one made up here.
		* @param models - the catalog rows, when the Host published any.
		* @param efforts - the deployment-wide levels, when the Host published any.
		* @param pinned - the model route currently chosen, '' for no pin.
		* @returns the level ids to offer, in catalog order.
		*/
		function effortLevels(models, efforts, pinned) {
			return declaredLevels(models, pinned) ?? efforts ?? [];
		}
		/**
		* Whether the catalog described this route and found no level in it — the one
		* state where the picker says "none" instead of offering levels.
		* @param models - the catalog rows, when the Host published any.
		* @param pinned - the model route currently chosen, '' for no pin.
		*/
		function modelDeclaresNoLevels(models, pinned) {
			const declared = declaredLevels(models, pinned);
			return declared !== void 0 && declared.length === 0;
		}
		/**
		* The rows of the effort picker, with a stored level the offered list does not
		* contain kept and labelled instead of dropped.
		* @param levels - the levels to offer.
		* @param pinned - the member's stored level, '' for the model default.
		*/
		function effortRows(levels, pinned) {
			const rows = [];
			for (const level of levels) pushRow(rows, level, level);
			pushRow(rows, pinned, pinned + t("form.effortUnlisted"));
			return rows;
		}
		/**
		* The newest run of one member, or undefined when it never ran.
		* @param runs - every run the Host published.
		* @param teamId - squad the member belongs to.
		* @param memberId - the member.
		*/
		function latestRunFor(runs, teamId, memberId) {
			let latest;
			for (const run of runs) {
				if (run.teamId !== teamId || run.memberId !== memberId) continue;
				if (latest === void 0 || run.createdAt >= latest.createdAt) latest = run;
			}
			return latest;
		}
		/**
		* Which kind one run is. M1 records carry no `kind`, and by construction every
		* one of them launched a member session.
		* @param run - the run record.
		*/
		function runKindOf(run) {
			return run.kind === "squad" ? "squad" : "member";
		}
		/**
		* Every run of one squad - squad runs and member runs together - newest first.
		* @param runs - every run the Host published.
		* @param teamId - the squad to list.
		* @param limit - how many rows to keep; the newest win.
		*/
		function squadRunsOf(runs, teamId, limit = 20) {
			return runs.filter((run) => run.teamId === teamId).sort((left, right) => right.createdAt - left.createdAt).slice(0, limit);
		}
		/**
		* The newest whole-squad run of one squad; its session is the Lead the live
		* roster belongs to.
		* @param runs - every run the Host published.
		* @param teamId - the squad to look at.
		*/
		function newestSquadRun(runs, teamId) {
			let newest;
			for (const run of runs) {
				if (run.teamId !== teamId || runKindOf(run) !== "squad") continue;
				if (newest === void 0 || run.createdAt > newest.createdAt) newest = run;
			}
			return newest;
		}
		/** The localized state of one run. */
		function runStatusLabel(run) {
			if (run.status === "settled") return t("member.status.settled");
			if (run.status === "failed") return t("member.status.failed");
			return t("member.status.running");
		}
		/**
		* The tone of one run's status, for the glyph and the status colour slot.
		* @param run - the run record.
		*/
		function runStatusTone(run) {
			if (run.status === "settled") return "success";
			if (run.status === "failed") return "error";
			return "active";
		}
		/**
		* The machine-readable instant of one run, for a `<time dateTime>`: the stable
		* value a test can assert without depending on the reader's time zone.
		* @param run - the run record.
		*/
		function runTimeIso(run) {
			return new Date(run.createdAt).toISOString();
		}
		/**
		* The reader's own date and time for one run. Falls back to the ISO instant for
		* a runtime that cannot format it, so a row never renders an empty cell.
		* @param run - the run record.
		*/
		function runTimeLabel(run) {
			const lang = typeof document === "undefined" ? "" : document.documentElement.lang;
			try {
				return new Intl.DateTimeFormat(lang === "" ? void 0 : lang, {
					dateStyle: "short",
					timeStyle: "short"
				}).format(run.createdAt);
			} catch {
				return runTimeIso(run);
			}
		}
		//#endregion
		//#region src/client/permissions.ts
		/**
		* Permission vocabulary shared by the member card and the member form.
		*
		* The wire carries three sandbox modes; their labels and their order live
		* here so the card and the form cannot drift, and an absent mode keeps its own
		* "inherit" copy instead of reading as one of the three.
		*/
		/** The three modes, in wire order. */
		const PERMISSION_MODES = [
			"read-only",
			"workspace-write",
			"danger-full-access"
		];
		/** Dictionary key per mode. */
		const PERMISSION_KEYS = {
			"read-only": "permission.read-only",
			"workspace-write": "permission.workspace-write",
			"danger-full-access": "permission.danger-full-access"
		};
		/**
		* The label of one mode, or the inherit label when the member pins none.
		* @param permission - the pinned mode, if any.
		*/
		function permissionLabel(permission) {
			return permission === void 0 ? t("member.inherit") : t(PERMISSION_KEYS[permission]);
		}
		//#endregion
		//#region \0dsh-css:packages/dsh-agents/src/client/agents.module.css.mjs
		const css = ".U8O10q_page{--agents-inline-inset:16px;block-size:100%;min-block-size:0;min-inline-size:0;max-inline-size:100%;color:var(--dsw-alias-label-primary,#1f2328);background:var(--dsw-alias-bg-base,transparent);font-family:var(--dsw-font-family,inherit);flex-direction:column;display:flex;overflow:hidden}.U8O10q_header{min-inline-size:0;padding:16px var(--agents-inline-inset) 8px;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px;display:flex}.U8O10q_headerTitle{flex:180px;min-inline-size:0}.U8O10q_title{overflow-wrap:anywhere;margin:0;font-size:16px;font-weight:600;line-height:1.4}.U8O10q_subtitle{max-inline-size:100%;color:var(--dsw-alias-label-tertiary,#6b7280);overflow-wrap:anywhere;margin:2px 0 0;font-size:12px;line-height:1.5}.U8O10q_body{min-block-size:0;min-inline-size:0;padding:8px var(--agents-inline-inset) 24px;flex:auto;overflow:hidden auto}.U8O10q_section{flex-direction:column;gap:12px;min-inline-size:0;max-inline-size:100%;display:flex}.U8O10q_sectionHead{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;min-inline-size:0;display:flex}.U8O10q_sectionTitle{overflow-wrap:anywhere;min-inline-size:0;margin:0;font-size:15px;font-weight:600;line-height:1.4}.U8O10q_empty{border:1px dashed var(--dsw-alias-border-l2,#d0d7de);text-align:start;border-radius:10px;flex-direction:column;gap:4px;min-inline-size:0;padding:20px 16px;display:flex}.U8O10q_emptyTitle{overflow-wrap:anywhere;margin:0;font-size:14px;font-weight:600;line-height:1.4}.U8O10q_emptyHint{max-inline-size:100%;color:var(--dsw-alias-label-tertiary,#6b7280);overflow-wrap:anywhere;margin:0;font-size:12px;line-height:1.6}.U8O10q_squadGrid{grid-template-columns:repeat(auto-fill,minmax(min(240px,100%),1fr));gap:10px;min-inline-size:0;margin:0;padding:0;list-style:none;display:grid}.U8O10q_squadItem{min-inline-size:0;display:flex}.U8O10q_squadCard{border:1px solid var(--dsw-alias-border-l2,transparent);background:var(--dsw-alias-bg-layer-2,transparent);min-inline-size:0;max-inline-size:100%;color:inherit;font:inherit;text-align:start;cursor:pointer;border-radius:10px;flex-direction:column;flex:auto;align-items:flex-start;gap:4px;padding:12px;display:flex}.U8O10q_squadCard:hover{background:var(--dsw-alias-interactive-bg-hover,transparent)}.U8O10q_squadCard:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,currentColor);outline-offset:2px}.U8O10q_squadName{overflow-wrap:anywhere;max-inline-size:100%;font-size:14px;font-weight:600;line-height:1.4}.U8O10q_squadCount{color:var(--dsw-alias-label-tertiary,#6b7280);font-size:12px}.U8O10q_squadDescription{-webkit-line-clamp:2;line-clamp:2;max-inline-size:100%;color:var(--dsw-alias-label-secondary,#4b5563);overflow-wrap:anywhere;-webkit-box-orient:vertical;font-size:12px;line-height:1.5;display:-webkit-box;overflow:hidden}.U8O10q_detailHead{flex-wrap:wrap;align-items:flex-start;gap:8px;min-inline-size:0;display:flex}.U8O10q_detailTitle{flex:180px;min-inline-size:0}.U8O10q_detailWorkspace{max-inline-size:100%;color:var(--dsw-alias-label-tertiary,#6b7280);overflow-wrap:anywhere;margin:2px 0 0;font-size:12px}.U8O10q_detailDescription{max-inline-size:100%;color:var(--dsw-alias-label-secondary,#4b5563);overflow-wrap:anywhere;margin:0;font-size:13px;line-height:1.6}.U8O10q_detailActions{flex-wrap:wrap;gap:8px;min-inline-size:0;display:flex}.U8O10q_membersTitle{color:var(--dsw-alias-label-secondary,#4b5563);margin:4px 0 0;font-size:13px;font-weight:600}.U8O10q_memberGrid{grid-template-columns:repeat(auto-fill,minmax(min(260px,100%),1fr));gap:10px;min-inline-size:0;margin:0;padding:0;list-style:none;display:grid}.U8O10q_memberItem{min-inline-size:0;display:flex}.U8O10q_memberCard{border:1px solid var(--dsw-alias-border-l2,transparent);background:var(--dsw-alias-bg-layer-2,transparent);border-radius:10px;flex-direction:column;flex:auto;gap:8px;min-inline-size:0;max-inline-size:100%;padding:12px;display:flex}.U8O10q_memberName{overflow-wrap:anywhere;max-inline-size:100%;margin:0;font-size:14px;font-weight:600;line-height:1.4}.U8O10q_meta{grid-template-columns:repeat(3,minmax(0,1fr));gap:4px 12px;min-inline-size:0;margin:0;display:grid}.U8O10q_metaItem{flex-direction:column;gap:1px;min-inline-size:0;max-inline-size:100%;display:flex}.U8O10q_metaLabel{color:var(--dsw-alias-label-tertiary,#6b7280);font-size:11px}.U8O10q_metaValue{min-inline-size:0;max-inline-size:100%;color:var(--dsw-alias-label-secondary,#4b5563);text-overflow:ellipsis;white-space:nowrap;margin:0;font-size:12px;line-height:1.4;overflow:hidden}.U8O10q_memberBrief{-webkit-line-clamp:3;line-clamp:3;max-inline-size:100%;color:var(--dsw-alias-label-secondary,#4b5563);overflow-wrap:anywhere;-webkit-box-orient:vertical;margin:0;font-size:12px;line-height:1.6;display:-webkit-box;overflow:hidden}.U8O10q_runStatus{min-block-size:18px;color:var(--dsw-alias-label-tertiary,#6b7280);overflow-wrap:anywhere;align-items:center;gap:4px;margin:0;font-size:11px;line-height:1.4;display:flex}.U8O10q_runStatus svg{flex:none}.U8O10q_memberActions{flex-wrap:wrap;gap:6px;min-inline-size:0;margin-block-start:auto;display:flex}.U8O10q_primary{background:var(--dsw-alias-button-primary-fill,#1f2328);min-block-size:44px;min-inline-size:44px;max-inline-size:100%;color:var(--dsw-alias-label-primary-foreground,#fff);font:inherit;text-align:center;overflow-wrap:anywhere;cursor:pointer;border:1px solid #0000;border-radius:8px;justify-content:center;align-items:center;padding:0 12px;font-size:13px;line-height:1.2;transition:background-color .12s;display:inline-flex}.U8O10q_primary:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover,#30363d)}.U8O10q_primary:disabled{cursor:default;opacity:.55}.U8O10q_secondary{border:1px solid var(--dsw-alias-border-l2,#d0d7de);min-block-size:44px;min-inline-size:44px;max-inline-size:100%;color:inherit;font:inherit;text-align:center;overflow-wrap:anywhere;cursor:pointer;background:0 0;border-radius:8px;justify-content:center;align-items:center;padding:0 12px;font-size:13px;line-height:1.2;transition:background-color .12s;display:inline-flex}.U8O10q_secondary:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,transparent)}.U8O10q_secondary:disabled{cursor:default;opacity:.55}.U8O10q_secondary:focus-visible,.U8O10q_primary:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,currentColor);outline-offset:2px}.U8O10q_danger{border:1px solid var(--dsw-alias-state-error-primary,#b91c1c);min-block-size:44px;min-inline-size:44px;max-inline-size:100%;color:var(--dsw-alias-state-error-primary,#b91c1c);font:inherit;overflow-wrap:anywhere;cursor:pointer;background:0 0;border-radius:8px;justify-content:center;align-items:center;padding:0 12px;font-size:13px;line-height:1.2;display:inline-flex}.U8O10q_danger:disabled{cursor:default;opacity:.55}.U8O10q_state{border:1px dashed var(--dsw-alias-border-l2,#d0d7de);overflow-wrap:anywhere;border-radius:10px;flex-direction:column;align-items:flex-start;gap:8px;min-inline-size:0;max-inline-size:100%;margin:0;padding:24px 16px;font-size:13px;line-height:1.6;display:flex}.U8O10q_noticeError{border:1px solid var(--dsw-alias-state-error-secondary,var(--dsw-alias-state-error-primary,#b91c1c));max-inline-size:100%;color:var(--dsw-alias-state-error-primary,#b91c1c);overflow-wrap:anywhere;border-radius:8px;margin:0;padding:8px 10px;font-size:12px;line-height:1.6}.U8O10q_banner{margin:0 var(--agents-inline-inset) 8px;max-inline-size:calc(100% - 2 * var(--agents-inline-inset))}.U8O10q_noticeOk{max-inline-size:100%;color:var(--dsw-alias-state-success-primary,#15803d);overflow-wrap:anywhere;margin:0;font-size:12px;line-height:1.6}.U8O10q_form{flex-direction:column;gap:10px;min-inline-size:0;max-inline-size:none;display:flex}.U8O10q_memberForm{max-inline-size:560px}.U8O10q_field{flex-direction:column;gap:4px;min-inline-size:0;display:flex}.U8O10q_fieldLabel{color:var(--dsw-alias-label-secondary,#4b5563);font-size:12px}.U8O10q_fieldHint{color:var(--dsw-alias-label-secondary,#4b5563);font-size:12px;line-height:1.4}.U8O10q_input,.U8O10q_textarea{box-sizing:border-box;border:1px solid var(--dsw-alias-border-l2,#d0d7de);background:var(--dsw-alias-bg-base,transparent);inline-size:100%;min-inline-size:0;max-inline-size:100%;color:inherit;font:inherit;border-radius:8px;padding:7px 9px;font-size:13px;line-height:1.4}.U8O10q_textarea{resize:vertical;min-block-size:72px}.U8O10q_formActions{flex-wrap:wrap;gap:8px;display:flex}.U8O10q_panel{border:1px solid var(--dsw-alias-border-l2,#d0d7de);background:var(--dsw-alias-bg-layer-2,transparent);border-radius:10px;flex-direction:column;gap:10px;min-inline-size:0;max-inline-size:100%;padding:12px;display:flex}.U8O10q_panelTitle{color:var(--dsw-alias-label-secondary,#4b5563);margin:0;font-size:13px;font-weight:600}.U8O10q_fieldValue{min-block-size:34px;max-inline-size:100%;color:var(--dsw-alias-label-secondary,#4b5563);overflow-wrap:anywhere;align-items:center;margin:0;padding:0 9px;font-size:13px;line-height:1.4;display:flex}.U8O10q_runActions{flex-wrap:wrap;gap:8px;min-inline-size:0;display:flex}.U8O10q_feedback{overflow-wrap:anywhere;min-block-size:18px;margin:0;font-size:12px;line-height:1.5}.U8O10q_feedbackOk{color:var(--dsw-alias-state-success-primary,#15803d)}.U8O10q_feedbackError{color:var(--dsw-alias-state-error-primary,#b91c1c)}.U8O10q_teamGrid{grid-template-columns:repeat(auto-fill,minmax(min(260px,100%),1fr));gap:10px;min-inline-size:0;margin:0;padding:0;list-style:none;display:grid}.U8O10q_runGrid{grid-template-columns:repeat(auto-fill,minmax(min(320px,100%),1fr));gap:10px;min-inline-size:0;margin:0;padding:0;list-style:none;display:grid}.U8O10q_row{border:1px solid var(--dsw-alias-border-l2,#d0d7de);background:var(--dsw-alias-bg-layer-2,transparent);border-radius:10px;flex-direction:column;flex:auto;gap:6px;min-inline-size:0;max-inline-size:100%;padding:12px;display:flex}.U8O10q_rowHead{flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:6px;min-inline-size:0;display:flex}.U8O10q_rowTitle{overflow-wrap:anywhere;min-inline-size:0;max-inline-size:100%;margin:0;font-size:14px;font-weight:600;line-height:1.4}.U8O10q_rowBadge{border:1px solid var(--dsw-alias-border-l2,#d0d7de);color:var(--dsw-alias-label-tertiary,#6b7280);border-radius:999px;flex:none;padding:1px 6px;font-size:11px;line-height:1.4}.U8O10q_rowStatus{overflow-wrap:anywhere;align-items:center;gap:4px;min-block-size:18px;margin:0;font-size:11px;line-height:1.4;display:flex}.U8O10q_rowStatus svg{flex:none}.U8O10q_rowDetail{-webkit-line-clamp:4;line-clamp:4;max-inline-size:100%;color:var(--dsw-alias-label-secondary,#4b5563);overflow-wrap:anywhere;-webkit-box-orient:vertical;margin:0;font-size:12px;line-height:1.6;display:-webkit-box;overflow:hidden}.U8O10q_rowTime{color:var(--dsw-alias-label-tertiary,#6b7280);font-size:11px;line-height:1.4}.U8O10q_rowActions{flex-wrap:wrap;gap:6px;min-inline-size:0;display:flex}.U8O10q_tonePending{color:var(--dsw-alias-label-tertiary,#6b7280)}.U8O10q_toneActive{color:var(--dsw-alias-state-business-primary,currentColor)}.U8O10q_toneSuccess{color:var(--dsw-alias-state-success-primary,#15803d)}.U8O10q_toneError{color:var(--dsw-alias-state-error-primary,#b91c1c)}.U8O10q_dangerZone{border-block-start:1px solid var(--dsw-alias-border-l2,#d0d7de);flex-wrap:wrap;gap:8px;min-inline-size:0;margin-block-start:4px;padding-block-start:12px;display:flex}@media (width<=420px){.U8O10q_page{--agents-inline-inset:12px}.U8O10q_header{padding:12px var(--agents-inline-inset) 8px}.U8O10q_body{padding:8px var(--agents-inline-inset) 20px}}@media (prefers-reduced-motion:reduce){.U8O10q_primary,.U8O10q_secondary,.U8O10q_danger{transition:none}}.U8O10q_formWide{inline-size:100%;max-inline-size:none}.U8O10q_formLayout{grid-template-columns:minmax(0,1fr);align-items:start;gap:16px 20px;display:grid}@media (width>=720px){.U8O10q_formLayout{grid-template-columns:minmax(0,1fr) minmax(240px,340px)}}.U8O10q_formGroups{flex-direction:column;gap:12px;min-inline-size:0;display:flex}.U8O10q_formGroup{border:1px solid var(--dsw-alias-border-l2,#d0d7de);background:var(--dsw-alias-bg-layer-2,transparent);border-radius:10px;flex-direction:column;gap:10px;min-inline-size:0;margin:0;padding:12px;display:flex}.U8O10q_formGroupTitle{color:var(--dsw-alias-label-secondary,#4b5563);padding:0;font-size:12px;font-weight:600}.U8O10q_formGroupHint{color:var(--dsw-alias-label-secondary,#4b5563);overflow-wrap:anywhere;margin:0;font-size:12px;line-height:1.5}.U8O10q_fieldRequired{color:var(--dsw-alias-state-error-primary,#b91c1c);margin-inline-start:2px}.U8O10q_fieldHintError{color:var(--dsw-alias-state-error-primary,#b91c1c)}.U8O10q_inlineRow{flex-wrap:wrap;align-items:center;gap:8px;display:flex}.U8O10q_action{border:1px solid var(--dsw-alias-border-l2,#d0d7de);color:inherit;font:inherit;cursor:pointer;background:0 0;border-radius:8px;justify-content:center;align-items:center;display:inline-flex}.U8O10q_action:hover:not(:disabled){border-color:var(--dsw-alias-border-l1,#8c959f)}.U8O10q_action:disabled{cursor:default;opacity:.55}.U8O10q_actionSmall{min-block-size:30px;padding:0 10px;font-size:12px}.U8O10q_formPreview{flex-direction:column;gap:6px;min-inline-size:0;display:flex}.U8O10q_formPreviewLabel{color:var(--dsw-alias-label-secondary,#4b5563);font-size:12px}.U8O10q_formPreviewCard{border:1px solid var(--dsw-alias-border-l2,#d0d7de);background:var(--dsw-alias-bg-layer-2,transparent);border-radius:10px;flex-direction:column;gap:6px;min-inline-size:0;padding:12px;display:flex}.U8O10q_formPreviewName{overflow-wrap:anywhere;font-size:14px;font-weight:600}.U8O10q_formPreviewMeta{color:var(--dsw-alias-label-secondary,#4b5563);font-size:12px}.U8O10q_formPreviewDescription{color:var(--dsw-alias-label-secondary,#4b5563);overflow-wrap:anywhere;-webkit-line-clamp:6;line-clamp:6;-webkit-box-orient:vertical;font-size:12px;line-height:1.6;display:-webkit-box;overflow:hidden}.U8O10q_formPreviewFoot{color:var(--dsw-alias-label-secondary,#4b5563);flex-wrap:wrap;gap:4px 10px;font-size:12px;display:flex}.U8O10q_formPreviewFoot>span{overflow-wrap:anywhere;max-inline-size:100%}";
		const tagId = "@linxin666/dsh-agents/packages/dsh-agents/src/client/agents.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@linxin666/dsh-agents";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var agents_module_css_default = {
			"action": "U8O10q_action",
			"actionSmall": "U8O10q_actionSmall",
			"banner": "U8O10q_banner",
			"body": "U8O10q_body",
			"danger": "U8O10q_danger",
			"dangerZone": "U8O10q_dangerZone",
			"detailActions": "U8O10q_detailActions",
			"detailDescription": "U8O10q_detailDescription",
			"detailHead": "U8O10q_detailHead",
			"detailTitle": "U8O10q_detailTitle",
			"detailWorkspace": "U8O10q_detailWorkspace",
			"empty": "U8O10q_empty",
			"emptyHint": "U8O10q_emptyHint",
			"emptyTitle": "U8O10q_emptyTitle",
			"feedback": "U8O10q_feedback",
			"feedbackError": "U8O10q_feedbackError",
			"feedbackOk": "U8O10q_feedbackOk",
			"field": "U8O10q_field",
			"fieldHint": "U8O10q_fieldHint",
			"fieldHintError": "U8O10q_fieldHintError",
			"fieldLabel": "U8O10q_fieldLabel",
			"fieldRequired": "U8O10q_fieldRequired",
			"fieldValue": "U8O10q_fieldValue",
			"form": "U8O10q_form",
			"formActions": "U8O10q_formActions",
			"formGroup": "U8O10q_formGroup",
			"formGroupHint": "U8O10q_formGroupHint",
			"formGroupTitle": "U8O10q_formGroupTitle",
			"formGroups": "U8O10q_formGroups",
			"formLayout": "U8O10q_formLayout",
			"formPreview": "U8O10q_formPreview",
			"formPreviewCard": "U8O10q_formPreviewCard",
			"formPreviewDescription": "U8O10q_formPreviewDescription",
			"formPreviewFoot": "U8O10q_formPreviewFoot",
			"formPreviewLabel": "U8O10q_formPreviewLabel",
			"formPreviewMeta": "U8O10q_formPreviewMeta",
			"formPreviewName": "U8O10q_formPreviewName",
			"formWide": "U8O10q_formWide",
			"header": "U8O10q_header",
			"headerTitle": "U8O10q_headerTitle",
			"inlineRow": "U8O10q_inlineRow",
			"input": "U8O10q_input",
			"memberActions": "U8O10q_memberActions",
			"memberBrief": "U8O10q_memberBrief",
			"memberCard": "U8O10q_memberCard",
			"memberForm": "U8O10q_memberForm",
			"memberGrid": "U8O10q_memberGrid",
			"memberItem": "U8O10q_memberItem",
			"memberName": "U8O10q_memberName",
			"membersTitle": "U8O10q_membersTitle",
			"meta": "U8O10q_meta",
			"metaItem": "U8O10q_metaItem",
			"metaLabel": "U8O10q_metaLabel",
			"metaValue": "U8O10q_metaValue",
			"noticeError": "U8O10q_noticeError",
			"noticeOk": "U8O10q_noticeOk",
			"page": "U8O10q_page",
			"panel": "U8O10q_panel",
			"panelTitle": "U8O10q_panelTitle",
			"primary": "U8O10q_primary",
			"row": "U8O10q_row",
			"rowActions": "U8O10q_rowActions",
			"rowBadge": "U8O10q_rowBadge",
			"rowDetail": "U8O10q_rowDetail",
			"rowHead": "U8O10q_rowHead",
			"rowStatus": "U8O10q_rowStatus",
			"rowTime": "U8O10q_rowTime",
			"rowTitle": "U8O10q_rowTitle",
			"runActions": "U8O10q_runActions",
			"runGrid": "U8O10q_runGrid",
			"runStatus": "U8O10q_runStatus",
			"secondary": "U8O10q_secondary",
			"section": "U8O10q_section",
			"sectionHead": "U8O10q_sectionHead",
			"sectionTitle": "U8O10q_sectionTitle",
			"squadCard": "U8O10q_squadCard",
			"squadCount": "U8O10q_squadCount",
			"squadDescription": "U8O10q_squadDescription",
			"squadGrid": "U8O10q_squadGrid",
			"squadItem": "U8O10q_squadItem",
			"squadName": "U8O10q_squadName",
			"state": "U8O10q_state",
			"subtitle": "U8O10q_subtitle",
			"teamGrid": "U8O10q_teamGrid",
			"textarea": "U8O10q_textarea",
			"title": "U8O10q_title",
			"toneActive": "U8O10q_toneActive",
			"toneError": "U8O10q_toneError",
			"tonePending": "U8O10q_tonePending",
			"toneSuccess": "U8O10q_toneSuccess"
		};
		//#endregion
		//#region src/client/Forms.tsx
		/**
		* The two edit forms of the agents page: squad details and member details.
		*
		* Both are plain forms with local state and no dialog chrome, so they read the
		* same on a 360px phone as on a desktop column. Optional fields travel as
		* empty strings when the user submits - leaving them empty is how a member
		* asks the Host to inherit its default, and clearing an existing value has to
		* be expressible too.
		*
		* The member's permission, model and reasoning effort are PICKERS, never text
		* boxes: every one of them stores an id the Host resolves later, and free
		* typing is exactly how a member ends up pinning an id no Host will honour. The
		* model and effort rows come from the catalog the Host publishes, and the
		* inherit row is the first one in each.
		*
		* The squad workspace follows the same rule and is ALWAYS a picker, even on a
		* Host that reports no registry: binding none is a first-class choice that runs
		* the squad in the Host default session directory, so the field never falls
		* back to a text box that asks the user to type an id.
		*/
		/**
		* The full-draft view of one squad.
		*
		* The Host replaces every editable field with what a `POST /team` draft carries:
		* a field the draft omits is cleared, not preserved. Anything that saves a squad
		* therefore starts from this function, so an action that only changes one field
		* cannot silently drop the workspace pin, the Lead preset or the sort order.
		* @param team - the current squad.
		* @param overrides - fields the caller is changing; an explicit `undefined`
		*   clears that field.
		*/
		function teamDraftOf(team, overrides) {
			const leadPreset = overrides !== void 0 && "leadPreset" in overrides ? overrides.leadPreset : team.leadPreset;
			return {
				id: team.id,
				name: team.name,
				...team.description === void 0 ? {} : { description: team.description },
				...team.workspaceId === void 0 ? {} : { workspaceId: team.workspaceId },
				...leadPreset === void 0 ? {} : { leadPreset },
				...team.order === void 0 ? {} : { order: team.order }
			};
		}
		/**
		* Render the squad form.
		* @param props - the squad under edit and the page actions.
		*/
		function TeamForm({ team, busy, presets, workspaces, onDescribe, onSubmit, onCancel }) {
			const [name, setName] = (0, react.useState)(team?.name ?? "");
			const [description, setDescription] = (0, react.useState)(team?.description ?? "");
			const [workspaceId, setWorkspaceId] = (0, react.useState)(team?.workspaceId ?? "");
			const [leadPreset, setLeadPreset] = (0, react.useState)(team?.leadPreset ?? "");
			const [nameTouched, setNameTouched] = (0, react.useState)(false);
			const [error, setError] = (0, react.useState)("");
			const [generating, setGenerating] = (0, react.useState)(false);
			const [generateError, setGenerateError] = (0, react.useState)("");
			const trimmedName = name.trim();
			const invalidName = trimmedName === "" && nameTouched;
			const canSubmit = trimmedName !== "";
			const selectedWorkspace = workspaces.find((workspace) => workspace.id === workspaceId);
			const workspaceLabel = selectedWorkspace !== void 0 ? selectedWorkspace.title : workspaceId === "" ? t("detail.noWorkspace") : workspaceId + t("form.workspaceUnlisted");
			const leadLabel = leadPreset === "" ? t("squad.leadPresetInherit") : leadPreset;
			const generate = () => {
				if (onDescribe === void 0 || generating) return;
				setGenerating(true);
				setGenerateError("");
				const intent = description.trim();
				onDescribe({
					name: trimmedName,
					...intent === "" ? {} : { intent }
				}).then((text) => {
					setDescription(text);
				}).catch((failure) => {
					setGenerateError(failure instanceof Error ? failure.message : t("error.unknown"));
					if (intent === "") setDescription(t("form.descriptionTemplate", { name: trimmedName === "" ? t("form.previewName") : trimmedName }));
				}).finally(() => {
					setGenerating(false);
				});
			};
			const submit = () => {
				if (trimmedName === "") {
					setNameTouched(true);
					setError(t("form.nameRequired"));
					return;
				}
				setError("");
				const pinnedLead = leadPreset.trim();
				onSubmit({
					...team === void 0 ? {} : teamDraftOf(team),
					name: trimmedName,
					description,
					workspaceId: workspaceId.trim(),
					leadPreset: pinnedLead === "" ? void 0 : pinnedLead
				});
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
				className: agents_module_css_default.form + " " + agents_module_css_default.formWide,
				"data-dsh-part": "team-form",
				onSubmit: (event) => {
					event.preventDefault();
					submit();
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: agents_module_css_default.formLayout,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: agents_module_css_default.formGroups,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("fieldset", {
								className: agents_module_css_default.formGroup,
								"data-dsh-part": "team-form-basics",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("legend", {
										className: agents_module_css_default.formGroupTitle,
										children: t("form.basics")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: agents_module_css_default.formGroupHint,
										children: t("form.basicsHint")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: agents_module_css_default.field,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: agents_module_css_default.fieldLabel,
												children: [t("form.name"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: agents_module_css_default.fieldRequired,
													"aria-hidden": "true",
													children: "*"
												})]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												className: agents_module_css_default.input,
												required: true,
												value: name,
												placeholder: t("form.namePlaceholder"),
												"aria-invalid": invalidName,
												onChange: (event) => {
													setName(event.target.value);
												},
												onBlur: () => {
													setNameTouched(true);
												}
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: agents_module_css_default.fieldHint + (invalidName ? " " + agents_module_css_default.fieldHintError : ""),
												children: invalidName ? t("form.nameRequired") : t("form.nameHint")
											})
										]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: agents_module_css_default.field,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: agents_module_css_default.fieldLabel,
												children: t("form.description")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
												className: agents_module_css_default.textarea,
												rows: 3,
												maxLength: DESCRIPTION_MAX_LENGTH,
												value: description,
												placeholder: t("form.descriptionPlaceholder"),
												onChange: (event) => {
													setDescription(event.target.value);
												}
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: agents_module_css_default.inlineRow,
												children: [onDescribe === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: agents_module_css_default.action + " " + agents_module_css_default.actionSmall,
													disabled: busy || generating || trimmedName === "" && description.trim() === "",
													onClick: generate,
													children: generating ? t("form.generating") : t("form.generate")
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: agents_module_css_default.fieldHint,
													children: t("form.descriptionHint")
												})]
											}),
											generateError === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: agents_module_css_default.fieldHint + " " + agents_module_css_default.fieldHintError,
												role: "status",
												children: generateError
											})
										]
									})
								]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("fieldset", {
								className: agents_module_css_default.formGroup,
								"data-dsh-part": "team-form-runtime",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("legend", {
										className: agents_module_css_default.formGroupTitle,
										children: t("form.runtime")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: agents_module_css_default.formGroupHint,
										children: t("form.runtimeHint")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: agents_module_css_default.field,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: agents_module_css_default.fieldLabel,
												children: t("form.workspace")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
												className: agents_module_css_default.input,
												"aria-label": t("form.workspace"),
												value: workspaceId,
												onChange: (event) => {
													setWorkspaceId(event.target.value);
												},
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
														value: "",
														children: t("form.workspaceInherit")
													}),
													workspaces.map((workspace) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
														value: workspace.id,
														title: workspace.path ?? workspace.id,
														children: workspace.title
													}, workspace.id)),
													selectedWorkspace !== void 0 || workspaceId === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
														value: workspaceId,
														children: workspaceId + t("form.workspaceUnlisted")
													}, workspaceId)
												]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: agents_module_css_default.fieldHint,
												children: t("form.workspaceHint")
											})
										]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: agents_module_css_default.field,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: agents_module_css_default.fieldLabel,
												children: t("form.leadPreset")
											}),
											presets.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												className: agents_module_css_default.input,
												value: leadPreset,
												placeholder: t("form.leadPresetPlaceholder"),
												onChange: (event) => {
													setLeadPreset(event.target.value);
												}
											}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
												className: agents_module_css_default.input,
												value: leadPreset,
												"aria-label": t("form.leadPreset"),
												onChange: (event) => {
													setLeadPreset(event.target.value);
												},
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "",
													children: t("squad.leadPresetInherit")
												}), presets.map((id) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: id,
													children: id
												}, id))]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: agents_module_css_default.fieldHint,
												children: presets.length === 0 ? t("form.leadPresetHintTyped") : t("form.leadPresetHint")
											})
										]
									})
								]
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("aside", {
							className: agents_module_css_default.formPreview,
							"data-dsh-part": "team-form-preview",
							"aria-label": t("form.preview"),
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: agents_module_css_default.formPreviewLabel,
								children: t("form.preview")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: agents_module_css_default.formPreviewCard,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: agents_module_css_default.formPreviewName,
										children: trimmedName === "" ? t("form.previewName") : trimmedName
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: agents_module_css_default.formPreviewMeta,
										children: t("list.memberCount", { count: String(team?.members.length ?? 0) })
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: agents_module_css_default.formPreviewDescription,
										children: description.trim() === "" ? t("list.noDescription") : description.trim()
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: agents_module_css_default.formPreviewFoot,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("form.previewWorkspace", { name: workspaceLabel }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("form.previewLead", { name: leadLabel }) })]
									})
								]
							})]
						})]
					}),
					error === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: agents_module_css_default.noticeError,
						role: "alert",
						children: error
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: agents_module_css_default.formActions,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "submit",
							className: agents_module_css_default.primary,
							disabled: busy || !canSubmit,
							children: team === void 0 ? t("form.create") : t("form.save")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: agents_module_css_default.secondary,
							onClick: onCancel,
							children: t("form.cancel")
						})]
					})
				]
			});
		}
		/**
		* Render the member form.
		* @param props - the member under edit and the page actions.
		*/
		function MemberForm({ teamId, member, busy, models, efforts, onSubmit, onCancel }) {
			const [name, setName] = (0, react.useState)(member?.name ?? "");
			const [preset, setPreset] = (0, react.useState)(member?.preset ?? "");
			const [permission, setPermission] = (0, react.useState)(member?.permission ?? "");
			const [model, setModel] = (0, react.useState)(member?.model ?? "");
			const [reasoningEffort, setReasoningEffort] = (0, react.useState)(member?.reasoningEffort ?? "");
			const [brief, setBrief] = (0, react.useState)(member?.brief ?? "");
			const [error, setError] = (0, react.useState)("");
			const levels = effortLevels(models, efforts, model);
			const submit = () => {
				if (name.trim() === "") {
					setError(t("form.nameRequired"));
					return;
				}
				setError("");
				onSubmit(teamId, {
					...member === void 0 ? {} : { id: member.id },
					name: name.trim(),
					preset,
					permission: permission === "" ? void 0 : permission,
					model,
					reasoningEffort,
					brief
				});
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
				className: agents_module_css_default.form + " " + agents_module_css_default.memberForm,
				"data-dsh-part": "member-form",
				onSubmit: (event) => {
					event.preventDefault();
					submit();
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
						className: agents_module_css_default.sectionTitle,
						children: t("form.memberTitle")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: agents_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: agents_module_css_default.fieldLabel,
							children: t("form.name")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							className: agents_module_css_default.input,
							value: name,
							placeholder: t("form.namePlaceholder"),
							onChange: (event) => {
								setName(event.target.value);
							}
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: agents_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: agents_module_css_default.fieldLabel,
							children: t("form.preset")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							className: agents_module_css_default.input,
							value: preset,
							placeholder: t("form.presetPlaceholder"),
							onChange: (event) => {
								setPreset(event.target.value);
							}
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: agents_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: agents_module_css_default.fieldLabel,
							children: t("form.permission")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
							className: agents_module_css_default.input,
							value: permission,
							onChange: (event) => {
								setPermission(event.target.value);
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: "",
								children: t("form.permissionInherit")
							}), PERMISSION_MODES.map((mode) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: mode,
								children: permissionLabel(mode)
							}, mode))]
						})]
					}),
					models === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: agents_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: agents_module_css_default.fieldLabel,
							children: t("form.model")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
							className: agents_module_css_default.input,
							name: "model",
							value: model,
							onChange: (event) => {
								setModel(event.target.value);
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: "",
								children: t("member.inherit")
							}), modelRows(models, model).map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: row.value,
								children: row.label
							}, row.value))]
						})]
					}),
					models === void 0 && efforts === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: agents_module_css_default.field,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: agents_module_css_default.fieldLabel,
								children: t("form.reasoningEffort")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
								className: agents_module_css_default.input,
								name: "reasoningEffort",
								"aria-label": t("form.reasoningEffort"),
								value: reasoningEffort,
								onChange: (event) => {
									setReasoningEffort(event.target.value);
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
									value: "",
									children: t("form.effortInherit")
								}), effortRows(levels, reasoningEffort).map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
									value: row.value,
									children: row.label
								}, row.value))]
							}),
							modelDeclaresNoLevels(models, model) ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: agents_module_css_default.fieldHint,
								children: t("form.effortNoLevels")
							}) : null
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: agents_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: agents_module_css_default.fieldLabel,
							children: t("form.brief")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
							className: agents_module_css_default.textarea,
							value: brief,
							placeholder: t("form.briefPlaceholder"),
							onChange: (event) => {
								setBrief(event.target.value);
							}
						})]
					}),
					error === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: agents_module_css_default.noticeError,
						role: "alert",
						children: error
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: agents_module_css_default.formActions,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "submit",
							className: agents_module_css_default.primary,
							disabled: busy,
							children: member === void 0 ? t("form.create") : t("form.save")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: agents_module_css_default.secondary,
							onClick: onCancel,
							children: t("form.cancel")
						})]
					})
				]
			});
		}
		//#endregion
		//#region src/client/SquadList.tsx
		/**
		* Render the squad list or its empty state.
		* @param props - squads to list and the page actions.
		*/
		function SquadList({ teams, onOpen, onNew }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: agents_module_css_default.section,
				"data-dsh-part": "squad-list",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: agents_module_css_default.sectionHead,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
						className: agents_module_css_default.sectionTitle,
						children: t("agents.title")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: agents_module_css_default.primary,
						onClick: onNew,
						children: t("list.new")
					})]
				}), teams.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: agents_module_css_default.empty,
					"data-dsh-part": "squad-empty",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: agents_module_css_default.emptyTitle,
						children: t("list.empty")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: agents_module_css_default.emptyHint,
						children: t("list.emptyHint")
					})]
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
					className: agents_module_css_default.squadGrid,
					children: teams.map((team) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", {
						className: agents_module_css_default.squadItem,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: agents_module_css_default.squadCard,
							"aria-label": t("list.open", { name: team.name }),
							onClick: () => {
								onOpen(team.id);
							},
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: agents_module_css_default.squadName,
									children: team.name
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: agents_module_css_default.squadCount,
									children: t("list.memberCount", { count: String(team.members.length) })
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: agents_module_css_default.squadDescription,
									children: team.description === void 0 || team.description === "" ? t("list.noDescription") : team.description
								})
							]
						})
					}, team.id))
				})]
			});
		}
		//#endregion
		//#region src/client/icons.tsx
		/** The drawing of one tone, in the shared 16-unit box. */
		const TONES = {
			pending: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
				cx: "8",
				cy: "8",
				r: "5.6"
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8 4.9v3.4l2.2 1.5" })] }),
			active: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M6.3 4.9 11.1 8l-4.8 3.1z" }),
			success: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4.2 8.3 6.7 10.8 11.8 5.4" }),
			error: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M5.2 5.2l5.6 5.6M10.8 5.2l-5.6 5.6" })
		};
		/**
		* Render the glyph of one status tone.
		* @param props - the tone to draw.
		* @returns a decorative 12px vector, sized for an 11px status line.
		*/
		function StatusGlyph({ tone }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				viewBox: "0 0 16 16",
				width: 12,
				height: 12,
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.3",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true",
				focusable: "false",
				children: TONES[tone]
			});
		}
		//#endregion
		//#region src/client/MemberCard.tsx
		/**
		* One member card: the name, the pinned preset/permission/model, the brief
		* with its clamp, and the run / open-session / edit / delete actions.
		*
		* The card is presentational: the page owns the transport, so a click only
		* reports the member id back. Delete asks once inline instead of opening a
		* native dialog, which keeps the flow usable from a phone and testable.
		*/
		/**
		* One pinned field's value.
		*
		* The sheet clips it to a single line so a long pin cannot grow the track it
		* shares with the cells beside it; the whole string stays in the node's text,
		* its tooltip and its accessible name, so nothing is lost to the clip.
		* @param props - the value as the Host reported it.
		*/
		function MetaValue({ value }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", {
				className: agents_module_css_default.metaValue,
				title: value,
				"aria-label": value,
				children: value
			});
		}
		/**
		* Render one member card.
		* @param props - the member, its newest run, and the page actions.
		*/
		function MemberCard({ member, run, busy, notice, onRun, onOpenSession, onEdit, onDelete }) {
			const [confirmingDelete, setConfirmingDelete] = (0, react.useState)(false);
			const brief = member.brief ?? "";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("article", {
				className: agents_module_css_default.memberCard,
				"data-dsh-part": "member-card",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
						className: agents_module_css_default.memberName,
						children: member.name
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("dl", {
						className: agents_module_css_default.meta,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: agents_module_css_default.metaItem,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", {
									className: agents_module_css_default.metaLabel,
									children: t("member.preset")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MetaValue, { value: member.preset === void 0 || member.preset === "" ? t("member.inherit") : member.preset })]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: agents_module_css_default.metaItem,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", {
									className: agents_module_css_default.metaLabel,
									children: t("member.permission")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MetaValue, { value: permissionLabel(member.permission) })]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: agents_module_css_default.metaItem,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", {
									className: agents_module_css_default.metaLabel,
									children: t("member.model")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MetaValue, { value: member.model === void 0 || member.model === "" ? t("member.inherit") : member.model })]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: agents_module_css_default.memberBrief,
						"data-dsh-part": "member-brief",
						children: brief
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: agents_module_css_default.runStatus,
						role: "status",
						"data-dsh-part": "member-run-status",
						children: run === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusGlyph, { tone: runStatusTone(run) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: runStatusLabel(run) })] })
					}),
					notice === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: notice.kind === "failed" ? agents_module_css_default.noticeError : agents_module_css_default.noticeOk,
						role: notice.kind === "failed" ? "alert" : "status",
						children: notice.message
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: agents_module_css_default.memberActions,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: agents_module_css_default.primary,
								disabled: busy,
								onClick: onRun,
								children: busy ? t("member.running") : run === void 0 ? t("member.run") : t("member.runAgain")
							}),
							run === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: agents_module_css_default.secondary,
								disabled: onOpenSession === void 0,
								...onOpenSession === void 0 ? { title: t("member.openSessionUnavailable") } : {},
								onClick: onOpenSession === void 0 ? void 0 : () => {
									onOpenSession(run.sessionId);
								},
								children: t("member.openSession")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: agents_module_css_default.secondary,
								disabled: busy,
								onClick: onEdit,
								children: t("member.edit")
							}),
							confirmingDelete ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: agents_module_css_default.danger,
								disabled: busy,
								onClick: () => {
									setConfirmingDelete(false);
									onDelete();
								},
								children: t("member.deleteConfirm")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: agents_module_css_default.secondary,
								onClick: () => {
									setConfirmingDelete(false);
								},
								children: t("member.cancel")
							})] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: agents_module_css_default.secondary,
								disabled: busy,
								onClick: () => {
									setConfirmingDelete(true);
								},
								children: t("member.delete")
							})
						]
					})
				]
			});
		}
		//#endregion
		//#region src/client/SquadRunPanel.tsx
		/**
		* The squad's primary action: launch one whole squad as a Lead session.
		*
		* The goal travels in an optional field and rides the wire's `goal`; the Lead
		* preset is a property of the SQUAD on the wire (`TeamDefinition.leadPreset`,
		* read by `POST /squad/run`), so a choice made here is applied by the page
		* before the run - the panel itself only reports what the user asked for.
		*
		* The panel offers the preset list only when the Host reports one
		* (`AgentsStateView.presets`); with no reported list it states the squad's
		* current Lead preset instead of inventing options. Both readings sit in the
		* same labelled row, so a deployment that starts reporting presets moves
		* nothing around them.
		*
		* The success sentence names the Lead session it started; the entry point into
		* that session is the Lead's row in the live roster and in the history below, so
		* the action row never grows a conditional second control that could reflow the
		* panel. The feedback line is a live region that is always mounted with its
		* height reserved, so starting a run never shifts what follows it.
		*/
		/**
		* Render the squad-run control.
		* @param props - the squad, the reported presets and the page actions.
		*/
		function SquadRunPanel({ team, presets, busy, notice, onRun }) {
			const [goal, setGoal] = (0, react.useState)("");
			const [leadPreset, setLeadPreset] = (0, react.useState)(team.leadPreset ?? "");
			const submit = () => {
				const trimmed = goal.trim();
				onRun({
					goal: trimmed === "" ? void 0 : trimmed,
					leadPreset: leadPreset === "" ? void 0 : leadPreset
				});
			};
			const feedback = notice === void 0 ? agents_module_css_default.feedback : agents_module_css_default.feedback + " " + (notice.kind === "failed" ? agents_module_css_default.feedbackError : agents_module_css_default.feedbackOk);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
				className: agents_module_css_default.panel,
				"data-dsh-part": "squad-run",
				onSubmit: (event) => {
					event.preventDefault();
					submit();
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
						className: agents_module_css_default.panelTitle,
						children: t("squad.runTitle")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: agents_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: agents_module_css_default.fieldLabel,
							children: t("squad.goalLabel")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
							className: agents_module_css_default.textarea,
							value: goal,
							rows: 2,
							maxLength: SQUAD_GOAL_MAX_LENGTH,
							placeholder: t("squad.goalPlaceholder"),
							onChange: (event) => {
								setGoal(event.target.value);
							}
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: agents_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: agents_module_css_default.fieldLabel,
							children: t("squad.leadPresetLabel")
						}), presets.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: agents_module_css_default.fieldValue,
							"data-dsh-part": "squad-lead-preset",
							children: leadPreset === "" ? t("squad.leadPresetInherit") : leadPreset
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
							className: agents_module_css_default.input,
							value: leadPreset,
							"aria-label": t("squad.leadPresetLabel"),
							onChange: (event) => {
								setLeadPreset(event.target.value);
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: "",
								children: t("squad.leadPresetInherit")
							}), presets.map((id) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: id,
								children: id
							}, id))]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: agents_module_css_default.runActions,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "submit",
							className: agents_module_css_default.primary,
							disabled: busy,
							children: busy ? t("squad.running") : t("squad.run")
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: feedback,
						role: "status",
						"data-dsh-part": "squad-run-status",
						children: notice === void 0 ? "" : notice.message
					})
				]
			});
		}
		//#endregion
		//#region src/client/SessionRow.tsx
		/** Colour slot per tone; the label and the glyph carry the state, this only reinforces it. */
		const TONE_CLASS = {
			pending: agents_module_css_default.tonePending,
			active: agents_module_css_default.toneActive,
			success: agents_module_css_default.toneSuccess,
			error: agents_module_css_default.toneError
		};
		/** The part name each variant anchors to (semantic-attrs-v1: owner is the plugin). */
		const PARTS = {
			"lead": "squad-team-row",
			"teammate": "squad-team-row",
			"squad-run": "squad-run-row",
			"member-run": "squad-run-row"
		};
		/**
		* Render one session row.
		* @param props - the row's facts, status and actions.
		*/
		function SessionRow({ variant, title, badge, status, facts, detail, time, onOpenSession, openable, openLabel }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("article", {
				className: agents_module_css_default.row,
				"data-dsh-part": PARTS[variant],
				"data-dsh-variant": variant,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: agents_module_css_default.rowHead,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h5", {
							className: agents_module_css_default.rowTitle,
							children: title
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: agents_module_css_default.rowBadge,
							children: badge
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
						className: agents_module_css_default.rowStatus + " " + TONE_CLASS[status.tone],
						role: "status",
						"data-dsh-part": "run-status",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusGlyph, { tone: status.tone }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: status.label })]
					}),
					facts === void 0 || facts.length === 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dl", {
						className: agents_module_css_default.meta,
						children: facts.map((fact) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: agents_module_css_default.metaItem,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", {
								className: agents_module_css_default.metaLabel,
								children: fact.label
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", {
								className: agents_module_css_default.metaValue,
								children: fact.value
							})]
						}, fact.label))
					}),
					detail === void 0 || detail === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: agents_module_css_default.rowDetail,
						"data-dsh-part": "squad-row-detail",
						children: detail
					}),
					time === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("time", {
						className: agents_module_css_default.rowTime,
						dateTime: time.iso,
						children: time.label
					}),
					openable === false ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: agents_module_css_default.rowActions,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: agents_module_css_default.secondary,
							disabled: onOpenSession === void 0,
							...onOpenSession === void 0 ? { title: t("member.openSessionUnavailable") } : {},
							onClick: onOpenSession,
							children: openLabel ?? t("member.openSession")
						})
					})
				]
			});
		}
		//#endregion
		//#region src/client/SquadTeam.tsx
		const MODE_KEY = {
			"one-shot": "squad.mode.oneShot",
			"continuable": "squad.mode.continuable",
			"external": "squad.mode.external",
			"unknown": "squad.mode.unknown"
		};
		/**
		* Read one row's status: the Host's activity when it reports one, else the mode
		* the child was started under. A teammate whose session is running is stated as
		* running; a session the store says nothing about is stated by how it was started.
		* @param row - the catalog row.
		* @returns the label and tone to render.
		*/
		function statusOf(row) {
			if (row.running === true) return {
				label: t("squad.status.running"),
				tone: "active"
			};
			if (row.running === false) return {
				label: t("squad.status.idle"),
				tone: "pending"
			};
			return {
				label: t(MODE_KEY[row.mode]),
				tone: "pending"
			};
		}
		/** The member definition a teammate session runs as, matched by the label the Lead was told to pass. */
		function definitionFor(team, row) {
			const key = row.label ?? row.name;
			return key === void 0 ? void 0 : team.members.find((member) => member.name === key);
		}
		/** A row title: the definition's name, the label the Lead passed, then the session id. */
		function titleOf(row, definition) {
			return definition?.name ?? row.label ?? row.name ?? row.id.slice(0, 8);
		}
		/** The pinned facts of one row; an unpinned value reads as inherited, never blank. */
		function factsOf(preset, permission, model) {
			return [
				{
					label: t("member.preset"),
					value: preset === void 0 || preset === "" ? t("member.inherit") : preset
				},
				{
					label: t("member.permission"),
					value: permissionLabel(permission)
				},
				{
					label: t("member.model"),
					value: model === void 0 || model === "" ? t("member.inherit") : model
				}
			];
		}
		/**
		* Render the live roster of the newest squad run.
		* @param props - the squad, the live snapshot and the session opener.
		*/
		function SquadTeamSection({ team, snapshot, openSession }) {
			const header = /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
				className: agents_module_css_default.membersTitle,
				children: t("squad.liveTitle")
			});
			if (snapshot === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: agents_module_css_default.section,
				"data-dsh-part": "squad-team",
				"aria-label": t("squad.liveTitle"),
				children: [header, /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: agents_module_css_default.empty,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: agents_module_css_default.emptyTitle,
						children: t("squad.liveNoRun")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: agents_module_css_default.emptyHint,
						children: t("squad.liveNoRunHint")
					})]
				})]
			});
			if (snapshot.state === "unavailable") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: agents_module_css_default.section,
				"data-dsh-part": "squad-team",
				"aria-label": t("squad.liveTitle"),
				children: [header, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: agents_module_css_default.runStatus,
					role: "status",
					"data-dsh-part": "squad-team-state",
					children: t("squad.liveUnavailable")
				})]
			});
			if (snapshot.state === "pending") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: agents_module_css_default.section,
				"data-dsh-part": "squad-team",
				"aria-label": t("squad.liveTitle"),
				children: [header, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: agents_module_css_default.runStatus,
					role: "status",
					"data-dsh-part": "squad-team-state",
					children: t("squad.livePending")
				})]
			});
			const leadStatus = snapshot.leadRunning === void 0 ? {
				label: t("squad.lead"),
				tone: "active"
			} : snapshot.leadRunning ? {
				label: t("squad.status.running"),
				tone: "active"
			} : {
				label: t("squad.status.idle"),
				tone: "pending"
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: agents_module_css_default.section,
				"data-dsh-part": "squad-team",
				"aria-label": t("squad.liveTitle"),
				children: [header, /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("ul", {
					className: agents_module_css_default.teamGrid,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", {
						className: agents_module_css_default.memberItem,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SessionRow, {
							variant: "lead",
							title: team.name,
							badge: t("squad.lead"),
							status: leadStatus,
							facts: factsOf(team.leadPreset, void 0, void 0),
							onOpenSession: openSession === void 0 ? void 0 : () => {
								openSession(snapshot.leadSessionId);
							},
							openLabel: t("member.openSession")
						})
					}), snapshot.rows.map((row) => {
						const definition = definitionFor(team, row);
						return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", {
							className: agents_module_css_default.memberItem,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SessionRow, {
								variant: "teammate",
								title: titleOf(row, definition),
								badge: t("squad.teammate"),
								status: statusOf(row),
								facts: factsOf(definition?.preset, definition?.permission, definition?.model),
								...row.mode === "external" ? { openable: false } : { onOpenSession: openSession === void 0 ? void 0 : () => {
									openSession(row.id);
								} },
								openLabel: t("member.openSession")
							})
						}, row.id);
					})]
				})]
			});
		}
		//#endregion
		//#region src/client/RunHistory.tsx
		/**
		* Render the squad's run history.
		* @param props - the squad, the published runs and the session opener.
		*/
		function RunHistory({ team, runs, openSession }) {
			const rows = squadRunsOf(runs, team.id);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: agents_module_css_default.section,
				"data-dsh-part": "squad-history",
				"aria-label": t("squad.historyTitle"),
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
					className: agents_module_css_default.membersTitle,
					children: t("squad.historyTitle")
				}), rows.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: agents_module_css_default.emptyHint,
					children: t("squad.historyEmpty")
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
					className: agents_module_css_default.runGrid,
					children: rows.map((run) => {
						const squad = runKindOf(run) === "squad";
						const member = squad ? void 0 : team.members.find((candidate) => candidate.id === run.memberId);
						return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", {
							className: agents_module_css_default.memberItem,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SessionRow, {
								variant: squad ? "squad-run" : "member-run",
								title: squad ? t("squad.lead") : member === void 0 ? t("squad.memberGone") : member.name,
								badge: squad ? t("squad.kind.squad") : t("squad.kind.member"),
								status: {
									label: runStatusLabel(run),
									tone: runStatusTone(run)
								},
								detail: squad && run.goal !== void 0 ? t("squad.goalLine", { goal: run.goal }) : void 0,
								time: {
									iso: runTimeIso(run),
									label: runTimeLabel(run)
								},
								onOpenSession: openSession === void 0 ? void 0 : () => {
									openSession(run.sessionId);
								},
								openLabel: t("member.openSession")
							})
						}, run.id);
					})
				})]
			});
		}
		//#endregion
		//#region src/client/SquadDetail.tsx
		/**
		* The squad detail page.
		*
		* A squad page answers four questions, in this order: what this squad is (name,
		* workspace, description), what it is doing now (the whole-squad run control,
		* then the live roster the run spawned), who is in it (the member cards), and
		* what it did lately (the run history). The run control is the page's primary
		* action; every destructive action sits alone in a footer row below the
		* history, so nothing competes with starting the squad.
		*
		* It is presentational as well - every action is a callback the page wires to
		* the transport - so a failure the page reports lands on the card or panel it
		* belongs to instead of replacing the whole view.
		*/
		/**
		* Render the squad detail page.
		* @param props - the squad, the run list, the live team and the page actions.
		*/
		function SquadDetail({ team, runs, busy, notice, squadNotice, presets, teamView, actions }) {
			const [confirmingDelete, setConfirmingDelete] = (0, react.useState)(false);
			const description = team.description ?? "";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: agents_module_css_default.section,
				"data-dsh-part": "squad-detail",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: agents_module_css_default.detailHead,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: agents_module_css_default.secondary,
								onClick: actions.back,
								children: t("detail.back")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: agents_module_css_default.detailTitle,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
									className: agents_module_css_default.sectionTitle,
									children: team.name
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: agents_module_css_default.detailWorkspace,
									children: team.workspaceId === void 0 || team.workspaceId === "" ? t("detail.noWorkspace") : t("detail.workspace", { name: team.workspaceId })
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: agents_module_css_default.secondary,
								disabled: busy,
								onClick: actions.editTeam,
								children: t("detail.editTeam")
							})
						]
					}),
					description === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: agents_module_css_default.detailDescription,
						"data-dsh-part": "squad-description",
						children: description
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SquadRunPanel, {
						team,
						presets,
						busy,
						notice: squadNotice,
						onRun: actions.runSquad
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: agents_module_css_default.sectionHead,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
							className: agents_module_css_default.membersTitle,
							children: t("detail.members")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: agents_module_css_default.secondary,
							onClick: actions.addMember,
							children: t("detail.addMember")
						})]
					}),
					team.members.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: agents_module_css_default.empty,
						"data-dsh-part": "member-empty",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: agents_module_css_default.emptyTitle,
							children: t("detail.membersEmpty")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: agents_module_css_default.emptyHint,
							children: t("detail.membersEmptyHint")
						})]
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: agents_module_css_default.memberGrid,
						children: team.members.map((member) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", {
							className: agents_module_css_default.memberItem,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MemberCard, {
								member,
								run: latestRunFor(runs, team.id, member.id),
								busy,
								notice: notice !== void 0 && notice.memberId === member.id ? notice : void 0,
								onRun: () => {
									actions.run(member.id);
								},
								onOpenSession: actions.openSession,
								onEdit: () => {
									actions.editMember(member.id);
								},
								onDelete: () => {
									actions.deleteMember(member.id);
								}
							})
						}, member.id))
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SquadTeamSection, {
						team,
						snapshot: teamView,
						openSession: actions.openSession
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(RunHistory, {
						team,
						runs,
						openSession: actions.openSession
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: agents_module_css_default.dangerZone,
						children: confirmingDelete ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: agents_module_css_default.danger,
							disabled: busy,
							onClick: () => {
								setConfirmingDelete(false);
								actions.deleteTeam();
							},
							children: t("detail.deleteTeamConfirm")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: agents_module_css_default.secondary,
							onClick: () => {
								setConfirmingDelete(false);
							},
							children: t("detail.cancel")
						})] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: agents_module_css_default.secondary,
							disabled: busy,
							onClick: () => {
								setConfirmingDelete(true);
							},
							children: t("detail.deleteTeam")
						})
					})
				]
			});
		}
		//#endregion
		//#region src/client/AgentsPage.tsx
		/**
		* The agents page: one load state, one poll loop, and the squad/member actions
		* that write through the transport.
		*
		* M1 refreshes by polling GET state every {@link AGENTS_POLL_INTERVAL_MS} while
		* the page is mounted, plus the manual refresh control in the header; the loop
		* stops and its in-flight read is aborted on unmount. A poll that fails after a
		* good read keeps the last snapshot on screen and reports the failure as a
		* banner, so a flaky phone link never blanks the list.
		*
		* The whole-squad action launches a Lead, and the live team of that Lead is read
		* through `team-source.ts`, which reads the Host's own `subagentCatalog`
		* projection out of the shared session store. A deployment without that store
		* reports the live team as unavailable instead of polling for it.
		*/
		/** Refresh cadence while the page is mounted. M1 polls; there is no stream. */
		const AGENTS_POLL_INTERVAL_MS = 5e3;
		/** The preset list a Host reports, or none: a Host that reports nothing offers no list. */
		function presetsOf(state) {
			return Array.isArray(state.presets) ? state.presets : [];
		}
		/** The workspaces a Host offers as a squad pin; none leaves only the bind-none row, since binding none runs in the Host default session directory. */
		function workspacesOf(state) {
			return Array.isArray(state.workspaces) ? state.workspaces : [];
		}
		/**
		* Render the whole agents page.
		* @param props - the transport, the optional session opener and the live-team source.
		*/
		function AgentsPage({ transport, openSession, teamSource }) {
			const [load, setLoad] = (0, react.useState)({ phase: "loading" });
			const [selectedTeamId, setSelectedTeamId] = (0, react.useState)(void 0);
			const [form, setForm] = (0, react.useState)(void 0);
			const [notice, setNotice] = (0, react.useState)(void 0);
			const [squadNotice, setSquadNotice] = (0, react.useState)(void 0);
			const [teamView, setTeamView] = (0, react.useState)(void 0);
			const [pageError, setPageError] = (0, react.useState)(void 0);
			const [busy, setBusy] = (0, react.useState)(false);
			const mounted = (0, react.useRef)(true);
			const refresh = (0, react.useCallback)(async (signal) => {
				try {
					const state = await transport.state(signal);
					if (!mounted.current) return;
					setLoad({
						phase: "ready",
						state
					});
				} catch (error) {
					if (!mounted.current) return;
					if (signal !== void 0 && signal.aborted) return;
					const described = failureOf(error);
					setLoad((previous) => previous.phase === "ready" ? {
						phase: "ready",
						state: previous.state,
						stale: described
					} : {
						phase: "error",
						failure: described.failure,
						message: described.message
					});
				}
			}, [transport]);
			(0, react.useEffect)(() => {
				mounted.current = true;
				const controller = new AbortController();
				refresh(controller.signal);
				const timer = globalThis.setInterval(() => {
					refresh(controller.signal);
				}, AGENTS_POLL_INTERVAL_MS);
				return () => {
					mounted.current = false;
					globalThis.clearInterval(timer);
					controller.abort();
				};
			}, [refresh]);
			const selectedTeam = load.phase === "ready" ? load.state.teams.find((team) => team.id === selectedTeamId) : void 0;
			const leadSessionId = (selectedTeam === void 0 || load.phase !== "ready" ? void 0 : newestSquadRun(load.state.runs, selectedTeam.id))?.sessionId;
			(0, react.useEffect)(() => {
				if (leadSessionId === void 0) {
					setTeamView(void 0);
					return;
				}
				if (teamSource === void 0) {
					setTeamView({ state: "unavailable" });
					return;
				}
				return teamSource.watch(leadSessionId, (snapshot) => {
					if (mounted.current) setTeamView(snapshot);
				});
			}, [teamSource, leadSessionId]);
			/** Run one write, report its failure at page level, and re-read on success. */
			const perform = async (action) => {
				setBusy(true);
				setPageError(void 0);
				try {
					await action();
				} catch (error) {
					if (mounted.current) setPageError(failureOf(error).message);
					if (mounted.current) setBusy(false);
					return;
				}
				if (mounted.current) setBusy(false);
				await refresh();
			};
			const runMember = (teamId, memberId) => {
				(async () => {
					setBusy(true);
					setNotice(void 0);
					setPageError(void 0);
					try {
						const run = await transport.run(teamId, memberId);
						if (!mounted.current) return;
						setNotice({
							memberId,
							kind: "ok",
							message: t("member.runStarted", { session: run.sessionId })
						});
						await refresh();
					} catch (error) {
						if (!mounted.current) return;
						setNotice({
							memberId,
							kind: "failed",
							message: failureOf(error).message
						});
					} finally {
						if (mounted.current) setBusy(false);
					}
				})();
			};
			/**
			* Launch the whole squad. The Lead preset is a property of the squad on the
			* wire, so a changed choice is saved onto the definition first: the run the
			* user sees is the run they configured. A failed save stops the launch, and
			* every failure class the Host can answer with lands in the panel's own live
			* region as copy.
			*/
			const runSquad = (team, request) => {
				(async () => {
					setBusy(true);
					setSquadNotice(void 0);
					setPageError(void 0);
					try {
						if (request.leadPreset !== team.leadPreset) await transport.createTeam(teamDraftOf(team, { leadPreset: request.leadPreset }));
						const run = await transport.runSquad({
							teamId: team.id,
							...request.goal === void 0 ? {} : { goal: request.goal }
						});
						if (!mounted.current) return;
						setSquadNotice({
							kind: "ok",
							message: t("squad.runStarted", { session: run.sessionId })
						});
						await refresh();
					} catch (error) {
						if (!mounted.current) return;
						setSquadNotice({
							kind: "failed",
							message: failureOf(error).message
						});
					} finally {
						if (mounted.current) setBusy(false);
					}
				})();
			};
			const submitTeam = (draft) => {
				perform(async () => {
					const team = await transport.createTeam(draft);
					setForm(void 0);
					setSelectedTeamId(team.id);
				});
			};
			const submitMember = (teamId, draft) => {
				perform(async () => {
					await transport.saveMember(teamId, draft);
					setForm(void 0);
				});
			};
			const body = (() => {
				if (form !== void 0 && form.kind === "team") {
					const catalog = load.phase === "ready" ? load.state : void 0;
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TeamForm, {
						team: form.team,
						busy,
						presets: catalog === void 0 ? [] : presetsOf(catalog),
						workspaces: catalog === void 0 ? [] : workspacesOf(catalog),
						onDescribe: async (draft) => await transport.describe(draft),
						onSubmit: submitTeam,
						onCancel: () => {
							setForm(void 0);
						}
					});
				}
				if (form !== void 0 && form.kind === "member") {
					const catalog = load.phase === "ready" ? load.state : void 0;
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MemberForm, {
						teamId: form.teamId,
						member: form.member,
						busy,
						models: catalog === void 0 ? void 0 : modelsOf(catalog),
						efforts: catalog === void 0 ? void 0 : effortsOf(catalog),
						onSubmit: submitMember,
						onCancel: () => {
							setForm(void 0);
						}
					});
				}
				if (load.phase === "loading") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: agents_module_css_default.state,
					role: "status",
					"data-dsh-part": "agents-loading",
					children: t("agents.loading")
				});
				if (load.phase === "error") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: agents_module_css_default.state,
					role: "alert",
					"data-dsh-part": "agents-error",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: agents_module_css_default.emptyTitle,
							children: t("error.title")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: agents_module_css_default.emptyHint,
							children: load.message
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: agents_module_css_default.primary,
							onClick: () => {
								refresh();
							},
							children: t("agents.retry")
						})
					]
				});
				if (selectedTeam !== void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SquadDetail, {
					team: selectedTeam,
					runs: load.state.runs,
					busy,
					notice,
					squadNotice,
					presets: presetsOf(load.state),
					teamView,
					actions: {
						back: () => {
							setSelectedTeamId(void 0);
							setNotice(void 0);
							setSquadNotice(void 0);
						},
						editTeam: () => {
							setForm({
								kind: "team",
								team: selectedTeam
							});
						},
						deleteTeam: () => {
							perform(async () => {
								await transport.deleteTeam(selectedTeam.id);
								setForm(void 0);
								setSelectedTeamId(void 0);
							});
						},
						addMember: () => {
							setForm({
								kind: "member",
								teamId: selectedTeam.id,
								member: void 0
							});
						},
						editMember: (memberId) => {
							const member = selectedTeam.members.find((candidate) => candidate.id === memberId);
							setForm({
								kind: "member",
								teamId: selectedTeam.id,
								member
							});
						},
						deleteMember: (memberId) => {
							perform(async () => {
								await transport.deleteMember(selectedTeam.id, memberId);
							});
						},
						run: (memberId) => {
							runMember(selectedTeam.id, memberId);
						},
						runSquad: (request) => {
							runSquad(selectedTeam, request);
						},
						openSession
					}
				});
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SquadList, {
					teams: load.state.teams,
					onOpen: (teamId) => {
						setSelectedTeamId(teamId);
						setNotice(void 0);
						setSquadNotice(void 0);
					},
					onNew: () => {
						setForm({
							kind: "team",
							team: void 0
						});
					}
				});
			})();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: agents_module_css_default.page,
				"data-dsh-plugin": "agents",
				"data-dsh-agents-view": "",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
						className: agents_module_css_default.header,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: agents_module_css_default.headerTitle,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
								className: agents_module_css_default.title,
								children: t("agents.title")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: agents_module_css_default.subtitle,
								children: t("agents.subtitle")
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: agents_module_css_default.secondary,
							"aria-label": t("agents.refresh"),
							title: t("agents.refresh"),
							onClick: () => {
								refresh();
							},
							children: t("agents.refresh")
						})]
					}),
					load.phase === "ready" && load.stale !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: agents_module_css_default.noticeError + " " + agents_module_css_default.banner,
						role: "status",
						"data-dsh-part": "agents-stale",
						children: load.stale.message
					}) : null,
					pageError === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: agents_module_css_default.noticeError + " " + agents_module_css_default.banner,
						role: "alert",
						"data-dsh-part": "agents-page-error",
						children: pageError
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: agents_module_css_default.body,
						children: body
					})
				]
			});
		}
		//#endregion
		//#region src/client/panel.tsx
		/**
		* Native panel registration for the agents sub-plugin.
		*
		* The agents page is an official-style center-column panel, not a DOM
		* takeover: it contributes a row into the sidebar shell's own global panel
		* list (`sidebar.panellist`) and its page into the layout's keyed `main`
		* slot. The shell keeps owning the row box, the label, the active highlight,
		* the collapsed rail and the panel switch, exactly as it does for the Plugins
		* page and the task board.
		*
		* Both registrations go through `ctx.slots.inject`, which fires only once the
		* owning shell entry has declared the seat: load order between this plugin and
		* ui-layout / ui-sidebar does not matter, and a shell that cannot serve the
		* seats leaves the page simply absent instead of failing boot.
		*
		* @module @linxin666/dsh-agents/client
		*/
		/** The panel id shared by the sidebar row and the main-slot occupant. */
		const AGENTS_PANEL_ID = "agents";
		/**
		* Row order among the shell's global panel rows: Plugins is 0, Schedule 10 and
		* the task board 20, so 30 keeps the agents row in that group, after the
		* Plugins row and beside the task board.
		*/
		const PANEL_ORDER = 30;
		/**
		* The sidebar row glyph the shell asks for at its own size and active state.
		* The shell owns the button, label, tooltip and rail geometry; this component
		* draws only the glyph, like every other panel row. The glyph carries
		* `data-dsh-panel-entry` because it is the only DOM this plugin owns inside
		* that shell-owned row (L2 contract, skins).
		* @param props - the shell's icon share: square edge and selection state.
		* @returns the decorative agents glyph.
		*/
		function AgentsPanelIcon({ size }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				"data-dsh-panel-entry": AGENTS_PANEL_ID,
				viewBox: "0 0 16 16",
				width: size,
				height: size,
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.3",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "5.6",
						cy: "5.2",
						r: "2.1"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M1.9 13c0-1.9 1.6-3.2 3.7-3.2s3.7 1.3 3.7 3.2" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "11.4",
						cy: "6.3",
						r: "1.7"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M10.2 10.5c1.9 0 3.3 1.2 3.3 2.9" })
				]
			});
		}
		/**
		* The main-slot page. The layout mounts it only while the agents row is the
		* selected panel, so the conversation keeps the center column the rest of the
		* time.
		* @param props - this entry's injected face.
		* @returns the agents page.
		*/
		function AgentsPanelPage({ transport, faces }) {
			const snapshot = (0, react.useSyncExternalStore)(faces.subscribe, faces.getSnapshot, faces.getSnapshot);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AgentsPage, {
				transport,
				openSession: snapshot.openSession,
				teamSource: snapshot.teamSource
			});
		}
		/**
		* Register the agents sidebar row and center-column page.
		* @param ctx - client root context (service: slots).
		* @param transport - the frozen-contract transport the page drives.
		* @param faces - the per-instance capability store the page subscribes to.
		* @returns disposer releasing both registrations.
		*/
		function registerAgentsPanel(ctx, transport, faces) {
			const slots = ctx.slots;
			const disposers = [];
			disposers.push(slots.inject("sidebar.panellist", () => slots.register({
				name: "sidebar.panellist",
				id: AGENTS_PANEL_ID,
				order: PANEL_ORDER,
				label: () => t("entry.label")
			}, AgentsPanelIcon)));
			disposers.push(slots.inject("main", () => slots.register({
				name: "main",
				key: AGENTS_PANEL_ID,
				inject: () => ({
					transport,
					faces
				})
			}, AgentsPanelPage)));
			return () => {
				for (const dispose of disposers.splice(0)) dispose();
			};
		}
		//#endregion
		//#region src/client/plugin-card-seat.ts
		/**
		* Family plugin-card seat.
		*
		* A family plugin contributes its settings card to whichever plugin-card seat
		* the running host actually renders:
		*
		* - `web-ui.plugin.item` — the list seat declared by the dsh-web-settings
		*   group section (this family's own first-level "Web UI plugins" section);
		* - `plugins.bundle.config` — the official keyed seat of the harness's plugin
		*   manager page, keyed by the bundle's package name and rendered on that
		*   bundle's page. alpha.2 removed the `settings.plugin.item` keyed seat of the
		*   `ui-settings-plugins` tab that this helper used before, so a card keyed by
		*   its settings namespace has no seat to land in any more.
		*
		* SEAT SELECTION IS NOT A DECLARATION PROBE. The official plugin surface
		* belongs to the harness bundle and declares its seats before any external
		* plugin's `apply()` runs, so "is the official seat declared?" answers yes even
		* in the deployment whose whole point is the family group. Choosing on that
		* probe sends every family card to the official page and leaves the group's own
		* section permanently empty — the family of reports where the section renders
		* its heading and zero cards.
		*
		* The signal that actually distinguishes the two deployments is whether
		* dsh-web-settings is loaded: it is the package that owns the group section and
		* it publishes the `webUiSettings` service during `apply()`, which every
		* family plugin already reads for its settings form. Group loaded -> the family
		* seat; group absent -> the official seat.
		*
		* The decision is re-evaluated on every `slots/changed` because the group may
		* apply after this plugin (the family aggregate orders it first, a profile that
		* installs the group separately need not): the initial contribution goes to the
		* official seat, then moves to the family seat the moment the group's section
		* registers. The entry is disposed before the replacement is registered, so a
		* card is never in two seats at once.
		*
		* The shared tree has no client-SDK dependency, so this module reads its
		* context through the structural shape below; callers pass the plugin's own
		* `ctx`.
		*/
		/** The family list seat key. */
		const FAMILY_PLUGIN_CARD_SEAT = "web-ui.plugin.item";
		/** The official keyed plugin-card seat key (the alpha.2 bundle-configuration seat). */
		const OFFICIAL_PLUGIN_CARD_SEAT = "plugins.bundle.config";
		/** The service dsh-web-settings publishes while it is loaded. */
		const FAMILY_GROUP_SERVICE = "webUiSettings";
		/**
		* Whether the family group (dsh-web-settings) is loaded in this page. The
		* service is the group package's own contract, so the probe cannot be fooled
		* by a harness release that starts declaring the official seat differently.
		*/
		function familyGroupLoaded(ctx) {
			const get = ctx.get;
			if (typeof get !== "function") return false;
			try {
				return get.call(ctx, FAMILY_GROUP_SERVICE) !== void 0;
			} catch {
				return false;
			}
		}
		/** Report a refused registration instead of leaving the user with no card. */
		function warnRefusedSeat(seat, error) {
			try {
				console.warn(`[dsh-web] plugin card registration into "${seat}" was refused; the card will not render`, error);
			} catch {}
		}
		/**
		* Contribute one family plugin card to the seat this host renders, following
		* the group if it loads later. The entry is disposed and re-registered on a
		* seat change, never duplicated.
		* @param ctx - client context (its slot registry decides the seat).
		* @param seat - the card contribution.
		*/
		function installPluginCard(ctx, seat) {
			const slots = ctx.slots;
			const component = seat.component;
			const inject = seat.inject;
			let dispose;
			let current;
			/**
			* Re-entrancy latch. The registry emits a change event synchronously from
			* inside both `register` and the previous entry's disposer, so an unguarded
			* reconcile would re-enter itself mid-move and register the card twice into
			* the seat it is leaving ("already has an entry for key ...").
			*/
			let reconciling = false;
			/** Reconcile the contribution with the currently live seat (no-op when unchanged). */
			const reconcile = () => {
				if (reconciling) return;
				const target = familyGroupLoaded(ctx) ? FAMILY_PLUGIN_CARD_SEAT : OFFICIAL_PLUGIN_CARD_SEAT;
				if (current === target) return;
				if (typeof slots.spec === "function" && slots.spec(target) === void 0) return;
				reconciling = true;
				const previous = dispose;
				dispose = void 0;
				current = void 0;
				previous?.();
				try {
					dispose = slots.register(target === "web-ui.plugin.item" ? {
						name: FAMILY_PLUGIN_CARD_SEAT,
						id: seat.id,
						...seat.order === void 0 ? {} : { order: seat.order },
						...seat.label === void 0 ? {} : { label: seat.label },
						locale: seat.locale,
						...seat.children === void 0 ? {} : { children: seat.children },
						...seat.inject === void 0 ? {} : { inject }
					} : {
						name: OFFICIAL_PLUGIN_CARD_SEAT,
						key: seat.bundle,
						locale: seat.locale,
						...seat.children === void 0 ? {} : { children: seat.children },
						...seat.inject === void 0 ? {} : { inject }
					}, component);
					current = target;
				} catch (error) {
					warnRefusedSeat(target, error);
				} finally {
					reconciling = false;
				}
			};
			if (typeof ctx.on === "function") try {
				ctx.on("slots/changed", (() => {
					reconcile();
				}));
			} catch {}
			reconcile();
		}
		//#endregion
		//#region src/client/settings-entry-form.ts
		/** The snapshot a form reports before the Host has answered with this entry. */
		function pendingSnapshot() {
			return {
				status: "loading",
				value: void 0,
				base: void 0,
				user: void 0,
				revision: void 0,
				writable: false
			};
		}
		/**
		* Create a settings form bound to the profile entry id this Host serves, and
		* rebound whenever the shared describe mirror names a different one of this
		* package's rows.
		* @param options - the shared forms service and this package's candidate row ids.
		* @returns a form delegating to the currently resolved entry's own form.
		*/
		function createServedEntryForm(options) {
			const { forms, entryIds } = options;
			const fallbackId = entryIds[0];
			const namespaceId = entryIds[entryIds.length - 1];
			const listeners = /* @__PURE__ */ new Set();
			let boundId;
			let bound;
			let offBound;
			let snapshot = pendingSnapshot();
			/** Republish: the delegated snapshot when one is bound, the pending one otherwise. */
			const publish = () => {
				if (bound !== void 0) snapshot = bound.getSnapshot();
				for (const listener of [...listeners]) listener();
			};
			/**
			* The entry id the mirror currently justifies. An unanswered or empty mirror
			* is not evidence of absence, so it keeps the first candidate; a mirror that
			* answers without any of this package's rows leaves the namespace itself.
			* @returns the entry id to bind.
			*/
			const resolve = () => {
				let served;
				try {
					served = forms.describe().getSnapshot().view?.namespaces.map((row) => row.ns);
				} catch {
					served = void 0;
				}
				if (served === void 0 || served.length === 0) return fallbackId;
				return entryIds.find((id) => served.includes(id)) ?? namespaceId;
			};
			/** Bind (or rebind) the resolved entry's form; a no-op while it is unchanged. */
			const bind = () => {
				const target = resolve();
				if (target === boundId) return;
				offBound?.();
				offBound = void 0;
				let form;
				try {
					form = forms.get(target);
				} catch {
					boundId = void 0;
					return;
				}
				boundId = target;
				bound = form;
				offBound = form.subscribe(() => {
					publish();
				});
				publish();
			};
			try {
				forms.describe().subscribe(() => {
					bind();
				});
			} catch {}
			bind();
			return {
				getSnapshot: () => snapshot,
				subscribe: (listener) => {
					listeners.add(listener);
					return () => {
						listeners.delete(listener);
					};
				},
				set: (field, value) => bound?.set(field, value) ?? Promise.resolve(false),
				unset: (field) => bound?.unset(field) ?? Promise.resolve(false),
				mutate: (ops, expectedRevision) => bound?.mutate(ops, expectedRevision) ?? Promise.resolve(false)
			};
		}
		//#endregion
		//#region src/client/team-source.ts
		/** The projection key the Host's subagent runtime publishes direct children under. */
		const SUBAGENT_CATALOG_PROJECTION_KEY = "subagentCatalog";
		/** Modes the catalog can report, kept as a closed set so an unknown mode is skipped rather than rendered. */
		const CATALOG_MODES = [
			"one-shot",
			"continuable",
			"external",
			"unknown"
		];
		function text(value) {
			return typeof value === "string" && value !== "" ? value : void 0;
		}
		function modeOf(value) {
			return typeof value === "string" && CATALOG_MODES.includes(value) ? value : void 0;
		}
		/**
		* Read one published `subagentCatalog` value.
		*
		* A row this build cannot read is skipped: the catalog is another plugin's wire,
		* so one malformed entry must not blank the whole roster.
		* @param value - whatever the projection key carried.
		* @returns the parsed rows, or undefined when the value is not a catalog at all.
		*/
		function readCatalogValue(value) {
			if (!Array.isArray(value)) return void 0;
			const rows = [];
			for (const candidate of value) {
				if (typeof candidate !== "object" || candidate === null) continue;
				const entry = candidate;
				const id = text(entry.id);
				const mode = modeOf(entry.mode);
				const createdAt = typeof entry.createdAt === "number" ? entry.createdAt : void 0;
				if (id === void 0 || mode === void 0 || createdAt === void 0) continue;
				const label = text(entry.label);
				const name = text(entry.name);
				rows.push({
					id,
					mode,
					createdAt,
					...label === void 0 ? {} : { label },
					...name === void 0 ? {} : { name }
				});
			}
			return rows;
		}
		/**
		* Read the Host's running flag for one session, when the store reports it.
		* @param list - the session catalog.
		* @param sessionId - the session to look up.
		* @returns the flag, or undefined when the store says nothing about that session.
		*/
		function summaryOf(list, sessionId) {
			try {
				const running = list.getSnapshot().byId?.[sessionId]?.running;
				return typeof running === "boolean" ? running : void 0;
			} catch {
				return;
			}
		}
		/** Attach the Host's running flag to one row, when the store reports it. */
		function withActivity(list, rows) {
			let summaries;
			try {
				summaries = list.getSnapshot().byId;
			} catch {
				summaries = void 0;
			}
			if (summaries === void 0 || summaries === null) return [...rows];
			return rows.map((row) => {
				const running = summaries?.[row.id]?.running;
				return typeof running === "boolean" ? {
					...row,
					running
				} : row;
			});
		}
		/** The raw `subagentCatalog` value of one session, or undefined while it carries none. */
		function catalogValue(list, sessionId) {
			const rows = list.getSnapshot().projectionsBySession;
			if (rows === void 0 || rows === null) return void 0;
			const row = rows[sessionId];
			if (row === void 0 || row === null) return void 0;
			const values = row.values;
			if (values === void 0 || values === null) return void 0;
			return values[SUBAGENT_CATALOG_PROJECTION_KEY];
		}
		/**
		* Build the snapshot for one published catalog value.
		* @param list - the session catalog, read again for activity.
		* @param sessionId - the Lead session the catalog belongs to.
		* @param value - the published catalog value.
		* @returns the snapshot the page renders.
		*/
		function snapshotOf(list, sessionId, value) {
			if (value === void 0) return { state: "pending" };
			const rows = readCatalogValue(value);
			if (rows === void 0) return { state: "unavailable" };
			const leadRunning = summaryOf(list, sessionId);
			if (rows.length === 0) return {
				state: "pending",
				...leadRunning === void 0 ? {} : { leadRunning }
			};
			return {
				state: "ready",
				leadSessionId: sessionId,
				rows: withActivity(list, rows),
				...leadRunning === void 0 ? {} : { leadRunning }
			};
		}
		/** A source that answers "this deployment has no session catalog" once. */
		function unavailableTeamSource() {
			return {
				kind: "catalog",
				watch(_sessionId, onChange) {
					onChange({ state: "unavailable" });
					return () => {};
				}
			};
		}
		/**
		* Read the live team from the shared session store.
		* @param list - the client session catalog's list face.
		* @returns the source the page watches.
		*/
		function catalogTeamSource(list) {
			return {
				kind: "catalog",
				watch(sessionId, onChange) {
					/** Read the current value; a catalog that throws is a surface this build cannot read. */
					const read = () => {
						try {
							return {
								readable: true,
								value: catalogValue(list, sessionId)
							};
						} catch {
							return {
								readable: false,
								value: void 0
							};
						}
					};
					const initial = read();
					if (!initial.readable) {
						onChange({ state: "unavailable" });
						return () => {};
					}
					let raw = initial.value;
					onChange(snapshotOf(list, sessionId, raw));
					/** The store keeps one reference per published value, so an unchanged value is a no-op. */
					function publish() {
						const next = read();
						if (!next.readable || next.value === raw) return;
						raw = next.value;
						onChange(snapshotOf(list, sessionId, raw));
					}
					let stop;
					try {
						stop = list.subscribe(publish);
					} catch {
						return () => {};
					}
					return () => {
						stop();
					};
				}
			};
		}
		/**
		* Read the session catalog face off whatever this deployment exposes.
		* @param sessions - the client `sessions` service, when the context carries one.
		* @returns the list face, or undefined when the service or its shape is absent.
		*/
		function sessionListFace(sessions) {
			if (typeof sessions !== "object" || sessions === null) return void 0;
			const list = sessions.list;
			if (typeof list !== "object" || list === null) return void 0;
			const candidate = list;
			if (typeof candidate.getSnapshot !== "function" || typeof candidate.subscribe !== "function") return void 0;
			return candidate;
		}
		//#endregion
		//#region src/client/session-faces.ts
		/**
		* Wrap a workspace service's opener so the page holds a plain function.
		* @param workspace - whatever the context published under `uiWorkspace`.
		* @returns the opener, or undefined when this deployment serves none.
		*/
		function openerFrom(workspace) {
			if (typeof workspace !== "object" || workspace === null) return void 0;
			if (typeof workspace.openSession !== "function") return void 0;
			const face = workspace;
			return (sessionId) => {
				face.openSession(sessionId);
			};
		}
		/**
		* Build the capability store one plugin instance owns.
		*
		* The withdrawn surface is created once, so withdrawing the catalog source
		* returns the page to the very source it started with.
		* @returns the store the bridges write and the page subscribes to.
		*/
		function createSessionFaces() {
			const fallback = unavailableTeamSource();
			const listeners = /* @__PURE__ */ new Set();
			let openSession;
			let teamSource = fallback;
			let snapshot = {
				openSession,
				teamSource,
				version: 0
			};
			/** Replace the faces, notify once, and keep the reference stable when nothing moved. */
			const commit = (next) => {
				if (next.openSession === openSession && next.teamSource === teamSource) return;
				openSession = next.openSession;
				teamSource = next.teamSource;
				snapshot = {
					openSession,
					teamSource,
					version: snapshot.version + 1
				};
				for (const listener of listeners) listener();
			};
			return {
				getSnapshot() {
					return snapshot;
				},
				subscribe(listener) {
					listeners.add(listener);
					return () => {
						listeners.delete(listener);
					};
				},
				offerOpener(opener) {
					commit({
						openSession: opener,
						teamSource
					});
				},
				offerTeamSource(source) {
					commit({
						openSession,
						teamSource: source ?? fallback
					});
				}
			};
		}
		/**
		* Bridge both optional faces into the store.
		*
		* `ctx.inject` keeps each face optional in BOTH directions: a deployment that
		* serves no workspace or session service mounts the page with the initial
		* snapshot, a provider that appears later enables the face, and a provider that
		* unloads withdraws it again.
		* @param ctx - the browser root context.
		* @param store - the store of the plugin instance applying.
		*/
		function bridgeSessionFaces(ctx, store) {
			ctx.inject(["uiWorkspace"], (inner) => {
				inner.effect(() => {
					store.offerOpener(openerFrom(inner.get("uiWorkspace")));
					return () => {
						store.offerOpener(void 0);
					};
				}, "dsh-agents: session opener bridge");
			});
			ctx.inject(["sessions"], (inner) => {
				inner.effect(() => {
					const list = sessionListFace(inner.get("sessions"));
					store.offerTeamSource(list === void 0 ? void 0 : catalogTeamSource(list));
					return () => {
						store.offerTeamSource(void 0);
					};
				}, "dsh-agents: live team bridge");
			});
		}
		//#endregion
		//#region src/client/index.ts
		/**
		* Services cordis waits for before it runs apply. The locale seat is required,
		* not optional: dictionaries registered after the first paint leave the page
		* rendering raw keys, so a load-order race must pend the apply instead of
		* being absorbed. The registration helper keeps its own guard for a deployment
		* that genuinely serves no locale seat.
		*/
		const inject = ["slots", "locale"];
		/**
		* Settings namespace this card edits: the family identity of this plugin's own
		* settings form, and the row id a standalone bundle install carries (this
		* package's patch row id is exactly its namespace).
		*/
		const SETTINGS_NAMESPACE = "dsh-agents";
		/** Profile entry ids this package's rows carry, most likely first. */
		const AGENTS_ENTRY_IDS = ["web-ui-agents", SETTINGS_NAMESPACE];
		/**
		* Read one optional service by name, outside the inject contract.
		*
		* The entry waits for the two seats its page needs and nothing else, so a
		* deployment that serves no settings surface still renders the squad page; the
		* services that surface publishes are probed here instead of being injected.
		* @param ctx - the browser plugin context.
		* @param name - the service name to resolve.
		* @returns the service, or undefined when this deployment serves none.
		*/
		function optionalService(ctx, name) {
			try {
				const get = ctx.get;
				return get === void 0 ? void 0 : get.call(ctx, name);
			} catch {
				return;
			}
		}
		/**
		* Bind the settings form the card stages over.
		*
		* The family binder comes first: it resolves this package's namespace onto the
		* profile entry id the Host serves the form under. A page without that group
		* binds through the shared forms service on the entry id its describe mirror
		* justifies — see {@link createServedEntryForm} for why a one-shot guess cannot
		* be right for both an aggregate and a standalone install.
		* @param ctx - the browser plugin context.
		* @returns the form the settings card reads and writes.
		*/
		function bindSettingsForm(ctx) {
			const binder = optionalService(ctx, "webUiSettings");
			if (binder !== void 0 && typeof binder.bind === "function") return binder.bind({ namespace: SETTINGS_NAMESPACE });
			const forms = optionalService(ctx, "configForms");
			if (forms === void 0) throw new Error("dsh-agents: this deployment serves no settings surface");
			return createServedEntryForm({
				forms,
				entryIds: AGENTS_ENTRY_IDS
			});
		}
		/**
		* Mount the agents plugin.
		*
		* The session opener and the live-team surface are OPTIONAL faces of other
		* plugins, so they are bridged per instance (`session-faces.ts`) instead of
		* being probed while this row applies: on a deployment where the workspace or
		* session plugin loads later, a probe would read `undefined` once and leave the
		* page without a session entry point for the life of the process.
		* @param ctx - client root context.
		*/
		function apply(ctx) {
			ctx.effect(() => registerAgentLocales(ctx), "dsh-agents: dictionaries");
			const transport = createAgentsTransport();
			const faces = createSessionFaces();
			bridgeSessionFaces(ctx, faces);
			ctx.effect(() => registerAgentsPanel(ctx, transport, faces), "dsh-agents: sidebar row and page");
			try {
				const settingsCard = new AgentsSettingsCardController(bindSettingsForm(ctx));
				installPluginCard(ctx, {
					bundle: "@linxin666/dsh-agents",
					id: SETTINGS_NAMESPACE,
					order: 130,
					locale: AGENTS_LOCALE_NAMESPACE,
					inject: () => settingsCard.inject(),
					component: AgentsSettingsCard
				});
				ctx.effect(() => () => {
					settingsCard.dispose();
				}, "dsh-agents: settings card");
			} catch {}
		}
		//#endregion
		exports.SETTINGS_NAMESPACE = SETTINGS_NAMESPACE;
		exports.apply = apply;
		exports.bindSettingsForm = bindSettingsForm;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map