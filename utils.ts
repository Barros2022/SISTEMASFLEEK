'use client';

import { useState, useEffect } from 'react';
import { useAuth } from './AuthProvider';
import { db } from '@/firebase';
import { collection, query, where, onSnapshot, orderBy, doc, updateDoc } from 'firebase/firestore';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Star, Users, TrendingUp, QrCode, LogOut, Settings, UserCheck } from 'lucide-react';
import SalespeopleManager from './SalespeopleManager';
import QRCodeDisplay from './QRCodeDisplay';
import SalespersonAnalytics from './SalespersonAnalytics';

export default function Dashboard() {
  const { user, storeId, logOut } = useAuth();
  const [reviews, setReviews] = useState<any[]>([]);
  const [salespeople, setSalespeople] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [storeName, setStoreName] = useState('');
  const [isUpdatingName, setIsUpdatingName] = useState(false);

  useEffect(() => {
    if (!storeId) return;

    const unsubStore = onSnapshot(doc(db, 'stores', storeId), (docSnap) => {
      if (docSnap.exists()) {
        setStoreName(docSnap.data().name || '');
      }
    });

    const qReviews = query(collection(db, 'reviews'), where('storeId', '==', storeId));
    const unsubReviews = onSnapshot(qReviews, (snap) => {
      const revs = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setReviews(revs);
    });

    const qSalespeople = query(collection(db, 'salespeople'), where('storeId', '==', storeId));
    const unsubSalespeople = onSnapshot(qSalespeople, (snap) => {
      const sp = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSalespeople(sp);
    });

    return () => {
      unsubStore();
      unsubReviews();
      unsubSalespeople();
    };
  }, [storeId]);

  const handleUpdateStoreName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeName.trim() || !storeId) return;
    try {
      setIsUpdatingName(true);
      await updateDoc(doc(db, 'stores', storeId), {
        name: storeName.trim()
      });
      alert('Nome da loja atualizado com sucesso!');
    } catch (error) {
      console.error('Erro ao atualizar nome:', error);
      alert('Erro ao atualizar o nome da loja.');
    } finally {
      setIsUpdatingName(false);
    }
  };

  const totalReviews = reviews.length;
  const averageRating = totalReviews > 0 
    ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / totalReviews).toFixed(1) 
    : '0.0';

  const averageFriendliness = totalReviews > 0 
    ? (reviews.reduce((acc, curr) => acc + (curr.friendliness || 0), 0) / totalReviews).toFixed(1) 
    : '0.0';
    
  const averageSpeed = totalReviews > 0 
    ? (reviews.reduce((acc, curr) => acc + (curr.speed || 0), 0) / totalReviews).toFixed(1) 
    : '0.0';
    
  const averageKnowledge = totalReviews > 0 
    ? (reviews.reduce((acc, curr) => acc + (curr.knowledge || 0), 0) / totalReviews).toFixed(1) 
    : '0.0';

  const averageProblemSolving = totalReviews > 0 
    ? (reviews.reduce((acc, curr) => acc + (curr.problemSolving || 0), 0) / totalReviews).toFixed(1) 
    : '0.0';

  const salespeopleStats = salespeople.map(sp => {
    const spReviews = reviews.filter(r => r.salespersonId === sp.id);
    const reviewCount = spReviews.length;
    
    const avg = reviewCount > 0 
      ? spReviews.reduce((acc, curr) => acc + curr.rating, 0) / reviewCount 
      : 0;
    const avgFriendliness = reviewCount > 0 
      ? spReviews.reduce((acc, curr) => acc + (curr.friendliness || 0), 0) / reviewCount 
      : 0;
    const avgSpeed = reviewCount > 0 
      ? spReviews.reduce((acc, curr) => acc + (curr.speed || 0), 0) / reviewCount 
      : 0;
    const avgKnowledge = reviewCount > 0 
      ? spReviews.reduce((acc, curr) => acc + (curr.knowledge || 0), 0) / reviewCount 
      : 0;
    const avgProblemSolving = reviewCount > 0 
      ? spReviews.reduce((acc, curr) => acc + (curr.problemSolving || 0), 0) / reviewCount 
      : 0;

    return {
      ...sp,
      reviewCount,
      averageRating: avg,
      averageFriendliness: avgFriendliness,
      averageSpeed: avgSpeed,
      averageKnowledge: avgKnowledge,
      averageProblemSolving: avgProblemSolving
    };
  }).sort((a, b) => b.averageRating - a.averageRating);

  const chartData = salespeopleStats.map(sp => ({
    name: sp.name,
    rating: Number(sp.averageRating.toFixed(1)),
    friendliness: Number(sp.averageFriendliness.toFixed(1)),
    speed: Number(sp.averageSpeed.toFixed(1)),
    knowledge: Number(sp.averageKnowledge.toFixed(1)),
    problemSolving: Number(sp.averageProblemSolving.toFixed(1)),
    reviews: sp.reviewCount
  }));

  // Calculate rating distribution for PieChart
  const ratingCounts = [0, 0, 0, 0, 0];
  reviews.forEach(r => {
    if (r.rating >= 1 && r.rating <= 5) {
      ratingCounts[r.rating - 1]++;
    }
  });
  const distributionData = [
    { name: '5 Estrelas', value: ratingCounts[4] },
    { name: '4 Estrelas', value: ratingCounts[3] },
    { name: '3 Estrelas', value: ratingCounts[2] },
    { name: '2 Estrelas', value: ratingCounts[1] },
    { name: '1 Estrela', value: ratingCounts[0] },
  ].filter(d => d.value > 0);

  const COLORS = ['#22c55e', '#84cc16', '#eab308', '#f97316', '#ef4444'];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-gray-200 flex flex-col shrink-0">
        <div className="p-4 md:p-6 border-b border-gray-200 flex justify-between items-center md:block">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-indigo-600">Fleek</h1>
            <p className="text-xs md:text-sm text-gray-500 mt-1 truncate">{user?.displayName}</p>
          </div>
          <button 
            onClick={logOut}
            className="md:hidden p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
        <nav className="flex flex-row md:flex-col overflow-x-auto md:overflow-visible gap-2 p-3 md:p-4 md:space-y-2 [&::-webkit-scrollbar]:hidden max-w-full">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`flex items-center space-x-2 md:space-x-3 px-4 py-2 md:py-3 rounded-lg transition-colors shrink-0 ${activeTab === 'overview' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <TrendingUp className="w-4 h-4 md:w-5 md:h-5" />
            <span className="font-medium text-sm md:text-base">Visão Geral</span>
          </button>
          <button 
            onClick={() => setActiveTab('team')}
            className={`flex items-center space-x-2 md:space-x-3 px-4 py-2 md:py-3 rounded-lg transition-colors shrink-0 ${activeTab === 'team' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <Users className="w-4 h-4 md:w-5 md:h-5" />
            <span className="font-medium text-sm md:text-base">Equipe (Ger.)</span>
          </button>
          <button 
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center space-x-2 md:space-x-3 px-4 py-2 md:py-3 rounded-lg transition-colors shrink-0 ${activeTab === 'analytics' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <UserCheck className="w-4 h-4 md:w-5 md:h-5" />
            <span className="font-medium text-sm md:text-base">Desempenho</span>
          </button>
          <button 
            onClick={() => setActiveTab('qrcode')}
            className={`flex items-center space-x-2 md:space-x-3 px-4 py-2 md:py-3 rounded-lg transition-colors shrink-0 ${activeTab === 'qrcode' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <QrCode className="w-4 h-4 md:w-5 md:h-5" />
            <span className="font-medium text-sm md:text-base">QR Code</span>
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`flex items-center space-x-2 md:space-x-3 px-4 py-2 md:py-3 rounded-lg transition-colors shrink-0 ${activeTab === 'settings' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <Settings className="w-4 h-4 md:w-5 md:h-5" />
            <span className="font-medium text-sm md:text-base">Configurações</span>
          </button>
        </nav>
        <div className="hidden md:block p-4 border-t border-gray-200 mt-auto">
          <button 
            onClick={logOut}
            className="w-full flex items-center space-x-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Sair</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Visão Geral</h2>
            
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Avaliação Média</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{averageRating}</p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                    <Star className="w-6 h-6 text-yellow-600" />
                  </div>
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Total de Avaliações</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{totalReviews}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Vendedores Ativos</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{salespeople.filter(s => s.active).length}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <Users className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed Metrics */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Métricas Detalhadas</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-500 mb-1">Simpatia</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl font-bold text-gray-900">{averageFriendliness}</span>
                    <Star className="w-5 h-5 text-yellow-500 fill-current" />
                  </div>
                </div>
                <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-500 mb-1">Agilidade</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl font-bold text-gray-900">{averageSpeed}</span>
                    <Star className="w-5 h-5 text-yellow-500 fill-current" />
                  </div>
                </div>
                <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-500 mb-1">Conhecimento</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl font-bold text-gray-900">{averageKnowledge}</span>
                    <Star className="w-5 h-5 text-yellow-500 fill-current" />
                  </div>
                </div>
                <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-500 mb-1 text-center">Resolução</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl font-bold text-gray-900">{averageProblemSolving}</span>
                    <Star className="w-5 h-5 text-yellow-500 fill-current" />
                  </div>
                </div>
              </div>
            </div>

            {/* Chart and Ranking */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Comparação de Habilidades por Vendedor</h3>
                <div className="flex-1 w-full overflow-x-auto pb-4">
                  <div className="h-[350px]" style={{ minWidth: `${Math.max(600, chartData.length * 90)}px` }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 13}} dy={10} />
                      <YAxis domain={[0, 5]} axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 13}} />
                      <Tooltip 
                        cursor={{fill: '#f9fafb'}}
                        contentStyle={{borderRadius: '12px', border: '1px solid #f3f4f6', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                      />
                      <Legend verticalAlign="top" wrapperStyle={{ paddingBottom: '20px' }} iconType="circle" />
                      <Bar dataKey="friendliness" fill="#10b981" radius={[4, 4, 0, 0]} name="Simpatia" barSize={14} />
                      <Bar dataKey="speed" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Agilidade" barSize={12} />
                      <Bar dataKey="knowledge" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Conhecimento" barSize={12} />
                      <Bar dataKey="problemSolving" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Resolução" barSize={12} />
                    </BarChart>
                  </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Distribuição de Notas</h3>
                {distributionData.length > 0 ? (
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="w-full flex justify-center items-center mt-6 mb-8">
                      <PieChart width={220} height={220}>
                        <Pie
                          data={distributionData}
                          cx="50%"
                          cy="50%"
                          innerRadius={65}
                          outerRadius={95}
                          paddingAngle={3}
                          dataKey="value"
                          stroke="none"
                        >
                          {distributionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{borderRadius: '12px', border: '1px solid #f3f4f6', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                          itemStyle={{fontWeight: 500}}
                        />
                      </PieChart>
                    </div>
                    <div className="space-y-2">
                      {distributionData.map((entry, index) => {
                        const percentage = ((entry.value / totalReviews) * 100).toFixed(0);
                        return (
                          <div key={entry.name} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors">
                            <div className="flex items-center">
                              <span className="w-3 h-3 rounded-full mr-3" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                              <span className="text-sm font-medium text-gray-700">{entry.name}</span>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-sm font-bold text-gray-900">{entry.value}</span>
                              <span className="text-xs text-gray-500 w-8 text-right">{percentage}%</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-6 text-gray-400">
                    <Star className="w-12 h-12 mb-3 text-gray-200" />
                    <p className="text-center font-medium">Sem dados suficientes.</p>
                    <p className="text-center text-sm">As avaliações aparecerão aqui.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Ranking */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Ranking (Top 5)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {salespeopleStats.slice(0, 5).map((sp, index) => (
                  <div key={sp.id} className="flex flex-col items-center p-4 bg-gray-50 rounded-xl border border-gray-100 relative overflow-hidden">
                    <div className={`absolute top-0 left-0 w-full h-1 ${
                      index === 0 ? 'bg-yellow-400' : 
                      index === 1 ? 'bg-gray-400' : 
                      index === 2 ? 'bg-orange-400' : 
                      'bg-indigo-400'
                    }`}></div>
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl mb-3 ${
                      index === 0 ? 'bg-yellow-100 text-yellow-700' : 
                      index === 1 ? 'bg-gray-200 text-gray-700' : 
                      index === 2 ? 'bg-orange-100 text-orange-700' : 
                      'bg-indigo-50 text-indigo-600'
                    }`}>
                      {index + 1}º
                    </div>
                    <p className="font-bold text-gray-900 text-center truncate w-full">{sp.name}</p>
                    <div className="flex items-center space-x-1 mt-2">
                      <Star className="w-5 h-5 text-yellow-500 fill-current" />
                      <span className="font-bold text-lg text-gray-900">{sp.averageRating.toFixed(1)}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{sp.reviewCount} avaliações</p>
                  </div>
                ))}
                {salespeopleStats.length === 0 && (
                  <p className="text-gray-500 text-center py-4 col-span-full">Nenhum vendedor cadastrado ainda.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'team' && (
          <SalespeopleManager salespeople={salespeople} storeId={storeId!} />
        )}

        {activeTab === 'analytics' && (
          <SalespersonAnalytics salespeople={salespeople} reviews={reviews} />
        )}

        {activeTab === 'qrcode' && (
          <QRCodeDisplay storeId={storeId!} />
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6 max-w-2xl">
            <h2 className="text-2xl font-bold text-gray-900">Configurações da Loja</h2>
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <form onSubmit={handleUpdateStoreName} className="space-y-4">
                <div>
                  <label htmlFor="storeName" className="block text-sm font-medium text-gray-700 mb-1">
                    Nome da Loja
                  </label>
                  <input
                    type="text"
                    id="storeName"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    placeholder="Ex: Minha Loja"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    Este é o nome que aparecerá para os clientes no formulário de avaliação.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={isUpdatingName || !storeName.trim()}
                  className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                >
                  {isUpdatingName ? 'Salvando...' : 'Salvar Alterações'}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
