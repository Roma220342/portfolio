import {useId, useRef} from 'react';
import {jsx, jsxs} from 'react/jsx-runtime';
import {useMotionValueEvent} from 'motion/react';

// The centre of the head silhouette in the shared 48×48 sprite coordinates.
const headRotation = angle => `rotate(${angle} 24 12.4)`;
const bodyRotation = ({angle, scale, width}) =>
  `translate(24 24) rotate(${angle}) scale(${width * scale} ${scale}) translate(-24 -24)`;

export function Otter({ eating, dark, pose, headOnly = false }) {
  const gradient = useId();
  const body = useRef(null);
  const head = useRef(null);
  const currentPose = pose.get();
  useMotionValueEvent(pose, 'change', next => {
    body.current?.setAttribute('transform', bodyRotation(next));
    head.current?.setAttribute('transform', headRotation(next.headTurn));
  });
  const fur = dark ? "#674b38" : "#8b664b";
  const wetFur = dark ? "#3f2d25" : "#594032";
  const paleFur = dark ? "#a88262" : "#c39a72";
  const paw = (side, back = false) => {
    const flip = side === "right" ? "translate(48 0) scale(-1 1)" : undefined;
    const shape = back ? "M18 29Q13 30 11.7 34Q11 36 13 36.5L13.8 35.5Q14 37 15 36L16 34.8Q17 36 18 34L21 30Z"
      : "M18.5 16.5Q13.2 16.7 11 21Q10.2 23.1 12.5 23.2L13.5 22.2Q14.1 23.2 15.2 22L16.1 20.9L20.8 19Z";
    return jsx("g", { transform: flip, children: jsx("path", {
      className: `otter-paw otter-paw--${side} ${back ? "otter-paw--rear" : "otter-paw--front"}`,
      d: shape, fill: wetFur, stroke: paleFur, strokeWidth: .35, strokeLinejoin: "round",
    }) });
  };

  return jsxs("g", {
    ref: body,
    transform: bodyRotation(currentPose),
    className: eating ? "otter otter--eating" : "otter",
    "data-otter": "",
    children: [
      jsxs("defs", { children: [
        jsxs("radialGradient", { id: gradient, cx: "34%", cy: "30%", r: "75%", children: [
          jsx("stop", { stopColor: paleFur }),
          jsx("stop", { offset: ".56", stopColor: fur }),
          jsx("stop", { offset: "1", stopColor: wetFur }),
        ] }),
        !headOnly && jsxs("linearGradient", { id: `${gradient}-water`, x2: "0%", y2: "100%", children: [
          jsx("stop", { offset: "24%", stopColor: "#70a6ab", stopOpacity: 0 }),
          jsx("stop", { offset: "79%", stopColor: "#6a9ba5", stopOpacity: .32 }),
          jsx("stop", { offset: "100%", stopColor: "#3f7b90", stopOpacity: .61 }),
        ] }),
      ] }),
      !headOnly && jsxs("g", { children: [
        jsx("ellipse", { cx: 24, cy: 24, rx: 11.8, ry: 18, fill: "#244958", opacity: .19 }),
        jsx("path", {
          className: "otter-tail",
          d: "M19 31Q19 40 12 44Q11 45.5 14 45Q25 42 27.5 33Z",
          fill: wetFur, stroke: fur, strokeWidth: .5,
        }),
        paw("left", true), paw("right", true), paw("left"), paw("right"),
        jsx("path", {
          d: "M17 13C14 19 15 27 18 32C20 36 26 37 29 33C34 27 33 19 30 14Z",
          fill: `url(#${gradient})`, stroke: wetFur, strokeWidth: .65,
        }),
        jsx("path", { className: "otter-belly", d: "M24 16C18 17 17 27 21 32Q24 35 27 31C31 26 30 17 24 16Z", fill: "#e2c29d" }),
        jsx("path", { className: "otter-water-glaze", d: "M17 13C14 19 15 27 18 32C20 36 26 37 29 33C34 27 33 19 30 14Z", fill: `url(#${gradient}-water)` }),
        jsx("path", {
          className: "otter-waterline",
          d: "M17.1 16.1Q13.5 19.9 14.7 25.2M15 27.3Q16.6 31.5 18.6 33.3M30.4 17.2Q33.6 21.9 32.2 26.4M31.8 28.6Q30.7 31 29.2 32.7",
          fill: "none", stroke: "#d5f0ee", strokeWidth: .6, strokeLinecap: "round",
        }),
      ] }),
      // Keep the original face shape as the hit area in the submerged copy.
      jsxs("g", {
        ref: head, className: "otter-head", opacity: headOnly ? 1 : 0,
        transform: headRotation(currentPose.headTurn),
        children: [
        jsx("circle", { cx: 17.6, cy: 15.1, r: 2.4, fill: wetFur }),
        jsx("circle", { cx: 30.4, cy: 15.1, r: 2.4, fill: wetFur }),
        jsx("path", { d: "M16.8 13Q17 8.6 21 7Q24 5.4 27 7Q31 8.6 31.2 13Q30 18 24 18.4Q18 18 16.8 13Z", fill: `url(#${gradient})`, stroke: wetFur, strokeWidth: .5 }),
        jsx("path", { d: "M20 15.3Q22.8 17 26.1 15.5M22 7.9Q24.2 7.1 26.6 8.4", fill: "none", stroke: "#e0e9db", strokeWidth: .47, opacity: .52, strokeLinecap: "round" }),
        jsx("path", { d: "M18.6 11.1Q19.6 8.3 24 8Q28.4 8.3 29.4 11.1Q27 12.9 24 11.8Q21 12.9 18.6 11.1Z", fill: "#dfb995" }),
        jsx("path", { d: "M22.2 8.8Q24 8 25.8 8.8L24.7 10.2Q24 10.7 23.3 10.2Z", fill: "#352620" }),
        jsx("circle", { cx: 19.6, cy: 13, r: .85, fill: "#2c231d" }),
        jsx("circle", { cx: 28.4, cy: 13, r: .85, fill: "#2c231d" }),
        jsx("path", {
          d: "M20.6 10.5L15 8.7M20.5 11.7L14.6 11.5M27.4 10.5L33 8.7M27.5 11.7L33.4 11.5",
          fill: "none", stroke: "#e9d4bd", strokeWidth: .42, strokeLinecap: "round",
        }),
      ] }),
      !headOnly && eating && jsxs("g", { className: "otter-snack", children: [
        jsx("ellipse", { cx: 24, cy: 18.8, rx: 6, ry: 2.7, fill: "#e3bd77", stroke: "#62533a", strokeWidth: .5 }),
        jsx("path", { d: "M27.9 18.8L32.4 16.9V20.6Z", fill: "#e3bd77", stroke: "#62533a", strokeWidth: .5 }),
        jsx("path", { d: "M15.5 20.9Q19 18.5 21 20.1M32.5 20.9Q29 18.5 27 20.1", fill: "none", stroke: wetFur, strokeWidth: 2.7, strokeLinecap: "round" }),
      ] }),
    ],
  });
}

