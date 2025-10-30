import AsyncStorage from '@react-native-async-storage/async-storage';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator, DrawerContentScrollView, DrawerItem } from '@react-navigation/drawer';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Dimensions,
  Image,
  Linking,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { launchImageLibrary } from 'react-native-image-picker';
import Icon from 'react-native-vector-icons/FontAwesome';

/* -------------------- Tema / Cores -------------------- */
const COLORS = {
  primary: '#0033A0', // Azul Principal
  secondary: '#FFCC00', // Amarelo/Dourado (para destaque)
  white: '#FFFFFF',
  lightGray: '#F7F8FB',
  muted: '#666666',
  accent: '#E63946', // Para alertas ou botões de ação
  success: '#4BB543',
  live: '#FF0000', // Cor para o destaque LIVE
};

const { width } = Dimensions.get('window');

/* -------------------- Header Melhorado -------------------- */
function AppHeader({ title, navigation }) {
    // Verifica se a navegação pode abrir o Drawer (se não for um ecrã de detalhe)
    const canOpenDrawer = navigation && navigation.getState().routes.some(route => 
        route.name === 'TabsStack' || route.name === 'Patrocinadores' || route.name === 'Socios' || 
        route.name === 'Historia' || route.name === 'Multimedia' || route.name === 'Bar' || 
        route.name === 'Forum' || route.name === 'Calendário' || route.name === 'Estatisticas' || 
        route.name === 'Notificacoes'
    );

    return (
        <View style={styles.header}>
            <View style={styles.headerInner}>
                
                {canOpenDrawer && (
                    <TouchableOpacity 
                        onPress={() => navigation.openDrawer()} 
                        style={{ paddingRight: 12 }}
                        hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
                    >
                        <Icon name="bars" size={24} color={COLORS.white} />
                    </TouchableOpacity>
                )}
                
                <View style={styles.logoPlaceholder}>
                     <Icon name="shield" size={24} color={COLORS.secondary} /> 
                </View>

                <View style={{ marginLeft: 12 }}>
                    <Text style={styles.clubName}>CD Portalegrense</Text>
                    <Text style={styles.headerTitle}>{title}</Text>
                </View>
            </View>
        </View>
    );
}

/* -------------------- Rodapé Patrocinador -------------------- */
function SponsorFooter() {
    return (
        <View style={styles.sponsorFooter}>
            <Text style={styles.sponsorText}>Apoio Principal:</Text>
            <Text style={styles.sponsorNameFooter}>Empresa Destaque</Text>
        </View>
    );
}

/* -------------------- Helper AsyncStorage -------------------- */
async function loadData(key, defaultValue = '') {
  try {
    const json = await AsyncStorage.getItem(key);
    return json != null ? JSON.parse(json) : defaultValue;
  } catch (e) {
    return defaultValue;
  }
}

async function saveData(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.log('Erro ao salvar', key, e);
  }
}

/* -------------------- Componentes de Conteúdo -------------------- */
function SectionTitle({ title }) {
  return <Text style={styles.sectionTitle}>{title}</Text>;
}

// -------------------- UPLOAD DE IMAGENS --------------------
async function selectImage(callback) {
    const options = {
        mediaType: 'photo',
        quality: 0.7,
        maxWidth: 800,
        maxHeight: 800,
    };

    launchImageLibrary(options, (response) => {
        if (response.didCancel) {
            console.log('Seleção cancelada');
        } else if (response.errorCode) {
            Alert.alert('Erro na Imagem', response.errorMessage);
        } else if (response.assets && response.assets.length > 0) {
            const asset = response.assets[0];
            callback({ uri: asset.uri, mimeType: asset.type, fileName: asset.fileName });
        }
    });
}
// ------------------------------------------------------------------

// -------------------- Componentes Comuns (Plantel e Estatísticas) --------------------

function PlayerCard({ player, isAdmin, onDelete }) {
    return (
        <View style={styles.playerSquadCard}>
            <View style={styles.playerNumberContainer}>
                <Text style={styles.playerNumber}>{player.number || '-'}</Text>
            </View>
            <View style={styles.playerInfoSquad}>
                <Text style={styles.playerSquadName}>{player.name}</Text>
                <Text style={styles.playerSquadDetails}>{player.position} | {player.nationality || 'Português'}</Text>
            </View>
            <Text style={styles.playerSquadRole}>{player.role || 'Jogador'}</Text>
            
            {isAdmin && onDelete && (
                <TouchableOpacity style={styles.deletePlayerButton} onPress={() => onDelete(player.id)}>
                    <Icon name="times-circle" size={20} color={COLORS.accent} />
                </TouchableOpacity>
            )}
        </View>
    );
}

function PlayerForm({ onSubmit, initialData = null }) {
    const [name, setName] = useState(initialData?.name || '');
    const [number, setNumber] = useState(initialData?.number ? String(initialData.number) : '');
    const [position, setPosition] = useState(initialData?.position || '');
    const [nationality, setNationality] = useState(initialData?.nationality || 'Português');
    const [role, setRole] = useState(initialData?.role || 'Jogador');

    const handleSubmit = () => {
        if (!name || !position || !number) {
            Alert.alert("Erro", "Nome, Número e Posição são obrigatórios.");
            return;
        }
        onSubmit({ name, number: parseInt(number), position, nationality, role });
        setName(''); setNumber(''); setPosition(''); setNationality('Português'); setRole('Jogador');
    };

    return (
        <View style={styles.card}>
            <SectionTitle title={initialData ? "Editar Jogador" : "Adicionar Jogador"} />
            <TextInput style={styles.input} placeholder="Nome Completo" value={name} onChangeText={setName} />
            <TextInput style={styles.input} placeholder="Número da Camisola" value={number} onChangeText={setNumber} keyboardType="numeric" />
            <TextInput style={styles.input} placeholder="Posição (Ex: Defesa Central)" value={position} onChangeText={setPosition} />
            <TextInput style={styles.input} placeholder="Nacionalidade" value={nationality} onChangeText={setNationality} />
            <TextInput style={styles.input} placeholder="Função (Ex: Capitão, Treinador)" value={role} onChangeText={setRole} />
            <Button title={initialData ? "Salvar Alterações" : "Adicionar ao Plantel"} color={COLORS.primary} onPress={handleSubmit} />
        </View>
    );
}

