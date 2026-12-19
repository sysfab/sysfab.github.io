import { useLayoutEffect, useRef, useState } from "react";

function route(identity, target, index, stacked) {
  const x = target.offsetLeft;
  const y = target.offsetTop + target.offsetHeight / 2;
  const startY = identity.offsetTop + identity.offsetHeight * ((stacked ? 3 - index : index + 1) / 4);

  if (stacked) {
    // Nest the three bends, with the longest connection on the outside.
    const rail = 14 * (2 - index);
    const radius = x - rail;
    const startX = identity.offsetLeft;
    return {
      startX, startY, x, y,
      d: `M${startX} ${startY} Q${rail} ${startY} ${rail} ${startY + radius} V${y - radius} Q${rail} ${y} ${x} ${y}`,
    };
  }

  const startX = identity.offsetLeft + identity.offsetWidth;
  const middle = (startX + x) / 2;
  return {
    startX, startY, x, y,
    d: `M${startX} ${startY} C${middle} ${startY} ${middle} ${y} ${x} ${y}`,
  };
}

function Port({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="8" fill="#161616" stroke="currentColor" strokeWidth="1.5" />
      <circle r="3.25" fill="currentColor" />
    </g>
  );
}

export default function Wires() {
  const svg = useRef(null);
  const [paths, setPaths] = useState([]);

  useLayoutEffect(() => {
    const graph = svg.current.parentElement;
    const identity = graph.querySelector("header");
    const actions = Array.from(graph.querySelector("nav").children);

    function measure() {
      const stacked = actions[0].offsetLeft === identity.offsetLeft;
      setPaths(actions.map((action, i) => route(identity, action, i, stacked)));
    }

    measure();
    const observer = new ResizeObserver(measure);
    [graph, identity, ...actions].forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <svg ref={svg} className="wires" aria-hidden="true" fill="none">
      {paths.map(({ startX, startY, x, y, d }, index) => (
        <g className="wire" key={index}>
          <path d={d} strokeWidth="7" className="sheath" />
          <path d={d} strokeWidth="4" stroke="#161616" />
          <circle className="signal" r="5" style={{ offsetPath: `path("${d}")` }} />
          <Port x={startX} y={startY} />
          <Port x={x} y={y} />
        </g>
      ))}
    </svg>
  );
}
