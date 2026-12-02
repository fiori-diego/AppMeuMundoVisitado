import { useMemo, useState } from 'react';
import { FlatList, Text, TextInput, View } from 'react-native';
import { COLECOES } from '../colecoes';
import { Botao } from '../componentes';
import { COR } from '../estilo';
import { useEstilo } from '../fonte';
import { cidadePorCoordenada } from '../nominatim';
import { confirmar, nomeDoPais, PAISES } from '../paises';
import { chaveLugar, colecaoAtiva, planoMarcacao, resumoColecao } from '../stats';
import { ItemColecao } from '../types';
import { useVisitados } from '../VisitadosContext';

// Para a busca ignorar acentos e maiúsculas: "sao" encontra "São".
const simples = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Coleções de lugares: marcar "Já estive aqui" adiciona o país e a cidade do lugar. */
export default function ColecoesView() {
  const estilo = useEstilo();
  const { lugares, cidades, marcarLugar, desmarcarLugar, expandidas, alternarExpansao } = useVisitados();
  const [colecaoBase, setColecao] = useState(COLECOES[0]);
  const expandida = expandidas.includes(colecaoBase.id);
  const colecao = colecaoAtiva(colecaoBase, expandida); // com os itens extras, se a pessoa pediu
  const [filtro, setFiltro] = useState('');
  const [ocupado, setOcupado] = useState('');
  const [mensagem, setMensagem] = useState('');

  const resumo = resumoColecao(colecao, lugares, cidades);
  const linhas = useMemo(
    () => colecao.itens.map((item, i) => ({ item, conferido: resumo.itens[i], texto: simples(`${item.nome} ${item.local ?? ''} ${item.paises.map(nomeDoPais).join(' ')}`) })),
    [colecao, resumo],
  );
  const visiveis = filtro ? linhas.filter((l) => l.texto.includes(simples(filtro))) : linhas;

  async function marcar(item: ItemColecao) {
    const chave = chaveLugar(colecao.id, item.id);
    setOcupado(chave);
    setMensagem('');
    const plano = planoMarcacao(colecao, item);
    let cidade = plano.cidade;
    let paisIso = plano.paisIso;
    if (plano.geocodificar) {
      try {
        // Descobre a cidade do lugar; o marcador da cidade fica no próprio lugar
        // (a Nominatim devolve o centro do município, que pode estar longe).
        const achou = await cidadePorCoordenada(item.lat, item.lon, PAISES);
        if (achou) {
          cidade = { ...achou, lat: item.lat, lon: item.lon };
          paisIso = achou.paisIso;
        }
      } catch {
        // sem internet: marca só o lugar (e o país, se for um só)
      }
      paisIso ??= item.paises[0];
    }
    const adicionou = marcarLugar(chave, paisIso, cidade);
    const partes = [`${item.nome} foi marcado.`];
    if (paisIso) partes.push(`${nomeDoPais(paisIso)} ficou como visitado.`);
    else partes.push('Como fica em vários países, marque no Mapa os países por onde você passou.');
    if (adicionou && cidade) partes.push(`${cidade.nome} entrou nas suas cidades.`);
    setMensagem(partes.join(' '));
    setOcupado('');
  }

  return (
    <FlatList
      style={estilo.tela}
      contentContainerStyle={{ paddingBottom: 32 }}
      keyboardShouldPersistTaps="handled"
      data={visiveis}
      keyExtractor={(l) => l.item.id}
      initialNumToRender={15}
      ListHeaderComponent={
        <View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {COLECOES.map((c) => (
              <View key={c.id} style={{ width: '48%' }}>
                <Botao texto={`${c.icone} ${c.titulo}`} onPress={() => { setColecao(c); setFiltro(''); setMensagem(''); }} cor={c.id === colecao.id ? COR.principal : '#777'} />
              </View>
            ))}
          </View>
          <Text style={[estilo.titulo, { marginTop: 16, marginBottom: 4 }]}>
            {colecao.icone} {colecao.titulo}: {resumo.visitados} de {resumo.base}
          </Text>
          <Text style={estilo.textoPequeno}>{colecao.descricao}</Text>
          {colecaoBase.extra && (
            <View style={{ marginTop: 10 }}>
              <Text style={estilo.textoPequeno}>{expandida ? colecaoBase.extra.descricao : ''}</Text>
              <Botao
                texto={expandida ? `➖ Ver só os ${colecaoBase.itens.length} principais` : `➕ ${colecaoBase.extra.rotulo}`}
                onPress={() => alternarExpansao(colecaoBase.id)}
                cor="#777"
              />
            </View>
          )}
          {colecao.itens.length > 20 && (
            <TextInput
              value={filtro}
              onChangeText={setFiltro}
              placeholder="Procurar por nome ou país"
              accessibilityLabel="Procurar lugar por nome ou país"
              style={[estilo.campo, { marginTop: 12 }]}
            />
          )}
          {!!mensagem && <Text style={[estilo.texto, { marginTop: 12, fontWeight: 'bold' }]}>{mensagem}</Text>}
        </View>
      }
      ListEmptyComponent={<Text style={[estilo.texto, { marginTop: 12 }]}>Nenhum lugar encontrado com esse nome.</Text>}
      renderItem={({ item: { item, conferido } }) => {
        const chave = chaveLugar(colecao.id, item.id);
        const marcado = lugares.includes(chave);
        return (
          <View style={{ paddingVertical: 10, borderBottomWidth: 1, borderColor: '#DDD' }}>
            <Text style={[estilo.texto, { fontWeight: 'bold' }]}>{conferido.conta ? '✅ ' : ''}{item.nome}</Text>
            <Text style={estilo.textoPequeno}>{item.local ?? [item.cidade, ...item.paises.map(nomeDoPais)].filter(Boolean).join(' – ')}</Text>
            {conferido.conta && !marcado && <Text style={estilo.textoPequeno}>Conta porque você visitou {conferido.motivo}.</Text>}
            <View style={{ marginTop: 6 }}>
              {marcado ? (
                <Botao
                  texto="Desmarcar"
                  cor={COR.perigo}
                  dica={`Desmarcar ${item.nome}`}
                  onPress={() => confirmar('Desmarcar lugar', `Você quer tirar ${item.nome} da sua lista? Suas cidades e países continuam marcados.`, () => desmarcarLugar(chave))}
                />
              ) : (
                !conferido.conta && (
                  <Botao
                    texto={ocupado === chave ? 'Marcando...' : '📍 Já estive aqui'}
                    cor={COR.visitado}
                    desabilitado={!!ocupado}
                    dica={`Já estive em ${item.nome}`}
                    onPress={() => marcar(item)}
                  />
                )
              )}
            </View>
          </View>
        );
      }}
    />
  );
}
