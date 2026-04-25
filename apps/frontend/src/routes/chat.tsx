import * as React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Layout } from '@/components/layout';
import { Card, CardContent, Button, Textarea, Loading } from '@/components/ui';
import { MessageCircle, Send, User, Bot, Trash2 } from 'lucide-react';
import { chatHistoryApi } from '@/lib/api';
import type { ChatMessage } from '@/types';

interface ChatMessageUI {
  id: number;
  question: string;
  answer: string;
  created_at: string;
}

export const ChatPage = () => {
  const [messages, setMessages] = React.useState<ChatMessageUI[]>([]);
  const [input, setInput] = React.useState('');
  const [sending, setSending] = React.useState(false);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    loadHistory();
  }, []);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadHistory = async () => {
    try {
      const res = await chatHistoryApi.list({ limit: 20 });
      const records = (res.data.data ?? []).map((m: any) => ({
        id: m.id,
        question: m.question,
        answer: m.answer,
        created_at: m.created_at,
      }));
      setMessages(records.reverse());
    } catch { /* ignore */ }
  };

  const handleSend = async () => {
    if (!input.trim() || sending) return;
    setSending(true);
    const userQuestion = input;
    setInput('');

    try {
      const res = await chatHistoryApi.send(userQuestion);
      const reply = res.data;
      setMessages((prev) => [
        ...prev,
        {
          id: reply.id ?? Date.now(),
          question: reply.question ?? userQuestion,
          answer: reply.answer,
          created_at: reply.created_at ?? new Date().toISOString(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          question: userQuestion,
          answer: '抱歉，AI助手暂时无法回复，请稍后再试。',
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClear = async () => {
    try {
      await chatHistoryApi.deleteAll();
      setMessages([]);
    } catch { /* ignore */ }
  };

  return (
    <Layout>
      <div className="h-[calc(100vh-8rem)] flex flex-col">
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
                  <div className="flex gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-3">
                        <p className="text-sm text-slate-900 dark:text-white whitespace-pre-line">{msg.answer}</p>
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
                <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-3">
                  <Loading
                    size="sm"
                    inline={false}
                    label="AI 正在思考中"
                    subLabel="正在分析你的问题并组织答案"
                  />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </CardContent>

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
