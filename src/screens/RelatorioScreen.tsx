import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { TemaAlbum, TEMAS_ALBUM } from '../album';
import { Barra, Botao } from '../componentes';
import { COR } from '../estilo';
import { useEstilo } from '../fonte';
import { compartilharTexto, exportarAlbum } from '../exportar';
import { agruparPorDecada, entradasDaLinhaDoTempo } from '../linhaDoTempo';
import { lugarPorChave } from '../colecoes';
import { nomeDoPais, PAISES } from '../paises';
import { calcularRelatorio, paraFala, textoRelatorio } from '../relatorio';
import { formatarNumero, formatarPercentual as pct, formatarPessoas } from '../stats';
import { ItemConferido } from '../types';
import { useVisitados } from '../VisitadosContext';

function Conferencia({ itens }: { itens: ItemConferido[] }) {
  const estilo = useEstilo();
  // A chave usa a posição: nomes podem se repetir (ex.: "Museu Nacional de Belas Artes" no Rio e em Buenos Aires).
  return itens.map((i, n) => (
    <Text key={`${n}-${i.nome}`} style={[estilo.texto, { marginBottom: 6 }]}>
      {i.conta ? '✅' : '⬜'} {i.nome}
      {i.motivo ? <Text style={estilo.textoPequeno}> ({i.motivo})</Text> : null}
    </Text>
  ));
}

