import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:3000",
    credentials: true
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// 模拟数据库
const users: any[] = [];
const conversations: any[] = [];
const messages: any[] = [];

// 路由
app.post('/api/register', (req, res) => {
  const { username, password, profile } = req.body;
  
  const existingUser = users.find(u => u.username === username);
  if (existingUser) {
    return res.status(400).json({ error: '用户名已存在' });
  }
  
  const user = {
    id: users.length + 1,
    username,
    password,
    profile: {
      name: profile.name,
      age: profile.age,
      gender: profile.gender,
      bio: profile.bio,
      interests: profile.interests,
      occupation: profile.occupation,
      location: profile.location
    },
    createdAt: new Date()
  };
  
  users.push(user);
  res.json({ message: '注册成功', userId: user.id });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  
  if (user) {
    res.json({ message: '登录成功', user: { id: user.id, username: user.username, profile: user.profile } });
  } else {
    res.status(401).json({ error: '用户名或密码错误' });
  }
});

// AI匹配算法
function calculateCompatibility(user1: any, user2: any): number {
  if (user1.id === user2.id) return 0;
  
  let score = 0;
  const maxScore = 4;
  
  // 年龄匹配 (相同或相近年龄)
  const ageDiff = Math.abs(user1.profile.age - user2.profile.age);
  if (ageDiff <= 3) score += 1;
  else if (ageDiff <= 6) score += 0.5;
  
  // 兴趣匹配
  const commonInterests = user1.profile.interests.filter((i: string) => 
    user2.profile.interests.includes(i)
  );
  score += (commonInterests.length / Math.max(user1.profile.interests.length, user2.profile.interests.length));
  
  // 职业匹配
  if (user1.profile.occupation === user2.profile.occupation) {
    score += 1;
  }
  
  // 地理位置 (简单模拟)
  if (user1.profile.location === user2.profile.location) {
    score += 1;
  }
  
  return score / maxScore;
}

app.get('/api/matches/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ error: '用户不存在' });
  }
  
  const matches = users
    .filter(u => u.id !== userId)
    .map(u => ({
      user: u,
      compatibility: calculateCompatibility(user, u)
    }))
    .filter(m => m.compatibility > 0.3)
    .sort((a, b) => b.compatibility - a.compatibility)
    .slice(0, 10);
  
  res.json(matches);
});

// AI推荐算法
app.get('/api/recommendations/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ error: '用户不存在' });
  }
  
  // 基于用户兴趣的推荐
  const recommendations = users
    .filter(u => u.id !== userId)
    .map(u => ({
      user: u,
      matchScore: calculateCompatibility(user, u),
      aiReason: generateAIRecommendation(user, u)
    }))
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 5);
  
  res.json(recommendations);
});

function generateAIRecommendation(user1: any, user2: any): string {
  const commonInterests = user1.profile.interests.filter((i: string) => 
    user2.profile.interests.includes(i)
  );
  
  if (commonInterests.length > 0) {
    return `基于你们的共同兴趣 ${commonInterests.join('、')}，AI系统认为你们很匹配！`;
  } else if (Math.abs(user1.profile.age - user2.profile.age) <= 3) {
    return `你们年龄相近，AI分析认为你们可能有共同的生活经历和话题。`;
  } else {
    return `根据性格和价值观分析，AI认为你们有互补的特质，可能擦出火花！`;
  }
}

// 聊天功能
app.post('/api/conversations', (req, res) => {
  const { participant1, participant2 } = req.body;
  
  let conversation = conversations.find(c => 
    (c.participants.includes(participant1) && c.participants.includes(participant2))
  );
  
  if (!conversation) {
    conversation = {
      id: conversations.length + 1,
      participants: [participant1, participant2],
      createdAt: new Date(),
      messages: []
    };
    conversations.push(conversation);
  }
  
  res.json(conversation);
});

app.get('/api/conversations/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  const userConversations = conversations.filter(c => 
    c.participants.includes(userId)
  );
  
  res.json(userConversations);
});

app.get('/api/messages/:conversationId', (req, res) => {
  const conversationId = parseInt(req.params.conversationId);
  const conversation = conversations.find(c => c.id === conversationId);
  
  if (conversation) {
    res.json(conversation.messages || []);
  } else {
    res.json([]);
  }
});

// AI聊天助手
app.post('/api/ai-chat', (req, res) => {
  const { message, context } = req.body;
  
  // 简单的AI响应逻辑
  let reply = '';
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('你好') || lowerMessage.includes('嗨')) {
    reply = '你好！我是你的AI婚恋助手，有什么可以帮助你的吗？😊';
  } else if (lowerMessage.includes('约会')) {
    reply = '关于约会，我建议选择双方都感兴趣的活动。根据你们的共同兴趣，我可以推荐一些地点哦！';
  } else if (lowerMessage.includes('聊天') || lowerMessage.includes('话题')) {
    reply = '聊天话题可以包括：兴趣爱好、旅行经历、美食推荐、电影音乐等。你们有什么共同的兴趣吗？';
  } else if (lowerMessage.includes('性格')) {
    reply = '了解对方的性格很重要！可以多问问对方喜欢什么、不喜欢什么，以及对待事情的态度。';
  } else if (lowerMessage.includes('谢谢')) {
    reply = '不客气！祝你在婚恋平台上找到真爱！💕';
  } else if (lowerMessage.includes('匹配')) {
    reply = 'AI匹配系统会根据你们的兴趣、年龄、职业等多个维度计算兼容度，推荐最合适的人选。';
  } else {
    reply = '谢谢你的分享！这是一个很好的话题。你想了解更多关于婚恋的建议吗？我可以帮你分析分析。';
  }
  
  // 保存AI对话历史
  const aiConversation = {
    id: Date.now(),
    userMessage: message,
    aiReply: reply,
    timestamp: new Date()
  };
  
  res.json({ reply, timestamp: new Date() });
});

// Socket.io 实时聊天
io.on('connection', (socket) => {
  console.log('用户连接:', socket.id);
  
  socket.on('join-chat', (conversationId: number) => {
    socket.join(`chat-${conversationId}`);
    console.log(`用户加入聊天室 chat-${conversationId}`);
  });
  
  socket.on('send-message', (data: { conversationId: number, senderId: number, content: string }) => {
    const message = {
      id: Date.now(),
      senderId: data.senderId,
      content: data.content,
      timestamp: new Date(),
      read: false
    };
    
    const conversation = conversations.find(c => c.id === data.conversationId);
    if (conversation) {
      if (!conversation.messages) conversation.messages = [];
      conversation.messages.push(message);
      
      io.to(`chat-${data.conversationId}`).emit('new-message', message);
      
      // 模拟AI聊天建议
      if (data.content.includes('?') || data.content.includes('？')) {
        setTimeout(() => {
          const aiSuggestion = generateAIChatSuggestion(data.content);
          if (aiSuggestion) {
            io.to(`chat-${data.conversationId}`).emit('ai-suggestion', aiSuggestion);
          }
        }, 1000);
      }
    }
  });
  
  socket.on('disconnect', () => {
    console.log('用户断开连接:', socket.id);
  });
});

function generateAIChatSuggestion(message: string): string {
  if (message.includes('喜欢')) {
    return '💡 AI建议：可以分享一些自己的兴趣爱好，或者邀请对方一起参加相关活动！';
  } else if (message.includes('工作')) {
    return '💡 AI建议：聊聊工作可以了解对方的职业规划和价值观，但不要太多负能量哦！';
  } else {
    return '💡 AI建议：多问一些开放性问题，比如"你觉得呢？"或"你是怎么看待这个的？"';
  }
}

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});