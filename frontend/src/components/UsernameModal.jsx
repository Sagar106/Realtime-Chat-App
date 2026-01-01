import { useState } from "react";

const UsernameModal = ({ onSubmit }) => {
  const [name, setName] = useState("");

  const handleSubmit = () => {
    if (!name.trim()) return;
    onSubmit(name.trim());
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-[#2b2d31] p-6 rounded-lg w-[90%] max-w-sm text-gray-200">
        <h2 className="text-lg font-semibold mb-2">Enter a username</h2>
        <p className="text-sm text-gray-400 mb-4">
          This will be shown to others in the chat
        </p>

        <input
          type="text"
          placeholder="Your username"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-4 py-2 rounded-md bg-[#404249] outline-none mb-4"
          autoFocus
        />

        <button
          onClick={handleSubmit}
          className="w-full bg-[#5865f2] hover:bg-[#4752c4] transition text-white py-2 rounded-md"
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default UsernameModal;