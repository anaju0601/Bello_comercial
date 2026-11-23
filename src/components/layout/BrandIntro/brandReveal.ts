type Point = readonly [number, number];

// These anchors describe reveal windows in the PNG's original 1064 × 992 coordinates.
// They never supply visible artwork. The original image supplies every displayed pixel.
function bezierPath(points: readonly Point[]) {
  const segments = [`M${points[0][0]} ${points[0][1]}`];

  for (let index = 0; index < points.length - 1; index++) {
    const previous = points[Math.max(0, index - 1)];
    const start = points[index];
    const end = points[index + 1];
    const next = points[Math.min(points.length - 1, index + 2)];
    const controlStart = [
      start[0] + (end[0] - previous[0]) / 6,
      start[1] + (end[1] - previous[1]) / 6,
    ];
    const controlEnd = [
      end[0] - (next[0] - start[0]) / 6,
      end[1] - (next[1] - start[1]) / 6,
    ];
    segments.push(`C${controlStart.join(" ")} ${controlEnd.join(" ")} ${end.join(" ")}`);
  }

  return segments.join(" ");
}

function bandOutline(top: readonly Point[], bottom: readonly Point[]) {
  const upper = top.map(([x, y]): Point => [x, y + 0.5]);
  const lower = bottom.map(([x, y]): Point => [x, y - 0.5]);
  return `${bezierPath(upper)} L${lower[0].join(" ")} ${bezierPath(lower).replace(/^M[^C]+/, "")} Z`;
}

export const revealRegions = [
  {
    id: "head",
    outline: "M72 279 C140 231 222 128 308 129 C360 127 395 162 424 180 C447 186 467 194 478 201 C397 215 334 262 301 324 C204 322 118 301 72 283 Z",
    delay: 150,
    duration: 450,
  },
  {
    id: "curve-one",
    outline: bandOutline(
      [[71, 282], [100, 303], [170, 325], [200, 330], [250, 335], [300, 336], [350, 335], [400, 331], [450, 325], [500, 317], [550, 308], [600, 295], [650, 281], [700, 265], [750, 247], [800, 226], [850, 202], [900, 173], [920, 161]],
      [[920, 161], [900, 180], [850, 221], [800, 254], [750, 282], [700, 306], [650, 328], [600, 346], [550, 361], [500, 375], [450, 386], [400, 395], [350, 400], [300, 403], [250, 402], [200, 396], [170, 390], [100, 354], [80, 329], [71, 282]],
    ),
    sweep: bezierPath([[70, 300], [100, 328], [170, 357], [250, 369], [350, 367], [450, 354], [550, 334], [650, 305], [750, 264], [850, 210], [922, 158]]),
    width: 150,
    delay: 280,
    duration: 750,
  },
  {
    id: "curve-two",
    outline: bandOutline(
      [[166, 463], [200, 475], [250, 481], [300, 479], [350, 472], [400, 462], [450, 448], [500, 431], [550, 412], [600, 391], [650, 367], [700, 341], [750, 312], [800, 281], [850, 246], [900, 205], [950, 157], [961, 146]],
      [[961, 146], [950, 164], [900, 230], [850, 281], [800, 324], [750, 363], [700, 396], [650, 427], [600, 453], [550, 478], [500, 499], [450, 517], [400, 530], [350, 539], [300, 543], [250, 539], [200, 518], [175, 491], [166, 463]],
    ),
    sweep: bezierPath([[165, 465], [200, 497], [300, 511], [400, 496], [500, 465], [600, 422], [700, 369], [800, 302], [900, 217], [963, 142]]),
    width: 150,
    delay: 400,
    duration: 750,
  },
  {
    id: "curve-three",
    outline: bandOutline(
      [[313, 601], [350, 606], [400, 600], [450, 586], [500, 566], [550, 541], [600, 513], [650, 481], [700, 447], [750, 408], [800, 365], [850, 318], [900, 265], [950, 205], [1000, 134], [1013, 114]],
      [[1013, 114], [1000, 149], [950, 246], [900, 318], [850, 379], [800, 432], [750, 479], [700, 520], [650, 557], [600, 589], [550, 616], [500, 637], [450, 652], [400, 656], [350, 644], [320, 620], [313, 601]],
    ),
    sweep: bezierPath([[310, 605], [350, 625], [400, 628], [500, 601], [600, 551], [700, 483], [800, 398], [900, 291], [1000, 139], [1016, 108]]),
    width: 160,
    delay: 520,
    duration: 730,
  },
  {
    id: "yellow",
    outline: "M541 64 L425 296 Q424 298 428 298 H657 Q662 298 659 293 Z",
    sweep: "M541 79 L441 282 Q439 286 444 286 L640 286 Q646 286 643 280 L541 79",
    width: 36,
    delay: 900,
    duration: 430,
  },
  {
    id: "red",
    outline: "M429 299 L336 473 H738 L649 299 Z",
    sweep: "M436 310 L359 457 Q357 462 363 462 L715 462 Q721 462 718 456 L641 310 Z",
    width: 36,
    delay: 1150,
    duration: 440,
  },
  {
    id: "green",
    outline: "M343 468 L237 672 H844 L741 468 Z",
    sweep: "M350 478 L253 657 Q251 661 257 661 L826 661 Q832 661 829 655 L734 478 Z",
    width: 36,
    delay: 1400,
    duration: 450,
  },
  {
    id: "bello",
    outline: "M220 680 H850 V849 H220 Z",
    delay: 1850,
    duration: 270,
  },
  {
    id: "comercial",
    outline: "M220 850 H870 V976 H220 Z",
    delay: 2080,
    duration: 270,
  },
];
