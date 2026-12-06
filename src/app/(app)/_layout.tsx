// Arquivo: src/app/(app)/_layout.tsx
// Guarda das rotas protegidas: sem token, redireciona para o login (RF14).
import { Redirect, Stack } from 'expo-router';
import { Carregando } from '../../components/Estados';
import { useAuth } from '../../context/AuthContext';
import { cores } from '../../theme';

export default function AppLayout() {
  const { token, carregando } = useAuth();

  if (carregando) return <Carregando />;
  if (!token) return <Redirect href="/login" />;

  return (
    <Stack screenOptions={{ headerTintColor: cores.primaria, contentStyle: { backgroundColor: cores.fundo } }}>
      {/* As abas têm o próprio cabeçalho */}
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="livro/novo" options={{ title: 'Cadastrar livro' }} />
      <Stack.Screen name="livro/[id]" options={{ title: 'Detalhes do livro' }} />
      <Stack.Screen name="livro/editar/[id]" options={{ title: 'Editar livro' }} />
    </Stack>
  );
}
