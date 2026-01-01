import { useState, useEffect } from "react";
import UsernameModal from "./components/UsernameModal";
import "./App.css"

function App() {
  const [username, setUsername] = useState("");
  const [messages] = useState([
    { id: 1, sender: "me", text: "Hello everyone 👋" },
    { id: 2, sender: "others", text: "Hey! Welcome to the server" },
  ]);

  const handleUsernameSubmit = (name) => {
    setUsername(name);
  };

  if (!username) {
    return <UsernameModal onSubmit={handleUsernameSubmit} />;
  }

  return (
    <div className="h-screen flex flex-col bg-[#313338] text-gray-200">

      {/* Header */}
      <div className="h-14 flex items-center px-4 border-b border-[#1f2226] bg-[#2b2d31]">
        <h1 className="font-semibold"># general</h1>
        <span className="ml-auto text-sm text-gray-400">
          Logged in as <span className="text-gray-200">{username}</span>
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map((m) => {
          const mine = m.sender === "me";

          return (
            <div
              key={m.id}
              className={`flex items-end gap-3 ${
                mine ? "justify-end" : "justify-start"
              }`}
            >
              {!mine && (
                <div className="w-10 h-10 rounded-full bg-[#5865f2] flex items-center justify-center text-white font-semibold">
                  U
                </div>
              )}

              <div
                className={`max-w-[70%] px-4 py-2 rounded-md text-sm
                  ${mine
                    ? "bg-[#5865f2] text-white"
                    : "bg-[#2b2d31] text-gray-200"
                  }`}
              >
                {m.text}
              </div>

              {mine && (
                <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center text-white font-semibold">
                  {username[0].toUpperCase()}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Input */}
      <div className="p-4 border-t border-[#1f2226] bg-[#383a40]">
        <textarea
          placeholder={`Message #general as ${username}`}
          rows={1}
          className="w-full resize-none rounded-lg bg-[#404249] text-gray-100 px-4 py-3 outline-none"
        />
      </div>
    </div>
  );
}

export default App;