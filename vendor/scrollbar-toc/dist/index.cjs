
//#region src/utils/parse.ts
const parseHeading = (htmlElement, exceptLevel) => {
	const selector = [
		1,
		2,
		3,
		4,
		5,
		6
	].filter((level) => !exceptLevel?.includes(level)).map((level) => `h${level}`).join(", ");
	return htmlElement.querySelectorAll(selector);
};

//#endregion
//#region src/utils/calculate.ts
const calculateHeadingPositions = (headings, scrollOffset = 0) => {
	const documentHeight = document.documentElement.scrollHeight;
	const viewportHeight = window.innerHeight;
	const maxScroll = documentHeight - viewportHeight;
	const scrollbarHeight = viewportHeight;
	return Array.from(headings).map((heading) => {
		const element = heading;
		let offsetTop = 0;
		let current = element;
		while (current) {
			offsetTop += current.offsetTop;
			current = current.offsetParent;
		}
		const buttonTop = (maxScroll > 0 ? Math.min((offsetTop + scrollOffset) / documentHeight, 1) : 0) * scrollbarHeight;
		return {
			element: heading,
			scrollY: offsetTop,
			fixedTop: buttonTop
		};
	});
};

//#endregion
//#region src/ui/button.ts
const renderButtons = (positions, options) => {
	const buttonHeight = options?.buttonHeight || 16;
	const minGap = buttonHeight;
	const groups = [];
	positions.forEach((pos) => {
		const existingGroup = groups.find((g) => Math.abs(g.top - pos.fixedTop) < minGap);
		if (existingGroup) existingGroup.items.push(pos);
		else groups.push({
			top: pos.fixedTop,
			items: [pos]
		});
	});
	groups.sort((a, b) => a.top - b.top);
	for (let i = 1; i < groups.length; i++) {
		const prev = groups[i - 1];
		const curr = groups[i];
		const prevBottom = prev.top + prev.items.length * (buttonHeight + 4) - 4;
		if (curr.top < prevBottom + minGap) curr.top = prevBottom + minGap;
	}
	const containers = [];
	const offset = options?.rightOffset || 0;
	groups.forEach((group) => {
		const container = document.createElement("div");
		container.setAttribute("data-bscroll-toc", "true");
		container.style.position = "fixed";
		container.style.top = `${group.top}px`;
		container.style.right = `${offset}px`;
		container.style.display = "flex";
		container.style.flexDirection = "column";
		container.style.alignItems = "flex-end";
		container.style.gap = "4px";
		group.items.forEach((position) => {
			const button = createButton(position, options);
			button.addEventListener("click", () => {
				const scrollOffset = options?.scrollOffset || 0;
				window.scrollTo({
					top: position.scrollY + scrollOffset,
					behavior: "smooth"
				});
				if (options?.onClick) options.onClick(position);
			});
			container.appendChild(button);
		});
		containers.push(container);
	});
	return containers;
};
const createButton = (position, options) => {
	const button = document.createElement("button");
	button.textContent = position.element.textContent || "";
	button.className = options?.className || "";
	return button;
};

//#endregion
//#region src/core/toc.ts
const activeInstances = /* @__PURE__ */ new Map();
let navigationHandlerInitialized = false;
const initializeNavigationHandler = () => {
	if (navigationHandlerInitialized || typeof window === "undefined" || typeof history === "undefined") return;
	navigationHandlerInitialized = true;
	const cleanupDisconnectedInstances = () => {
		activeInstances.forEach((instance, element) => {
			if (!element.isConnected || !document.contains(element)) instance.cleanup();
		});
	};
	window.addEventListener("popstate", cleanupDisconnectedInstances);
	const wrapHistoryMethod = (method) => {
		const original = history[method];
		history[method] = function(...args) {
			cleanupDisconnectedInstances();
			return original.apply(this, args);
		};
	};
	wrapHistoryMethod("pushState");
	wrapHistoryMethod("replaceState");
};
const setScrollToc = (htmlElement, options) => {
	if (!htmlElement) return () => {};
	if (typeof document === "undefined") return () => {};
	const body = document.querySelector("body");
	if (!body) return () => {};
	initializeNavigationHandler();
	const prev = activeInstances.get(htmlElement);
	if (prev) prev.cleanup();
	const headings = parseHeading(htmlElement, options?.exceptLevel);
	const positions = calculateHeadingPositions(headings, options?.scrollOffset);
	const containers = renderButtons(positions, options);
	containers.forEach((container) => {
		body.appendChild(container);
	});
	let rafId;
	const cleanup = () => {
		cancelAnimationFrame(rafId);
		containers.forEach((c) => c.remove());
		activeInstances.delete(htmlElement);
	};
	const check = () => {
		if (!htmlElement.isConnected || !document.contains(htmlElement)) {
			cleanup();
			return;
		}
		rafId = requestAnimationFrame(check);
	};
	rafId = requestAnimationFrame(check);
	activeInstances.set(htmlElement, {
		containers,
		rafId,
		cleanup
	});
	return cleanup;
};

//#endregion
exports.calculateHeadingPositions = calculateHeadingPositions;
exports.parseHeading = parseHeading;
exports.renderButtons = renderButtons;
exports.setScrollToc = setScrollToc;
//# sourceMappingURL=index.cjs.map