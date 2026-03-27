import React, { useState, useEffect } from 'react';
import { Save, Building2, Clock, MapPin, ListTree, HelpCircle, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface SettingsProps {
  user: any;
}

export const Settings: React.FC<SettingsProps> = ({ user }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState({
    name: '',
    description: '',
    hours: '',
    address: '',
    services: '',
    faq: '',
  });

  useEffect(() => {
    const fetchConfig = async () => {
      if (user.id === 'demo-user') {
        setConfig({
          name: 'Pizzaria do João (Demo)',
          description: 'A melhor pizza artesanal da região, com ingredientes selecionados e massa de fermentação lenta.',
          hours: 'Terça a Domingo, das 18h às 23h',
          address: 'Av. Principal, 456 - Bairro Novo',
          services: 'Pizzas Tradicionais, Pizzas Doces, Bebidas e Sobremesas.',
          faq: 'P: Entrega em domicílio?\nR: Sim, entregamos em um raio de 5km.\n\nP: Aceita cartão?\nR: Sim, aceitamos todas as bandeiras e Pix.',
        });
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('business_configs')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (data) {
        setConfig(data);
      }
      setLoading(false);
    };

    fetchConfig();
  }, [user.id]);

  const handleSave = async () => {
    setSaving(true);
    
    if (user.id === 'demo-user') {
      setTimeout(() => {
        alert('Modo Demo: Alterações simuladas com sucesso!');
        setSaving(false);
      }, 1000);
      return;
    }

    const { error } = await supabase
      .from('business_configs')
      .upsert({ 
        user_id: user.id,
        ...config,
        updated_at: new Date()
      });

    if (error) alert('Erro ao salvar: ' + error.message);
    else alert('Configurações salvas com sucesso!');
    setSaving(false);
  };

  const isSupabaseConfigured = 
    import.meta.env.VITE_SUPABASE_URL && 
    import.meta.env.VITE_SUPABASE_URL !== 'https://placeholder.supabase.co';

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="animate-spin text-emerald-600" size={32} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-8">
      {/* Database Connection Status */}
      <div className={`p-6 rounded-2xl border ${isSupabaseConfigured ? 'bg-emerald-50 border-emerald-100' : 'bg-amber-50 border-amber-100'}`}>
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-xl ${isSupabaseConfigured ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-white'}`}>
            <Building2 size={24} />
          </div>
          <div>
            <h3 className={`text-lg font-bold ${isSupabaseConfigured ? 'text-emerald-900' : 'text-amber-900'}`}>
              {isSupabaseConfigured ? 'Banco de Dados Conectado' : 'Conexão Pendente'}
            </h3>
            <p className={`text-sm mt-1 ${isSupabaseConfigured ? 'text-emerald-700' : 'text-amber-700'}`}>
              {isSupabaseConfigured 
                ? 'Seu aplicativo está conectado ao Supabase e pronto para salvar dados reais.' 
                : 'Para usar dados reais, você precisa adicionar suas chaves do Supabase nas configurações do editor.'}
            </p>
            {!isSupabaseConfigured && (
              <div className="mt-4 space-y-2">
                <p className="text-xs font-bold text-amber-800 uppercase tracking-wider">Como configurar:</p>
                <ol className="text-sm text-amber-800 list-decimal list-inside space-y-1">
                  <li>Clique no ícone de <strong>Engrenagem (Settings)</strong> na barra lateral esquerda do editor.</li>
                  <li>Vá em <strong>Environment Variables</strong>.</li>
                  <li>Adicione <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code>.</li>
                  <li>O aplicativo irá reiniciar automaticamente com a nova conexão.</li>
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-zinc-200 flex items-center justify-between">
          <h3 className="font-bold text-zinc-800">Configurações do Negócio</h3>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition-colors disabled:opacity-70"
          >
            {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
            Salvar Alterações
          </button>
        </div>
        
        <div className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-zinc-700 flex items-center gap-2">
                <Building2 size={16} /> Nome do Negócio
              </label>
              <input
                type="text"
                value={config.name}
                onChange={(e) => setConfig({ ...config, name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                placeholder="Ex: Pizzaria do João"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-semibold text-zinc-700 flex items-center gap-2">
                <Clock size={16} /> Horário de Funcionamento
              </label>
              <input
                type="text"
                value={config.hours}
                onChange={(e) => setConfig({ ...config, hours: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                placeholder="Ex: Seg a Sex, 08h às 18h"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-zinc-700 flex items-center gap-2">
              <MapPin size={16} /> Endereço Completo
            </label>
            <input
              type="text"
              value={config.address}
              onChange={(e) => setConfig({ ...config, address: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              placeholder="Rua Exemplo, 123..."
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-zinc-700 flex items-center gap-2">
              <ListTree size={16} /> Descrição do Negócio
            </label>
            <textarea
              rows={3}
              value={config.description}
              onChange={(e) => setConfig({ ...config, description: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              placeholder="Conte um pouco sobre o que seu negócio faz..."
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-zinc-700 flex items-center gap-2">
              <ListTree size={16} /> Cardápio ou Lista de Serviços
            </label>
            <textarea
              rows={4}
              value={config.services}
              onChange={(e) => setConfig({ ...config, services: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              placeholder="Ex: Pizza Calabresa - R$ 45,00..."
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-zinc-700 flex items-center gap-2">
              <HelpCircle size={16} /> Perguntas Frequentes (FAQ)
            </label>
            <textarea
              rows={4}
              value={config.faq}
              onChange={(e) => setConfig({ ...config, faq: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              placeholder="P: Pergunta?\nR: Resposta..."
            />
          </div>
        </div>
      </div>
    </div>
  );
};

