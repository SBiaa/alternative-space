'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

import { Button } from '@/components/fichas/ui';

interface Pedido {
  titulo: string;
  texto?: string;
  rotulo: string;
  perigo: boolean;
}

export interface OpcoesConfirmar {
  /** Texto do botão que confirma. Use o verbo da ação ("Apagar"), não "OK". */
  rotulo?: string;
  /** Pinta o botão de vermelho. Padrão: verdadeiro. */
  perigo?: boolean;
  /** Explica o que se perde. Vai abaixo do título. */
  texto?: string;
}

/**
 * Troca o window.confirm por uma janela do próprio site.
 * Uso: const { confirmar, dialogo } = useConfirmar(); render {dialogo}; if (await confirmar('Apagar X?', { texto, rotulo })) ...
 * A janela é um <dialog> nativo (showModal): o foco fica preso nela, Esc cancela e o fundo fica inerte.
 */
export function useConfirmar(): { confirmar: (titulo: string, opcoes?: OpcoesConfirmar) => Promise<boolean>; dialogo: ReactNode } {
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const resolver = useRef<((ok: boolean) => void) | null>(null);

  const confirmar = useCallback(
    (titulo: string, opcoes: OpcoesConfirmar = {}) =>
      new Promise<boolean>((resolve) => {
        resolver.current?.(false); // um pedido novo cancela o anterior que ficou aberto
        resolver.current = resolve;
        setPedido({ titulo, texto: opcoes.texto, rotulo: opcoes.rotulo ?? 'Confirmar', perigo: opcoes.perigo ?? true });
      }),
    [],
  );

  const responder = useCallback((ok: boolean) => {
    resolver.current?.(ok);
    resolver.current = null;
    setPedido(null);
  }, []);

  // Se o componente sair da tela com a janela aberta, não deixa a promessa pendurada.
  useEffect(() => () => resolver.current?.(false), []);

  return { confirmar, dialogo: pedido && <Janela pedido={pedido} responder={responder} /> };
}

function Janela({ pedido, responder }: { pedido: Pedido; responder: (ok: boolean) => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  // Tem que fechar com close() antes de sair do DOM: é o close() que devolve o foco pro botão que abriu a
  // janela. Só remover o <dialog> joga o foco no começo da página. A limpeza do layout effect roda antes da remoção.
  useLayoutEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (!d.open) d.showModal();
    return () => d.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirmar-titulo"
      aria-describedby={pedido.texto ? 'confirmar-texto' : undefined}
      // Esc dispara "cancel": conta como "não" e deixa o React desmontar a janela.
      onCancel={(e) => {
        e.preventDefault();
        responder(false);
      }}
      // Clique no fundo (fora da caixa) também cancela.
      onClick={(e) => {
        if (e.target === ref.current) responder(false);
      }}
      className="m-auto w-[min(92vw,26rem)] rounded-xl border border-line-strong bg-surface p-5 text-ink backdrop:bg-black/60"
    >
      <h2 id="confirmar-titulo" className="font-display text-lg font-semibold">
        {pedido.titulo}
      </h2>
      {pedido.texto && (
        <p id="confirmar-texto" className="mt-2 text-sm leading-relaxed text-muted">
          {pedido.texto}
        </p>
      )}
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        {/* Cancelar recebe o foco inicial: Enter sem querer nunca apaga nada. */}
        <Button autoFocus className="min-h-11" onClick={() => responder(false)}>
          Cancelar
        </Button>
        <Button variant={pedido.perigo ? 'danger' : 'primary'} className="min-h-11" onClick={() => responder(true)}>
          {pedido.rotulo}
        </Button>
      </div>
    </dialog>
  );
}
