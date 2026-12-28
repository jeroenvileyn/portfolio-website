/* icons.ts — small line icons. Use a name from this list as "icon" in content/site.ts. */

const paths = {
  terminal: "M4 5h16v14H4zM8 9.500l2.500 2.500L8 14.500M13 14.500h3",
  flag: "M6 21V4h11.500L15 8l2.500 4H6",
  honeycomb: "M12 3l7.800 4.500v9L12 21l-7.800-4.500v-9zM12 9l2.600 1.500v3L12 15l-2.600-1.500v-3z",
  flask: "M9.500 3h5M10.500 3v6L5.200 18.400A1.700 1.700 0 0 0 6.700 21h10.600a1.700 1.700 0 0 0 1.500-2.600L13.500 9V3M7.600 14.500h8.800",
  code: "M8 8l-4 4 4 4M16 8l4 4-4 4M13.500 5l-3 14",
  certificate: "M10 16H4V4h16v12h-1M8 8h8M8 11.500h4M12.500 14.500h4V21l-2-1.500-2 1.500z",
  education: "M12 5l9.500 4.500L12 14 2.500 9.500zM6.500 11.500V16c2.600 2.400 8.400 2.400 11 0v-4.500",
};

export type IconName = keyof typeof paths;

export const icon = (name?: IconName): string =>
  name ? `<span class="icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg></span>` : "";
