import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { BriefcaseBusiness, CalendarDays, Clapperboard, Funnel, ListTodo, SquareCheck } from "lucide-react";
import { useNavigate } from "react-router";

import { ClientFormSheet } from "@/components/clients/ClientFormSheet";
import { LeadFormSheet } from "@/components/leads/LeadFormSheet";
import { ProductionPlanFormSheet } from "@/components/production-plans/ProductionPlanFormSheet";
import { TaskFormSheet } from "@/components/tasks/TaskFormSheet";
import { TodoFormSheet } from "@/components/todos/TodoFormSheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ADD_POSTS_PATH } from "@/constants/routes/postsRoutes";
import { usePermissions } from "@/hooks/shared/usePermissions";

// The menu of "New" with what this role may add. Each choice opens its form, a post opens its page.
// children: the button that opens the menu. sideOffset: the space between them, in px
export function NewMenu({ align, sideOffset, children }) {
  const { can } = usePermissions();
  const navigate = useNavigate();
  const [openForm, setOpenForm] = useState(null);
  const choices = [
    { id: "task", label: "Task", Icon: ListTodo, isShown: can("tasks.create") },
    { id: "todo", label: "To-do", Icon: SquareCheck, isShown: true },
    { id: "post", label: "Post", Icon: CalendarDays, isShown: can("posts.create") },
    { id: "lead", label: "Lead", Icon: Funnel, isShown: can("crm.read") },
    { id: "client", label: "Client", Icon: BriefcaseBusiness, isShown: can("clients.create") },
    { id: "plan", label: "Production plan", Icon: Clapperboard, isShown: can("productionPlans.create") },
  ].filter((choice) => choice.isShown);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
        <DropdownMenuContent align={align} sideOffset={sideOffset} className="w-52">
          {choices.map(({ id, label, Icon }) => (
            <DropdownMenuItem key={id} onSelect={() => (id === "post" ? navigate(ADD_POSTS_PATH) : setOpenForm(id))}>
              <Icon aria-hidden="true" />
              {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <AnimatePresence>
        {openForm === "task" ? <TaskFormSheet key="task" task={null} onClose={() => setOpenForm(null)} /> : null}
        {openForm === "todo" ? <TodoFormSheet key="todo" todo={null} onClose={() => setOpenForm(null)} /> : null}
        {openForm === "lead" ? <LeadFormSheet key="lead" lead={null} onClose={() => setOpenForm(null)} /> : null}
        {openForm === "client" ? <ClientFormSheet key="client" client={null} onClose={() => setOpenForm(null)} /> : null}
        {openForm === "plan" ? <ProductionPlanFormSheet key="plan" plan={null} onClose={() => setOpenForm(null)} /> : null}
      </AnimatePresence>
    </>
  );
}
