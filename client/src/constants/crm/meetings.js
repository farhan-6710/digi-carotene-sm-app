// What the address keeps: which meetings, and whose
export const MEETINGS_WHEN_PARAM = "when";
export const MEETINGS_PERSON_PARAM = "person";

export const MEETINGS_WHEN_OPTIONS = [
  { id: "upcoming", label: "Upcoming" },
  { id: "no_result", label: "Result missing" },
  { id: "past", label: "Done" },
];

export const MEETINGS_TEXTS = {
  upcoming: { title: "Upcoming meetings", emptyPicture: "no-meetings", empty: "No meeting planned. Add the next one." },
  no_result: { title: "Meetings without a result", emptyPicture: "all-caught-up", empty: "Every past meeting has a result." },
  past: { title: "Meetings that are done", emptyPicture: "no-meetings", empty: "No meeting is done yet." },
};

export const MEETINGS_TABLE = {
  gridClass: "md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1.5fr)_minmax(0,0.8fr)_13rem]",
  columns: [
    { label: "When" },
    { label: "Lead" },
    { label: "Meeting" },
    { label: "Led by" },
    { label: "Actions", align: "right" },
  ],
};
