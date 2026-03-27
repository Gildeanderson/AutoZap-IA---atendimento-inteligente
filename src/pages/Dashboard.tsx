import React, { useMemo } from 'react';
import { MessageSquare, Users, Zap, TrendingUp, Clock, ArrowUpRight, Bot, User, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'motion/react';

const DATA = [
  { name: '08h', messages: 12 },
  { name: '10h', messages: 45 },
  { name: '12h', messages: 32 },
  { name: '14h', messages: 67 },
  { name: '16h', messages: 89 },
  { name: '18h', messages: 54 },
  { name: '20h', messages: 23 },
];

const RECENT_ACTIVITY = [
  { id: 1, type: 'bot', text: 'Respondeu a +55 11 99999-8888', time: '2 min atrás', status: 'Sucesso' },
  { id: 2, type: 'user', text: 'Novo cliente cadastrado: Maria Silva', time: '15 min atrás', status: 'Novo' },
  { id: 3, type: 'bot', text: 'Respondeu a +55 21 98888-7777', time: '1h atrás', status: 'Sucesso' },
];

const STATS = [
  { label: 'Mensagens Recebidas', value: '1,284', icon: MessageSquare, color: 'bg-blue-500', trend: '+12%' },
  { label: 'Clientes Atendidos', value: '452', icon: Users, color: 'bg-emerald-500', trend: '+5%' },
  { label: 'Taxa de Resposta IA', value: '98.2%', icon: Zap, color: 'bg-amber-500', trend: 'Estável' },
  { label: 'Tempo Médio', value: '1.2s', icon: Clock, color: 'bg-purple-500', trend: '-0.4s' },
];

interface DashboardProps {
  isDemo?: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({ isDemo = false }) => {
  const currentStats = useMemo(() => {
    if (isDemo) return STATS;
    return STATS.map(s => ({ ...s, value: '0', trend: '0%' }));
  }, [isDemo]);

  const currentActivity = isDemo ? RECENT_ACTIVITY : [];
  const currentChartData = isDemo ? DATA : DATA.map(d => ({ ...d, messages: 0 }));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-zinc-900">Dashboard</h2>
          <p className="text-zinc-500">
            {isDemo ? 'Visão geral do seu atendimento inteligente (DEMO)' : 'Visão geral do seu atendimento inteligente'}
          </p>
        </div>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border ${
          isDemo ? 'bg-amber-50 text-amber-700 border-amber-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'
        }`}>
          <div className={`w-2 h-2 rounded-full ${isDemo ? 'bg-amber-500' : 'bg-emerald-500'}`} />
          {isDemo ? 'Modo Demonstração' : 'Bot Ativo e Operando'}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {currentStats.map((stat, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={stat.label} 
            className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm hover:shadow-md transition-all group"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-2xl ${stat.color} text-white shadow-lg shadow-zinc-200 group-hover:scale-110 transition-transform`}>
                <stat.icon size={24} />
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-lg ${stat.trend.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-zinc-50 text-zinc-500'}`}>
                {stat.trend}
              </span>
            </div>
            <p className="text-sm font-medium text-zinc-500">{stat.label}</p>
            <h4 className="text-2xl font-bold text-zinc-900 mt-1">{stat.value}</h4>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart Card */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-bold text-zinc-800 flex items-center gap-2">
              <TrendingUp size={20} className="text-emerald-500" />
              Volume de Mensagens (Hoje)
            </h3>
            <select className="text-xs bg-zinc-50 border-none rounded-lg px-3 py-2 font-medium focus:ring-0">
              <option>Últimas 24 horas</option>
              <option>Últimos 7 dias</option>
            </select>
          </div>
          <div className="h-[300px] w-full overflow-hidden flex items-center justify-center bg-zinc-50 rounded-2xl">
            {isDemo ? (
              <AreaChart width={700} height={300} data={currentChartData}>
                <defs>
                  <linearGradient id="colorMsg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#71717a'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#71717a'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="messages" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorMsg)" />
              </AreaChart>
            ) : (
              <div className="text-center">
                <Activity size={48} className="text-zinc-200 mx-auto mb-4" />
                <p className="text-zinc-400 font-medium">Nenhuma mensagem registrada hoje</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm">
          <h3 className="font-bold text-zinc-800 mb-6 flex items-center gap-2">
            <ArrowUpRight size={20} className="text-emerald-500" />
            Atividade Recente
          </h3>
          <div className="space-y-6">
            {currentActivity.length > 0 ? (
              currentActivity.map((activity) => (
                <div key={activity.id} className="flex gap-4 items-start">
                  <div className={`p-2 rounded-xl shrink-0 ${activity.type === 'bot' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>
                    {activity.type === 'bot' ? <Bot size={18} /> : <User size={18} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-zinc-800 font-medium leading-tight">{activity.text}</p>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-[10px] text-zinc-400 font-medium uppercase tracking-wider">{activity.time}</span>
                      <span className="text-[10px] font-bold text-emerald-600">{activity.status}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center">
                <Bot size={32} className="text-zinc-200 mx-auto mb-3" />
                <p className="text-xs text-zinc-400">Nenhuma atividade recente</p>
              </div>
            )}
          </div>
          <button className="w-full mt-8 py-3 text-sm font-bold text-zinc-500 bg-zinc-50 rounded-2xl hover:bg-zinc-100 transition-all">
            Ver Log Completo
          </button>
        </div>
      </div>
    </div>
  );
};

