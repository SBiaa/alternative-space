// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createEmptyDraft } from '@/lib/fichas/sr5/character';
import { Vehicles } from '../Vehicles';

vi.mock('@/app/fichas/play-actions', () => ({
  addVehicleAction: vi.fn(),
  removeVehicleAction: vi.fn(),
  updateVehicleAction: vi.fn(),
}));

const setup = () => {
  render(<Vehicles id="x" draft={createEmptyDraft()} entries={[]} />);
  return {
    list: screen.getByRole<HTMLSelectElement>('listbox', { name: 'Veículo ou drone' }),
    search: screen.getByPlaceholderText('Buscar no catálogo…'),
    add: screen.getByRole('button', { name: 'Adicionar' }),
  };
};

describe('adicionar veículo', () => {
  it('com um só resultado na busca, nada vem marcado: o clique nele conta', () => {
    const { list, search, add } = setup();
    fireEvent.change(search, { target: { value: 'Optic-X2' } });
    const shown = screen.getAllByRole<HTMLOptionElement>('option');
    expect(shown).toHaveLength(1);
    // Se já viesse marcado, clicar não mudaria a lista e o botão ficaria travado.
    expect(shown[0].selected).toBe(false);
    expect(add).toBeDisabled();

    fireEvent.change(list, { target: { value: shown[0].value } });
    expect(add).toBeEnabled();
  });

  it('não adiciona um veículo que a busca escondeu', () => {
    const { list, search, add } = setup();
    const first = screen.getAllByRole<HTMLOptionElement>('option')[0];
    fireEvent.change(list, { target: { value: first.value } });
    expect(add).toBeEnabled();

    fireEvent.change(search, { target: { value: 'Optic-X2' } });
    expect(screen.getByRole<HTMLOptionElement>('option').selected).toBe(false);
    expect(add).toBeDisabled();
  });
});