export function Fish({ className, size = 24, style }) {
  return jsxs("svg", {
    className, style, width: size, height: size, viewBox: "0 0 28 28", "aria-hidden": true,
    children: [
      jsx("path", {
        d: "M2.5 14C5.7 8.8 12 6.7 19 12L25.4 8.5L24.5 14L25.4 19.5L19 16C12 21.3 5.7 19.2 2.5 14Z",
        fill: "#e5bd78", stroke: "#665339", strokeWidth: 1.15, strokeLinejoin: "round",
      }),
      jsx("path", { d: "M10.5 12Q10 14.1 10.5 16.3M12.2 14.1L15.1 12.6L14.5 15.1Z", fill: "none", stroke: "#896b49", strokeWidth: .8, strokeLinecap: "round" }),
      jsx("circle", { cx: 7, cy: 13.2, r: .9, fill: "#382d24" }),
    ],
  });
}

// Each stone is drawn inside its own box so the shoreline stays responsive.
const stones = [
  [15, 37, 59, -18], [8, 44, 39, 13], [16, 49, 29, -31], [9, 55, 19, 10],
  [79, 22, 51, 36], [85, 28, 31, -12], [76, 30, 19, 10],
  [76, 78, 62, -16], [84, 77, 41, 21], [82, 87, 28, 7], [71, 86, 20, -23],
];

export function Stones() {
  const gradient = useId();
  return jsxs("div", { className: "pond-stones", "aria-hidden": true, children: [
    jsx("svg", { width: 0, height: 0, children: jsx("defs", { children: jsxs("linearGradient", {
      id: gradient, x1: "13%", y1: "7%", x2: "84%", y2: "93%", children: [
        jsx("stop", { stopColor: "#d5cfb8" }),
        jsx("stop", { offset: ".54", stopColor: "#a6a790" }),
        jsx("stop", { offset: "1", stopColor: "#676f60" }),
      ],
    }) }) }),
    ...stones.map(([left, top, width, angle], index) => jsxs("svg", {
      className: "pond-stone", viewBox: "0 0 64 44",
      style: { left: `${left}%`, top: `${top}%`, width: `clamp(${Math.round(width * .66)}px, ${width / 9}vw, ${width}px)`, rotate: `${angle}deg` },
      children: [
        jsx("ellipse", { cx: 33, cy: 27, rx: 28, ry: 15, fill: "#2c504d", opacity: .28 }),
        jsx("path", { d: "M5 25Q5 13 20 8Q35 3 48 11Q59 15 58 25Q54 38 35 39Q13 39 5 25Z", fill: `url(#${gradient})`, stroke: "#6d7663", strokeWidth: .9 }),
        jsx("path", { d: "M11 20Q23 9 39 11M13 28Q23 33 40 31M30 17l8 1m-17 4 6-3", fill: "none", stroke: "#e6dfc7", strokeWidth: 1.1, strokeLinecap: "round", opacity: .66 }),
        jsx("path", { d: "M6 30Q16 40 35 40Q53 40 60 28", fill: "none", stroke: "#deefe3", strokeWidth: 1.3, opacity: .7 }),
      ],
    }, index)),
  ] });
}

export function Tracks() {
  return <svg width="35" height="35" viewBox="0 0 36 36" aria-hidden="true">
    <path d="M8 26c-2-2-1-4 1-5s3 0 5 1 2 3 1 4-2 0-3 1-3 0-4-1Zm-3-6a1.4 1.8-25 1 1 2-2 1.4 1.8-25 0 1-2 2Zm4-3a1.4 1.8-10 1 1 2-2 1.4 1.8-10 0 1-2 2Zm5 1a1.4 1.8 15 1 1 2-2 1.4 1.8 15 0 1-2 2Zm5 0c-2-2-1-4 1-5s3 0 5 1 2 3 1 4-2 0-3 1-3 0-4-1Zm-3-6a1.4 1.8-25 1 1 2-2 1.4 1.8-25 0 1-2 2Zm4-3a1.4 1.8-10 1 1 2-2 1.4 1.8-10 0 1-2 2Zm5 1a1.4 1.8 15 1 1 2-2 1.4 1.8 15 0 1-2 2Z" fill="currentColor" />
  </svg>;
}
