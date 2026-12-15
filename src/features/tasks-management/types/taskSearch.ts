import type { ProjectKind } from "@/features/sm-projects/types/types";

export type TaskSearchKind = "task" | "person" | "project";

export type TaskSearchResult = {
  id: string;
  kind: TaskSearchKind;
  label: string;
  hint: string;
  /** Where choosing it goes. */
  to: string;
};

/** What the search service finds, before it is turned into results. */
export type TaskSearchRows = {
  tasks: { id: string; key: string; title: string; status: string }[];
  people: { id: string; member_name: string }[];
  projects: { kind: ProjectKind; id: string; project_name: string }[];
};

export type TaskSearchResultsProps = {
  results: TaskSearchResult[];
  activeIndex: number;
  isLoading: boolean;
  query: string;
  onSelect: (result: TaskSearchResult) => void;
  onHover: (index: number) => void;
};
