import { useState, useEffect, useRef } from 'react';
import { chatAPI } from '../lib/api';
import { getFileUrl } from '../lib/config';
import { io } from 'socket.io-client';
import { FiSend, FiMessageCircle } from 'react-icons/fi';
import UserProfileModal from './UserProfileModal';

export default function ChatRoom({ user }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchMessages();
    initializeSocket();

    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const initializeSocket = () => {
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 
                     (process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL.replace('/api', '') : 'http://localhost:5000');
    const newSocket = io(socketUrl);
    newSocket.on('connect', () => {
      newSocket.emit('join-room', 'main-chat');
    });

    newSocket.on('receive-message', (data) => {
      setMessages((prev) => {
        // Check if message already exists to prevent duplicates
        const exists = prev.some(msg => msg.id === data.id);
        if (exists) return prev;
        return [...prev, data];
      });
    });

    setSocket(newSocket);
  };

  const fetchMessages = async () => {
    try {
      const response = await chatAPI.getMessages();
      if (response.data.success) {
        setMessages(response.data.messages);
      }
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket) return;

    const messageText = newMessage.trim();
    setNewMessage('');

    try {
      // Save to database first
      const response = await chatAPI.saveMessage(messageText);
      
      if (response.data.success) {
        const savedMessage = response.data.message;
        
        // Don't add locally - let socket handle it to avoid duplicates
        // The socket will broadcast and we'll receive it via 'receive-message'
        socket.emit('send-message', savedMessage);
        
        // Only add if it's our own message (optimistic update)
        // But check if it doesn't already exist
        setMessages((prev) => {
          const exists = prev.some(msg => msg.id === savedMessage.id);
          if (exists) return prev;
          return [...prev, savedMessage];
        });
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      setNewMessage(messageText); // Restore message on error
      alert('Failed to send message. Please try again.');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleProfileClick = (userId) => {
    if (userId !== user.id) {
      setSelectedUserId(userId);
      setIsProfileModalOpen(true);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-4 sm:mb-6">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 dark:text-white mb-1 sm:mb-2">Chat Room</h2>
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">Share updates and connect with fellow travelers</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg sm:rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 flex flex-col transition-colors" style={{ height: 'calc(100vh - 280px)', minHeight: '400px', maxHeight: '600px' }}>
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 sm:space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-500">
              <FiMessageCircle className="text-4xl mb-2" />
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map((msg, index) => (
              <div
                key={msg.id || `msg-${index}`}
                className={`flex ${msg.user_id === user.id ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`flex space-x-2 max-w-[85%] sm:max-w-xs lg:max-w-md ${
                    msg.user_id === user.id ? 'flex-row-reverse space-x-reverse' : ''
                  }`}
                >
                  {msg.profile_picture ? (
                    <img
                      src={getFileUrl(msg.profile_picture)}
                      alt={msg.name}
                      onClick={() => handleProfileClick(msg.user_id)}
                      className={`w-8 h-8 rounded-full object-cover flex-shrink-0 cursor-pointer hover:ring-2 hover:ring-primary-500 transition-all ${
                        msg.user_id !== user.id ? 'ring-2 ring-primary-300 dark:ring-primary-700' : ''
                      }`}
                      title={msg.user_id !== user.id ? 'Click to view profile' : ''}
                    />
                  ) : (
                    <div
                      onClick={() => handleProfileClick(msg.user_id)}
                      className={`w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0 ring-2 ring-primary-200 dark:ring-primary-800 transition-all ${
                        msg.user_id !== user.id ? 'cursor-pointer hover:ring-primary-500' : ''
                      }`}
                      title={msg.user_id !== user.id ? 'Click to view profile' : ''}
                    >
                      {(msg.name && msg.name.charAt(0)) || 'U'}
                    </div>
                  )}
                  <div
                    className={`rounded-lg px-4 py-2 ${
                      msg.user_id === user.id
                        ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
                    }`}
                  >
                    <div className="flex items-center space-x-2 mb-1">
                      <span 
                        className={`font-semibold text-sm ${msg.user_id !== user.id ? 'cursor-pointer hover:underline' : ''}`}
                        onClick={() => handleProfileClick(msg.user_id)}
                        title={msg.user_id !== user.id ? 'Click to view profile' : ''}
                      >
                        {msg.name || 'User'}
                      </span>
                      {msg.nationality && (
                        <span className="text-xs opacity-75">({msg.nationality})</span>
                      )}
                    </div>
                    <p className="text-sm">{msg.message}</p>
                    <p
                      className={`text-xs mt-1 ${
                        msg.user_id === user.id ? 'text-primary-100' : 'text-gray-500'
                      }`}
                    >
                      {formatTime(msg.created_at)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <form onSubmit={handleSendMessage} className="border-t border-gray-200 dark:border-gray-700 p-2 sm:p-4">
          <div className="flex space-x-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 px-3 sm:px-4 py-2.5 sm:py-2 text-base border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <button
              type="submit"
              disabled={!newMessage.trim()}
              className="bg-gradient-to-r from-primary-600 to-primary-700 text-white px-4 sm:px-6 py-2.5 sm:py-2 min-w-[60px] sm:min-w-auto rounded-lg hover:from-primary-700 hover:to-primary-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-1 sm:space-x-2 shadow-lg hover:shadow-xl touch-manipulation"
            >
              <FiSend className="text-base sm:text-lg" />
              <span className="hidden sm:inline text-sm sm:text-base">Send</span>
            </button>
          </div>
        </form>
      </div>

      {/* User Profile Modal */}
      <UserProfileModal
        userId={selectedUserId}
        isOpen={isProfileModalOpen}
        onClose={() => {
          setIsProfileModalOpen(false);
          setSelectedUserId(null);
        }}
      />
    </div>
  );
}

