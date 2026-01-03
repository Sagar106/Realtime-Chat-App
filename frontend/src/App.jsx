import { useState, useEffect, useRef } from "react";
import UsernameModal from "./components/UsernameModal";
import "./App.css"
import { connectWS } from "./ws";
import { BsFillSendFill } from "react-icons/bs";

function App() {
  const socket = useRef(null)
  const timer = useRef(null)
  const hasTyped = useRef(false)
  const [username, setUsername] = useState("");
  const [text, setText] = useState("")
  const [messages, setMessages] = useState([]);
  const [typers, setTypers] = useState([])
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    socket.current = connectWS()

    socket.current.on("connect", () => {
      socket.current.on("roomNotice", (userName) => {
        if (userName !== username) {
          pushNotification(`${userName} joined the room`)
        }
      })

      socket.current.on("chatMessage", (msg) => {
        setMessages((prev) => [...prev, msg])
      })

      socket.current.on("typing", (userName) => {
        setTypers((prev) => {
          if (!prev.includes(userName)) {
            return [...prev, userName]
          } else {
            return prev
          }
        })
      })

      socket.current.on("stopTyping", (userName) => {
        setTypers((prev) => prev.filter((t) => t !== userName))
      })

      socket.current.on("userLeft", (userName) => {
        pushNotification(`${userName} left the room`)
        setTypers(prev => prev.filter(t => t !== userName))
      })
    })

    return () => {
      socket.current.off("roomNotice")
      socket.current.off("chatMessage")
      socket.current.off("typing")
      socket.current.off("stopTyping")
      socket.current.off("userLeft")
    }
  }, [])

  useEffect(() => {
    if (!text && hasTyped.current) {
      clearTimeout(timer.current)
      socket.current.emit("stopTyping", username)
      hasTyped.current = false
      return
    }

    if (text) {
      hasTyped.current = true

      socket.current.emit("typing", username)

      clearTimeout(timer.current)

      timer.current = setTimeout(() => {
        socket.current.emit("stopTyping", username)
        hasTyped.current = false
      }, 1000)
    }

    return () => {
      clearTimeout(timer.current);
    };
  }, [text, username])

  const handleUsernameSubmit = (name) => {
    socket.current.emit("joinRoom", name)
    setUsername(name);
  };

  const handleSendMessage = () => {
    const chat = text.trim()
    if (!chat) return

    clearTimeout(timer.current)
    socket.current.emit("stopTyping", username)

    const msg = {
      id: `${Date.now}-${Math.random()}`,
      sender: username,
      text: chat,
      ts: Date.now()
    }

    setMessages((prev) => [...prev, msg])

    socket.current.emit("chatMessage", msg)

    setText("")
  }

  const pushNotification = (text) => {
    const id = crypto.randomUUID()

    setNotifications(prev => [...prev, { id, text }])

    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id))
    }, 3000)
  }

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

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

      {/* Room Notifications */}
      <div className="fixed inset-0 top-16 flex text-center justify-center z-50 pointer-events-none">
        <div className="space-y-2">
          {notifications.map((n) => (
            <div
              key={n.id}
              className="bg-[#1e1f22] text-gray-200 px-6 py-3 rounded-md shadow-lg text-sm animate-fade pointer-events-auto"
            >
              {n.text}
            </div>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map((m) => {
          const mine = m.sender === username;

          return (
            <div
              key={m.id}
              className={`flex items-end gap-3 ${mine ? "justify-end" : "justify-start"
                }`}
            >
              {!mine && (
                <div className="w-10 h-10 rounded-full bg-[#5865f2] flex items-center justify-center text-white font-semibold">
                  {m.sender[0].toUpperCase()}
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
                  {m.sender[0].toUpperCase()}
                </div>
              )}
            </div>
          );
        })}

        {/* Typers */}

        {typers && (
          <div className="max-w-[70%] px-4 py-2 rounded-md text-sm">
            {typers.map((t, i) => (
              <p>
                {t} is typing...
              </p>
            ))}
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 border-t border-[#1f2226] bg-[#383a40]">
        <div className="flex items-center relative rounded-4xl overflow-hidden">
          <textarea
            value={text}
            placeholder={`Message #general as ${username}`}
            rows={1}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full resize-none rounded-lg bg-[#404249] text-gray-100 px-4 py-3 outline-none"
          />
          <button
          className="cursor-pointer bg-[#5865f2] hover:bg-[#4752c4] transition p-2 md:p-3 mx-2 md:mx-3 rounded-4xl hover:opacity-60"
            onClick={handleSendMessage}
          >
            <BsFillSendFill />
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;