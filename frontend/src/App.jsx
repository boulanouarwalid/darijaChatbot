import React, { useState } from 'react';
import ChatConsole from './components/ChatConsole';
import LandingPage from './components/LandingPage';

export default function App() {
  const [showChat, setShowChat] = useState(false);

  React.useEffect(() => {
    document.body.style.overflow = showChat ? 'hidden' : 'auto';
  }, [showChat]);

  if (showChat) {
    return (
      <div className="app-container" style={{ width: '100vw', height: '100vh', display: 'flex' }}>
        <ChatConsole />
      </div>
    );
  }

  return <LandingPage onNavigateToChat={() => setShowChat(true)} />;
}
