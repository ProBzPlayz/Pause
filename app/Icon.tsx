const icons = {
  privacy:
    "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  bubble:
    "M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-7 3V6a2 2 0 0 1 2-2ZM7 9h10M7 13h6",
  parcel: "m12 2 9 5v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5v4",
  code: "M10 4 6 20M18 4l-4 16M4 9h17M3 15h17",
  calendar:
    "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM8 3v4m8-4v4M3 10h18M8 15h2m4 0h2",
  contact:
    "M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 20a7 6 0 0 1 14 0m2-13v6m-3-3h6",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6",
  external: "M6 18 18 6M6 6h12v12",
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
