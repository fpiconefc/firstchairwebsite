const icons = [
  "M3 7l9-5 9 5-9 5zM3 7v10l9 5 9-5V7M12 12v10",
  "M3 3h9l10 10-9 9L3 12zM8 7v1",
  "M5 2h10l4 4v16H5zM9 10h6M9 14h6M9 18h3",
  "M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4M12 21h9",
  "M3 4h3l2 12h11l2-8H7M9 20h1M17 20h1",
  "M5 2l3 2 4-2 4 2 3-2v20l-3-2-4 2-4-2-3 2zM9 9h6M9 13h6",
  "M2 6h20v13H2zM2 10h20M6 15h3",
  "M3 11a9 9 0 0 1 16-5l2 3M21 3v6h-6M21 13a9 9 0 0 1-16 5l-2-3M3 21v-6h6",
  "M4 12h16m-6-6 6 6-6 6",
  "M7 19a5 5 0 1 1 0-10 6 6 0 0 1 11.5 1A4.5 4.5 0 0 1 18 19zM9 14l2 2 4-5",
  "M12 2a10 10 0 1 0 .01 0M2 12h20M12 2q-9 10 0 20 9-10 0-20",
  "M4 16l8-4 8 4-8 4zM4 11l8-4 8 4M4 6l8-4 8 4",
  "M7 5v14M17 5v14",
  "M6 4l13 8-13 8z",
  "M3 7h18M3 13h18M3 19h18",
  "M20 12H4m6-6-6 6 6 6",
];
icons.push(
  "M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10ZM19 2v5m-2.5-2.5h5",
  "M3 4h18v16H3ZM3 9h18M9 9v11",
  "M3 20V4m0 16h18M7 15l5-5 3 3 6-8m-5 0h5v5",
  // 19 people, 20 support, 21 compass
  "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21v-1a6 6 0 0 1 12 0v1M16 3.5a4 4 0 0 1 0 7.5M22 21v-1a6 6 0 0 0-4-5.6",
  "M4 15v-3a8 8 0 0 1 16 0v3M4 14h3v6H4ZM17 14h3v6h-3ZM20 20a3 3 0 0 1-3 2h-3",
  "M12 2a10 10 0 1 0 .01 0M16 8l-2 6-6 2 2-6Z",
);
export const icon = (i) =>
    '<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    icons[i] +
    '"/></svg>',
  arrow = icon(8);
