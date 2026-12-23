// The tabs of the chat window. The ids are also the names of the lists that the server sends,
// and those under which hidden chats are saved in the browser.
// description: which messages the tab shows. hideText: what happens to a row that is hidden
export const CHAT_TABS = [
  {
    id: "mentions",
    label: "Mentions",
    description: "Messages with your name in them.",
    emptyMessage: "Nobody has mentioned you yet. A message with @ and your name shows up here.",
    hideText: "This message leaves your list. It stays in its task or project.",
  },
  {
    id: "projects",
    label: "Projects",
    description: "Projects where you wrote, with the newest message.",
    emptyMessage: "No project chats yet. Write in the chat of a project to see it here.",
    hideText: "This chat leaves your list, also when someone writes in it again. All messages stay in the project.",
  },
  {
    id: "tasks",
    label: "Tasks",
    description: "Tasks where you wrote, with the newest comment.",
    emptyMessage: "No task chats yet. Comment on a task to see it here.",
    hideText: "This chat leaves your list, also when someone writes in it again. All comments stay on the task.",
  },
];
