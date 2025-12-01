import React from 'react';
import ChatDemo from './components/ChatDemo';

function App() {
  return (
    <div className="font-sans text-gray-800 min-h-screen bg-gray-50 flex flex-col justify-center">
      <main className="w-full">
        <ChatDemo />
      </main>
      <footer className="text-center py-4 text-gray-500 text-sm">
        © 2025 Lớp 10A2 - Trường THPT Cát Tiên
      </footer>
    </div>
  );
}

export default App;
