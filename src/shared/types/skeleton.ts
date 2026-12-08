export type SkeletonBlock = {
  x: number;
  y: number;
  width: number;
  height: number;
  borderRadius: string;
  isContainer?: boolean;
};

/** The parts of the phantom-ui element used to merge its measured blocks (pinned version). */
export type PhantomElement = HTMLElement & {
  _blocks: SkeletonBlock[];
  willUpdate: (changed: Map<string, unknown>) => void;
};
