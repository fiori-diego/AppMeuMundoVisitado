import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { COR } from './src/estilo';
import { BotoesFonte, FonteProvider } from './src/fonte';
import AdicionarScreen from './src/screens/AdicionarScreen';
import MapaScreen from './src/screens/MapaScreen';
import RelatorioScreen from './src/screens/RelatorioScreen';
import ViagensScreen from './src/screens/ViagensScreen';
import { VisitadosProvider } from './src/VisitadosContext';

const Abas = createBottomTabNavigator();
const icone = (emoji: string) => () => <Text style={{ fontSize: 24 }}>{emoji}</Text>;

export default function App() {
  return (
    <SafeAreaProvider>
      <FonteProvider>
      <VisitadosProvider>
        <NavigationContainer>
          <Abas.Navigator
            screenOptions={{
              headerTitleStyle: { fontSize: 22 },
              headerRight: () => <BotoesFonte />,
              tabBarActiveTintColor: COR.principal,
              tabBarLabelStyle: { fontSize: 18 },
              tabBarStyle: { height: 80, paddingBottom: 8 },
            }}
          >
            <Abas.Screen name="Mapa" component={MapaScreen} options={{ tabBarIcon: icone('🗺️') }} />
            <Abas.Screen name="Lugares" component={AdicionarScreen} options={{ title: 'Adicionar lugares', tabBarLabel: 'Lugares', tabBarIcon: icone('📍') }} />
            <Abas.Screen name="Viagens" component={ViagensScreen} options={{ title: 'Minhas viagens', tabBarLabel: 'Viagens', tabBarIcon: icone('📋') }} />
            <Abas.Screen name="Relatorio" component={RelatorioScreen} options={{ title: 'Relatório', tabBarIcon: icone('📊') }} />
          </Abas.Navigator>
        </NavigationContainer>
      </VisitadosProvider>
      </FonteProvider>
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}
