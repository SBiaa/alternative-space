// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useConfirmar } from './Confirmar';

// O jsdom não implementa <dialog> modal; estes dublês só marcam abrir e fechar.
const fechouNaPagina: boolean[] = [];
beforeEach(() => {
  fechouNaPagina.length = 0;
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.open = false;
    fechouNaPagina.push(this.isConnected);
  };
});
afterEach(() => vi.restoreAllMocks());

function Tela() {
  const { confirmar, dialogo } = useConfirmar();
  const [resposta, setResposta] = useState('');
  return (
    <>
      {dialogo}
      <button onClick={async () => setResposta((await confirmar('Apagar?', { rotulo: 'Apagar' })) ? 'sim' : 'não')}>abrir</button>
      <output>{resposta}</output>
    </>
  );
}

describe('useConfirmar', () => {
  it.each([
    ['Cancelar', 'não'],
    ['Apagar', 'sim'],
  ])('%s responde "%s" e fecha a janela antes de tirá-la da página', async (botao, resposta) => {
    render(<Tela />);
    fireEvent.click(screen.getByText('abrir'));
    fireEvent.click(screen.getByRole('button', { name: botao }));

    expect(await screen.findByText(resposta)).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(fechouNaPagina).toEqual([true]);
  });
});
