import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';
import { Heart, Send, User, ArrowLeft, Sparkles, MessageCircle } from 'lucide-react';
import io, { Socket } from 'socket.io-client';
import axios from 'axios';
import toast from 'react-hot-toast';

interface Message {
  id: number;
  senderId: number;
  content: string;
  timestamp: Date;
  read: boolean;
}

interface Conversation {
  id: number;
  participants: number[];
  messages: Message[];
}

const Chat: React.FC = () => {
  const { userId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  useEffect(() => {
    const newSocket = io();
    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  useEffect(() => {
    if (user && socket) {
      fetchConversations();
      
      socket.on('new-message', (message: Message) => {
        if (currentConversation && 
            (message.senderId === currentConversation.participants[0] || 
             message.senderId === currentConversation.participants[1])) {
          setMessages(prev => [...prev, message]);
        }
      });
      
      socket.on('ai-suggestion', (suggestion: string) => {
        setAiSuggestion(suggestion);
        setTimeout(() => setAiSuggestion(null), 5000);
      });
    }
    
    return () => {
      if (socket) {
        socket.off('new-message');
        socket.off('ai-suggestion');
      }
    };
  }, [user, socket, currentConversation]);

  useEffect(() => {
    if (userId && user && conversations.length > 0) {
      const targetUserId = parseInt(userId);
      let conv = conversations.find(c => c.participants.includes(targetUserId));
      
      if (!conv) {
        createConversation(targetUserId);
      } else {
        setCurrentConversation(conv);
        setMessages(conv.messages || []);
        if (socket) {
          socket.emit('join-chat', conv.id);
        }
      }
      
      // Fetch user info
      fetchUserInfo(targetUserId);
    }
  }, [userId, conversations, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversations = async () => {
    try {
      const response = await axios.get(`/api/conversations/${user?.id}`);
      setConversations(response.data);
    } catch (error) {
      console.error('获取对话列表失败:', error);
    }
  };

  const fetchUserInfo = async (targetUserId: number) => {
    try {
      // In a real app, you would have an endpoint to get user by ID
      // For demo, we'll simulate
      const response = await axios.get(`/api/matches/${user?.id}`);
      const matchedUser = response.data.find((m: any) => m.user.id === targetUserId);
      if (matchedUser) {
        setSelectedUser(matchedUser.user);
      }
    } catch (error) {
      console.error('获取用户信息失败:', error);
    }
  };

  const createConversation = async (participant2: number) => {
    try {
      const response = await axios.post('/api/conversations', {
        participant1: user?.id,
        participant2: participant2
      });
      setConversations(prev => [...prev, response.data]);
      setCurrentConversation(response.data);
      setMessages([]);
      if (socket) {
        socket.emit('join-chat', response.data.id);
      }
    } catch (error) {
      console.error('创建对话失败:', error);
    }
  };

  const sendMessage = () => {
    if (!newMessage.trim() || !currentConversation || !socket) return;
    
    const messageData = {
      conversationId: currentConversation.id,
      senderId: user!.id,
      content: newMessage
    };
    
    socket.emit('send-message', messageData);
    setNewMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
      {/* 导航栏 */}
      <nav className="bg-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigate('/dashboard')}>
              <Heart className="w-8 h-8 text-pink-500" fill="currentColor" />
              <span className="text-xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">
                AI婚恋
              </span>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="text-gray-600 hover:text-pink-500 transition-colors"
              >
                <Sparkles className="w-6 h-6" />
              </button>
              <button
                onClick={() => navigate('/match')}
                className="text-gray-600 hover:text-pink-500 transition-colors"
              >
                <Users className="w-6 h-6" />
              </button>
              <button
                onClick={() => navigate('/chat')}
                className="text-pink-500 transition-colors"
              >
                <MessageCircle className="w-6 h-6" />
              </button>
              <button
                onClick={() => navigate('/profile')}
                className="text-gray-600 hover:text-pink-500 transition-colors"
              >
                <User className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="flex h-[600px]">
            {/* 对话列表 */}
            <div className="w-80 border-r border-gray-200">
              <div className="p-4 bg-gradient-to-r from-pink-500 to-purple-500 text-white">
                <h2 className="font-semibold">我的对话</h2>
              </div>
              <div className="overflow-y-auto h-[calc(600px-57px)]">
                {conversations.map(conv => {
                  const otherParticipantId = conv.participants.find(id => id !== user.id);
                  return (
                    <div
                      key={conv.id}
                      onClick={() => {
                        setCurrentConversation(conv);
                        setMessages(conv.messages || []);
                        if (socket) {
                          socket.emit('join-chat', conv.id);
                        }
                      }}
                      className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                        currentConversation?.id === conv.id ? 'bg-pink-50' : ''
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full flex items-center justify-center">
                          <User className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">
                            用户 {otherParticipantId}
                          </p>
                          <p className="text-sm text-gray-500 truncate">
                            {conv.messages?.[conv.messages.length - 1]?.content || '暂无消息'}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            {/* 聊天区域 */}
            <div className="flex-1 flex flex-col">
              {selectedUser ? (
                <>
                  <div className="p-4 border-b border-gray-200 bg-white">
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => navigate('/match')}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        <ArrowLeft className="w-5 h-5" />
                      </button>
                      <div className="w-10 h-10 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">{selectedUser.profile.name}</h3>
                        <p className="text-sm text-gray-500">{selectedUser.profile.age}岁 · {selectedUser.profile.occupation}</p>
                      </div>
                    </div>
                  </div>
                  
                  {/* 消息列表 */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.senderId === user.id ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[70%] rounded-lg p-3 ${
                            message.senderId === user.id
                              ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          <p>{message.content}</p>
                          <p className={`text-xs mt-1 ${
                            message.senderId === user.id ? 'text-pink-100' : 'text-gray-500'
                          }`}>
                            {new Date(message.timestamp).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                  
                  {/* AI建议 */}
                  {aiSuggestion && (
                    <div className="mx-4 mb-2 p-2 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
                      {aiSuggestion}
                    </div>
                  )}
                  
                  {/* 输入区域 */}
                  <div className="p-4 border-t border-gray-200 bg-white">
                    <div className="flex space-x-2">
                      <textarea
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="输入消息... (Enter发送)"
                        rows={2}
                        className="flex-1 border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none"
                      />
                      <button
                        onClick={sendMessage}
                        disabled={!newMessage.trim()}
                        className="btn-primary px-6 disabled:opacity-50"
                      >
                        <Send className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">选择一个对话开始聊天吧！</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import { Users } from 'lucide-react';
export default Chat;