export default function RelatorioScreen() {
  const estilo = useEstilo();
  const { visitados, cidades, ufs: ufsMarcadas, lugares, lembrancas, expandidas, casaId, definirCasa } = useVisitados();
  const r = calcularRelatorio(PAISES, visitados, cidades, ufsMarcadas, lugares, expandidas, casaId);
  const [escolhendoCasa, setEscolhendoCasa] = useState(false);
  const [gerando, setGerando] = useState(false);
  const [escolhendoTema, setEscolhendoTema] = useState(false);
  const [tema, setTema] = useState<TemaAlbum>(TEMAS_ALBUM[0]);

  async function album() {
    setEscolhendoTema(false);
    setGerando(true);
    try {
      const nomeDoLugar = (ch: string) => lugarPorChave(ch)?.item.nome ?? ch;
      const { decadas } = agruparPorDecada(entradasDaLinhaDoTempo(visitados, cidades, lugares, lembrancas, nomeDoPais, nomeDoLugar));
      const { semFotos } = await exportarAlbum(r, visitados, decadas, tema);
      if (semFotos) Alert.alert('Álbum criado sem as fotos', 'As fotos deixaram o arquivo grande demais, então o álbum foi criado só com o mapa e os textos.');
    } catch (e) {
      // Mostra o motivo real: ajuda a descobrir o problema (e os alunos a depurar).
      const motivo = e instanceof Error ? e.message : String(e);
      console.error('Erro ao criar o álbum:', e);
      Alert.alert('Não foi possível criar o álbum', `Tente de novo daqui a pouco.\n\nDetalhe técnico: ${motivo}`);
    } finally {
      setGerando(false);
    }
  }
  const { mundo, continentes, territorio, populacao, ufs, bercos, colecoes, hemisferios } = r;
  const [falando, setFalando] = useState(false);
  useEffect(() => () => void Speech.stop(), []); // para de falar ao sair da tela

  function ouvir() {
    if (falando) {
      Speech.stop();
      return setFalando(false);
    }
    setFalando(true);
    const fim = () => setFalando(false);
    Speech.speak(paraFala(textoRelatorio(r)), { language: 'pt-BR', rate: 0.9, onDone: fim, onStopped: fim, onError: fim });
  }
  const titulo = (t: string) => <Text style={[estilo.titulo, { marginTop: 24 }]}>{t}</Text>;

  return (
    <ScrollView style={estilo.tela} contentContainerStyle={{ paddingBottom: 32 }}>
      <Text style={estilo.titulo}>Quanto do mundo você conhece</Text>
      <Text style={[estilo.texto, { fontSize: 22 }]}>
        Você conhece {mundo.visitados} dos {mundo.base} países do mundo ({pct(mundo.percentual)}).
      </Text>
      {r.foraDaBase.length > 0 && (
        <Text style={[estilo.texto, { marginTop: 8 }]}>
          Você também marcou {r.foraDaBase.length} {r.foraDaBase.length === 1 ? 'território ou região' : 'territórios ou regiões'} que
          não {r.foraDaBase.length === 1 ? 'é país' : 'são países'} da lista de 195: {r.foraDaBase.join(', ')}. Eles aparecem
          no mapa, mas não entram nesta conta.
        </Text>
      )}
      <Text style={[estilo.texto, { marginTop: 8 }]}>
        Esses países somam {pct(territorio.percentual)} das terras do mundo e lá vivem {pct(populacao.percentual)} das pessoas
        do mundo.
      </Text>
      <Text style={[estilo.texto, { marginTop: 8 }]}>
        No Brasil, você esteve em {ufs.visitados} dos {ufs.base} estados (contando o Distrito Federal).
      </Text>
      <View style={{ marginTop: 16 }}>
        <Botao texto="📤 Compartilhar relatório" onPress={() => compartilharTexto(textoRelatorio(r))} />
      </View>
      <View style={{ marginTop: 8 }}>
        <Botao texto={gerando ? 'Criando o álbum...' : '📕 Álbum em PDF'} onPress={() => setEscolhendoTema(true)} desabilitado={gerando} dica="Escolher o estilo e criar o álbum em PDF" />
      </View>
      <View style={{ marginTop: 8 }}>
        <Botao texto={falando ? '⏹️ Parar de ler' : '🔊 Ouvir relatório'} onPress={ouvir} cor={falando ? COR.perigo : COR.visitado} dica={falando ? 'Parar a leitura' : 'Ouvir o relatório em voz alta'} />
      </View>

      {titulo('Resumo em barras')}
      <Barra rotulo="Países" percentual={mundo.percentual} valor={pct(mundo.percentual)} />
      <Barra rotulo="Território" percentual={territorio.percentual} valor={pct(territorio.percentual)} />
      <Barra rotulo="População" percentual={populacao.percentual} valor={pct(populacao.percentual)} />
      <Barra rotulo="Estados do Brasil" percentual={ufs.percentual} valor={pct(ufs.percentual)} />
      <Barra rotulo="Berços da civilização" percentual={bercos.percentual} valor={pct(bercos.percentual)} />
      {colecoes.map((c) => (
        <Barra key={c.id} rotulo={`${c.icone} ${c.titulo}`} percentual={c.percentual} valor={`${c.visitados} de ${c.base}`} />
      ))}

      {titulo('Por continente')}
      {continentes.map((c) => (
        <Barra key={c.continente} rotulo={c.continente} percentual={c.percentual} valor={`${c.visitados} de ${c.base} (${pct(c.percentual)})`} />
      ))}

      {titulo(`Berços da civilização: ${bercos.visitados} de ${bercos.base}`)}
      <Text style={[estilo.textoPequeno, { marginBottom: 8 }]}>Conta quando você esteve em pelo menos um país da região.</Text>
      <Conferencia itens={bercos.itens} />

      {colecoes.map((c) => (
        <View key={c.id}>
          {titulo(`${c.icone} ${c.titulo}: ${c.visitados} de ${c.base}`)}
          {c.base <= 20 ? (
            <Conferencia itens={c.itens} />
          ) : (
            <>
              <Text style={[estilo.textoPequeno, { marginBottom: 8 }]}>Você conhece {pct(c.percentual)} desta lista.</Text>
              <Conferencia itens={c.itens.filter((i) => i.conta)} />
            </>
          )}
        </View>
      ))}
      <Text style={estilo.textoPequeno}>Marque lugares na aba Lugares. Algumas listas também contam cidades próximas.</Text>

      {titulo(`Hemisférios: ${hemisferios.visitados} de 4`)}
      <Conferencia
        itens={[
          { nome: 'Norte', conta: hemisferios.norte },
          { nome: 'Sul', conta: hemisferios.sul },
          { nome: 'Leste', conta: hemisferios.leste },
          { nome: 'Oeste', conta: hemisferios.oeste },
        ]}
      />
      <Text style={estilo.textoPequeno}>Calculado pelas cidades que você marcou.</Text>

      {titulo('🏠 Minha casa')}
      {r.casa ? (
        <Text style={estilo.texto}>
          Partindo de {r.casa.casa.nome}
          {r.casa.maisLonge
            ? `, a viagem mais longe foi ${r.casa.maisLonge.cidade.nome}, a ${formatarNumero(r.casa.maisLonge.km)} km. Somando ida e volta até as ${r.casa.cidades} cidades, são ${formatarNumero(r.casa.totalKm)} km (em linha reta).`
            : '. Marque outras cidades para ver as distâncias.'}
        </Text>
      ) : (
        <Text style={estilo.texto}>Escolha a cidade onde você mora para ver a viagem mais longe de casa.</Text>
      )}
      <View style={{ marginTop: 8 }}>
        <Botao
          texto={r.casa ? '🏠 Trocar minha casa' : '🏠 Escolher minha casa'}
          cor="#777"
          onPress={() => (cidades.length ? setEscolhendoCasa(true) : Alert.alert('Nenhuma cidade ainda', 'Adicione sua cidade na aba Lugares → Cidade e depois volte aqui.'))}
        />
      </View>
      <Modal visible={escolhendoCasa} animationType="slide" onRequestClose={() => setEscolhendoCasa(false)}>
        <ScrollView style={estilo.tela} contentContainerStyle={{ gap: 8, paddingBottom: 40 }}>
          <Text style={estilo.titulo}>Qual é a sua casa?</Text>
          {[...cidades]
            .sort((a, b) => a.nome.localeCompare(b.nome, 'pt'))
            .map((c) => (
              <Botao
                key={c.id}
                texto={`${c.nome}${c.uf ? ` (${c.uf})` : ''} – ${nomeDoPais(c.paisIso)}`}
                cor={c.id === casaId ? COR.visitado : COR.principal}
                onPress={() => { definirCasa(c.id); setEscolhendoCasa(false); }}
              />
            ))}
          <Botao texto="Fechar" cor="#777" onPress={() => setEscolhendoCasa(false)} />
        </ScrollView>
      </Modal>

      <Modal visible={escolhendoTema} animationType="slide" onRequestClose={() => setEscolhendoTema(false)}>
        <ScrollView style={estilo.tela} contentContainerStyle={{ gap: 12, paddingBottom: 40 }}>
          <Text style={estilo.titulo}>Escolha o estilo do álbum</Text>
          {TEMAS_ALBUM.map((t) => {
            const escolhido = t.id === tema.id;
            return (
              <Pressable
                key={t.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: escolhido }}
                accessibilityLabel={`${t.nome}: ${t.descricao}`}
                onPress={() => setTema(t)}
                style={{ borderWidth: escolhido ? 4 : 1, borderColor: escolhido ? COR.principal : '#999', borderRadius: 10, padding: 14, backgroundColor: t.fundo, minHeight: 48 }}
              >
                {/* Amostra: título na letra e na cor do tema, e as cores do mapa */}
                <Text style={{ fontSize: 22, fontWeight: 'bold', color: t.titulo, fontFamily: t.fonte.includes('Georgia') ? 'serif' : undefined }}>
                  {escolhido ? '✅ ' : ''}{t.nome}
                </Text>
                <Text style={{ fontSize: 18, color: t.texto, marginTop: 4 }}>{t.descricao}</Text>
                <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}>
                  {[t.mar, t.terra, t.visitado, t.destaque].map((cor, i) => (
                    <View key={i} style={{ width: 40, height: 24, borderRadius: 4, backgroundColor: cor, borderWidth: 1, borderColor: '#999' }} />
                  ))}
                </View>
              </Pressable>
            );
          })}
          <Botao texto={`📕 Criar álbum: ${tema.nome}`} onPress={album} cor={COR.visitado} />
          <Botao texto="Fechar" cor="#777" onPress={() => setEscolhendoTema(false)} />
        </ScrollView>
      </Modal>

      {r.extremos && (
        <>
          {titulo('🧭 Extremos das suas viagens')}
          <Text style={estilo.texto}>⬆️ Mais ao norte: {r.extremos.norte.nome}</Text>
          <Text style={estilo.texto}>⬇️ Mais ao sul: {r.extremos.sul.nome}</Text>
          <Text style={estilo.texto}>➡️ Mais a leste: {r.extremos.leste.nome}</Text>
          <Text style={estilo.texto}>⬅️ Mais a oeste: {r.extremos.oeste.nome}</Text>
        </>
      )}

      {titulo('Estados do Brasil que faltam')}
      <Text style={estilo.texto}>
        {ufs.faltam.length ? ufs.faltam.map((u) => u.nome).join(', ') + '.' : 'Nenhum! Você já esteve em todos os estados.'}
      </Text>

      {titulo('De onde vêm os números')}
      <View style={{ gap: 8 }}>
        <Text style={estilo.textoPequeno}>
          🌍 Países: a conta usa {mundo.base} países (os 193 da ONU, mais Vaticano e Palestina). Territórios, como a
          Groenlândia, aparecem no mapa, mas não entram na conta.
        </Text>
        <Text style={estilo.textoPequeno}>
          🗺️ Terras: os países que você conhece somam {formatarNumero(territorio.visitados)} de{' '}
          {formatarNumero(territorio.base)} km². A área foi medida no mapa do Natural Earth.
        </Text>
        <Text style={estilo.textoPequeno}>
          👥 Pessoas: nesses países vivem {formatarPessoas(populacao.visitados)} dos {formatarPessoas(populacao.base)} de pessoas
          do mundo (estimativa de 2019 do Natural Earth).
        </Text>
        <Text style={estilo.textoPequeno}>
          🇧🇷 Estados: contam os estados marcados no mapa e os que têm uma cidade sua.
        </Text>
        <Text style={estilo.textoPequeno}>
          📏 Distâncias: medidas em linha reta (fórmula de Haversine). Patrimônios da UNESCO e capitais: Wikidata.
        </Text>
      </View>
    </ScrollView>
  );
}
