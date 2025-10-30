// App.js - CD Portalegrense (versão CLASSIC com cabeçalho fixo e menu inferior)
// Antes de executar, coloca o logotipo em ./assets/logo.png

import { AntDesign, Entypo, FontAwesome5, MaterialIcons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useRef, useState } from 'react';
import {
    Alert,
    Button,
    FlatList,
    Image,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

/* ------------------------- Tema / Cores ------------------------- */
const COLORS = {
  primary: '#0033A0', // azul do clube
  white: '#FFFFFF',
  lightGray: '#F7F8FB',
  muted: '#666666',
};

/* ------------------------- Header comum (com logo) ------------------------- */
function AppHeader({ title }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerInner}>
        <Image
          source={require('./assets/images/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <View style={{ marginLeft: 12 }}>
          <Text style={styles.clubName}>CD Portalegrense</Text>
          <Text style={styles.headerTitle}>{title}</Text>
        </View>
      </View>
    </View>
  );
}

/* --------------------------- Dados iniciais (mock) --------------------------- */
const initialNews = [
  { id: 'n1', title: 'Comunicado Oficial — Nova Época', date: '2025-10-01', excerpt: 'Apresentação do plantel e objetivos.', content: 'Texto completo do comunicado.' },
  { id: 'n2', title: 'Inauguração das Bancadas', date: '2025-06-15', excerpt: 'Cerimónia com sócios e direcção.', content: 'Texto completo do evento.' },
];

const initialEvents = [
  { id: 'e1', title: 'Portalegrense vs Rival FC', datetime: '2025-11-02 15:00', location: 'Estádio Municipal' },
  { id: 'e2', title: 'Noite de Fados', datetime: '2025-10-31 21:00', location: 'Sede do Clube' },
];

const initialHistory = [
  { year: '1925', text: 'Fundação do CD Portalegrense.' },
  { year: '1950', text: 'Primeiro título regional.' },
  { year: '1975', text: 'Ampliação das infraestruturas.' },
  { year: '2025', text: '100 anos: comemorações.' },
];

const initialShop = [
  { id: 'p1', name: 'Camisola Oficial', price: 25.0 },
  { id: 'p2', name: 'Cachecol Azul/Branco', price: 10.0 },
];

const Tab = createBottomTabNavigator();

/* --------------------------- Componentes / Ecrãs --------------------------- */
function SectionTitle({ title }) {
  return <Text style={styles.sectionTitle}>{title}</Text>;
}

/* Notícias */
function NewsScreen() {
  const [news, setNews] = useState(initialNews);
  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.title}</Text>
      <Text style={styles.cardDate}>{item.date}</Text>
      <Text style={styles.cardExcerpt}>{item.excerpt}</Text>
      <TouchableOpacity
        style={styles.readButton}
        onPress={() => Alert.alert(item.title, item.content)}
      >
        <Text style={styles.readButtonText}>Ler mais</Text>
      </TouchableOpacity>
    </View>
  );
  return (
    <SafeAreaView style={styles.screen}>
      <AppHeader title="Notícias & Comunicados" />
      <ScrollView contentContainerStyle={styles.container}>
        <SectionTitle title="Últimas Notícias" />
        <FlatList data={news} renderItem={renderItem} keyExtractor={i => i.id} />
      </ScrollView>
    </SafeAreaView>
  );
}

