import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogIcon,
  DialogTitle,
} from "@/components/ui/dialog";

const SIZES = {
  small: "sm:max-w-sm",
  medium: "sm:max-w-md",
  large: "sm:max-w-lg",
};

// A popup with an icon, a title, its content and a bar with buttons. icon: from lucide-react. type: its colour, see DialogIcon.
// footer: the buttons. For a yes or no question use ConfirmationModal. contentProps: for DialogContent, such as where the focus starts
export function Modal({
  open,
  onOpenChange,
  icon: Icon,
  type,
  title,
  description,
  size = "small",
  footer,
  children,
  ...contentProps
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={SIZES[size]} {...contentProps}>
        <div className="flex gap-3">
          {Icon ? (
            <DialogIcon type={type}>
              <Icon />
            </DialogIcon>
          ) : null}
          <DialogHeader className="flex-1">
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
        </div>
        {children}
        {footer ? <DialogFooter>{footer}</DialogFooter> : null}
      </DialogContent>
    </Dialog>
  );
}
