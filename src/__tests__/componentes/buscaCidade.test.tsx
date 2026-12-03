// Testes de COMPONENTE da busca de cidade (Prata). A internet é simulada: o módulo
// nominatim é trocado por uma versão falsa, então o teste roda offline e sempre igual (ADR 0006).
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { buscarLugares } from '../../nominatim';
import BuscaCidade from '../../screens/BuscaCidade';
import { VisitadosProvider } from '../../VisitadosContext';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('../../nominatim', () => ({ buscarLugares: jest.fn() }));
const buscar = buscarLugares as jest.MockedFunction<typeof buscarLugares>;

const araras = { descricao: 'Araras, São Paulo, Brasil', cidade: { nome: 'Araras', paisIso: 'BRA', uf: 'SP', lat: -22.36, lon: -47.38 } };

async function abrir() {
  await render(
    <VisitadosProvider>
      <BuscaCidade />
    </VisitadosProvider>,
  );
}

beforeEach(async () => {
  buscar.mockReset();
  await AsyncStorage.clear();
});

describe('Prata – busca de cidade', () => {
  it('não chama a internet com o campo vazio', async () => {
    await abrir();
    await fireEvent.press(screen.getByLabelText('🔍 Buscar'));
    expect(screen.getByText('Escreva o nome da cidade.')).toBeTruthy();
    expect(buscar).not.toHaveBeenCalled();
  });

  it('busca, mostra o resultado e adiciona a cidade (o país vem junto)', async () => {
    buscar.mockResolvedValue([araras]);
    await abrir();
    await fireEvent.changeText(screen.getByLabelText('Nome da cidade'), 'Araras');
    await fireEvent.press(screen.getByLabelText('🔍 Buscar'));
    await fireEvent.press(await screen.findByLabelText('Adicionar Araras, São Paulo, Brasil'));
    expect(screen.getByText('Araras foi adicionada. Brasil ficou marcado como visitado.')).toBeTruthy();
    await waitFor(async () => expect(await AsyncStorage.getItem('@meumundo/visitados')).toBe('["BRA"]'));
  });

  it('sem internet, mostra uma mensagem clara em vez de travar', async () => {
    buscar.mockRejectedValue(new Error('rede'));
    await abrir();
    await fireEvent.changeText(screen.getByLabelText('Nome da cidade'), 'Porto');
    await fireEvent.press(screen.getByLabelText('🔍 Buscar'));
    expect(await screen.findByText('Não foi possível buscar agora. Verifique a internet e tente de novo.')).toBeTruthy();
  });
});
