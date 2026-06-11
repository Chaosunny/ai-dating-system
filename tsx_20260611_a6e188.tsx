import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Heart, Filter, Star, TrendingUp, Sparkles } from 'lucide-react';
import axios from 'axios';

const Match: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [matches, setMatches] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchMatches();
    }
  }, [user]);

  const fetchMatches = async () => {
    try {
      const response = await axios.get(`/api/matches/${user?.id}`);
      setMatches(response.data);
    } catch (error) {
      console.error('获取匹配失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredMatches = matches.filter(match => {
    if (filter === 'high') return match.compatibility > 0.7;
    if (filter === 'medium') return match.compatibility > 0.5 && match.compatibility <= 0.7;
    if (filter === 'low') return match.compatibility <= 0.5;
    return true;
  });

  const getCompatibilityColor = (score: number) => {
    if (score > 0.7) return 'text-green-500';
    if (score > 0.5) return 'text-yellow-500';
    return 'text-red-500';
  };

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
                className="text-pink-500 transition-colors"
              >
                <Users className="w-6 h-6" />
              </button>
              <button
                onClick={() => navigate('/chat')}
                className="text-gray-600 hover:text-pink-500 transition-colors"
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">智能匹配</h1>
          
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-500" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-1 focus:ring-2 focus:ring-pink-500"
            >
              <option value="all">全部匹配</option>
              <option value="high">高匹配度 (&gt;70%)</option>
              <option value="medium">中匹配度 (50-70%)</option>
              <option value="low">低匹配度 (&lt;50%)</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMatches.map((match, index) => (
              <div key={index} className="card">
                <div className="relative">
                  <div className="w-full h-48 bg-gradient-to-r from-blue-400 to-purple-400 rounded-lg flex items-center justify-center">
                    <User className="w-16 h-16 text-white opacity-50" />
                  </div>
                  <div className="absolute top-2 right-2 bg-white rounded-full px-3 py-1 text-sm font-semibold">
                    <span className={getCompatibilityColor(match.compatibility)}>
                      {Math.round(match.compatibility * 100)}% 匹配
                    </span>
                  </div>
                </div>
                
                <div className="mt-4">
                  <h3 className="text-xl font-semibold">{match.user.profile.name}</h3>
                  <p className="text-gray-600 text-sm">{match.user.profile.age}岁 · {match.user.profile.occupation}</p>
                  <p className="text-gray-500 text-sm mt-2">{match.user.profile.location}</p>
                  
                  <div className="mt-3">
                    <p className="text-sm text-gray-700">{match.user.profile.bio}</p>
                  </div>
                  
                  <div className="mt-3 flex flex-wrap gap-1">
                    {match.user.profile.interests?.map((interest: string, i: number) => (
                      <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                        {interest}
                      </span>
                    ))}
                  </div>
                  
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => navigate(`/chat/${match.user.id}`)}
                      className="flex-1 btn-primary"
                    >
                      开始聊天
                    </button>
                    <button className="px-4 py-2 border border-pink-500 text-pink-500 rounded-full hover:bg-pink-50 transition-colors">
                      <Heart className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {!loading && filteredMatches.length === 0 && (
          <div className="text-center py-12">
            <Heart className="w-24 h-24 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">暂无匹配结果，试试调整筛选条件吧！</p>
          </div>
        )}
      </div>
    </div>
  );
};

import { MessageCircle, Users, User } from 'lucide-react';
export default Match;