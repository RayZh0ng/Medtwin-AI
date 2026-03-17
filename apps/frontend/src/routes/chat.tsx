import * as React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Layout } from '@/components/layout';
import { Card, CardContent, Button, Textarea, Loading } from '@/components/ui';
import { MessageCircle, Send, User, Bot, Trash2 } from 'lucide-react';
import type { ChatMessage } from '@/types';

const mockMessages: ChatMessage[] = [
  {
    id: 1,
    user_id: 1,
    question: '如何降低血糖水平？',
    answer:
      '降低血糖水平可以从以下几个方面入手：\n\n1. **饮食控制**：减少高糖、高脂肪食物的摄入，增加蔬菜、水果和全谷物的摄入\n\n2. **规律运动**：每周进行至少150分钟的中等强度有氧运动\n\n3. **控制体重**：保持健康的体重指数（BMI）\n\n4. **规律作息**：保证充足的睡眠，减少熬夜\n\n5. **定期监测**：定期检测血糖水平，及时发现问题\n\n如果血糖持续偏高，建议咨询医生进行专业治疗。',
    created_at: '2024-01-19',
  },
  {
    id: 2,
    user_id: 1,
    question: '如何改善睡眠质量？',
    answer:
      '改善睡眠质量的方法包括：\n\n1. **规律作息**：每天固定时间睡觉和起床\n\n2. **睡前放松**：避免睡前使用电子设备，可以进行冥想或阅读\n\n3. **环境优化**：保持卧室安静、黑暗、温度适宜\n\n4. **饮食注意**：避免睡前咖啡因和大量进食\n\n5. **适度运动**：白天进行适量运动，但避免睡前剧烈运动\n\n如果长期存在睡眠问题，建议咨询专业医生。',
    created_at: '2024-01-18',
  },
];

export const ChatPage = () => {
  const [messages, setMessages] = React.useState<ChatMessage[]>(mockMessages);
  const [input, setInput] = React.useState('');
  const [sending, setSending] = React.useState(false);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || sending) return;
    setSending(true);
    const userQuestion = input;
    setInput('');

    // 模拟AI回复
    setTimeout(() => {
      const reply: ChatMessage = {
        id: messages.length + 2,
        user_id: 1,
        question: userQuestion,
        answer:
          '感谢您的提问。根据您的问题，我建议您咨询专业医生以获得更准确的建议。同时，保持健康的生活方式和定期体检对预防疾病非常重要。',
        created_at: new Date().toISOString().split('T')[0],
      };
      setMessages([...messages, reply]);
      setSending(false);
    }, 1500);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClear = () => {
    setMessages([]);
  };

  return (
    <Layout>
      <div className="h-[calc(100vh-8rem)] flex flex-col">
        {/* 页面标题 */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">AI健康助手</h1>
            <p className="text-slate-500 dark:text-slate-400">随时为您解答健康问题</p>
          </div>
          <Button variant="outline" size="sm" onClick={handleClear}>
            <Trash2 className="w-4 h-4 mr-2" />
            清空对话
          </Button>
        </div>

        {/* 聊天区域 */}
        <Card className="flex-1 flex flex-col overflow-hidden">
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center mb-4">
                  <Bot className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  你好，我是MedTwin AI健康助手
                </h3>
                <p className="text-slate-500 dark:text-slate-400 max-w-md">
                  我可以帮你解答健康相关的问题，包括疾病预防、饮食建议、运动指导等。有什么健康问题想问我吗？
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className="space-y-4">
                  {/* 用户问题 */}
                  <div className="flex gap-3">
                    <div className="w-8 h-8 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                    </div>
                    <div className="flex-1">
                      <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-3">
                        <p className="text-sm text-slate-900 dark:text-white">{msg.question}</p>
                      </div>
                    </div>
                  </div>
                  {/* AI回复 */}
                  <div className="flex gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-3">
                        <p className="text-sm text-slate-900 dark:text-white whitespace-pre-line">
                          {msg.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
            {sending && (
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="flex items-center">
                  <Loading />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </CardContent>

          {/* 输入区域 */}
          <div className="border-t border-slate-200 dark:border-slate-700 p-4">
            <div className="flex gap-3">
              <Textarea
                placeholder="请输入您的健康问题..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="min-h-[60px] max-h-[200px] resize-none"
              />
              <Button onClick={handleSend} disabled={!input.trim() || sending} className="self-end">
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export const Route = createFileRoute('/chat')({
  component: ChatPage,
});

export default ChatPage;
