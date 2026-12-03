// Teste de COMPONENTE da acessibilidade (v3): botões A- e A+ (ADR 0010).
import { describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { BotoesFonte, FonteProvider } from '../../fonte';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

describe('v3 – tamanho da letra', () => {
  it('começa no menor tamanho, A+ aumenta, salva a escolha e libera o A-', async () => {
    await render(
      <FonteProvider>
        <BotoesFonte />
      </FonteProvider>,
    );
    expect(screen.getByLabelText('Diminuir as letras')).toBeDisabled();
    await fireEvent.press(screen.getByLabelText('Aumentar as letras'));
    expect(screen.getByLabelText('Diminuir as letras')).toBeEnabled();
    await waitFor(async () => expect(await AsyncStorage.getItem('@meumundo/fonte')).toBe('1'));
  });
});
