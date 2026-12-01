import React, { useEffect, useState } from 'react';
import { View, StatusBar, StyleSheet, BackHandler } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { setAudioModeAsync } from 'expo-audio';

import TelaLogin from './src/telas/TelaLogin';
import TelaPlayer from './src/telas/TelaPlayer';
import TelaMusicasSalvas from './src/telas/TelaMusicasSalvas';
import Cabecalho from './src/componentes/Cabecalho';
import MenuLateral from './src/componentes/MenuLateral';
import { musicas } from './src/dados/musicas';
import { Tela, Musica } from './src/tipos';
import { cores } from './src/tema';

export default function App() {
  return (
    <SafeAreaProvider>
      <ConteudoApp />
    </SafeAreaProvider>
  );
}

function ConteudoApp() {
  const [tela, setTela] = useState<Tela>('login');
  const [musicaAtual, setMusicaAtual] = useState<Musica | null>(null);
  const [menuAberto, setMenuAberto] = useState(false);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
  }, []);

  // Botão "voltar" do Android: fecha o menu, volta da lista para o player;
  // no player (ou no login) deixa o sistema fechar o app normalmente.
  useEffect(() => {
    const inscricao = BackHandler.addEventListener('hardwareBackPress', () => {
      if (menuAberto) {
        setMenuAberto(false);
        return true;
      }
      if (tela === 'salvas') {
        setTela('inicio');
        return true;
      }
      return false;
    });
    return () => inscricao.remove();
  }, [menuAberto, tela]);

  const indiceAtual = musicaAtual
    ? musicas.findIndex((m) => m.id === musicaAtual.id)
    : -1;

  const tocarMusica = (musica: Musica) => {
    setMusicaAtual(musica);
    setMenuAberto(false);
    setTela('inicio'); // volta para a primeira parte e a música toca
  };

  const proxima = () => {
    if (indiceAtual < 0) return;
    setMusicaAtual(musicas[(indiceAtual + 1) % musicas.length]);
  };

  const anterior = () => {
    if (indiceAtual < 0) return;
    setMusicaAtual(musicas[(indiceAtual - 1 + musicas.length) % musicas.length]);
  };

  const sair = () => {
    setMenuAberto(false);
    setMusicaAtual(null);
    setTela('login');
  };

  // 1ª tela: login
  if (tela === 'login') {
    return (
      <SafeAreaView style={estilos.areaSegura}>
        <StatusBar barStyle="dark-content" />
        <TelaLogin aoOuvir={() => setTela('inicio')} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={estilos.areaSegura}>
      <StatusBar barStyle="dark-content" />
      <Cabecalho
        aoAbrirMenu={() => setMenuAberto((aberto) => !aberto)}
        aoIrParaInicio={() => {
          setMenuAberto(false);
          setTela('inicio');
        }}
        aoClicarPerfil={sair}
      />

      <View style={estilos.corpo}>
        {tela === 'inicio' ? (
          <TelaPlayer
            musica={musicaAtual}
            aoAnterior={anterior}
            aoProxima={proxima}
            aoAbrirLista={() => setTela('salvas')}
          />
        ) : (
          <TelaMusicasSalvas musicas={musicas} aoSelecionar={tocarMusica} />
        )}

        {menuAberto && (
          <MenuLateral
            aoAbrirFavoritas={() => {
              setMenuAberto(false);
              setTela('salvas');
            }}
            aoFechar={() => setMenuAberto(false)}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  areaSegura: { flex: 1, backgroundColor: cores.verdeAgua },
  corpo: { flex: 1 },
});
