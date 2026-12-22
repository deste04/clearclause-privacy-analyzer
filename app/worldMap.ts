import DottedMap from "dotted-map";

// For the preview images, built once per server start (a few seconds at this density). The pages use the same map from world-map.svg.
export const worldMap = new DottedMap({ height: 75, grid: "diagonal" }).getSVG({
  radius: 0.22,
  color: "currentColor",
  shape: "circle",
  backgroundColor: "transparent",
});
