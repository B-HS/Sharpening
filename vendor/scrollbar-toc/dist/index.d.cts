//#region src/types/position.d.ts
type HeadingPosition = {
  element: Element;
  scrollY: number;
  fixedTop: number;
};
type ButtonClickCallback = (position: HeadingPosition) => void;
type ButtonOptions = {
  className?: string;
  onClick?: ButtonClickCallback;
  rightOffset?: number;
  scrollOffset?: number;
  buttonTopOffset?: number;
  buttonHeight?: number;
  exceptLevel?: number[];
};
//#endregion
//#region src/core/toc.d.ts
declare const setScrollToc: (htmlElement?: HTMLElement, options?: ButtonOptions) => () => void;
//#endregion
//#region src/ui/button.d.ts
declare const renderButtons: (positions: HeadingPosition[], options?: ButtonOptions) => HTMLElement[];
//#endregion
//#region src/utils/calculate.d.ts
declare const calculateHeadingPositions: (headings: NodeListOf<Element>, scrollOffset?: number) => HeadingPosition[];
//#endregion
//#region src/utils/parse.d.ts
declare const parseHeading: (htmlElement: HTMLElement, exceptLevel?: number[]) => NodeListOf<Element>;
//#endregion
export { type ButtonClickCallback, type ButtonOptions, type HeadingPosition, calculateHeadingPositions, parseHeading, renderButtons, setScrollToc };
//# sourceMappingURL=index.d.cts.map