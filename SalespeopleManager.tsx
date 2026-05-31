'use client';

import { useAuth } from '@/components/AuthProvider';
import Dashboard from '@/components/Dashboard';
import { Store, LogIn, QrCode, TrendingUp, Star, ArrowRight } from 'lucide-react';

export default function Home() {
  const { user, loading, signIn } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (user) {
    return <Dashboard />;
  }

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-indigo-100 selection:text-indigo-900">
      {/* Navigation */}
      <nav className="flex items-center justify-between p-6 lg:px-8 max-w-7xl mx-auto border-b border-gray-100">
        <div className="flex items-center gap-x-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-md transform -rotate-6">
            <Store className="w-5 h-5 text-white transform rotate-6" />
          </div>
          <span className="text-xl font-bold tracking-tight text-gray-900">Fleek</span>
        </div>
      </nav>

      <main>
        {/* Hero Section */}
        <div className="relative isolate pt-14">
          <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
            <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" style={{ clipPath: 'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)' }}></div>
          </div>
          
          <div className="py-24 sm:py-32 lg:pb-40">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
              <div className="mx-auto max-w-2xl text-center">
                <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
                  Eleve o atendimento da sua loja com o <span className="text-indigo-600">Fleek</span>
                </h1>
                <p className="mt-6 text-lg leading-8 text-gray-600">
                  Descubra quem são seus melhores vendedores através de avaliações reais dos seus clientes. Um QR Code na sua loja é tudo o que você precisa.
                </p>
                <div className="mt-10 flex justify-center">
                  <button
                    onClick={signIn}
                    className="rounded-full bg-indigo-600 px-8 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-all flex items-center gap-2"
                  >
                    Começar Agora
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="bg-gray-50 py-24 sm:py-32">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mx-auto max-w-2xl lg:text-center">
              <h2 className="text-base font-semibold leading-7 text-indigo-600">Feedback em Tempo Real</h2>
              <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                Tudo o que você precisa para gerenciar sua equipe
              </p>
              <p className="mt-6 text-lg leading-8 text-gray-600">
                O Fleek simplifica a coleta de avaliações e transforma dados em insights acionáveis para o seu negócio.
              </p>
            </div>
            <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
              <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
                <div className="flex flex-col bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                  <dt className="flex items-center gap-x-3 text-lg font-semibold leading-7 text-gray-900">
                    <div className="h-12 w-12 flex items-center justify-center rounded-xl bg-indigo-100">
                      <QrCode className="h-6 w-6 text-indigo-600" aria-hidden="true" />
                    </div>
                    QR Code Único
                  </dt>
                  <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-gray-600">
                    <p className="flex-auto">
                      Imprima um QR Code exclusivo para sua loja. Seus clientes escaneiam e avaliam o atendimento em segundos, sem precisar baixar nenhum app.
                    </p>
                  </dd>
                </div>
                <div className="flex flex-col bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                  <dt className="flex items-center gap-x-3 text-lg font-semibold leading-7 text-gray-900">
                    <div className="h-12 w-12 flex items-center justify-center rounded-xl bg-yellow-100">
                      <Star className="h-6 w-6 text-yellow-600" aria-hidden="true" />
                    </div>
                    Avaliações Detalhadas
                  </dt>
                  <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-gray-600">
                    <p className="flex-auto">
                      Vá além das 5 estrelas. Descubra como seus clientes avaliam a simpatia, agilidade e o conhecimento dos seus vendedores.
                    </p>
                  </dd>
                </div>
                <div className="flex flex-col bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                  <dt className="flex items-center gap-x-3 text-lg font-semibold leading-7 text-gray-900">
                    <div className="h-12 w-12 flex items-center justify-center rounded-xl bg-green-100">
                      <TrendingUp className="h-6 w-6 text-green-600" aria-hidden="true" />
                    </div>
                    Ranking e Dashboard
                  </dt>
                  <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-gray-600">
                    <p className="flex-auto">
                      Acompanhe o desempenho da sua equipe em tempo real. Identifique seus melhores talentos e oportunidades de treinamento.
                    </p>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 py-12">
        <div className="mx-auto max-w-7xl px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center gap-x-2 mb-4 md:mb-0">
            <Store className="w-5 h-5 text-indigo-600" />
            <span className="text-lg font-bold text-gray-900">Fleek</span>
          </div>
          <p className="text-sm text-gray-500">
            &copy; {new Date().getFullYear()} Fleek. Todos os direitos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}