/* Eventos / Calendário */
function EventsScreen() {
  const [events, setEvents] = useState(initialEvents);
  const [title, setTitle] = useState('');
  const [datetime, setDatetime] = useState('');
  const [location, setLocation] = useState('');

  const addEvent = () => {
    if (!title || !datetime) {
      Alert.alert('Preencha título e data/hora');
      return;
    }
    const newEv = { id: `e${Date.now()}`, title, datetime, location: location || 'Local a definir' };
    setEvents([newEv, ...events]);
    setTitle('');
    setDatetime('');
    setLocation('');
    Alert.alert('Evento criado (local)', 'O evento foi adicionado ao calendário local.');
  };

  return (
    <SafeAreaView style={styles.screen}>
      <AppHeader title="Jogos & Eventos" />
      <ScrollView contentContainerStyle={styles.container}>
        <SectionTitle title="Calendário" />
        <Text style={styles.label}>Criar evento (teste)</Text>
        <TextInput placeholder="Título" value={title} onChangeText={setTitle} style={styles.input} />
        <TextInput placeholder="YYYY-MM-DD HH:MM" value={datetime} onChangeText={setDatetime} style={styles.input} />
        <TextInput placeholder="Local" value={location} onChangeText={setLocation} style={styles.input} />
        <Button title="Adicionar evento" color={COLORS.primary} onPress={addEvent} />
        <View style={{ height: 18 }} />
        <SectionTitle title="Próximos jogos" />
        {events.map(ev => (
          <View key={ev.id} style={styles.itemRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{ev.title}</Text>
              <Text style={styles.itemSubtitle}>{ev.datetime} — {ev.location}</Text>
            </View>
            <TouchableOpacity style={styles.smallButton} onPress={() => Alert.alert('Adicionar ao calendário (mock)')}>
              <Text style={{ color: COLORS.primary }}>Adicionar</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

/* Sócios & Quotas */
function MembersScreenFull() {
  const [members, setMembers] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [proof, setProof] = useState(null);

  const pickProof = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images });
    if (!result.canceled) setProof(result.assets[0].uri);
  };

  const submit = () => {
    if (!name || !email) {
      Alert.alert('Preencha nome e email');
      return;
    }
    const record = { id: `m${Date.now()}`, name, email, proof, status: 'pending' };
    setMembers([record, ...members]);
    setName('');
    setEmail('');
    setProof(null);
    Alert.alert('Inscrição submetida (local)');
  };

  const markPaid = (id) => {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, status: 'paid' } : m));
    Alert.alert('Quota marcada como paga (local)');
  };

  return (
    <SafeAreaView style={styles.screen}>
      <AppHeader title="Gestão de Sócios" />
      <ScrollView contentContainerStyle={styles.container}>
        <SectionTitle title="Novo Sócio / Inscrição" />
        <TextInput placeholder="Nome" value={name} onChangeText={setName} style={styles.input} />
        <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={styles.input} />
        <Button title="Carregar comprovativo (opcional)" color={COLORS.primary} onPress={pickProof} />
        {proof && <Image source={{ uri: proof }} style={{ width: 140, height: 90, marginTop: 8 }} />}
        <View style={{ height: 10 }} />
        <Button title="Submeter inscrição" color={COLORS.primary} onPress={submit} />
        <View style={{ height: 18 }} />
        <SectionTitle title="Sócios (local)" />
        {members.length === 0 && <Text>Nenhum sócio registado ainda.</Text>}
        {members.map(m => (
          <View key={m.id} style={styles.cardSmall}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700' }}>{m.name}</Text>
              <Text style={{ color: COLORS.muted }}>{m.email}</Text>
              <Text>Status: {m.status}</Text>
            </View>
            <TouchableOpacity style={styles.smallButton} onPress={() => markPaid(m.id)}>
              <Text style={{ color: COLORS.primary }}>Pagar Quota</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

/* História (100 anos) */
function HistoryScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <AppHeader title="História do Clube" />
      <ScrollView contentContainerStyle={styles.container}>
        <SectionTitle title="Linha do Tempo — 100 anos" />
        {initialHistory.map((h, i) => (
          <View key={i} style={styles.timelineItem}>
            <View style={styles.timelineDot} />
            <View style={{ marginLeft: 12 }}>
              <Text style={{ fontWeight: '700' }}>{h.year}</Text>
              <Text>{h.text}</Text>
            </View>
          </View>
        ))}
        <View style={{ height: 18 }} />
        <SectionTitle title="Galeria Comemorativa" />
        <Image source={{ uri: 'https://via.placeholder.com/600x200.png?text=100+anos+Portalegrense' }}
          style={{ width: '100%', height: 160, borderRadius: 6 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

/* Loja */
function ShopScreenFull() {
  const [products] = useState(initialShop);
  const [cart, setCart] = useState([]);

  const addToCart = (p) => {
    setCart([...cart, p]);
    Alert.alert('Adicionado', `${p.name} adicionado ao carrinho (local).`);
  };

  const checkout = () => {
    if (cart.length === 0) { Alert.alert('Carrinho vazio'); return; }
    const total = cart.reduce((s, it) => s + it.price, 0).toFixed(2);
    Alert.alert('Pagamento (simulado)', `Total: ${total}€`);
    setTimeout(() => { setCart([]); Alert.alert('Compra concluída (simulada)'); }, 1500);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <AppHeader title="Loja Oficial" />
      <ScrollView contentContainerStyle={styles.container}>
        <SectionTitle title="Produtos" />
        {products.map(p => (
          <View key={p.id} style={styles.cardSmall}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700' }}>{p.name}</Text>
              <Text>{p.price.toFixed(2)}€</Text>
            </View>
            <TouchableOpacity style={styles.smallButton} onPress={() => addToCart(p)}>
              <Text style={{ color: COLORS.primary }}>Adicionar</Text>
            </TouchableOpacity>
          </View>
        ))}
        <View style={{ height: 12 }} />
        <Text style={{ fontWeight: '700' }}>Carrinho</Text>
        {cart.length === 0 && <Text style={{ color: COLORS.muted }}>Vazio</Text>}
        {cart.map((c, i) => (
          <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
            <Text>{c.name}</Text>
            <Text>{c.price.toFixed(2)}€</Text>
          </View>
        ))}
        <View style={{ height: 10 }} />
        <Button title="Finalizar compra (simulado MBWay)" color={COLORS.primary} onPress={checkout} />
      </ScrollView>
    </SafeAreaView>
  );
}

/* Chat / Fórum local */
function ChatScreen() {
  const [messages, setMessages] = useState([{ id: 'm1', author: 'Admin', text: 'Bem-vindos ao fórum do clube!' }]);
  const [text, setText] = useState('');
  const scrollRef = useRef();

  const send = () => {
    if (!text.trim()) return;
    const m = { id: `m${Date.now()}`, author: 'Tu', text: text.trim() };
    setMessages(prev => [...prev, m]);
    setText('');
    setTimeout(() => setMessages(prev => [...prev, { id: `r${Date.now()}`, author: 'Adepto', text: 'Boa entrada!' }]), 1000);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <AppHeader title="Fórum de Adeptos" />
      <View style={{ flex: 1, padding: 12 }}>
        <SectionTitle title="Fórum" />
        <ScrollView style={{ flex: 1, marginBottom: 8 }} ref={scrollRef}>
          {messages.map(m => (
            <View key={m.id} style={styles.chatMessage}>
              <Text style={{ fontWeight: '700' }}>{m.author}</Text>
              <Text>{m.text}</Text>
            </View>
          ))}
        </ScrollView>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TextInput placeholder="Escreve..." value={text} onChangeText={setText} style={styles.chatInput} />
            <TouchableOpacity onPress={send} style={{ marginLeft: 8 }}>
              <AntDesign name="rightcircle" size={36} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
}

/* Multimédia */
function MediaScreen() {
  const [images, setImages] = useState([
    'https://via.placeholder.com/400x220.png?text=Portalegrense+1',
    'https://via.placeholder.com/400x220.png?text=Portalegrense+2',
  ]);

  const addImage = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images });
    if (!r.canceled) setImages([r.assets[0].uri, ...images]);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <AppHeader title="Galeria & Multimédia" />
      <ScrollView contentContainerStyle={styles.container}>
        <SectionTitle title="Galeria" />
        <Button title="Adicionar imagem" color={COLORS.primary} onPress={addImage} />
        <View style={{ height: 12 }} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {images.map((u, i) => <Image key={i} source={{ uri: u }} style={{ width: '48%', height: 120, marginBottom: 8, borderRadius: 6 }} />)}
        </View>
        <View style={{ height: 12 }} />
        <SectionTitle title="Redes Sociais" />
        <TouchableOpacity style={[styles.socialButton, { backgroundColor: '#E4405F' }]} onPress={() => Alert.alert('Instagram (mock)')}>
          <FontAwesome5 name="instagram" size={16} color="#fff" />
          <Text style={{ color: '#fff', marginLeft: 8 }}>Instagram</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

/* --------------------------- App Tab Navigator --------------------------- */
export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        initialRouteName="News"
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: COLORS.primary,
          tabBarInactiveTintColor: '#666',
          tabBarStyle: { backgroundColor: COLORS.white, borderTopColor: '#eee' },
          tabBarIcon: ({ color, size }) => {
            if (route.name === 'News') return <Entypo name="news" size={20} color={color} />;
            if (route.name === 'Events') return <MaterialIcons name="event" size={20} color={color} />;
            if (route.name === 'Members') return <FontAwesome5 name="users" size={18} color={color} />;
            if (route.name === 'History') return <MaterialIcons name="history" size={18} color={color} />;
            if (route.name === 'Shop') return <AntDesign name="shoppingcart" size={18} color={color} />;
            if (route.name === 'Chat') return <Entypo name="chat" size={18} color={color} />;
            if (route.name === 'Media') return <AntDesign name="picture" size={18} color={color} />;
            return null;
          },
        })}
      >
        <Tab.Screen name="News" component={NewsScreen} options={{ title: 'Notícias' }} />
        <Tab.Screen name="Events" component={EventsScreen} options={{ title: 'Eventos' }} />
        <Tab.Screen name="Members" component={MembersScreenFull} options={{ title: 'Sócios' }} />
        <Tab.Screen name="History" component={HistoryScreen} options={{ title: 'História' }} />
        <Tab.Screen name="Shop" component={ShopScreenFull} options={{ title: 'Loja' }} />
        <Tab.Screen name="Chat" component={ChatScreen} options={{ title: 'Fórum' }} />
        <Tab.Screen name="Media" component={MediaScreen} options={{ title: 'Multimédia' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

/* --------------------------- Styles --------------------------- */
const styles = StyleSheet.create({
  header: { backgroundColor: COLORS.primary, paddingTop: Platform.OS === 'ios' ? 36 : 18, paddingBottom: 12 },
  headerInner: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 },
  logo: { width: 56, height: 56, borderRadius: 6, backgroundColor: COLORS.white },
  clubName: { color: COLORS.white, fontWeight: '800', fontSize: 14 },
  headerTitle: { color: COLORS.white, fontSize: 12, opacity: 0.95 },
  screen: { flex: 1, backgroundColor: COLORS.white },
  container: { padding: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.primary, marginBottom: 10 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 6, padding: 8, marginBottom: 8, backgroundColor: '#fff' },
  label: { marginBottom: 6, fontWeight: '600' },
  card: { backgroundColor: COLORS.lightGray, padding: 12, borderRadius: 8, marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  cardDate: { color: COLORS.muted, marginBottom: 6 },
  cardExcerpt: { marginBottom: 8 },
  readButton: { alignSelf: 'flex-start', backgroundColor: COLORS.primary, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  readButtonText: { color: COLORS.white },
  itemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderColor: '#f0f0f0' },
  itemTitle: { fontWeight: '700' },
  itemSubtitle: { color: COLORS.muted },
  smallButton: { padding: 8, borderRadius: 6, borderWidth: 1, borderColor: COLORS.primary, backgroundColor: '#fff' },
  cardSmall: { flexDirection: 'row', alignItems: 'center', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#eee', marginBottom: 8 },
  timelineItem: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  timelineDot: { width: 10, height: 10, borderRadius: 6, backgroundColor: COLORS.primary, marginTop: 6 },
  chatMessage: { padding: 8, borderRadius: 8, backgroundColor: '#f7f7f7', marginBottom: 8 },
  chatInput: { flex: 1, borderWidth: 1, borderColor: '#ddd', padding: 8, borderRadius: 6 },
  socialButton: { marginTop: 8, padding: 10, backgroundColor: '#c32', borderRadius: 6, flexDirection: 'row', alignItems: 'center' },
});