function PlayerStatCard({ player, isAdmin, onDelete }) {
    return (
        <View style={styles.playerCard}>
            <View style={styles.playerRank}>
                <Text style={styles.playerRankText}>{player.rank || '#'}</Text>
            </View>
            <View style={styles.playerAvatarPlaceholder}>
                <Icon name="user-circle" size={40} color={COLORS.muted} />
            </View>
            <View style={styles.playerInfo}>
                <Text style={styles.playerName}>{player.name}</Text>
                <Text style={styles.playerTeam}>{player.team}</Text>
            </View>
            <View style={styles.playerGoalsContainer}>
                <Text style={styles.playerGoals}>{player.goals}</Text>
                <Text style={styles.playerGoalsLabel}>Golos</Text>
            </View>
            
            {isAdmin && onDelete && (
                <TouchableOpacity style={styles.deleteButton} onPress={() => onDelete(player.id)}>
                    <Icon name="trash" size={16} color={COLORS.accent} />
                </TouchableOpacity>
            )}
        </View>
    );
}


// -------------------- ECRÃS DE CONTEÚDO COMPLETOS --------------------

// -------------------- Detalhe da Notícia --------------------
function NewsDetailScreen({ route, navigation }) {
    const { newsItem } = route.params;
  
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
            <View style={styles.headerInner}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={{ paddingRight: 12 }}>
                    <Icon name="chevron-left" size={20} color={COLORS.white} />
                </TouchableOpacity>
                <Text style={styles.clubName}>Notícia Completa</Text>
            </View>
        </View>
        <ScrollView contentContainerStyle={styles.container}>
          {newsItem?.images && newsItem.images.length > 0 && (
            <Image
              source={{ uri: newsItem.images[0].uri }}
              style={styles.newsImage}
            />
          )}
          <Text style={styles.newsDetailTitle}>{newsItem?.title || 'Notícia'}</Text>
          <Text style={styles.newsDetailBody}>{newsItem?.content || 'Conteúdo.'}</Text>
        </ScrollView>
      </SafeAreaView>
    );
}

