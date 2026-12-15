export function wave(i) {
  let d = (j) =>
    [
      "M-10 " +
        (200 + j * 5) +
        "C190 " +
        (110 + j * 5) +
        " 225 " +
        (435 - j * 3) +
        " 620 " +
        (100 + j * 3),
      "M-10 " +
        (100 + j * 3) +
        "C127 " +
        (420 + j * 3) +
        " 330 " +
        (160 + j * 6) +
        " 620 " +
        (315 - j * 3),
      "M-10 " +
        (325 + j * 3) +
        "C240 " +
        (70 + j * 3) +
        " 350 " +
        (600 - j * 3) +
        " 620 " +
        (160 + j * 4),
    ][i];
  return (
    '<svg class="ribbon" viewBox="0 0 600 440" preserveAspectRatio="none" aria-hidden="true" fill="none">' +
    Array.from(
      { length: 52 },
      (_, j) =>
        `<path d="${d(j)}" stroke="${i === 2 ? "#80b8e3" : "#4c96c9"}" opacity="${i === 2 ? 0.54 : 0.32}"/>`,
    ).join("") +
    '<path d="' +
    d(22) +
    '" stroke="#ffc607" stroke-width="3"/></svg>'
  );
}
export function sculpt(i) {
  let grad = (k, a, b) =>
    `<linearGradient id="g${i}${k}" x1="0" y1="0" x2="1" y2=".6"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  let defs =
    grad(0, "#edf9ff", "#80b8e3") +
    grad(1, "#74b7ec", "#216a9a") +
    grad(2, "#195781", "#103f69") +
    grad(3, "#fff3a1", "#ffc607") +
    grad(4, "#ffd54c", "#e7b300");
  function block(x, y, w, h, gold = false) {
    let poly = (k, p) =>
      `<polygon points="${p}" fill="url(#g${i}${k})" stroke="#fff" stroke-width=".75" stroke-linejoin="round"/>`;
    let d = w * 0.49;
    return (
      `<g transform="translate(${x} ${y})">` +
      poly(gold ? 4 : 1, `-${w},0 0,${d} 0,${d + h} -${w},${h}`) +
      poly(gold ? 4 : 2, `${w},0 0,${d} 0,${d + h} ${w},${h}`) +
      poly(gold ? 3 : 0, `-${w},0 0,-${d} ${w},0 0,${d}`) +
      "</g>"
    );
  }
  let obj = "";
  if (i == 0) {
    for (let j = 0; j < 4; j++)
      obj += block(140, 121 - j * 25, 62 - j * 7, 11, j === 2);
  }
  if (i == 1) {
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 3; k++)
        obj += block(
          140 + (k - j) * 31,
          60 + (k + j) * 15 - (k === 1 && j === 1 ? 52 : 0),
          29,
          23,
          k === 1 && j === 1,
        );
  }
  if (i == 2) {
    for (let j = 0; j < 5; j++) {
      let ht = [28, 52, 91, 63, 42][j];
      obj += block(64 + j * 38, 132 - ht, 21, ht, j === 2);
    }
  }
  if (i == 3) {
    for (let j = 0; j < 3; j++) {
      let y = 118 - j * 34;
      obj += `<g transform="translate(140 ${y})" stroke="#fff"><path d="M-60 0v13a60 25 0 0 0 120 0v-13" fill="url(#g${i}${j === 1 ? 4 : 1})"/><ellipse rx="60" ry="25" fill="url(#g${i}${j === 1 ? 3 : 0})"/><ellipse rx="32" ry="13" fill="url(#g${i}2)"/></g>`;
    }
  }
  return `<svg viewBox="0 0 280 180" aria-hidden="true"><defs>${defs}<pattern id="iso${i}" width="48" height="24" patternUnits="userSpaceOnUse"><path d="M0 12L24 0 48 12 24 24Z" fill="none" stroke="#80b8e3" opacity=".38"/></pattern></defs><rect width="280" height="180" fill="url(#iso${i})"/>${obj}</svg>`;
}
export function art(i) {
  let svg = "";
  for (let j = 0; j < 58; j++) {
    let k = j / 57;
    let d = i
      ? `M${-200 + j * 12} 270L${20 + j * 12} 12l120 132 200 -210`
      : `M-50 ${120 + 105 * Math.sin(k * 3.2)} C 143 ${-210 + k * 360} 325 ${450 - k * 175} 640 ${-16 + j * 2}`;
    svg += `<path d="${d}" fill="none" stroke="${j === 26 ? "#ffc607" : i ? "#216a9a" : "#4c96c9"}" stroke-width="${j === 26 ? 4 : 1.45}" opacity="${j === 26 ? 1 : 0.45 + k * 0.5}"/>`;
  }
  return `<svg viewBox="0 0 600 216" aria-hidden="true"><rect width="600" height="216" fill="${i ? "#ddeffc" : "#e9f1f8"}"/>${svg}</svg>`;
}
