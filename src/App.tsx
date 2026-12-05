import { useState } from "react";
import { RadioProvider } from "./store";
import { useChat } from "./hooks/useChat";
import { BottomNav, MiniPlayer, NickModal, TopBar } from "./components/chrome";
import { PlayerView } from "./components/player";
import { BunkerView, ChatView, EtherView } from "./components/views";
import { getNick, saveNick } from "./lib/chat";
import { IMAGES } from "./assets/images";

function Shell() {
  const chat = useChat();
  const [nick, setNick] = useState(() => getNick());
  const [nickOpen, setNickOpen] = useState(false);

  return (
    <div className="page-bg" style={{ backgroundImage: `url(${IMAGES.bg})` }}>
      <div className="app-shell">
        <TopBar online={chat.online} />

        <main className="views">
          <PlayerView />
          <EtherView />
          <ChatView chat={chat} nick={nick} onChangeNick={() => setNickOpen(true)} online={chat.online} />
          <BunkerView online={chat.online} />
        </main>

        <MiniPlayer />
        <BottomNav />

        <NickModal
          open={nickOpen}
          onClose={() => setNickOpen(false)}
          onSave={(n) => {
            saveNick(n);
            setNick(n);
          }}
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <RadioProvider>
      <Shell />
    </RadioProvider>
  );
}
