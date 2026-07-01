import { useState, useRef, useEffect } from 'react';
import { Plus, Settings, Paperclip, Send, MoreHorizontal } from 'lucide-react';
import { sendMessage } from '../api';

export default function ChatConsole() {
  const [messages, setMessages] = useState([
    { id: 1, sender: 'bot', text: 'Hello! How can I help you today?', time: '10:00 AM' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const newUserMsg = {
      id: Date.now(),
      sender: 'user',
      text: inputValue,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newUserMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      const response = await sendMessage(newUserMsg.text);
      const newBotMsg = {
        id: Date.now() + 1,
        sender: 'bot',
        text: response.response || "I'm sorry, I couldn't process that.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, newBotMsg]);
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div style={styles.container}>
      {/* LEFT SIDEBAR */}
      <div style={styles.sidebar}>
        <button style={styles.newChatBtn}>
          <Plus size={18} />
          New Chat
        </button>

        <div style={styles.historyContainer}>
          <h3 style={styles.sectionHeader}>Today</h3>
          <div style={styles.historyItem}>
            <div style={styles.historyTitle}>Issue with login</div>
            <div style={styles.historyTime}>10:00 AM</div>
          </div>
          <div style={styles.historyItem}>
            <div style={styles.historyTitle}>Billing question</div>
            <div style={styles.historyTime}>09:15 AM</div>
          </div>

          <h3 style={{ ...styles.sectionHeader, marginTop: '20px' }}>Previous 7 Days</h3>
          <div style={styles.historyItem}>
            <div style={styles.historyTitle}>Refund policy</div>
            <div style={styles.historyTime}>Mon</div>
          </div>
          <div style={styles.historyItem}>
            <div style={styles.historyTitle}>Upgrade plan</div>
            <div style={styles.historyTime}>Sun</div>
          </div>
        </div>

        <div style={styles.profileSection}>
          <div style={styles.profileAvatar}>U</div>
          <div style={styles.profileName}>User Profile</div>
          <Settings size={18} style={{ color: 'var(--color-text-secondary)', cursor: 'pointer' }} />
        </div>
      </div>

      {/* MAIN CHAT AREA */}
      <div style={styles.mainArea}>
        
        {/* Header */}
        <div style={styles.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={styles.botAvatar}>CS</div>
            <div>
              <h2 style={styles.headerTitle}>Customer Support Chatbot</h2>
              <div style={styles.statusIndicator}>
                <span style={styles.statusDot}></span>
                Online
              </div>
            </div>
          </div>
          <MoreHorizontal size={20} style={{ color: 'var(--color-text-secondary)', cursor: 'pointer' }} />
        </div>

        {/* Chat Messages */}
        <div style={styles.messagesContainer}>
          <div style={styles.welcomeMessage}>
            <div style={styles.botAvatarLarge}>CS</div>
            <h3 style={{ marginBottom: '10px' }}>Welcome to Support!</h3>
            <p style={{ color: 'var(--color-text-secondary)' }}>How can we assist you today?</p>
          </div>

          {messages.map(msg => (
            <div key={msg.id} style={{
              ...styles.messageWrapper,
              justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start'
            }}>
              {msg.sender === 'bot' && <div style={styles.messageAvatar}>CS</div>}
              <div style={{
                ...styles.messageBubble,
                ...(msg.sender === 'user' ? styles.userBubble : styles.botBubble)
              }}>
                <div style={styles.messageText}>{msg.text}</div>
                <div style={styles.messageTime}>{msg.time}</div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div style={{ ...styles.messageWrapper, justifyContent: 'flex-start' }}>
              <div style={styles.messageAvatar}>CS</div>
              <div style={{ ...styles.messageBubble, ...styles.botBubble, padding: '12px 16px' }}>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <div className="typing-dot" style={styles.dot}></div>
                  <div className="typing-dot" style={styles.dot}></div>
                  <div className="typing-dot" style={styles.dot}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div style={styles.inputArea}>
          <form onSubmit={handleSend} style={styles.inputForm}>
            <button type="button" style={styles.iconBtn}>
              <Paperclip size={20} />
            </button>
            <input 
              type="text" 
              placeholder="Type your message..." 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              style={styles.inputField}
            />
            <button type="submit" style={styles.sendBtn}>
              <Send size={18} />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    width: '100%',
    height: '100%',
    backgroundColor: 'var(--color-main)',
  },
  sidebar: {
    width: '280px',
    backgroundColor: 'var(--color-sidebar)',
    display: 'flex',
    flexDirection: 'column',
    borderRight: '1px solid var(--color-border)',
  },
  newChatBtn: {
    margin: '20px',
    padding: '12px',
    background: 'transparent',
    border: '1px solid var(--color-border)',
    borderRadius: '8px',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'background 0.2s',
  },
  historyContainer: {
    flex: 1,
    overflowY: 'auto',
    padding: '0 20px',
  },
  sectionHeader: {
    fontSize: '12px',
    color: 'var(--color-text-secondary)',
    marginBottom: '10px',
    marginTop: '10px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  historyItem: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '10px',
    borderRadius: '6px',
    cursor: 'pointer',
    marginBottom: '4px',
  },
  historyTitle: {
    fontSize: '14px',
    color: '#e2e8f0',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: '160px',
  },
  historyTime: {
    fontSize: '11px',
    color: 'var(--color-text-secondary)',
  },
  profileSection: {
    padding: '20px',
    borderTop: '1px solid var(--color-border)',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  profileAvatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: 'var(--color-user-bubble)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    fontWeight: '600',
  },
  profileName: {
    flex: 1,
    fontSize: '14px',
    fontWeight: '500',
  },
  mainArea: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
  },
  header: {
    height: '70px',
    padding: '0 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottom: '1px solid var(--color-border)',
    backgroundColor: 'var(--color-main)',
  },
  botAvatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: 'var(--gradient-accent)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '600',
    fontSize: '14px',
  },
  botAvatarLarge: {
    width: '60px',
    height: '60px',
    borderRadius: '50%',
    background: 'var(--gradient-accent)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '600',
    fontSize: '20px',
    margin: '0 auto 16px',
  },
  headerTitle: {
    fontSize: '16px',
    fontWeight: '600',
    marginBottom: '2px',
  },
  statusIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    color: 'var(--color-text-secondary)',
  },
  statusDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: '#4ade80',
  },
  messagesContainer: {
    flex: 1,
    overflowY: 'auto',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  welcomeMessage: {
    textAlign: 'center',
    padding: '40px 0',
  },
  messageWrapper: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: '10px',
    width: '100%',
  },
  messageAvatar: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    background: 'var(--gradient-bot)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '10px',
    fontWeight: '600',
    flexShrink: 0,
  },
  messageBubble: {
    maxWidth: '70%',
    padding: '12px 16px',
    borderRadius: '12px',
    position: 'relative',
  },
  userBubble: {
    backgroundColor: 'var(--color-user-bubble)',
    borderBottomRightRadius: '4px',
  },
  botBubble: {
    background: 'var(--gradient-bot)',
    borderBottomLeftRadius: '4px',
  },
  messageText: {
    fontSize: '14px',
    lineHeight: '1.5',
    marginBottom: '4px',
  },
  messageTime: {
    fontSize: '11px',
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'right',
  },
  dot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: '#fff',
    opacity: 0.8,
  },
  inputArea: {
    padding: '24px',
    backgroundColor: 'var(--color-main)',
  },
  inputForm: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    backgroundColor: 'var(--color-sidebar)',
    padding: '8px 16px',
    borderRadius: '24px',
    border: '1px solid var(--color-border)',
  },
  inputField: {
    flex: 1,
    background: 'transparent',
    border: 'none',
    color: '#fff',
    fontSize: '14px',
    outline: 'none',
    padding: '8px 0',
  },
  iconBtn: {
    color: 'var(--color-text-secondary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtn: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: 'var(--gradient-accent)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
};
