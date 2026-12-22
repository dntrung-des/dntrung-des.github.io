(function ($) {
	"use strict";
 
	// settings open btn
	$(".tp-theme-settings-open-btn").on("click", function () {
		$(".tp-theme-settings-area").toggleClass("settings-opened");
	});


	// dark light mode toggler
	function tp_theme_toggler() {
		let activeTransition = null;
		let transitionToken = 0;

		$('.themepure-theme-toggle-input').on("change", function () {
			toggleTheme(this);
		});


		// set toggle theme scheme
		function tp_set_scheme(tp_theme) {
			localStorage.setItem('tp_theme_scheme', tp_theme);
			document.documentElement.setAttribute("tp-theme", tp_theme);
		}

		// compute circular reveal origin from actual toggle button position
		function getToggleOrigin(inputEl) {
			const toggleEl = (inputEl && inputEl.closest && inputEl.closest('.tp-theme-toggle-main'))
				|| document.querySelector('.tp-theme-toggle-main')
				|| document.querySelector('.themepure-theme-toggle');

			if (!toggleEl) {
				return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
			}

			const rect = toggleEl.getBoundingClientRect();
			if (!rect.width && !rect.height) {
				return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
			}

			return {
				x: rect.left + rect.width / 2,
				y: rect.top + rect.height / 2,
			};
		}

		// toogle theme scheme
		function toggleTheme(inputEl) {
			const isToLight = localStorage.getItem('tp_theme_scheme') === 'tp-theme-dark';
			const applyScheme = function () {
				if (isToLight) {
					tp_set_scheme('tp-theme-light');
					$('.themepure-theme-toggle').removeClass('dark-active').addClass('light-active');
				} else {
					tp_set_scheme('tp-theme-dark');
					$('.themepure-theme-toggle').removeClass('light-active').addClass('dark-active');
				}
			};

			const prefersReducedMotion = window.matchMedia
				&& window.matchMedia('(prefers-reduced-motion: reduce)').matches;

			if (prefersReducedMotion || typeof document.startViewTransition !== 'function') {
				applyScheme();
				return;
			}

			if (activeTransition && typeof activeTransition.skipTransition === 'function') {
				activeTransition.skipTransition();
			}

			const root = document.documentElement;
			const token = ++transitionToken;
			const origin = getToggleOrigin(inputEl);
			const endRadius = Math.hypot(
				Math.max(origin.x, window.innerWidth - origin.x),
				Math.max(origin.y, window.innerHeight - origin.y)
			);

			root.classList.remove('tp-theme-to-light', 'tp-theme-to-dark');
			root.classList.add('tp-theme-transitioning', isToLight ? 'tp-theme-to-light' : 'tp-theme-to-dark');

			const transition = document.startViewTransition(applyScheme);
			activeTransition = transition;

			const frames = [];
			const steps = 24;
			const curveAmp = 0.7;
			for (let i = 0; i <= steps; i++) {
				const t = i / steps;
				const eased = t + (curveAmp / (2 * Math.PI)) * Math.sin(2 * Math.PI * t);
				const radius = (isToLight ? eased : 1 - eased) * endRadius;
				frames.push({
					clipPath: 'circle(' + radius.toFixed(2) + 'px at ' + origin.x + 'px ' + origin.y + 'px)',
					offset: t,
				});
			}

			transition.ready.then(function () {
				if (token !== transitionToken) return;
				root.animate(frames, {
					duration: 750,
					easing: 'linear',
					pseudoElement: isToLight
						? '::view-transition-new(root)'
						: '::view-transition-old(root)',
					fill: 'both',
				});
			}).catch(function () {});

			const cleanup = function () {
				if (token !== transitionToken) return;
				root.classList.remove('tp-theme-transitioning', 'tp-theme-to-light', 'tp-theme-to-dark');
				if (activeTransition === transition) {
					activeTransition = null;
				}
			};

			transition.finished.then(cleanup, cleanup);
		}

		// set the first theme scheme
		function tp_init_theme() {

			let htmlAttr = $('html').data('tp-theme')

			if(htmlAttr == 'tp-theme-light'){
				tp_set_scheme('tp-theme-light');
                $('.themepure-theme-toggle').removeClass('dark-active').addClass('light-active');
				document.getElementsByClassName('tp-theme-toggler').checked = false;
			}

			else if (localStorage.getItem('tp_theme_scheme') === 'tp-theme-light') {
				
                tp_set_scheme('tp-theme-light');
                $('.themepure-theme-toggle').removeClass('dark-active').addClass('light-active');
				document.getElementsByClassName('tp-theme-toggler').checked = false;

			} else {
				tp_set_scheme('tp-theme-dark');
				document.getElementsByClassName('tp-theme-toggler').checked = true;
                $('.themepure-theme-toggle').removeClass('light-active').addClass('dark-active');
			}
		}
		tp_init_theme();
	}
	if ($(".themepure-theme-toggle-input").length > 0) {
		tp_theme_toggler();
	}

})(jQuery);