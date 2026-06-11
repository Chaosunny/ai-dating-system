import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Heart, MessageCircle, User, Sparkles, Users, TrendingUp } from 'lucide-react';
import axios from 'axios';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [stats, setStats] = useState({ matches: 0, messages: 0, views: 0 });

  useEffect(() => {
    if (user) {
      fetchRecommendations();
    }
  }, [user]);

  const fetchRecommendations = async () => {
    try {
      const response = await axios.get(`/api/recommendations/${user?.id}`);
      setRecommendations(response.data);
    } catch (error) {
      console.error('获取推荐失败:', error);
    }
  };

  const handleMatch = (matchedUser: any) => {
    navigate(`/chat/${matchedUser.user.id}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
      {/* 导航栏 */}
      <nav className="bg-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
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
              <button
                onClick={logout}
                className="text-gray-600 hover:text-red-500 transition-colors"
              >
                退出
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 欢迎信息 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            你好，{user?.profile.name || user?.username}！👋
          </h1>
          <p className="text-gray-600 mt-2">今天AI为你找到了 {recommendations.length} 个匹配对象</p>
        </div>

        {/* AI推荐 */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-yellow-500" />
              AI智能推荐
            </h2>
            <button
              onClick={() => navigate('/match')}
              className="text-pink-500 hover:text-pink-600"
            >
              查看更多 →
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendations.map((rec, index) => (
              <div key={index} className="card hover:transform hover:scale-105 transition-all">
                <div className="relative">
                  <div className="w-full h-48 bg-gradient-to-r from-pink-400 to-purple-400 rounded-lg flex items-center justify-center">
                    <User className="w-16 h-16 text-white opacity-50" />
                  </div>
                  <div className="absolute top-2 right-2 bg-white rounded-full px-3 py-1 text-sm font-semibold text-pink-500">
                    {Math.round(rec.matchScore * 100)}% 匹配
                  </div>
                </div>
                
                <div className="mt-4">
                  <h3 className="text-xl font-semibold">{rec.user.profile.name}</h3>
                  <p className="text-gray-600 text-sm">{rec.user.profile.age}岁 · {rec.user.profile.occupation}</p>
                  <p className="text-gray-500 text-sm mt-2 line-clamp-2">{rec.user.profile.bio}</p>
                  
                  <div className="mt-3 flex flex-wrap gap-1">
                    {rec.user.profile.interests?.slice(0, 3).map((interest: string, i: number) => (
                      <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                        {interest}
                      </span>
                    ))}
                  </div>
                  
                  <div className="mt-4 bg-purple-50 rounded-lg p-3">
                    <p className="text-sm text-purple-600">🤖 AI分析：{rec.aiReason}</p>
                  </div>
                  
                  <button
                    onClick={() => handleMatch(rec.user)}
                    className="mt-4 w-full btn-primary"
                  >
                    开始聊天
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          {recommendations.length === 0 && (
            <div className="text-center py-12">
              <Users className="w-24 h-24 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">暂无推荐，先去完善个人信息吧！</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;