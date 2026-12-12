// A canvas context that accepts every call and draws nothing (jsdom has no canvas).
export function fakeCtx() {
  const thing = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : thing), apply: () => thing, set: () => true });
  return thing;
}
export function stubCanvas() {
  HTMLCanvasElement.prototype.getContext = () => fakeCtx();
  HTMLCanvasElement.prototype.toDataURL = function () { return 'data:image/png;base64,x'; };
}
