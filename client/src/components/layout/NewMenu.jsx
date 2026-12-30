import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { BriefcaseBusiness, CalendarDays, Clapperboard, Funnel, ListTodo, SquareCheck } from "lucide-react";
import { useNavigate } from "react-router";

import { ClientFormSheet } from "@/components/clients/ClientFormSheet";
import { LeadFormSheet } from "@/components/leads/LeadFormSheet";
import { ProductionPlanFormSheet } from "@/components/production-plans/ProductionPlanFormSheet";
import { TaskFormSheet } from "@/components/tasks/form/TaskFormSheet";
import { TodoFormSheet } from "@/components/todos/TodoFormSheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ADD_POSTS_PATH } from "@/constants/routes/postsRoutes";
import { usePermission } from "@/hooks/shared/usePermission";

// The menu of "New" with what this role may add. Each choice opens its form, a post opens its page. A form closes when
// the role changes and may no longer add it
// children: the button that opens the menu. sideOffset: the space between them, in px
export function NewMenu({ align, sideOffset, children }) {
  const { can } = usePermission();
  const navigate = useNavigate();
  const [chosenForm, setChosenForm] = useState(null);
  const choices = [
    { id: "task", label: "Task", Icon: ListTodo, isShown: can("tasks.create") },
    { id: "todo", label: "To-do", Icon: SquareCheck, isShown: true },
    { id: "post", label: "Post", Icon: CalendarDays, isShown: can("posts.create") },
    { id: "lead", label: "Lead", Icon: Funnel, isShown: can("leads.create") },
    { id: "client", label: "Client", Icon: BriefcaseBusiness, isShown: can("clients.create") },
    { id: "plan", label: "Production plan", Icon: Clapperboard, isShown: can("productionPlans.create") },
  ].filter((choice) => choice.isShown);
  const openForm = choices.find(({ id }) => id === chosenForm)?.id;
  const closeForm = () => setChosenForm(null);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
        <DropdownMenuContent align={align} sideOffset={sideOffset} className="w-52">
          {choices.map(({ id, label, Icon }) => (
            <DropdownMenuItem key={id} onSelect={() => (id === "post" ? navigate(ADD_POSTS_PATH) : setChosenForm(id))}>
              <Icon aria-hidden="true" />
              {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <AnimatePresence>
        {openForm === "task" ? <TaskFormSheet key="task" task={null} onClose={closeForm} /> : null}
        {openForm === "todo" ? <TodoFormSheet key="todo" todo={null} onClose={closeForm} /> : null}
        {openForm === "lead" ? <LeadFormSheet key="lead" lead={null} onClose={closeForm} /> : null}
        {openForm === "client" ? <ClientFormSheet key="client" client={null} onClose={closeForm} /> : null}
        {openForm === "plan" ? <ProductionPlanFormSheet key="plan" plan={null} onClose={closeForm} /> : null}
      </AnimatePresence>
    </>
  );
}
