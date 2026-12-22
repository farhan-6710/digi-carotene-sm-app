import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { QuickAddDialog } from "@/components/tasks/QuickAddDialog";
import { Button } from "@/components/ui/button";
import { QUICK_ADD_HOTKEYS } from "@/constants/tasks/quickAdd";
import { TYPING_SELECTOR } from "@/constants/tasks/taskDrawer";
import { QUICK_ADD_OPEN_EVENT } from "@/constants/tasks/taskEvents";
import { createTask } from "@/services/tasks/tasksService";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";

// The header button that adds a task from one line. Q or C opens it too, anywhere that is not a text field
export function QuickAdd() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [projectKey, setProjectKey] = useState("");

  // Create the task using the tasks API. The dialog is closed by then, so a toast says how it went
  const createMutation = useMutation({
    mutationFn: ({ task }) => createTask(task),
    onSuccess: (created) => {
      showToast("success", `${created.key} created: "${created.title}".`);
      return refreshTasks(queryClient);
    },
    onError: (error, { typedText }) => {
      showToast("error", error.message);
      // Put the line back for another try, unless the person is typing the next one already
      setText((current) => current || typedText);
    },
  });

  function submit(task) {
    setOpen(false);
    setText("");
    createMutation.mutate({ task, typedText: text });
  }

  // The quick add line on the All tasks page opens this with what was typed there
  useEffect(() => {
    const onOpen = (event) => {
      setText(event.detail.text);
      if (event.detail.projectKey) setProjectKey(event.detail.projectKey);
      setOpen(true);
    };
    window.addEventListener(QUICK_ADD_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(QUICK_ADD_OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (open || event.metaKey || event.ctrlKey || event.altKey) return;
      if (!QUICK_ADD_HOTKEYS.includes(event.key.toLowerCase())) return;
      if (event.target instanceof Element && event.target.closest(TYPING_SELECTOR)) return;
      if (document.querySelector('[role="dialog"]')) return;
      event.preventDefault();
      setOpen(true);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <Button type="button" size="icon" aria-label="Quick add task (Q)" title="Quick add task (Q)" onClick={() => setOpen(true)}>
        <Plus className="size-4" aria-hidden="true" />
      </Button>
      <QuickAddDialog
        open={open}
        onOpenChange={setOpen}
        text={text}
        onTextChange={setText}
        projectKey={projectKey}
        onProjectChange={setProjectKey}
        onSubmit={submit}
      />
    </>
  );
}
