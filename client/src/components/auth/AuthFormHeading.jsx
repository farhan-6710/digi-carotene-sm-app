import { AUTH_PAGE_COPY } from "@/constants/auth/authPageCopy";
import { usePageInfo } from "@/hooks/site/usePageInfo";

// The title and text above a form of the sign-in page. view: one of AUTH_FORM_TYPES. text: in place of its usual text
export function AuthFormHeading({ view, text = AUTH_PAGE_COPY[view].text }) {
  const { title } = AUTH_PAGE_COPY[view];
  usePageInfo(title);

  return (
    <div className="space-y-1.5 text-center">
      <h1 className="page-title">{title}</h1>
      <p className="text-pretty text-muted-foreground">{text}</p>
    </div>
  );
}
