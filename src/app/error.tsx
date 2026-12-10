'use client';

import Link from 'next/link';
import { useEffect } from 'react';

// Rede de segurança: se uma página quebrar (banco fora, falha de rede no servidor), o cabeçalho continua
// no ar e a pessoa tem como tentar de novo ou sair, em vez de ver a tela de erro crua do Next.
export default function Erro({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="miolo flex flex-col items-center gap-4 px-6 py-24 text-center">
      <span className="etiqueta text-laranja-claro">Algo deu errado</span>
      <h1 className="text-3xl font-semibold">Não conseguimos carregar esta página</h1>
      <p className="max-w-md text-areia">
        Foi um problema do nosso lado, não do seu. Tente de novo; se continuar, volte ao início e tente mais tarde.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => retry()} className="btn bg-laranja text-noite">
          Tentar de novo
        </button>
        <Link href="/" className="btn btn-fantasma">
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}
