'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { db } from '@/firebase';
import { doc, getDoc, collection, query, where, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { Star, Store, CheckCircle2 } from 'lucide-react';

function StarRating({ label, rating, setRating }: { label: string, rating: number, setRating: (r: number) => void }) {
  const [hoveredRating, setHoveredRating] = useState(0);
  
  return (
    <div className="flex flex-col items-center">
      <label className="block text-sm font-medium text-gray-700 mb-2 text-center">
        {label}
      </label>
      <div className="flex justify-center space-x-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            onMouseEnter={() => setHoveredRating(star)}
            onMouseLeave={() => setHoveredRating(0)}
            className="p-1 focus:outline-none transition-transform hover:scale-110"
          >
            <Star
              className={`w-8 h-8 ${
                star <= (hoveredRating || rating)
                  ? 'text-yellow-400 fill-current'
                  : 'text-gray-300'
              } transition-colors`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ReviewPage() {
  const params = useParams();
  const storeId = params.storeId as string;
  
  const [store, setStore] = useState<any>(null);
  const [salespeople, setSalespeople] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [selectedSalesperson, setSelectedSalesperson] = useState('');
  const [rating, setRating] = useState(0);
  const [friendliness, setFriendliness] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [knowledge, setKnowledge] = useState(0);
  const [problemSolving, setProblemSolving] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const fetchStoreData = async () => {
      if (!storeId) return;
      
      try {
        const storeDoc = await getDoc(doc(db, 'stores', storeId));
        if (!storeDoc.exists()) {
          setError('Loja não encontrada.');
          setLoading(false);
          return;
        }
        setStore({ id: storeDoc.id, ...storeDoc.data() });

        const q = query(collection(db, 'salespeople'), where('storeId', '==', storeId), where('active', '==', true));
        const spDocs = await getDocs(q);
        setSalespeople(spDocs.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error(err);
        setError('Erro ao carregar dados da loja.');
      } finally {
        setLoading(false);
      }
    };

    fetchStoreData();
  }, [storeId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSalesperson || rating === 0 || friendliness === 0 || speed === 0 || knowledge === 0 || problemSolving === 0) return;

    try {
      setSubmitting(true);
      await addDoc(collection(db, 'reviews'), {
        storeId,
        salespersonId: selectedSalesperson,
        rating,
        friendliness,
        speed,
        knowledge,
        problemSolving,
        comment: comment.trim(),
        createdAt: serverTimestamp()
      });
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      alert('Erro ao enviar avaliação. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white p-8 rounded-xl shadow-sm border border-red-100 text-center max-w-md w-full">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Store className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Ops!</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white p-8 rounded-xl shadow-sm border border-green-100 text-center max-w-md w-full">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Obrigado!</h2>
          <p className="text-gray-600">Sua avaliação foi enviada com sucesso e nos ajudará a melhorar nosso atendimento.</p>
        </div>
      </div>
    );
  }

  const isFormValid = selectedSalesperson && rating > 0 && friendliness > 0 && speed > 0 && knowledge > 0 && problemSolving > 0;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg transform -rotate-6 mb-6">
            <Store className="w-8 h-8 text-white transform rotate-6" />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900">
            {store?.name}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Avalie o atendimento que você recebeu hoje
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-8 bg-white p-8 rounded-xl shadow-sm border border-gray-100">
          <div>
            <label htmlFor="salesperson" className="block text-sm font-medium text-gray-700 mb-2">
              Quem atendeu você?
            </label>
            <select
              id="salesperson"
              value={selectedSalesperson}
              onChange={(e) => setSelectedSalesperson(e.target.value)}
              className="mt-1 block w-full pl-3 pr-10 py-3 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-lg border bg-gray-50"
              required
            >
              <option value="" disabled>Selecione o vendedor...</option>
              {salespeople.map(sp => (
                <option key={sp.id} value={sp.id}>{sp.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-6 pt-4 border-t border-gray-100">
            <StarRating label="Como você avalia a simpatia do vendedor?" rating={friendliness} setRating={setFriendliness} />
            <StarRating label="Como você avalia a agilidade no atendimento?" rating={speed} setRating={setSpeed} />
            <StarRating label="O vendedor demonstrou conhecimento sobre o produto?" rating={knowledge} setRating={setKnowledge} />
            <StarRating label="Como você avalia a proatividade e resolução do problema?" rating={problemSolving} setRating={setProblemSolving} />
            <div className="pt-4 border-t border-gray-100">
              <StarRating label="Qual sua avaliação geral da experiência?" rating={rating} setRating={setRating} />
            </div>
          </div>

          <div>
            <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-2">
              Comentário (opcional)
            </label>
            <textarea
              id="comment"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm bg-gray-50"
              placeholder="Conte-nos mais sobre sua experiência..."
            />
          </div>

          <button
            type="submit"
            disabled={!isFormValid || submitting}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? 'Enviando...' : 'Enviar Avaliação'}
          </button>
        </form>
      </div>
    </div>
  );
}
