const icons = {
  picture:
    "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM3 17l5-5 4 4 4-5 5 6M9 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  local: "M5 4h14v12H5zM2 20h20M9 10l2 2 4-4",
  close: "M6 6l12 12M18 6 6 18",
  info: "M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18M12 11v5m0-9v.5",
  retry: "M3 4v6h6M3 10a9 9 0 1 1 1.5 7",
  share: "M12 16V3M7 8l5-5 5 5M4 13v7h16v-7",
  next: "M3 12l18-9-9 18-2-7-7-2zm7 2L21 3",
  down: "M6 9l6 6 6-6",
};
export default function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}
