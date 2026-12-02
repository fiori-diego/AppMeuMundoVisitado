import { ScrollView, Text } from 'react-native';
import { Barra } from '../componentes';
import UFS from '../data/ufs.json';
import { estilo } from '../estilo';
import { PAISES } from '../paises';
import { formatarNumero, formatarPercentual, resumoMundo, resumoPorContinente, resumoSoma, resumoUFs } from '../stats';
import { useVisitados } from '../VisitadosContext';

export default function RelatorioScreen() {
  const { visitados, cidades } = useVisitados();
  const mundo = resumoMundo(PAISES, visitados);
  const continentes = resumoPorContinente(PAISES, visitados);
  const territorio = resumoSoma(PAISES, visitados, 'area');
  const populacao = resumoSoma(PAISES, visitados, 'populacao');
  const ufs = resumoUFs(cidades, UFS);
  const pct = formatarPercentual;

  return (
    <ScrollView style={estilo.tela} contentContainerStyle={{ paddingBottom: 32 }}>
      <Text style={estilo.titulo}>Quanto do mundo você conhece</Text>
      <Text style={[estilo.texto, { fontSize: 22 }]}>
        Você conhece {mundo.visitados} dos {mundo.base} países do mundo ({pct(mundo.percentual)}).
      </Text>
      <Text style={[estilo.texto, { marginTop: 8 }]}>
        Esses países somam {pct(territorio.percentual)} das terras do mundo e lá vivem {pct(populacao.percentual)} das pessoas
        do mundo.
      </Text>
      <Text style={[estilo.texto, { marginTop: 8 }]}>
        No Brasil, você esteve em {ufs.visitados} dos {ufs.base} estados (contando o Distrito Federal).
      </Text>

      <Text style={[estilo.titulo, { marginTop: 24 }]}>Resumo em barras</Text>
      <Barra rotulo="Países" percentual={mundo.percentual} valor={pct(mundo.percentual)} />
      <Barra rotulo="Território" percentual={territorio.percentual} valor={pct(territorio.percentual)} />
      <Barra rotulo="População" percentual={populacao.percentual} valor={pct(populacao.percentual)} />
      <Barra rotulo="Estados do Brasil" percentual={ufs.percentual} valor={pct(ufs.percentual)} />

      <Text style={[estilo.titulo, { marginTop: 24 }]}>Por continente</Text>
      {continentes.map((c) => (
        <Barra
          key={c.continente}
          rotulo={c.continente}
          percentual={c.percentual}
          valor={`${c.visitados} de ${c.base} (${pct(c.percentual)})`}
        />
      ))}

      <Text style={[estilo.titulo, { marginTop: 24 }]}>Estados do Brasil que faltam</Text>
      <Text style={estilo.texto}>
        {ufs.faltam.length ? ufs.faltam.map((u) => u.nome).join(', ') + '.' : 'Nenhum! Você já esteve em todos os estados.'}
      </Text>

      <Text style={[estilo.titulo, { marginTop: 24 }]}>De onde vêm os números</Text>
      <Text style={estilo.textoPequeno}>
        Base: {mundo.base} países (193 membros da ONU + Vaticano e Palestina). Territórios, como a Groenlândia, podem ser
        marcados no mapa, mas não entram nas contas. Área: {formatarNumero(territorio.visitados)} de{' '}
        {formatarNumero(territorio.base)} km², calculada a partir do mapa do Natural Earth. População: estimativa do Natural
        Earth (POP_EST). Estados: contam as cidades do Brasil com UF.
      </Text>
    </ScrollView>
  );
}
