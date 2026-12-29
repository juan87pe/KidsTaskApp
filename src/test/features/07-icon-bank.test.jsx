import React, { useState } from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  ALL_SVG_ICONS,
  EMOJI_BANK_BY_SCOPE,
  ICONS_BY_SCOPE,
  filterIcons,
  getIconLabel,
  isSvgIconId,
} from '../../assets/iconBank';
import { AppIcon } from '../../components/Common/AppIcon';
import { IconPicker } from '../../components/Common/IconPicker';

describe('Banco de iconos SVG Kindred Play', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('contiene bancos separados para tareas, premios, rutinas y avatares con IDs únicos', () => {
    const ids = ALL_SVG_ICONS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ICONS_BY_SCOPE.task.length).toBeGreaterThanOrEqual(80);
    expect(ICONS_BY_SCOPE.reward.length).toBeGreaterThanOrEqual(65);
    expect(ICONS_BY_SCOPE.routine.length).toBeGreaterThanOrEqual(15);
    expect(ICONS_BY_SCOPE.avatar_child.length).toBeGreaterThanOrEqual(40);
    expect(ICONS_BY_SCOPE.avatar_tutor.length).toBeGreaterThanOrEqual(15);
    Object.values(EMOJI_BANK_BY_SCOPE).forEach((list) => {
      expect(new Set(list).size).toBe(list.length);
    });
  });

  it('ofrece 2 o 3 variantes de diseño para elementos principales', () => {
    const countByGroup = (scope, group) =>
      ICONS_BY_SCOPE[scope].filter((i) => i.group === group).length;

    expect(countByGroup('task', 'cepillo')).toBe(3);
    expect(countByGroup('task', 'cama')).toBe(3);
    expect(countByGroup('reward', 'mando')).toBe(3);
    expect(countByGroup('reward', 'regalo')).toBe(3);
    expect(countByGroup('routine', 'amanecer')).toBe(3);
    expect(countByGroup('avatar_child', 'leon')).toBe(2);
    expect(countByGroup('avatar_tutor', 'papa')).toBe(5);
  });

  it('filtra por categoría y por texto sin importar tildes', () => {
    const higiene = filterIcons({ scope: 'task', category: 'higiene' });
    expect(higiene.length).toBeGreaterThan(0);
    expect(higiene.every((i) => i.category === 'higiene')).toBe(true);

    const searchNoAccent = filterIcons({ scope: 'avatar_child', query: 'leon' });
    expect(searchNoAccent.some((i) => i.id === 'svg:leon-1')).toBe(true);

    const searchReward = filterIcons({ scope: 'reward', query: 'palomitas' });
    expect(searchReward.some((i) => i.id === 'svg:cine-1')).toBe(true);

    // Nuevas categorías incorporadas
    expect(filterIcons({ scope: 'task', category: 'autonomia' }).length).toBeGreaterThanOrEqual(8);
    expect(filterIcons({ scope: 'task', category: 'tecnologia' }).length).toBeGreaterThanOrEqual(6);
    expect(filterIcons({ scope: 'task', category: 'deporte_musica' }).length).toBeGreaterThanOrEqual(8);
    expect(filterIcons({ scope: 'reward', category: 'casa_especial' }).length).toBeGreaterThanOrEqual(6);
    expect(filterIcons({ scope: 'reward', category: 'lectura_premios' }).length).toBeGreaterThanOrEqual(6);
    expect(filterIcons({ scope: 'reward', category: 'comodines' }).length).toBeGreaterThanOrEqual(6);
    expect(filterIcons({ scope: 'avatar_child', category: 'deportes_arte' }).length).toBeGreaterThanOrEqual(4);
    expect(filterIcons({ scope: 'avatar_child', query: 'mariposa' }).length).toBe(2);
    expect(filterIcons({ scope: 'avatar_tutor', query: 'rizos' }).length).toBe(2);
  });

  it('AppIcon renderiza SVG para claves svg:* y mantiene fallback para emojis', () => {
    const { container, rerender } = render(<AppIcon value="svg:cepillo-1" size={32} />);
    expect(container.querySelector('svg')).not.toBeNull();
    expect(isSvgIconId('svg:cepillo-1')).toBe(true);
    expect(getIconLabel('svg:cepillo-1')).toBe('🪥');

    rerender(<AppIcon value="🏊" size={32} />);
    expect(container.querySelector('svg')).toBeNull();
    expect(screen.getByText('🏊')).toBeInTheDocument();
    expect(getIconLabel('🏊')).toBe('🏊');
  });

  it('IconPicker permite filtrar por categoría, buscar por texto y elegir variantes SVG', () => {
    const Wrapper = () => {
      const [val, setVal] = useState('🎯');
      return (
        <div>
          <IconPicker scope="task" value={val} onChange={setVal} />
          <span data-testid="selected-icon-value">{val}</span>
        </div>
      );
    };

    render(<Wrapper />);

    // Buscar por texto sin tilde
    fireEvent.change(screen.getByLabelText('Buscar icono SVG'), {
      target: { value: 'cepillo' },
    });

    const variantBtn = screen.getByRole('button', { name: 'Cepillo eléctrico' });
    fireEvent.click(variantBtn);

    expect(screen.getByTestId('selected-icon-value').textContent).toBe('svg:cepillo-2');

    // Cambiar a pestaña Recientes muestra el icono recién elegido
    fireEvent.click(screen.getByRole('button', { name: /Recientes/i }));
    expect(screen.getByRole('button', { name: 'Reciente Cepillo eléctrico' })).toBeInTheDocument();

    // Cambiar a pestaña Emojis mantiene compatibilidad
    fireEvent.click(screen.getByRole('button', { name: /Emojis/i }));
    fireEvent.change(screen.getByLabelText('Icono personalizado'), {
      target: { value: '🧹' },
    });
    expect(screen.getByTestId('selected-icon-value').textContent).toBe('🧹');
  });
});