// -------------------- Ecrã de Notícias --------------------
function NewsScreen({ isAdmin, navigation }) {
    const [news, setNews] = useState([]);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [images, setImages] = useState([]);

    useEffect(() => { loadData('@news', []).then(setNews); }, []);

    const handleAddNews = async () => {
        if (!title || !content) {
            Alert.alert('Erro', 'Título e Conteúdo são obrigatórios.');
            return;
        }

        const newNewsItem = {
            id: `n${Date.now()}`,
            title,
            content,
            date: new Date().toLocaleDateString('pt-PT'),
            images,
        };

        const updated = [newNewsItem, ...news];
        setNews(updated);
        await saveData('@news', updated);
        setTitle('');
        setContent('');
        setImages([]);
        Alert.alert('Sucesso', 'Notícia Publicada!');
    };
    
    const handleSelectImage = () => {
        selectImage((imageAsset) => {
            setImages([imageAsset]);
            Alert.alert("Imagem Adicionada", "A imagem foi associada à notícia.");
        });
    };

    const handleDeleteNews = async (id) => {
        const updated = news.filter(n => n.id !== id);
        setNews(updated);
        await saveData('@news', updated);
    };

    return (
        <SafeAreaView style={styles.screen}>
            <AppHeader title="Notícias do Clube" navigation={navigation} />
            <ScrollView contentContainerStyle={styles.container}>
                
                {isAdmin && (
                    <View style={styles.card}>
                        <SectionTitle title="Publicar Nova Notícia" />
                        <TextInput style={styles.input} placeholder="Título da Notícia" value={title} onChangeText={setTitle} />
                        <TextInput style={[styles.input, { height: 100 }]} placeholder="Conteúdo Completo" value={content} onChangeText={setContent} multiline />
                        
                        {images.length > 0 ? (
                            <View style={{ marginBottom: 10, flexDirection: 'row', alignItems: 'center' }}>
                                <Icon name="check-circle" size={20} color={COLORS.success} />
                                <Text style={{ marginLeft: 8, color: COLORS.success, fontWeight: 'bold' }}>Imagem Principal Selecionada!</Text>
                                <TouchableOpacity onPress={() => setImages([])} style={{ marginLeft: 'auto' }}>
                                    <Icon name="times" size={18} color={COLORS.accent} />
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <TouchableOpacity style={styles.imageUploadButton} onPress={handleSelectImage}>
                                <Icon name="upload" size={18} color={COLORS.white} />
                                <Text style={styles.imageUploadText}>Adicionar Imagem</Text>
                            </TouchableOpacity>
                        )}
                        
                        <Button title="Publicar" color={COLORS.primary} onPress={handleAddNews} />
                    </View>
                )}

                <SectionTitle title="Últimas Notícias" />
                {news.length === 0 ? (
                    <Text style={{ color: COLORS.muted }}>Ainda não há notícias publicadas.</Text>
                ) : (
                    news.map((item) => (
                        <View key={item.id} style={styles.newsCard}>
                            {item.images && item.images.length > 0 ? (
                                <Image source={{ uri: item.images[0].uri }} style={styles.newsCardImage} />
                            ) : (
                                <View style={styles.newsCardImagePlaceholder}>
                                    <Icon name="image" size={50} color={COLORS.white} />
                                </View>
                            )}
                            <View style={styles.cardContent}>
                                <Text style={styles.newsCardTitle}>{item.title}</Text>
                                <Text style={{ color: COLORS.muted, fontSize: 12 }}>Publicado em {item.date}</Text>
                                <TouchableOpacity onPress={() => navigation.navigate('NoticiaDetalhe', { newsItem: item })}>
                                    <Text style={styles.readMore}>Ler Mais &gt;&gt;</Text>
                                </TouchableOpacity>
                                {isAdmin && (
                                    <TouchableOpacity style={{ position: 'absolute', top: 15, right: 15 }} onPress={() => handleDeleteNews(item.id)}>
                                        <Icon name="trash" size={20} color={COLORS.accent} />
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

// -------------------- Ecrã de Agenda/Eventos --------------------
function EventsScreen({ isAdmin, navigation }) {
    const [events, setEvents] = useState([]);
    const [title, setTitle] = useState('');
    const [date, setDate] = useState('');

    useEffect(() => { 
        loadData('@events', [{ id: 'e1', title: 'Jogo em Casa vs Rival A', date: '2025-11-15', status: 'LIVE' }]).then(setEvents); 
    }, []);

    const handleAddEvent = async () => {
        if (!title || !date) {
            Alert.alert('Erro', 'Título e Data são obrigatórios.');
            return;
        }

        const newEvent = {
            id: `e${Date.now()}`,
            title,
            date,
            status: 'Próximo',
        };

        const updated = [newEvent, ...events];
        setEvents(updated);
        await saveData('@events', updated);
        setTitle('');
        setDate('');
        Alert.alert('Sucesso', 'Evento agendado!');
    };

    const handleDeleteEvent = async (id) => {
        const updated = events.filter(e => e.id !== id);
        setEvents(updated);
        await saveData('@events', updated);
    };

    return (
        <SafeAreaView style={styles.screen}>
            <AppHeader title="Agenda e Jogos" navigation={navigation} />
            <ScrollView contentContainerStyle={styles.container}>
                
                {isAdmin && (
                    <View style={styles.card}>
                        <SectionTitle title="Agendar Novo Evento" />
                        <TextInput style={styles.input} placeholder="Título (Ex: Jogo da 10ª Jornada)" value={title} onChangeText={setTitle} />
                        <TextInput style={styles.input} placeholder="Data (Ex: 2025-11-15)" value={date} onChangeText={setDate} />
                        <Button title="Agendar Jogo/Evento" color={COLORS.primary} onPress={handleAddEvent} />
                    </View>
                )}

                <SectionTitle title="Próximos Eventos" />
                {events.length === 0 ? (
                    <Text style={{ color: COLORS.muted }}>Não há eventos agendados.</Text>
                ) : (
                    events.map((event) => (
                        <View key={event.id} style={styles.eventCard}>
                            <View style={styles.eventDateContainer}>
                                <Text style={styles.eventDateDay}>{event.date.split('-')[2]}</Text>
                                <Text style={styles.eventDateMonth}>{event.date.split('-')[1]}</Text>
                            </View>
                            <View style={styles.eventDetails}>
                                <Text style={styles.eventTitle}>{event.title}</Text>
                                <Text style={styles.eventSubtitle}>Local: Campo Municipal | Hora: 15:00</Text>
                            </View>
                            {event.status === 'LIVE' && (
                                <Text style={styles.liveBadge}>LIVE</Text>
                            )}
                            {isAdmin && (
                                <TouchableOpacity style={{ position: 'absolute', top: 5, right: 5 }} onPress={() => handleDeleteEvent(event.id)}>
                                    <Icon name="trash" size={18} color={COLORS.accent} />
                                </TouchableOpacity>
                            )}
                        </View>
                    ))
                )}
                
                <View style={{ marginTop: 20 }}>
                    <Button title="Ver Calendário Detalhado" color={COLORS.secondary} onPress={() => navigation.navigate('Calendário')} />
                </View>
                
            </ScrollView>
        </SafeAreaView>
    );
}

// -------------------- Ecrã de Equipas --------------------
function TeamsScreen({ navigation }) {
    return (
        <SafeAreaView style={styles.screen}>
            <AppHeader title="As Nossas Equipas" navigation={navigation} />
            <ScrollView contentContainerStyle={styles.container}>
                <SectionTitle title="Nível Sénior" />
                <TouchableOpacity style={[styles.card, styles.teamCard]} onPress={() => navigation.navigate('Equipa Sénior')}>
                    <Text style={styles.teamCardTitle}>Equipa Sénior A</Text>
                    <Text style={styles.teamCardSubtitle}>Campeonato Distrital | 1ª Divisão</Text>
                    <Icon name="angle-right" size={24} color={COLORS.white} style={styles.teamCardIcon} />
                </TouchableOpacity>

                <SectionTitle title="Nível de Formação" />
                <TouchableOpacity style={[styles.card, styles.teamCard]} onPress={() => navigation.navigate('Formação')}>
                    <Text style={styles.teamCardTitle}>Futebol de Formação</Text>
                    <Text style={styles.teamCardSubtitle}>Sub-19, Sub-17 e Escolas</Text>
                    <Icon name="angle-right" size={24} color={COLORS.white} style={styles.teamCardIcon} />
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

// -------------------- Ecrã Equipa Sénior --------------------
function SenioresScreen({ isAdmin, navigation }) {
    const [squad, setSquad] = useState([]);

    useEffect(() => { 
        loadData('@seniorSquad', [
            { id: 'p1', name: 'Ricardo Neves', number: 1, position: 'Guarda-Redes', nationality: 'Português', role: 'Capitão' },
            { id: 'p2', name: 'Miguel Costa', number: 10, position: 'Médio Ofensivo', nationality: 'Português', role: 'Melhor Marcador' },
            { id: 'p3', name: 'João Santos', number: 5, position: 'Defesa Central', nationality: 'Brasileiro', role: 'Jogador' },
        ]).then(setSquad); 
    }, []);

    const handleAddPlayer = async (newPlayer) => {
        const playerWithId = { id: `s${Date.now()}`, ...newPlayer };
        const updated = [...squad, playerWithId].sort((a, b) => a.number - b.number);
        setSquad(updated);
        await saveData('@seniorSquad', updated);
        Alert.alert("Sucesso", `${newPlayer.name} adicionado ao plantel Sénior.`);
    };

    const handleDeletePlayer = async (id) => {
        const updated = squad.filter(p => p.id !== id);
        setSquad(updated);
        await saveData('@seniorSquad', updated);
    };

    return (
        <SafeAreaView style={styles.screen}>
            <AppHeader title="Plantel Sénior A" navigation={navigation} />
            <ScrollView contentContainerStyle={styles.container}>
                
                <SectionTitle title="Plantel Principal" />
                {squad.map(player => (
                    <PlayerCard key={player.id} player={player} isAdmin={isAdmin} onDelete={handleDeletePlayer} />
                ))}
                
                {squad.length === 0 && <Text style={{ color: COLORS.muted }}>Plantel em construção.</Text>}

                <SectionTitle title="Equipa Técnica" />
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Treinador Principal: António Silva</Text>
                    <Text style={{ color: COLORS.muted }}>Treinador Adjunto: Rui Gomes</Text>
                    <Text style={{ color: COLORS.muted }}>Fisioterapeuta: Maria Lopes</Text>
                </View>

                {isAdmin && <PlayerForm onSubmit={handleAddPlayer} />}
                
            </ScrollView>
        </SafeAreaView>
    );
}

// -------------------- Ecrã Formação --------------------
function FormacaoScreen({ isAdmin, navigation }) {
    const [squad, setSquad] = useState([]);
    
    useEffect(() => { 
        loadData('@formationSquad', [
            { id: 'f1', name: 'Pedro Alves', number: 1, position: 'Guarda-Redes', nationality: 'Português', role: 'Sub-19' },
            { id: 'f2', name: 'Tiago Dias', number: 7, position: 'Avançado', nationality: 'Português', role: 'Sub-17' },
        ]).then(setSquad); 
    }, []);

    const handleAddPlayer = async (newPlayer) => {
        const playerWithId = { id: `f${Date.now()}`, ...newPlayer };
        const updated = [...squad, playerWithId].sort((a, b) => a.number - b.number);
        setSquad(updated);
        await saveData('@formationSquad', updated);
        Alert.alert("Sucesso", `${newPlayer.name} adicionado ao plantel da Formação.`);
    };

    const handleDeletePlayer = async (id) => {
        const updated = squad.filter(p => p.id !== id);
        setSquad(updated);
        await saveData('@formationSquad', updated);
    };

    return (
        <SafeAreaView style={styles.screen}>
            <AppHeader title="Futebol de Formação" navigation={navigation} />
            <ScrollView contentContainerStyle={styles.container}>
                
                <SectionTitle title="Plantel em Destaque" />
                {squad.map(player => (
                    <PlayerCard key={player.id} player={player} isAdmin={isAdmin} onDelete={handleDeletePlayer} />
                ))}
                
                <SectionTitle title="Estrutura e Coordenação" />
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Coordenador Técnico: Jorge Nuno</Text>
                    <Text style={{ color: COLORS.muted }}>Horários de Treinos e Inscrições na Secretaria.</Text>
                </View>

                {isAdmin && <PlayerForm onSubmit={handleAddPlayer} />}
                
            </ScrollView>
        </SafeAreaView>
    );
}

// -------------------- Ecrã de Estatísticas --------------------
function StatsScreen({ isAdmin, navigation }) {
    const [topScorers, setTopScorers] = useState([]);
    const [newName, setNewName] = useState('');
    const [newTeam, setNewTeam] = useState('CD Portalegrense');
    const [newGoals, setNewGoals] = useState('');

    useEffect(() => { 
        loadData('@topScorers', [
            { id: 't1', name: 'João Silva', team: 'CD Portalegrense', goals: 15, rank: 1 },
            { id: 't2', name: 'Rival Top', team: 'Rival A', goals: 12, rank: 2 },
            { id: 't3', name: 'Miguel Costa', team: 'CD Portalegrense', goals: 10, rank: 3 },
        ]).then(setTopScorers); 
    }, []);
    
    const sortAndRankScorers = (scorers) => {
        return scorers
        .sort((a, b) => b.goals - a.goals)
        .map((s, index) => ({ ...s, rank: index + 1 }));
    };

    const addScorer = async () => {
        const goalsNum = parseInt(newGoals);
        if (!newName || isNaN(goalsNum) || goalsNum < 0) {
            Alert.alert("Erro", "Nome e número de Golos válidos são obrigatórios.");
            return;
        }
        const newScorer = {
        id: `s${Date.now()}`,
        name: newName,
        team: newTeam,
        goals: goalsNum,
        };
        
        const updated = sortAndRankScorers([newScorer, ...topScorers.filter(s => s.id !== 'new')]);
        setTopScorers(updated);
        await saveData('@topScorers', updated);
        setNewName(''); setNewGoals('');
        Alert.alert("Sucesso", "Jogador adicionado/atualizado.");
    };

    const deleteScorer = async (id) => {
        const updated = sortAndRankScorers(topScorers.filter(s => s.id !== id));
        setTopScorers(updated);
        await saveData('@topScorers', updated);
    };

    return (
        <SafeAreaView style={styles.screen}>
            <AppHeader title="Estatísticas Oficiais" navigation={navigation} />
            <ScrollView contentContainerStyle={styles.container}>
                
                <SectionTitle title="Melhor Marcador" />
                
                {topScorers.map((s) => (
                    <PlayerStatCard key={s.id} player={s} isAdmin={isAdmin} onDelete={deleteScorer} />
                ))}

                {isAdmin && (
                    <View style={styles.card}>
                        <SectionTitle title="Gerir Marcador" />
                        <TextInput style={styles.input} placeholder="Nome do Jogador" value={newName} onChangeText={setNewName} />
                        <TextInput style={styles.input} placeholder="Equipa (CD Portalegrense ou Rival)" value={newTeam} onChangeText={setNewTeam} />
                        <TextInput style={styles.input} placeholder="Número de Golos" value={newGoals} onChangeText={setNewGoals} keyboardType="numeric" />
                        
                        <Button title="Adicionar/Atualizar Marcador" color={COLORS.primary} onPress={addScorer} />
                    </View>
                )}
                
                <SectionTitle title="Estatísticas Gerais da Liga" />
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Próximo Jogo</Text>
                    <Text>CD Portalegrense: **Melhor Ataque** (45 Golos)</Text>
                    <Text>Rival Z: **Melhor Defesa** (12 Golos Sofridos)</Text>
                    <View style={{ marginTop: 10 }}>
                        <Button title="Ver Tabela Completa" color={COLORS.secondary} onPress={() => Alert.alert("Estatísticas", "Tabela completa da liga em desenvolvimento.")} />
                    </View>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

// -------------------- Ecrã de Notificações --------------------
function NotificationsScreen({ isAdmin, navigation }) {
    const [notifications, setNotifications] = useState([]);
    const [newTitle, setNewTitle] = useState('');
    const [newBody, setNewBody] = useState('');

    useEffect(() => { loadData('@notifications', []).then(setNotifications); }, []);

    const sendNotification = async () => {
        if (!newTitle || !newBody) {
            Alert.alert("Erro", "Título e Conteúdo são obrigatórios.");
            return;
        }

        const newNotif = {
            id: `n${Date.now()}`,
            title: newTitle,
            body: newBody,
            date: new Date().toLocaleTimeString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
            read: false,
        };

        const updated = [newNotif, ...notifications];
        setNotifications(updated);
        await saveData('@notifications', updated);

        setNewTitle('');
        setNewBody('');
        Alert.alert("Notificação Enviada!", `A notificação "${newTitle}" foi adicionada ao centro.`);
    };
    
    const markAsRead = async (id) => {
        const updated = notifications.map(n => n.id === id ? { ...n, read: true } : n);
        setNotifications(updated);
        await saveData('@notifications', updated);
    };

    return (
        <SafeAreaView style={styles.screen}>
            <AppHeader title="Centro de Notificações" navigation={navigation} />
            <ScrollView contentContainerStyle={styles.container}>
                
                {isAdmin && (
                    <View style={styles.card}>
                        <SectionTitle title="Enviar Notificação Push" />
                        <TextInput style={styles.input} placeholder="Título Curto (Ex: Golo!" value={newTitle} onChangeText={setNewTitle} />
                        <TextInput style={[styles.input, { height: 60 }]} placeholder="Corpo da Mensagem (Ex: Miguel Costa marca o 1-0!)" value={newBody} onChangeText={setNewBody} multiline />
                        
                        <Button title="Simular Envio de Notificação" color={COLORS.accent} onPress={sendNotification} />
                        <Text style={{ fontSize: 12, color: COLORS.muted, marginTop: 8 }}>* Na versão real, isto enviaria para todos os utilizadores.</Text>
                    </View>
                )}
                
                <SectionTitle title="Histórico de Alertas" />

                {notifications.length === 0 ? (
                    <Text style={{ color: COLORS.muted }}>Não há notificações recentes.</Text>
                ) : (
                    notifications.map(n => (
                        <TouchableOpacity 
                            key={n.id} 
                            style={[styles.notificationCard, n.read ? styles.notificationRead : {}]}
                            onPress={() => markAsRead(n.id)}
                            activeOpacity={0.8}
                        >
                            <View style={styles.notificationIcon}>
                                <Icon name={n.read ? "envelope-open-o" : "bell"} size={20} color={n.read ? COLORS.muted : COLORS.primary} />
                            </View>
                            <View style={styles.notificationTextContent}>
                                <Text style={[styles.notificationTitle, n.read ? { fontWeight: '400' } : {}]}>{n.title}</Text>
                                <Text style={styles.notificationBody} numberOfLines={2}>{n.body}</Text>
                            </View>
                            <Text style={styles.notificationDate}>{n.date}</Text>
                        </TouchableOpacity>
                    ))
                )}
                
            </ScrollView>
        </SafeAreaView>
    );
}

// -------------------- Ecrã Multimédia --------------------
function MultimediaScreen({ isAdmin, navigation }) {
    const [mediaItems, setMediaItems] = useState([]);
    const [description, setDescription] = useState('');

    useEffect(() => { 
        loadData('@mediaGallery', []).then(setMediaItems); 
    }, []);

    const handleUploadToGallery = () => {
        selectImage(async (imageAsset) => {
            const newItem = {
                id: `m${Date.now()}`,
                type: 'photo',
                uri: imageAsset.uri,
                description: description || `Foto da Galeria (${new Date().toLocaleDateString('pt-PT')})`,
            };
            
            const updated = [newItem, ...mediaItems];
            setMediaItems(updated);
            await saveData('@mediaGallery', updated);
            setDescription('');
            Alert.alert("Sucesso", "Imagem adicionada à galeria!");
        });
    };

    const handleDeleteMedia = async (id) => {
        const updated = mediaItems.filter(m => m.id !== id);
        setMediaItems(updated);
        await saveData('@mediaGallery', updated);
    };

    return (
        <SafeAreaView style={styles.screen}>
            <AppHeader title="Centro de Mídia" navigation={navigation} />
            <ScrollView contentContainerStyle={styles.container}>
                
                {isAdmin && (
                    <View style={styles.card}>
                        <SectionTitle title="Gerir Galeria" />
                        <TextInput style={styles.input} placeholder="Descrição (Opcional)" value={description} onChangeText={setDescription} />
                        <Button title="Escolher e Publicar Imagem" color={COLORS.primary} onPress={handleUploadToGallery} />
                        <Text style={{ fontSize: 12, color: COLORS.muted, marginTop: 8 }}>* Na versão real, vídeos seriam tratados separadamente.</Text>
                    </View>
                )}

                <SectionTitle title="Galeria de Fotos" />
                {mediaItems.length === 0 ? (
                    <Text style={{ color: COLORS.muted }}>Galeria vazia. Adicione fotos!</Text>
                ) : (
                    <View style={styles.galleryContainer}>
                        {mediaItems.map(item => (
                            <View key={item.id} style={styles.galleryItem}>
                                <Image source={{ uri: item.uri }} style={styles.galleryImage} />
                                <Text style={styles.galleryCaption} numberOfLines={1}>{item.description}</Text>
                                {isAdmin && (
                                    <TouchableOpacity style={styles.galleryDeleteButton} onPress={() => handleDeleteMedia(item.id)}>
                                        <Icon name="trash" size={16} color={COLORS.accent} />
                                    </TouchableOpacity>
                                )}
                            </View>
                        ))}
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}


// -------------------- ECRÃS DE CONTEÚDO SIMPLES (Institucionais/Templates) --------------------

function HomeScreen({ navigation }) {
    return (
        <SafeAreaView style={styles.screen}>
          <AppHeader title="Início" navigation={navigation} />
          <ScrollView contentContainerStyle={styles.container}>
            <SectionTitle title="Destaques" />
            <View style={styles.card}>
                <Text style={styles.cardTitle}>Próximo Jogo Sénior</Text>
                <Text style={{ color: COLORS.primary }}>CD Portalegrense vs Rival Z | Sábado às 15:00</Text>
                <Text style={{ color: COLORS.muted, marginTop: 5 }}>Venha apoiar o nosso clube!</Text>
            </View>
            <SectionTitle title="Patrocinador em Foco" />
            <SponsorCard sponsor={{ name: "Patrocinador Geral", logo: "briefcase", description: "O seu apoio é vital para o clube." }} />
          </ScrollView>
        </SafeAreaView>
      );
}

function SponsorCard({ sponsor }) {
    return (
        <View style={[styles.card, { flexDirection: 'row', alignItems: 'center' }]}>
            <Icon name={sponsor.logo} size={40} color={COLORS.secondary} style={{ marginRight: 15 }} />
            <View>
                <Text style={styles.cardTitle}>{sponsor.name}</Text>
                <Text style={{ color: COLORS.muted, width: 250 }}>{sponsor.description}</Text>
            </View>
        </View>
    );
}

function SponsorsScreen({ isAdmin, navigation }) {
    return (
        <SafeAreaView style={styles.screen}>
            <AppHeader title="Apoios e Patrocinadores" navigation={navigation} />
            <ScrollView contentContainerStyle={styles.container}>
                <SectionTitle title="Patrocinadores Oficiais" />
                <SponsorCard sponsor={{ name: "Patrocinador Ouro", logo: "trophy", description: "O maior apoio ao CD Portalegrense." }} />
                <SponsorCard sponsor={{ name: "Patrocinador Prata", logo: "star", description: "Apoio à formação e equipamentos." }} />
                <SectionTitle title="Tornar-se Patrocinador" />
                <View style={styles.card}>
                    <Text style={{ color: COLORS.primary, fontWeight: 'bold' }}>Ajude o clube a crescer!</Text>
                    <Text style={{ color: COLORS.muted, marginTop: 5 }}>Contacte-nos para mais detalhes sobre os pacotes de patrocínio.</Text>
                    <Button title="Contactar" color={COLORS.primary} onPress={() => Alert.alert("Contacto", "Email: patrocinios@cdportalegrense.pt")} />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

function SociosScreen({ isAdmin, navigation }) {
    return (
        <SafeAreaView style={styles.screen}>
          <AppHeader title="Zona de Sócios" navigation={navigation} />
          <ScrollView contentContainerStyle={styles.container}>
            <SectionTitle title="O Cartão de Sócio" />
            <View style={styles.card}>
                <Text style={styles.cardTitle}>Vantagens Exclusivas</Text>
                <Text>* Entrada gratuita em jogos (casa)</Text>
                <Text>* Descontos na Loja e Bar do Clube</Text>
                <Text>* Participação em Assembleias</Text>
            </View>
            <Button title="Fazer/Renovar Cartão" color={COLORS.primary} onPress={() => Alert.alert("Sócio", "Formulário de inscrição/renovação em breve!")} />
            <SectionTitle title="Quota Anual" />
            <View style={styles.card}>
                <Text style={styles.cardTitle}>Valor: 50€/Ano (Sénior)</Text>
            </View>
          </ScrollView>
        </SafeAreaView>
    );
}

function ShopScreen({ isAdmin, navigation }) {
    return (
        <SafeAreaView style={styles.screen}>
          <AppHeader title="Loja Oficial" navigation={navigation} />
          <ScrollView contentContainerStyle={styles.container}>
            <SectionTitle title="Produtos em Destaque" />
            <View style={styles.card}>
                <Text style={styles.cardTitle}>Camisola Principal 2024/25</Text>
                <Text style={{ color: COLORS.accent, fontWeight: 'bold' }}>Preço: 45€</Text>
                <Button title="Comprar Agora" color={COLORS.secondary} />
            </View>
            <View style={styles.card}>
                <Text style={styles.cardTitle}>Cachecol Oficial</Text>
                <Text style={{ color: COLORS.accent, fontWeight: 'bold' }}>Preço: 10€</Text>
            </View>
            <SectionTitle title="Encomendas" />
            <Text style={{ color: COLORS.muted }}>Fazemos envios para todo o país.</Text>
          </ScrollView>
        </SafeAreaView>
    );
}

function BarScreen({ isAdmin, navigation }) {
    return (
        <SafeAreaView style={styles.screen}>
          <AppHeader title="Bar do Clube" navigation={navigation} />
          <ScrollView contentContainerStyle={styles.container}>
            <SectionTitle title="Menu e Horário" />
            <View style={styles.card}>
                <Text style={styles.cardTitle}>Horário de Funcionamento</Text>
                <Text>Terça a Sexta: 17h00 - 23h00</Text>
                <Text>Sábados (Dia de Jogo): 09h00 - 01h00</Text>
            </View>
            <View style={styles.card}>
                <Text style={styles.cardTitle}>Promoções</Text>
                <Text style={{ color: COLORS.accent }}>Bifana e Cerveja por 5€!</Text>
            </View>
          </ScrollView>
        </SafeAreaView>
    );
}

function HistoriaScreen({ isAdmin, navigation }) {
    return (
        <SafeAreaView style={styles.screen}>
          <AppHeader title="História do Clube" navigation={navigation} />
          <ScrollView contentContainerStyle={styles.container}>
            <SectionTitle title="Fundação" />
            <View style={styles.card}>
                <Text style={styles.cardTitle}>CD Portalegrense, Fundado em 1947.</Text>
                <Text style={{ color: COLORS.muted, lineHeight: 22 }}>O Clube Desportivo Portalegrense nasceu da fusão de dois clubes locais, unindo a cidade em torno das cores azul e amarelo.</Text>
            </View>
            <SectionTitle title="Títulos" />
            <View style={styles.card}>
                <Text style={styles.cardTitle}>Palmarés</Text>
                <Text>* 5 Campeonatos Distritais</Text>
                <Text>* 3 Taças Distritais</Text>
            </View>
          </ScrollView>
        </SafeAreaView>
    );
}

function ContactosScreen({ isAdmin, navigation }) {
    return (
        <SafeAreaView style={styles.screen}>
          <AppHeader title="Contactos e Redes" navigation={navigation} />
          <ScrollView contentContainerStyle={styles.container}>
            <SectionTitle title="Contactos Oficiais" />
            <View style={styles.card}>
                <Text style={styles.cardTitle}>Sede do Clube</Text>
                <Text>Rua da Vitória, nº 10, Portalegre</Text>
            </View>
            <Button title="Ligar para a Secretaria" color={COLORS.primary} onPress={() => Linking.openURL('tel:912345678')} />
            <SectionTitle title="Redes Sociais" />
            <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginVertical: 10 }}>
                <TouchableOpacity onPress={() => Linking.openURL('https://facebook.com')}>
                    <Icon name="facebook-square" size={40} color={COLORS.primary} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => Linking.openURL('https://instagram.com')}>
                    <Icon name="instagram" size={40} color={COLORS.accent} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => Linking.openURL('https://youtube.com')}>
                    <Icon name="youtube-play" size={40} color={COLORS.live} />
                </TouchableOpacity>
            </View>
          </ScrollView>
        </SafeAreaView>
    );
}

function CalendarScreen({ navigation }) {
    return (
        <SafeAreaView style={styles.screen}>
            <AppHeader title="Calendário Detalhado" navigation={navigation} />
            <ScrollView contentContainerStyle={styles.container}>
                <Calendar
                    style={{ borderRadius: 10, elevation: 2 }}
                    markedDates={{
                        '2025-11-15': { selected: true, marked: true, dotColor: 'red' },
                        '2025-11-22': { marked: true, dotColor: 'blue' }
                    }}
                    theme={{
                        selectedDayBackgroundColor: COLORS.primary,
                        todayTextColor: COLORS.accent,
                        arrowColor: COLORS.primary,
                    }}
                />
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Legenda:</Text>
                    <Text>🔴 Jogo Sénior em Casa (15 Nov)</Text>
                    <Text>🔵 Jogo Formação (22 Nov)</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}


/* -------------------- Drawer / Menu Lateral -------------------- */
function CustomDrawerContent(props) {
  return (
    <DrawerContentScrollView {...props}>
      <View style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray, marginBottom: 10 }}>
         <Text style={{ fontWeight: 'bold', fontSize: 18, color: COLORS.primary }}>CD Portalegrense</Text>
         <Text style={{ fontSize: 14, color: COLORS.muted }}>Menu Institucional</Text>
      </View>
      
      {/* Opções de Navegação Principal (Tabs) */}
      <DrawerItem label="Início" onPress={() => props.navigation.navigate('TabsStack', { screen: 'Home' })} icon={({color, size}) => <Icon name="home" size={size} color={COLORS.primary} />} />
      <DrawerItem label="Notícias" onPress={() => props.navigation.navigate('TabsStack', { screen: 'NewsStack' })} icon={({color, size}) => <Icon name="newspaper-o" size={size} color={COLORS.primary} />} />
      <DrawerItem label="Agenda" onPress={() => props.navigation.navigate('TabsStack', { screen: 'AgendaStack' })} icon={({color, size}) => <Icon name="calendar" size={size} color={COLORS.primary} />} />
      <DrawerItem label="Equipas" onPress={() => props.navigation.navigate('TabsStack', { screen: 'TeamsStack' })} icon={({color, size}) => <Icon name="users" size={size} color={COLORS.primary} />} />
      <DrawerItem label="Loja" onPress={() => props.navigation.navigate('TabsStack', { screen: 'Shop' })} icon={({color, size}) => <Icon name="shopping-cart" size={size} color={COLORS.primary} />} />

      <View style={{ height: 1, backgroundColor: COLORS.lightGray, marginVertical: 10 }} /> 

      {/* Opções Secundárias e Institucionais (Ecrãs do Drawer) */}
      <DrawerItem label="Sócios" onPress={() => props.navigation.navigate('Socios')} icon={({color, size}) => <Icon name="user" size={size} color={COLORS.primary} />} />
      <DrawerItem label="História" onPress={() => props.navigation.navigate('Historia')} icon={({color, size}) => <Icon name="history" size={size} color={COLORS.primary} />} />
      <DrawerItem label="Multimédia" onPress={() => props.navigation.navigate('Multimedia')} icon={({color, size}) => <Icon name="image" size={size} color={COLORS.primary} />} />
      <DrawerItem label="Patrocinadores" onPress={() => props.navigation.navigate('Patrocinadores')} icon={({color, size}) => <Icon name="handshake-o" size={size} color={COLORS.primary} />} />
      <DrawerItem label="Estatísticas" onPress={() => props.navigation.navigate('Estatisticas')} icon={({color, size}) => <Icon name="bar-chart" size={size} color={COLORS.primary} />} />
      <DrawerItem label="Notificações" onPress={() => props.navigation.navigate('Notificacoes')} icon={({color, size}) => <Icon name="bell" size={size} color={COLORS.primary} />} />
      <DrawerItem label="Bar do Clube" onPress={() => props.navigation.navigate('Bar')} icon={({color, size}) => <Icon name="beer" size={size} color={COLORS.primary} />} />
      <DrawerItem label="Contactos" onPress={() => props.navigation.navigate('Forum')} icon={({color, size}) => <Icon name="map-marker" size={size} color={COLORS.primary} />} />
      <DrawerItem label="Calendário Detalhado" onPress={() => props.navigation.navigate('Calendário')} icon={({color, size}) => <Icon name="calendar-o" size={size} color={COLORS.primary} />} />
    </DrawerContentScrollView>
  );
}

/* -------------------- Navegadores -------------------- */
const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();
const Stack = createStackNavigator();

function NewsStackNavigator({ isAdmin }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="NewsMain">{({ navigation }) => <NewsScreen isAdmin={isAdmin} navigation={navigation} />}</Stack.Screen>
      <Stack.Screen name="NoticiaDetalhe" component={NewsDetailScreen} />
    </Stack.Navigator>
  );
}

function EventsStackNavigator({ isAdmin }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="EventsMain">{({ navigation }) => <EventsScreen isAdmin={isAdmin} navigation={navigation} />}</Stack.Screen>
      <Stack.Screen name="Calendário" component={CalendarScreen} />
    </Stack.Navigator>
  );
}

function TeamsStackNavigator({ isAdmin }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TeamsMain" component={TeamsScreen} />
      <Stack.Screen name="Equipa Sénior">{({ navigation }) => <SenioresScreen isAdmin={isAdmin} navigation={navigation} />}</Stack.Screen>
      <Stack.Screen name="Formação">{({ navigation }) => <FormacaoScreen isAdmin={isAdmin} navigation={navigation} />}</Stack.Screen>
    </Stack.Navigator>
  );
}

function Tabs({ isAdmin }) {
  return (
    <Tab.Navigator 
      screenOptions={{ 
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarStyle: { height: 60, paddingBottom: 5, paddingTop: 5, backgroundColor: COLORS.white }, 
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: 'Início', tabBarIcon: ({ color }) => <Icon name="home" size={20} color={color} /> }} />
      <Tab.Screen name="NewsStack" options={{ tabBarLabel: 'Notícias', tabBarIcon: ({ color }) => <Icon name="newspaper-o" size={20} color={color} /> }}>{() => <NewsStackNavigator isAdmin={isAdmin} />}</Tab.Screen>
      <Tab.Screen name="AgendaStack" options={{ tabBarLabel: 'Agenda', tabBarIcon: ({ color }) => <Icon name="calendar" size={20} color={color} /> }}>{() => <EventsStackNavigator isAdmin={isAdmin} />}</Tab.Screen>
      <Tab.Screen name="TeamsStack" options={{ tabBarLabel: 'Equipas', tabBarIcon: ({ color }) => <Icon name="users" size={20} color={color} /> }}>{() => <TeamsStackNavigator isAdmin={isAdmin} />}</Tab.Screen>
      <Tab.Screen name="Shop" options={{ tabBarLabel: 'Loja', tabBarIcon: ({ color }) => <Icon name="shopping-cart" size={20} color={color} /> }}>
        {() => (<><ShopScreen isAdmin={isAdmin} /><SponsorFooter /></>)}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function App() {
  const [isAdmin] = useState(true); // O estado de Admin está aqui

  return (
    <NavigationContainer>
      <Drawer.Navigator 
        drawerContent={(props) => <CustomDrawerContent {...props} />}
        screenOptions={{
            headerShown: false,
            drawerContentContainerStyle: { flex: 1 }, 
        }}
      >
        <Drawer.Screen name="TabsStack">{() => <Tabs isAdmin={isAdmin} />}</Drawer.Screen>
        
        {/* Ecrãs diretos do Drawer */}
        <Drawer.Screen name="Socios">{({ navigation }) => <SociosScreen isAdmin={isAdmin} navigation={navigation} />}</Drawer.Screen>
        <Drawer.Screen name="Bar">{({ navigation }) => <BarScreen isAdmin={isAdmin} navigation={navigation} />}</Drawer.Screen>
        <Drawer.Screen name="Calendário" component={CalendarScreen} />
        <Drawer.Screen name="Historia">{({ navigation }) => <HistoriaScreen isAdmin={isAdmin} navigation={navigation} />}</Drawer.Screen>
        <Drawer.Screen name="Multimedia">{({ navigation }) => <MultimediaScreen isAdmin={isAdmin} navigation={navigation} />}</Drawer.Screen>
        <Drawer.Screen name="Patrocinadores">{({ navigation }) => <SponsorsScreen isAdmin={isAdmin} navigation={navigation} />}</Drawer.Screen>
        <Drawer.Screen name="Estatisticas">{({ navigation }) => <StatsScreen isAdmin={isAdmin} navigation={navigation} />}</Drawer.Screen>
        <Drawer.Screen name="Notificacoes">{({ navigation }) => <NotificationsScreen isAdmin={isAdmin} navigation={navigation} />}</Drawer.Screen>
        <Drawer.Screen name="Forum">{({ navigation }) => <ContactosScreen isAdmin={isAdmin} navigation={navigation} />}</Drawer.Screen>
        
      </Drawer.Navigator>
    </NavigationContainer>
  );
}


/* -------------------- Styles (COMPLETOS) -------------------- */
const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: COLORS.lightGray },
    container: { padding: 16 },
    
    // Header
    header: { backgroundColor: COLORS.primary, padding: 12, paddingTop: Platform.OS === 'android' ? 30 : 12 },
    headerInner: { flexDirection: 'row', alignItems: 'center' },
    clubName: { color: COLORS.white, fontWeight: '700', fontSize: 16 },
    headerTitle: { color: COLORS.white, fontSize: 14, opacity: 0.9 },
    logoPlaceholder: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.white, justifyContent: 'center', alignItems: 'center' },
    
    // Rodapé Patrocinador
    sponsorFooter: { backgroundColor: COLORS.lightGray, paddingVertical: 4, borderTopWidth: 1, borderTopColor: '#DDD', alignItems: 'center' },
    sponsorText: { fontSize: 10, color: COLORS.muted },
    sponsorNameFooter: { fontSize: 12, fontWeight: 'bold', color: COLORS.primary },
    
    // Tipografia e Títulos
    sectionTitle: { fontWeight: '900', fontSize: 20, marginVertical: 12, color: COLORS.primary },
    
    // Cards Gerais
    card: { backgroundColor: COLORS.white, padding: 12, marginBottom: 12, borderRadius: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 5.46, elevation: 8 },
    cardTitle: { fontWeight: '700', fontSize: 16, marginBottom: 4, color: '#333' },
    input: { borderWidth: 1, borderColor: '#ccc', padding: 10, marginBottom: 8, borderRadius: 8, backgroundColor: COLORS.white },

    // Notícias
    newsCard: { backgroundColor: COLORS.white, marginBottom: 20, borderRadius: 12, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.15, shadowRadius: 8.46, elevation: 10 },
    newsCardImage: { width: '100%', height: 150, resizeMode: 'cover' },
    newsCardImagePlaceholder: { width: '100%', height: 150, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },
    cardContent: { padding: 15, },
    newsCardTitle: { fontWeight: '900', fontSize: 18, color: '#111', marginBottom: 8, },
    readMore: { marginTop: 8, color: COLORS.primary, fontWeight: '700', textAlign: 'right', },
    newsDetailTitle: { fontWeight: '900', fontSize: 24, marginBottom: 10, color: '#333' },
    newsDetailBody: { fontSize: 16, lineHeight: 24, color: '#555' },
    newsImage: { width: '100%', height: 200, borderRadius: 8, marginBottom: 16 },
    imageUploadButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.secondary, padding: 10, borderRadius: 8, marginBottom: 10, },
    imageUploadText: { color: COLORS.white, fontWeight: 'bold', marginLeft: 10, },

    // Agenda/Eventos
    eventCard: { flexDirection: 'row', backgroundColor: COLORS.white, padding: 12, marginBottom: 10, borderRadius: 8, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2, position: 'relative' },
    eventDateContainer: { width: 50, height: 50, borderRadius: 25, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    eventDateDay: { fontSize: 20, fontWeight: 'bold', color: COLORS.white },
    eventDateMonth: { fontSize: 10, color: COLORS.secondary, marginTop: -5 },
    eventDetails: { flex: 1 },
    eventTitle: { fontWeight: 'bold', fontSize: 16, color: '#333' },
    eventSubtitle: { fontSize: 12, color: COLORS.muted },
    liveBadge: { backgroundColor: COLORS.live, color: COLORS.white, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5, fontWeight: 'bold', fontSize: 10 },

    // Cards de Equipa
    teamCard: { backgroundColor: COLORS.primary, padding: 20, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    teamCardTitle: { fontWeight: '900', fontSize: 20, color: COLORS.white },
    teamCardSubtitle: { fontSize: 12, color: COLORS.secondary, opacity: 0.8 },
    teamCardIcon: { opacity: 0.8 },
    
    // Cards de Jogador no Plantel
    playerSquadCard: { backgroundColor: COLORS.white, padding: 10, marginBottom: 8, borderRadius: 8, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2 },
    playerNumberContainer: { width: 30, height: 30, borderRadius: 5, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
    playerNumber: { fontWeight: 'bold', color: COLORS.white, fontSize: 16 },
    playerInfoSquad: { flex: 1 },
    playerSquadName: { fontWeight: '700', fontSize: 15, color: '#333' },
    playerSquadDetails: { fontSize: 11, color: COLORS.muted },
    playerSquadRole: { fontSize: 12, color: COLORS.primary, fontWeight: 'bold', marginRight: 15 },
    deletePlayerButton: { padding: 5 },

    // Cards de Estatísticas (Melhor Marcador)
    playerCard: { backgroundColor: COLORS.white, padding: 10, marginBottom: 10, borderRadius: 8, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 3.84, elevation: 5, borderLeftWidth: 5, borderLeftColor: COLORS.primary },
    playerRank: { width: 30, height: 30, borderRadius: 15, backgroundColor: COLORS.secondary, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
    playerRankText: { fontWeight: 'bold', color: COLORS.primary, fontSize: 16 },
    playerAvatarPlaceholder: { marginRight: 10 },
    playerInfo: { flex: 1 },
    playerName: { fontWeight: '900', fontSize: 16, color: '#333' },
    playerTeam: { fontSize: 12, color: COLORS.muted },
    playerGoalsContainer: { alignItems: 'center', marginLeft: 10, paddingLeft: 10, borderLeftWidth: 1, borderLeftColor: COLORS.lightGray },
    playerGoals: { fontSize: 22, fontWeight: 'bold', color: COLORS.accent },
    playerGoalsLabel: { fontSize: 10, color: COLORS.muted },

    // Notificações
    notificationCard: { backgroundColor: COLORS.white, padding: 12, marginBottom: 8, borderRadius: 8, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2, borderLeftWidth: 4, borderLeftColor: COLORS.secondary },
    notificationRead: { backgroundColor: COLORS.lightGray, borderLeftColor: COLORS.muted, opacity: 0.7 },
    notificationIcon: { marginRight: 10 },
    notificationTextContent: { flex: 1, marginRight: 10 },
    notificationTitle: { fontWeight: '700', fontSize: 14, color: '#333', marginBottom: 2 },
    notificationBody: { fontSize: 12, color: COLORS.muted },
    notificationDate: { fontSize: 10, color: COLORS.muted, alignSelf: 'flex-start' },

    // Galeria Multimédia
    galleryContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
    galleryItem: { width: width / 2 - 24, marginBottom: 16, backgroundColor: COLORS.white, borderRadius: 8, overflow: 'hidden', position: 'relative', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2 },
    galleryImage: { width: '100%', height: 120, resizeMode: 'cover' },
    galleryCaption: { fontSize: 12, padding: 8, color: COLORS.primary, fontWeight: '600' },
    galleryDeleteButton: { position: 'absolute', top: 5, right: 5, backgroundColor: 'rgba(255, 255, 255, 0.8)', borderRadius: 10, padding: 2 },
});