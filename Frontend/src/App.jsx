import "./App.css";
import { useState, useEffect, useRef } from "react";
import * as Y from "yjs";
import { SocketIOProvider } from "y-socket.io";

import JoinScreen from "./components/JoinScreen";
import UserList from "./components/UserList";
import EditorPanel from "./components/EditorPanel";

const SOCKET_URL = "http://localhost:3000";
const ROOM = "monaco-demo";

function App() {
  const [userName, setUserName] = useState(
    () => new URLSearchParams(window.location.search).get("username") || "",
  );
  const [isJoined, setIsJoined] = useState(() =>
    Boolean(new URLSearchParams(window.location.search).get("username")),
  );
  const [users, setUsers] = useState([]);

  // Hold the live Yjs primitives in refs so EditorPanel can read them
  // without causing re-renders when they're set.
  const ydocRef = useRef(null);
  const ytextRef = useRef(null);
  const providerRef = useRef(null);

  // A single piece of state that flips to true once the provider is fully
  // connected and ready — this is what gates EditorPanel mounting.
  const [providerReady, setProviderReady] = useState(false);

  useEffect(() => {
    if (!isJoined || !userName) return;

    const ydoc = new Y.Doc();
    const ytext = ydoc.getText("monaco");
    const provider = new SocketIOProvider("/", ROOM, ydoc, {
      autoConnect: false,
    });

    ydocRef.current = ydoc;
    ytextRef.current = ytext;
    providerRef.current = provider;

    // Set awareness BEFORE connecting so the first broadcast carries the name.
    provider.awareness.setLocalStateField("user", { name: userName });

    // Re-announce on every (re)connect.
    const handleSocketConnect = () => {
      provider.awareness.setLocalStateField("user", { name: userName });
    };
    provider.socket.on("connect", handleSocketConnect);

    // Awareness change → rebuild users list.
    const handleAwarenessChange = () => {
      const next = Array.from(provider.awareness.getStates().entries())
        .filter(([, state]) => state?.user?.name)
        .map(([clientId, state]) => ({ clientId, name: state.user.name }));
      setUsers(next);
    };
    provider.awareness.on("change", handleAwarenessChange);

    // Only render the editor once the socket is connected and Yjs has synced,
    // so MonacoBinding always attaches to a live, up-to-date document.
    const handleSync = (synced) => {
      if (synced) setProviderReady(true);
    };
    provider.on("sync", handleSync);

    // Fallback: if "sync" never fires (e.g. first-ever room with no history),
    // mark ready after the socket connects.
    const handleConnectFallback = () => {
      setTimeout(() => setProviderReady(true), 100);
    };
    provider.socket.once("connect", handleConnectFallback);

    provider.connect();

    // Populate user list immediately for the local user.
    handleAwarenessChange();

    const handleBeforeUnload = () => {
      provider.awareness.setLocalStateField("user", null);
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      provider.socket.off("connect", handleSocketConnect);
      provider.socket.off("connect", handleConnectFallback);
      provider.awareness.off("change", handleAwarenessChange);
      provider.off("sync", handleSync);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      provider.awareness.setLocalStateField("user", null);
      provider.disconnect();
      provider.destroy();
      ydoc.destroy();
      setProviderReady(false);
      setUsers([]);
    };
  }, [isJoined, userName]);

  const handleJoin = (name) => {
    setUserName(name);
    setIsJoined(true);
  };

  if (!isJoined) {
    return <JoinScreen onJoin={handleJoin} />;
  }

  return (
    <main className="h-screen w-full bg-gray-950 flex gap-4 p-4">
      <UserList users={users} currentUser={userName} />
      {providerReady && providerRef.current && (
        <EditorPanel
          ytext={ytextRef.current}
          awareness={providerRef.current.awareness}
        />
      )}
    </main>
  );
}

export default App;
