/** Bar padding and option size per `size`. */
export const SEGMENTED_SIZE_CLASS = {
  sm: { bar: "p-0.5", option: "h-6 px-2.5 text-xs [&_svg]:size-3.5" },
  md: { bar: "p-0.5", option: "h-7 px-3 text-[13px] [&_svg]:size-3.5" },
  lg: { bar: "p-1", option: "h-8 px-3.5 text-sm [&_svg]:size-4" },
} as const;
