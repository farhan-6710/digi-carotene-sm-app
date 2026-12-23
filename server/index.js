import { app } from "./app";
import { io } from "./lib/socket";

const PORT = process.env.PORT || 4000;

const server = app.listen(PORT, (error) => {
  if (error) throw error; // such as a port that is already in use
  console.log(`Server running on http://localhost:${PORT}`);
});

// Live updates use the same address and port
io.attach(server);
