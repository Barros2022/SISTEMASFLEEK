'use client';

import { QRCodeSVG } from 'qrcode.react';
import { Download, ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function QRCodeDisplay({ storeId }: { storeId: string }) {
  const [url, setUrl] = useState('');
  const [downloadError, setDownloadError] = useState(false);

  useEffect(() => {
    // Get the base URL of the current app
    const baseUrl = window.location.origin;
    setUrl(`${baseUrl}/store/${storeId}/review`);
  }, [storeId]);

  const handleDownload = () => {
    try {
      setDownloadError(false);
      const svg = document.getElementById('store-qrcode');
      if (!svg) return;
      
      const svgData = new XMLSerializer().serializeToString(svg);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);
        const pngFile = canvas.toDataURL('image/png');
        
        const downloadLink = document.createElement('a');
        downloadLink.download = `fleek-qrcode-${storeId}.png`;
        downloadLink.href = `${pngFile}`;
        downloadLink.click();
      };
      
      img.onerror = () => {
        setDownloadError(true);
      };

      img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
    } catch (e) {
      setDownloadError(true);
      console.error("Erro ao baixar QR Code", e);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-2xl font-bold text-gray-900">QR Code da Loja</h2>
      
      <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center text-center">
        <p className="text-gray-600 mb-8">
          Imprima este QR Code e coloque em sua loja. Seus clientes poderão escaneá-lo para avaliar o atendimento dos seus vendedores.
        </p>
        
        <div className="bg-white p-4 rounded-xl border-2 border-dashed border-gray-300 mb-8">
          {url && (
            <QRCodeSVG 
              id="store-qrcode"
              value={url} 
              size={256}
              level="H"
              includeMargin={true}
              fgColor="#4f46e5"
            />
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
          <button
            onClick={handleDownload}
            className="px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 flex items-center justify-center space-x-2 transition-colors"
          >
            <Download className="w-5 h-5" />
            <span>Baixar QR Code</span>
          </button>
          
          <Link
            href={`/store/${storeId}/review`}
            className="px-6 py-3 bg-white text-indigo-600 border border-indigo-200 font-medium rounded-lg hover:bg-indigo-50 flex items-center justify-center space-x-2 transition-colors"
          >
            <ExternalLink className="w-5 h-5" />
            <span>Abrir Formulário</span>
          </Link>
        </div>
        
        {downloadError && (
          <p className="text-red-500 text-sm mt-4 font-medium">
            O download foi bloqueado pelo navegador. Clique direto com o botão direito no QR Code acima e escolha "Salvar imagem como...".
          </p>
        )}
      </div>
    </div>
  );
}
