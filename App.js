/**
 * App Central do Assinante – Provedor de Internet
 * Visual: vermelho + amarelo sobre fundo escuro, limpo e interativo.
 * Feito para Expo (Snack ou projeto local).
 *
 * Os dados abaixo são de EXEMPLO (MOCK). Para usar de verdade,
 * substitua as funções do objeto `api` por chamadas à API do
 * sistema de gestão do provedor (IXCSoft, SGP, MK-AUTH, Hubsoft etc.).
 */
import React, { useState, useRef, useEffect, createContext, useContext } from 'react';
import {
  View, Text, TextInput, ScrollView, StatusBar, StyleSheet, Share, Linking,
  ActivityIndicator, Modal, Animated, Pressable, RefreshControl, LayoutAnimation,
  Platform, UIManager, Easing, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// ================== CONFIGURAÇÃO DO PROVEDOR ==================
const CONFIG = {
  nome: 'Virtual Net',
  slogan: 'Internet de verdade, perto de você',
  whatsapp: '5574999820107', // DDI + DDD + número
  telefone: '74999820107',
  email: 'contato@seuprovedor.com.br',
};

// ================== CORES (troque pelos códigos exatos da marca) ==================
const C = {
  red: '#E30613',
  redDark: '#9B0009',
  yellow: '#FFC20E',
  amber: '#B87A00', // amarelo escuro, para textos e ícones sobre o branco
  bg: '#E9EBEE',     // fundo cinza claro
  card: '#F5F6F8',   // cartões em cinza bem suave
  card2: '#E2E5E9',  // campos e detalhes
  line: '#D9DCE1',
  text: '#17171C',
  muted: '#6E6E78',
  green: '#2ECC71',
};

// ================== DADOS DE EXEMPLO ==================
const MOCK = {
  cliente: {
    nome: 'Maria da Silva', cpf: '105.996.215-24', contrato: '000123',
    endereco: 'Rua Piritiba, 11 - Fedegosos, BA', telefone: '(74) 99982-0107',
    email: 'alansouza@gmail.com', vencimentoDia: 10, clienteDesde: '03/2021',
  },
  plano: { nome: 'Fibra 45 Mega', download: 45, upload: 20, valor: 60, wifi: 'Wi-Fi incluso' },
  conexao: { online: true, ip: '177.12.34.56', desde: 'há 3 dias', sinalOptico: '-19,5 dBm', equipamento: 'ONU CDB7' },
  faturas: [
    { id: 1, ref: 'Dez/2026', venc: '10/12/2026', valor: 60, status: 'aberta',
      pix: '00020126580014BR.GOV.BCB.PIX0136exemplo-chave-pix-provedor5204000053039865405060.005802BR',
      barras: '23793.38128 60000.000003 00000.000400 1 99990000006000' },
    { id: 2, ref: 'Nov/2026', venc: '10/11/2026', valor: 60, status: 'paga', pagoEm: '08/11/2026' },
    { id: 3, ref: 'Out/2026', venc: '10/10/2026', valor: 60, status: 'paga', pagoEm: '10/10/2026' },
    { id: 4, ref: 'Set/2026', venc: '10/09/2026', valor: 60, status: 'paga', pagoEm: '05/09/2026' },
  ],
  consumo: [
    { mes: 'Jul', gb: 92 }, { mes: 'Ago', gb: 97 }, { mes: 'Set', gb: 94 },
    { mes: 'Out', gb: 100 }, { mes: 'Nov', gb: 96 }, { mes: 'Dez', gb: 91 },
  ],
  chamados: [
    { id: 4521, assunto: 'Internet lenta', status: 'Resolvido', data: '02/11/2026' },
    { id: 4388, assunto: 'Troca de senha do Wi-Fi', status: 'Resolvido', data: '15/09/2026' },
  ],
  avisos: [
    { id: 1, icon: 'construct', titulo: 'Manutenção programada', texto: 'Dia 14/12, das 2h às 5h, pode haver instabilidade no bairro Centro.' },
    { id: 2, icon: 'flash', titulo: 'Pague com PIX', texto: 'Sua fatura tem PIX copia e cola, com baixa na hora.' },
  ],
};

// ================== USUÁRIOS DE TESTE ==================
// Só para a versão de teste. Na versão final, o login é conferido pelo servidor.
const USUARIOS_TESTE = [
  { login: '19088765423', senha: 'cavalodetroia', dados: () => MOCK },
  { login: '12345678901', senha: 'cavalodetroia00', dados: () => ({
    ...MOCK,
    cliente: {
      ...MOCK.cliente, nome: 'Alan Vieira', cpf: '105.996.215-24', contrato: '000187',
      endereco: 'Rua Piritiba, 11 - Fedegosos', telefone: '(74) 98888-1111',
      email: 'alansouza@gmail.com', vencimentoDia: 10, clienteDesde: '08/2023',
    },
    faturas: [
      { id: 11, ref: 'Nov/2026', venc: '10/11/2026', valor: 60, status: 'vencida',
        pix: '00020126580014BR.GOV.BCB.PIX0136exemplo-chave-pix-provedor5204000053039865405060.005802BR',
        barras: '23793.38128 60000.000003 00000.000400 2 99990000006000' },
      { id: 12, ref: 'Out/2026', venc: '10/10/2026', valor: 60, status: 'paga', pagoEm: '09/10/2026' },
      { id: 13, ref: 'Set/2026', venc: '10/09/2026', valor: 60, status: 'paga', pagoEm: '10/09/2026' },
    ],
    chamados: [{ id: 4602, assunto: 'Instalação', status: 'Resolvido', data: '20/08/2023' }],
  }) },
];

const FAQ = [
  { p: 'Estou sem internet, o que faço?', r: 'Desligue o roteador da tomada, espere 30 segundos e ligue de novo. Se a luz LOS ficar vermelha, o problema é na fibra: abra um chamado.' },
  { p: 'A internet está lenta', r: 'Faça o teste de velocidade perto do roteador. Pelo Wi-Fi é normal ser menor que no cabo. Se der menos da metade do plano, fale com o suporte.' },
  { p: 'Como troco a senha do Wi-Fi?', r: 'Abra um chamado com o assunto "Wi-Fi / senha" e nossa equipe faz a troca para você.' },
  { p: 'Paguei, quando libera?', r: 'Pagamento por PIX libera em poucos minutos. Boleto pode levar até 2 dias úteis. Se precisar, use o desbloqueio de confiança.' },
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const hoje = () => new Date().toLocaleDateString('pt-BR');
const brl = (v) => 'R$ ' + v.toFixed(2).replace('.', ',');
const vibrar = () => Haptics.selectionAsync().catch(() => {});

// ================== API (trocar pela real) ==================
const api = {
  async login(cpf, senha) {
    await wait(700);
    const login = cpf.replace(/\D/g, ''); // aceita com ou sem pontos e traço
    if (!login || !senha) throw new Error('Informe CPF e senha.');
    const u = USUARIOS_TESTE.find((x) => x.login === login && x.senha === senha);
    if (!u) throw new Error('CPF ou senha incorretos.');
    return JSON.parse(JSON.stringify(u.dados()));
  },
  async atualizar(dados) {
    await wait(800);
    return { ...dados, conexao: { ...dados.conexao, desde: 'agora mesmo' } };
  },
  async desbloqueio() {
    await wait(900);
    return 'Acesso liberado por 48 horas.';
  },
  async avaliar(nota, motivos, comentario) {
    await wait(700);
    return true;
  },
  async abrirChamado(assunto, descricao) {
    await wait(700);
    return { id: Math.floor(4600 + Math.random() * 300), assunto, descricao, status: 'Aberto', data: hoje() };
  },
};

// ================== TOAST (mensagens rápidas) ==================
const ToastCtx = createContext(() => {});
const useToast = () => useContext(ToastCtx);

function ToastProvider({ children }) {
  const insets = useSafeAreaInsets();
  const [msg, setMsg] = useState(null);
  const anim = useRef(new Animated.Value(0)).current;
  const timer = useRef(null);

  const show = (texto, icon = 'checkmark-circle') => {
    clearTimeout(timer.current);
    setMsg({ texto, icon });
    Animated.spring(anim, { toValue: 1, useNativeDriver: true, friction: 7 }).start();
    timer.current = setTimeout(() => {
      Animated.timing(anim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => setMsg(null));
    }, 2200);
  };

  return (
    <ToastCtx.Provider value={show}>
      {children}
      {msg && (
        <Animated.View pointerEvents="none" style={[s.toast, {
          top: insets.top + 12,
          opacity: anim,
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [-30, 0] }) }],
        }]}>
          <Ionicons name={msg.icon} size={20} color={'#111'} />
          <Text style={s.toastText}>{msg.texto}</Text>
        </Animated.View>
      )}
    </ToastCtx.Provider>
  );
}

// ================== COMPONENTES BASE ==================
// Botão/área tocável que "afunda" ao toque e vibra de leve
function Tap({ children, onPress, style, disabled }) {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (v) => Animated.spring(scale, { toValue: v, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => to(0.96)}
      onPressOut={() => to(1)}
      onPress={() => { vibrar(); onPress && onPress(); }}>
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

// Faz o conteúdo aparecer subindo suavemente
function FadeIn({ children, delay = 0, style }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(a, { toValue: 1, duration: 380, delay, useNativeDriver: true, easing: Easing.out(Easing.cubic) }).start();
  }, []);
  return (
    <Animated.View style={[style, { opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

const Card = ({ children, style }) => <View style={[s.card, style]}>{children}</View>;

function Btn({ title, onPress, icon, variant = 'red', loading, style }) {
  const v = {
    red: { bg: C.red, fg: '#fff', bd: C.red },
    yellow: { bg: C.yellow, fg: '#111', bd: C.yellow },
    ghost: { bg: 'transparent', fg: C.text, bd: C.line },
  }[variant];
  return (
    <Tap onPress={onPress} disabled={loading} style={[s.btn, { backgroundColor: v.bg, borderColor: v.bd }, style]}>
      {loading ? <ActivityIndicator color={v.fg} /> : (
        <>
          {icon && <Ionicons name={icon} size={18} color={v.fg} style={{ marginRight: 8 }} />}
          <Text style={[s.btnText, { color: v.fg }]}>{title}</Text>
        </>
      )}
    </Tap>
  );
}

const Row = ({ label, value, last }) => (
  <View style={[s.row, last && { borderBottomWidth: 0 }]}>
    <Text style={s.rowLabel}>{label}</Text>
    <Text style={s.rowValue}>{value}</Text>
  </View>
);

const Titulo = ({ children, acao, onAcao }) => (
  <View style={s.sectionHead}>
    <Text style={s.sectionTitle}>{children}</Text>
    {acao && <Text onPress={onAcao} style={s.sectionAction}>{acao}</Text>}
  </View>
);

const StatusChip = ({ status }) => {
  const m = {
    aberta: { c: C.amber, t: 'Em aberto' },
    vencida: { c: C.red, t: 'Vencida' },
    paga: { c: C.green, t: 'Paga' },
  }[status] || { c: C.muted, t: status };
  return (
    <View style={[s.chip, { backgroundColor: m.c + '22' }]}>
      <View style={[s.chipDot, { backgroundColor: m.c }]} />
      <Text style={[s.chipText, { color: m.c }]}>{m.t}</Text>
    </View>
  );
};

// Bolinha verde que "pulsa" para mostrar conexão ativa
function PulseDot({ color }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.timing(a, { toValue: 1, duration: 1600, useNativeDriver: true })).start();
  }, []);
  return (
    <View style={{ width: 12, height: 12, marginRight: 8, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={{
        position: 'absolute', width: 12, height: 12, borderRadius: 6, backgroundColor: color,
        opacity: a.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }),
        transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [1, 2.4] }) }],
      }} />
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
    </View>
  );
}

// Abre um link (WhatsApp, telefone, e-mail) sem travar o app se der erro.
// Se o primeiro endereço falhar, tenta o alternativo; se nada abrir, avisa o cliente.
const abrirLink = async (url, alternativa) => {
  try {
    await Linking.openURL(url);
  } catch (e) {
    if (alternativa) {
      try { await Linking.openURL(alternativa); return; } catch (e2) {}
    }
    Alert.alert('Não foi possível abrir', 'Verifique se o aplicativo necessário está instalado neste aparelho.');
  }
};

const abrirWhatsApp = (msg = 'Olá! Sou cliente e preciso de ajuda.') => {
  const texto = encodeURIComponent(msg);
  return abrirLink(
    `whatsapp://send?phone=${CONFIG.whatsapp}&text=${texto}`,
    `https://wa.me/${CONFIG.whatsapp}?text=${texto}`,
  );
};
const ligar = () => abrirLink(`tel:${CONFIG.telefone}`);
const enviarEmail = () => abrirLink(`mailto:${CONFIG.email}`);

// ================== LOGIN ==================
function Login({ onLogin }) {
  const toast = useToast();
  const [cpf, setCpf] = useState('');
  const [senha, setSenha] = useState('');
  const [ver, setVer] = useState(false);
  const [loading, setLoading] = useState(false);

  const entrar = async () => {
    setLoading(true);
    try {
      onLogin(await api.login(cpf, senha));
    } catch (e) {
      toast(e.message, 'alert-circle');
    }
    setLoading(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <LinearGradient colors={[C.red, C.redDark]} style={s.loginHero}>
        <FadeIn style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={s.logo}>
            <Ionicons name="wifi" size={26} color={C.red} />
          </View>
          <View style={{ marginLeft: 12, flex: 1 }}>
            <Text style={s.loginTitle}>{CONFIG.nome}</Text>
            <Text style={s.loginSub}>{CONFIG.slogan}</Text>
          </View>
        </FadeIn>
      </LinearGradient>

      <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
        <FadeIn delay={120}>
          <Card style={{ marginTop: 8, padding: 20 }}>
            <Text style={s.loginCardTitle}>Central do Assinante</Text>
            <Text style={s.label}>CPF ou CNPJ</Text>
            <View style={s.inputWrap}>
              <Ionicons name="person-outline" size={18} color={C.muted} />
              <TextInput style={s.input} value={cpf} onChangeText={setCpf}
                placeholder="000.000.000-00" placeholderTextColor={C.muted} keyboardType="numeric" />
            </View>
            <Text style={s.label}>Senha</Text>
            <View style={s.inputWrap}>
              <Ionicons name="lock-closed-outline" size={18} color={C.muted} />
              <TextInput style={s.input} value={senha} onChangeText={setSenha}
                placeholder="Sua senha" placeholderTextColor={C.muted} secureTextEntry={!ver} />
              <Ionicons name={ver ? 'eye-off-outline' : 'eye-outline'} size={20} color={C.muted} onPress={() => setVer(!ver)} />
            </View>
            <Btn title="Entrar" icon="arrow-forward" onPress={entrar} loading={loading} style={{ marginTop: 6 }} />
            <Text style={s.hint}>Versão de teste</Text>
          </Card>
        </FadeIn>

        <FadeIn delay={220}>
          <Tap onPress={() => abrirWhatsApp('Olá! Quero conhecer os planos.')} style={s.promo}>
            <Ionicons name="rocket" size={22} color={C.red} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={s.cardTitle}>Ainda não é cliente?</Text>
              <Text style={s.muted}>Conheça nossos planos de fibra</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={C.muted} />
          </Tap>
        </FadeIn>
      </ScrollView>
    </View>
  );
}

// ================== INÍCIO ==================
function Inicio({ dados, setDados, abrirFatura, irPara, abrirTeste, abrirContato, abrirAvaliacao }) {
  const toast = useToast();
  const { cliente, plano, conexao, faturas, consumo, avisos } = dados;
  const proxima = faturas.find((f) => f.status !== 'paga');
  const [desbLoading, setDesbLoading] = useState(false);
  const [refresh, setRefresh] = useState(false);

  const desbloquear = async () => {
    setDesbLoading(true);
    const msg = await api.desbloqueio();
    setDesbLoading(false);
    toast(msg, 'lock-open');
  };

  const atualizar = async () => {
    setRefresh(true);
    setDados(await api.atualizar(dados));
    setRefresh(false);
    toast('Dados atualizados');
  };

  const destaques = [
    { icon: 'barcode', t: '2ª via', on: () => irPara('faturas'), cor: 'red', anim: 'pulse' },
    { icon: 'speedometer', t: 'Velocidade', on: abrirTeste, cor: 'yellow', anim: 'needle' },
    { icon: 'chatbubbles', t: 'Contato rápido', on: abrirContato, cor: 'red' },
    { icon: 'star', t: 'Avaliação', on: abrirAvaliacao, cor: 'yellow', anim: 'pulse' },
  ];
  const acoes = [
    { icon: 'lock-open', t: 'Desbloqueio', on: desbloquear, loading: desbLoading },
    { icon: 'construct', t: 'Suporte', on: () => irPara('suporte') },
    { icon: 'document-text', t: 'Contrato', on: () => irPara('conta') },
  ];

  return (
    <ScrollView
      contentContainerStyle={{ paddingBottom: 24 }}
      refreshControl={<RefreshControl refreshing={refresh} onRefresh={atualizar} tintColor={C.red} colors={[C.red]} />}>

      {/* Cabeçalho vermelho */}
      <LinearGradient colors={[C.red, C.redDark]} style={s.hero}>
        <Text style={s.heroHello}>Olá, {cliente.nome.split(' ')[0]}</Text>
        <Text style={s.heroSub}>Contrato nº {cliente.contrato}</Text>

        <View style={s.heroBox}>
          <View style={s.between}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <PulseDot color={conexao.online ? C.green : C.yellow} />
              <Text style={s.heroStatus}>{conexao.online ? 'Conectado' : 'Desconectado'}</Text>
            </View>
            <Text style={s.heroSmall}>{conexao.desde}</Text>
          </View>
          <Text style={s.heroPlan}>{plano.nome}</Text>
          <View style={{ flexDirection: 'row', marginTop: 6 }}>
            <View style={s.speedPill}>
              <Ionicons name="arrow-down" size={13} color="#111" />
              <Text style={s.speedPillText}>{plano.download} Mbps</Text>
            </View>
            <View style={[s.speedPill, { backgroundColor: 'rgba(255,255,255,0.18)' }]}>
              <Ionicons name="arrow-up" size={13} color="#fff" />
              <Text style={[s.speedPillText, { color: '#fff' }]}>{plano.upload} Mbps</Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      <View style={{ paddingHorizontal: 16 }}>
        {/* Ações rápidas */}
        <View style={s.grid}>
          {destaques.map((a, i) => <ActionTile key={a.t} {...a} index={i} />)}
        </View>
        <View style={s.circleRow}>
          {acoes.map((a, i) => <ActionCircle key={a.t} {...a} index={i + 4} />)}
        </View>

        {/* Próxima fatura */}
        <FadeIn delay={100}>
          {proxima ? (
            <Tap onPress={() => abrirFatura(proxima)} style={[s.card, s.billCard]}>
              <View style={s.between}>
                <Text style={s.muted}>Fatura de {proxima.ref}</Text>
                <StatusChip status={proxima.status} />
              </View>
              <Text style={s.bigValue}>{brl(proxima.valor)}</Text>
              <View style={s.between}>
                <Text style={s.muted}>Vence em {proxima.venc}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={s.linkYellow}>Pagar agora</Text>
                  <Ionicons name="chevron-forward" size={16} color={C.amber} />
                </View>
              </View>
            </Tap>
          ) : (
            <Card style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="checkmark-circle" size={28} color={C.green} />
              <View style={{ marginLeft: 12 }}>
                <Text style={s.cardTitle}>Tudo em dia</Text>
                <Text style={s.muted}>Nenhuma fatura em aberto.</Text>
              </View>
            </Card>
          )}
        </FadeIn>

        {/* Consumo */}
        <FadeIn delay={180}>
          <Titulo>Consumo de dados</Titulo>
          <Consumo consumo={consumo} />
        </FadeIn>

        {/* Avisos */}
        <FadeIn delay={240}>
          <Titulo>Avisos</Titulo>
          {avisos.map((a) => (
            <Card key={a.id} style={{ flexDirection: 'row' }}>
              <View style={s.noticeIcon}>
                <Ionicons name={a.icon} size={18} color={C.red} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.cardTitle}>{a.titulo}</Text>
                <Text style={s.body}>{a.texto}</Text>
              </View>
            </Card>
          ))}
          <Text style={[s.muted, { textAlign: 'center', marginTop: 4 }]}>Puxe para baixo para atualizar</Text>
        </FadeIn>
      </View>
    </ScrollView>
  );
}

// ================== BOTÕES DE AÇÃO ==================
// Entrada em sequência: cada botão "salta" para o lugar
function usePopIn(index) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(a, { toValue: 1, delay: 80 + index * 70, friction: 6, tension: 80, useNativeDriver: true }).start();
  }, []);
  return {
    opacity: a,
    transform: [
      { scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
      { translateY: a.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) },
    ],
  };
}

// Toque: afunda, o ícone dá um "pulinho" e sai uma onda amarela
function usePress(onPress) {
  const scale = useRef(new Animated.Value(1)).current;
  const icon = useRef(new Animated.Value(0)).current;
  const wave = useRef(new Animated.Value(0)).current;

  const pressIn = () => Animated.spring(scale, { toValue: 0.93, useNativeDriver: true, speed: 50 }).start();
  const pressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 4, tension: 120 }).start();
  const press = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    icon.setValue(0);
    wave.setValue(0);
    Animated.parallel([
      Animated.sequence([
        Animated.timing(icon, { toValue: 1, duration: 140, useNativeDriver: true }),
        Animated.spring(icon, { toValue: 0, friction: 3, useNativeDriver: true }),
      ]),
      Animated.timing(wave, { toValue: 1, duration: 550, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start();
    setTimeout(() => onPress && onPress(), 120);
  };

  const iconStyle = {
    transform: [
      { scale: icon.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] }) },
      { rotate: icon.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-12deg'] }) },
    ],
  };
  const waveStyle = {
    opacity: wave.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 0.55, 0] }),
    transform: [{ scale: wave.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.9] }) }],
  };
  return { scale, pressIn, pressOut, press, iconStyle, waveStyle };
}

// Movimento contínuo e sutil do ícone (ponteiro do velocímetro ou pulsar)
function useIdle(tipo) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!tipo) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(a, { toValue: 1, duration: tipo === 'needle' ? 700 : 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(a, { toValue: 0, duration: tipo === 'needle' ? 700 : 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.delay(1400),
    ]));
    loop.start();
    return () => loop.stop();
  }, []);
  if (tipo === 'needle') return { transform: [{ rotate: a.interpolate({ inputRange: [0, 1], outputRange: ['-18deg', '22deg'] }) }] };
  if (tipo === 'pulse') return { transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) }] };
  return {};
}

// Quadrado branco de ação rápida (2ª via, Velocidade, Contato rápido, Avaliação)
function ActionTile({ icon, t, on, cor, anim, index }) {
  const pop = usePopIn(index);
  const p = usePress(on);
  const idle = useIdle(anim);
  const amarelo = cor === 'yellow';
  const grad = amarelo ? [C.yellow, '#FF9F0A'] : [C.red, C.redDark];
  const fg = amarelo ? '#111' : '#fff';

  return (
    <Animated.View style={[s.tileCell, index > 0 && { marginLeft: 8 }, pop]}>
      <Pressable onPressIn={p.pressIn} onPressOut={p.pressOut} onPress={p.press}>
        <Animated.View style={[s.tile, { transform: [{ scale: p.scale }] }]}>
          <View style={s.tileIconWrap}>
            <Animated.View style={[s.wave, { backgroundColor: grad[0] }, p.waveStyle]} />
            <LinearGradient colors={grad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.tileIcon}>
              <View style={s.shine} />
              <Animated.View style={p.iconStyle}>
                <Animated.View style={idle}>
                  <Ionicons name={icon} size={20} color={fg} />
                </Animated.View>
              </Animated.View>
            </LinearGradient>
          </View>
          <Text style={s.tileTitle} numberOfLines={2}>{t}</Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

// ================== CONTATO RÁPIDO ==================
function ContatoModal({ visivel, fechar }) {
  const opcoes = [
    { i: 'logo-whatsapp', t: 'WhatsApp', d: 'Resposta mais rápida', cor: '#25D366', on: () => abrirWhatsApp() },
    { i: 'call', t: 'Ligar', d: 'Fale com um atendente', cor: C.red, on: ligar },
    { i: 'mail', t: 'E-mail', d: CONFIG.email, cor: C.amber, on: enviarEmail },
  ];
  return (
    <Sheet visible={visivel} onClose={fechar} title="Contato rápido">
      <Text style={[s.muted, { marginBottom: 12 }]}>Atendimento de segunda a sábado, das 8h às 18h</Text>
      {opcoes.map((o) => (
        <Tap key={o.t} onPress={() => { fechar(); setTimeout(o.on, 350); }} style={s.contactOption}>
          <View style={[s.contactOptIcon, { backgroundColor: o.cor + '22' }]}>
            <Ionicons name={o.i} size={22} color={o.cor} />
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={s.cardTitle}>{o.t}</Text>
            <Text style={s.muted} numberOfLines={1}>{o.d}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={C.muted} />
        </Tap>
      ))}
    </Sheet>
  );
}

// ================== AVALIAÇÃO ==================
const NOTAS = ['', 'Muito ruim', 'Ruim', 'Regular', 'Boa', 'Excelente!'];
const MOTIVOS_BONS = ['Velocidade', 'Estabilidade', 'Atendimento', 'Preço justo', 'Instalação'];
const MOTIVOS_RUINS = ['Internet lenta', 'Quedas', 'Demora no suporte', 'Preço', 'Wi-Fi fraco'];

function Estrela({ ativa, onPress, index }) {
  const a = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!ativa) return;
    a.setValue(0.5);
    Animated.spring(a, { toValue: 1, friction: 3, tension: 160, delay: index * 40, useNativeDriver: true }).start();
  }, [ativa]);
  return (
    <Pressable onPress={onPress} hitSlop={6} style={{ marginHorizontal: 5 }}>
      <Animated.View style={{ transform: [{ scale: a }] }}>
        <Ionicons name={ativa ? 'star' : 'star-outline'} size={40} color={ativa ? C.yellow : C.line} />
      </Animated.View>
    </Pressable>
  );
}

function AvaliacaoModal({ visivel, fechar }) {
  const toast = useToast();
  const [nota, setNota] = useState(0);
  const [motivos, setMotivos] = useState([]);
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);

  const limpar = () => { setNota(0); setMotivos([]); setComentario(''); };
  const escolher = (n) => { vibrar(); LayoutAnimation.easeInEaseOut(); setNota(n); setMotivos([]); };
  const alternar = (m) => { vibrar(); setMotivos(motivos.includes(m) ? motivos.filter((x) => x !== m) : [...motivos, m]); };

  const enviar = async () => {
    setEnviando(true);
    await api.avaliar(nota, motivos, comentario);
    setEnviando(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    fechar();
    limpar();
    toast('Obrigado pela sua avaliação!', 'heart');
  };

  const lista = nota >= 4 ? MOTIVOS_BONS : MOTIVOS_RUINS;

  return (
    <Sheet visible={visivel} onClose={fechar} title="Avalie nosso serviço">
      <Text style={s.muted}>Como está sua experiência com a {CONFIG.nome}?</Text>
      <View style={s.stars}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Estrela key={n} index={n} ativa={n <= nota} onPress={() => escolher(n)} />
        ))}
      </View>
      <Text style={s.notaText}>{nota ? NOTAS[nota] : 'Toque nas estrelas'}</Text>

      {nota > 0 && (
        <>
          <Text style={[s.label, { marginTop: 14 }]}>{nota >= 4 ? 'O que você mais gosta?' : 'O que podemos melhorar?'}</Text>
          <View style={s.tags}>
            {lista.map((m) => {
              const on = motivos.includes(m);
              return (
                <Pressable key={m} onPress={() => alternar(m)}
                  style={[s.tag, on && { backgroundColor: C.red, borderColor: C.red }]}>
                  <Text style={[s.tagText, on && { color: '#fff', fontWeight: '700' }]}>{m}</Text>
                </Pressable>
              );
            })}
          </View>
          <TextInput style={[s.textarea, { height: 80 }]} multiline value={comentario} onChangeText={setComentario}
            placeholder="Quer contar mais? (opcional)" placeholderTextColor={C.muted} />
          <Btn title="Enviar avaliação" icon="send" onPress={enviar} loading={enviando} />
        </>
      )}
    </Sheet>
  );
}

// Botão redondo (Desbloqueio, WhatsApp, Suporte, Contrato)
function ActionCircle({ icon, t, on, loading, index }) {
  const pop = usePopIn(index);
  const p = usePress(on);
  return (
    <Animated.View style={[s.circleItem, pop]}>
      <Pressable onPressIn={p.pressIn} onPressOut={p.pressOut} onPress={p.press} disabled={loading}
        style={{ alignItems: 'center' }}>
        <Animated.View style={{ transform: [{ scale: p.scale }], alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View style={[s.waveCircle, p.waveStyle]} />
          <View style={s.circle}>
            {loading
              ? <ActivityIndicator color={C.red} />
              : <Animated.View style={p.iconStyle}><Ionicons name={icon} size={24} color={C.red} /></Animated.View>}
          </View>
        </Animated.View>
        <Text style={s.circleText}>{t}</Text>
      </Pressable>
    </Animated.View>
  );
}

// Gráfico de barras animado: toque numa barra para ver o valor
function Consumo({ consumo }) {
  const max = Math.max(...consumo.map((c) => c.gb));
  const [sel, setSel] = useState(consumo.length - 1);
  const anims = useRef(consumo.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    Animated.stagger(70, anims.map((a) =>
      Animated.timing(a, { toValue: 1, duration: 500, useNativeDriver: false, easing: Easing.out(Easing.cubic) }),
    )).start();
  }, []);

  const media = Math.round(consumo.reduce((t, c) => t + c.gb, 0) / consumo.length);

  return (
    <Card>
      <View style={s.between}>
        <View>
          <Text style={s.bigValueSm}>{consumo[sel].gb} GB</Text>
          <Text style={s.muted}>em {consumo[sel].mes} · média {media} GB</Text>
        </View>
        <View style={[s.chip, { backgroundColor: C.yellow + '22' }]}>
          <Text style={[s.chipText, { color: C.amber }]}>Ilimitado</Text>
        </View>
      </View>
      <View style={s.chart}>
        {consumo.map((c, i) => {
          const ativo = i === sel;
          return (
            <Pressable key={c.mes} style={s.barCol} onPress={() => { vibrar(); setSel(i); }}>
              <Animated.View style={[s.bar, {
                backgroundColor: ativo ? C.yellow : C.red,
                opacity: ativo ? 1 : 0.75,
                height: anims[i].interpolate({ inputRange: [0, 1], outputRange: [4, Math.max(8, (c.gb / max) * 100)] }),
              }]} />
              <Text style={[s.barLabel, ativo && { color: C.text, fontWeight: '700' }]}>{c.mes}</Text>
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}

// ================== FATURAS ==================
function Faturas({ dados, abrirFatura }) {
  const [filtro, setFiltro] = useState('todas');
  const filtros = [
    { k: 'todas', t: 'Todas' },
    { k: 'aberta', t: 'Em aberto' },
    { k: 'paga', t: 'Pagas' },
  ];
  const lista = dados.faturas.filter((f) => filtro === 'todas' || (filtro === 'paga' ? f.status === 'paga' : f.status !== 'paga'));
  const totalAberto = dados.faturas.filter((f) => f.status !== 'paga').reduce((t, f) => t + f.valor, 0);

  return (
    <ScrollView contentContainerStyle={s.screen}>
      <Text style={s.screenTitle}>Faturas</Text>
      <Text style={s.muted}>Vencimento todo dia {dados.cliente.vencimentoDia}</Text>

      <Card style={[s.between, { marginTop: 16 }]}>
        <View>
          <Text style={s.muted}>Total em aberto</Text>
          <Text style={[s.bigValueSm, { color: totalAberto ? C.amber : C.green }]}>{brl(totalAberto)}</Text>
        </View>
        <Ionicons name={totalAberto ? 'time' : 'checkmark-circle'} size={30} color={totalAberto ? C.amber : C.green} />
      </Card>

      <View style={s.segment}>
        {filtros.map((f) => (
          <Pressable key={f.k} style={[s.segItem, filtro === f.k && s.segOn]}
            onPress={() => { vibrar(); LayoutAnimation.easeInEaseOut(); setFiltro(f.k); }}>
            <Text style={[s.segText, filtro === f.k && { color: '#111' }]}>{f.t}</Text>
          </Pressable>
        ))}
      </View>

      {lista.map((f, i) => (
        <FadeIn key={f.id} delay={i * 60}>
          <Tap onPress={() => abrirFatura(f)} style={[s.card, s.between]}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={[s.billIcon, f.status !== 'paga' && { backgroundColor: C.yellow + '22' }]}>
                <Ionicons name="receipt" size={18} color={f.status === 'paga' ? C.muted : C.amber} />
              </View>
              <View>
                <Text style={s.cardTitle}>{f.ref}</Text>
                <Text style={s.muted}>{f.status === 'paga' ? `Paga em ${f.pagoEm}` : `Vence em ${f.venc}`}</Text>
              </View>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={s.value}>{brl(f.valor)}</Text>
              <StatusChip status={f.status} />
            </View>
          </Tap>
        </FadeIn>
      ))}
      {lista.length === 0 && <Text style={[s.muted, { textAlign: 'center', marginTop: 24 }]}>Nenhuma fatura aqui.</Text>}
    </ScrollView>
  );
}

function Sheet({ visible, onClose, title, children }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={s.modalBg} onPress={onClose}>
        <Pressable style={[s.modal, { paddingBottom: insets.bottom + 24 }]} onPress={() => {}}>
          <View style={s.handle} />
          <View style={s.between}>
            <Text style={s.screenTitle}>{title}</Text>
            <Pressable onPress={onClose} style={s.closeBtn}>
              <Ionicons name="close" size={22} color={C.text} />
            </Pressable>
          </View>
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function FaturaModal({ fatura, fechar }) {
  const toast = useToast();
  const [aba, setAba] = useState('pix');
  if (!fatura) return null;

  const copiar = async (texto, nome) => {
    await Clipboard.setStringAsync(texto);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    toast(`${nome} copiado!`);
  };

  return (
    <Sheet visible onClose={fechar} title={`Fatura ${fatura.ref}`}>
      <Text style={s.bigValue}>{brl(fatura.valor)}</Text>
      <StatusChip status={fatura.status} />
      <View style={{ height: 8 }} />
      <Row label="Vencimento" value={fatura.venc} last={!fatura.pagoEm} />
      {fatura.pagoEm && <Row label="Pago em" value={fatura.pagoEm} last />}

      {fatura.status !== 'paga' ? (
        <>
          <View style={[s.segment, { marginTop: 16 }]}>
            {[{ k: 'pix', t: 'PIX' }, { k: 'boleto', t: 'Boleto' }].map((o) => (
              <Pressable key={o.k} style={[s.segItem, aba === o.k && s.segOn]}
                onPress={() => { vibrar(); setAba(o.k); }}>
                <Text style={[s.segText, aba === o.k && { color: '#111' }]}>{o.t}</Text>
              </Pressable>
            ))}
          </View>
          {aba === 'pix' ? (
            <>
              <Text style={s.code} numberOfLines={2}>{fatura.pix}</Text>
              <Btn title="Copiar código PIX" icon="copy" variant="yellow" onPress={() => copiar(fatura.pix, 'Código PIX')} />
              <Text style={[s.muted, { textAlign: 'center', marginTop: 10 }]}>Cole no app do seu banco, na opção PIX copia e cola.</Text>
            </>
          ) : (
            <>
              <Text style={s.code}>{fatura.barras}</Text>
              <Btn title="Copiar código de barras" icon="copy" variant="yellow" onPress={() => copiar(fatura.barras, 'Código de barras')} />
              <Btn title="Enviar boleto" icon="share-social" variant="ghost" style={{ marginTop: 10 }}
                onPress={() => Share.share({ message: `Boleto ${CONFIG.nome} ${fatura.ref}: ${fatura.barras}` })} />
            </>
          )}
        </>
      ) : (
        <Btn title="Enviar comprovante de quitação" icon="share-social" variant="ghost" style={{ marginTop: 16 }}
          onPress={() => Share.share({ message: `Fatura ${fatura.ref} de ${CONFIG.nome} paga em ${fatura.pagoEm}. Valor ${brl(fatura.valor)}.` })} />
      )}
    </Sheet>
  );
}

// ================== TESTE DE VELOCIDADE ==================
// Teste real de download usando um servidor público.
// Ideal: trocar pela URL de um servidor de teste do próprio provedor.
const TESTE_URL = 'https://speed.cloudflare.com/__down?bytes=';

function TesteModal({ visivel, fechar, plano }) {
  const [estado, setEstado] = useState('pronto'); // pronto | testando | fim | erro
  const [res, setRes] = useState(null);
  const [mostrado, setMostrado] = useState(0);
  const giro = useRef(new Animated.Value(0)).current;
  const barra = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (estado === 'testando') {
      giro.setValue(0);
      Animated.loop(Animated.timing(giro, { toValue: 1, duration: 1000, easing: Easing.linear, useNativeDriver: true })).start();
    } else {
      giro.stopAnimation();
    }
  }, [estado]);

  // Número sobe de 0 até o resultado
  useEffect(() => {
    if (!res) return;
    const alvo = res.mbps;
    const pct = Math.min(1, alvo / plano.download);
    barra.setValue(0);
    Animated.timing(barra, { toValue: pct, duration: 1200, useNativeDriver: false, easing: Easing.out(Easing.cubic) }).start();
    const id = barra.addListener(({ value }) => setMostrado(Math.round((value / (pct || 1)) * alvo)));
    return () => barra.removeListener(id);
  }, [res]);

  const rodar = async () => {
    vibrar();
    setEstado('testando');
    setRes(null);
    setMostrado(0);
    try {
      const t0 = Date.now();
      await fetch(TESTE_URL + '0', { cache: 'no-store' });
      const ping = Date.now() - t0;
      const bytes = 25000000;
      const t1 = Date.now();
      const r = await fetch(TESTE_URL + bytes + '&r=' + Math.random(), { cache: 'no-store' });
      await r.blob();
      const seg = (Date.now() - t1) / 1000;
      setRes({ ping, mbps: (bytes * 8) / seg / 1e6 });
      setEstado('fim');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) {
      setEstado('erro');
    }
  };

  const pct = res ? Math.min(100, Math.round((res.mbps / plano.download) * 100)) : 0;
  const rot = giro.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Sheet visible={visivel} onClose={fechar} title="Teste de velocidade">
      <View style={s.gaugeWrap}>
        <Animated.View style={[s.gaugeRing, estado === 'testando' && { borderTopColor: C.yellow, transform: [{ rotate: rot }] }]} />
        <View style={s.gaugeInner}>
          {estado === 'testando' ? (
            <Text style={s.muted}>Medindo…</Text>
          ) : res ? (
            <>
              <Text style={s.gaugeNum}>{mostrado}</Text>
              <Text style={s.muted}>Mbps</Text>
            </>
          ) : (
            <Ionicons name="speedometer" size={56} color={C.red} />
          )}
        </View>
      </View>

      {res && (
        <>
          <View style={s.between}>
            <Text style={s.muted}>Aproveitamento do plano</Text>
            <Text style={[s.cardTitle, { color: pct >= 70 ? C.green : C.amber }]}>{pct}%</Text>
          </View>
          <View style={s.progress}>
            <Animated.View style={[s.progressFill, {
              backgroundColor: pct >= 70 ? C.green : C.yellow,
              width: barra.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
            }]} />
          </View>
          <View style={[s.between, { marginTop: 14 }]}>
            <Stat icon="pulse" label="Ping" value={`${res.ping} ms`} />
            <Stat icon="cloud-download" label="Download" value={`${res.mbps.toFixed(0)} Mbps`} />
            <Stat icon="ribbon" label="Plano" value={`${plano.download} Mbps`} />
          </View>
          <Text style={[s.muted, { marginTop: 12 }]}>Pelo Wi-Fi é normal ser menor que no cabo. Para um teste fiel, fique perto do roteador.</Text>
        </>
      )}
      {estado === 'erro' && <Text style={[s.body, { color: C.amber }]}>Não foi possível testar. Verifique sua conexão.</Text>}

      <Btn title={res ? 'Testar novamente' : 'Iniciar teste'} icon="play" onPress={rodar}
        loading={estado === 'testando'} style={{ marginTop: 16 }} />
      {res && pct < 50 && (
        <Btn title="Velocidade baixa? Falar com suporte" icon="logo-whatsapp" variant="ghost" style={{ marginTop: 10 }}
          onPress={() => abrirWhatsApp(`Fiz o teste no app: ${res.mbps.toFixed(0)} Mbps, ping ${res.ping} ms. Meu plano é ${plano.download} Mbps.`)} />
      )}
    </Sheet>
  );
}

const Stat = ({ icon, label, value }) => (
  <View style={s.stat}>
    <Ionicons name={icon} size={18} color={C.red} />
    <Text style={s.statValue}>{value}</Text>
    <Text style={s.statLabel}>{label}</Text>
  </View>
);

// ================== SUPORTE ==================
function Suporte({ dados, setDados }) {
  const toast = useToast();
  const [assunto, setAssunto] = useState('');
  const [desc, setDesc] = useState('');
  const [loading, setLoading] = useState(false);
  const [aberta, setAberta] = useState(null);
  const assuntos = ['Sem internet', 'Internet lenta', 'Wi-Fi / senha', 'Financeiro', 'Mudança de endereço', 'Outro'];

  const enviar = async () => {
    if (!assunto) return toast('Escolha um assunto', 'alert-circle');
    setLoading(true);
    const novo = await api.abrirChamado(assunto, desc);
    LayoutAnimation.easeInEaseOut();
    setDados({ ...dados, chamados: [novo, ...dados.chamados] });
    setLoading(false);
    setAssunto('');
    setDesc('');
    toast(`Chamado nº ${novo.id} aberto`);
  };

  const toggle = (i) => {
    vibrar();
    LayoutAnimation.easeInEaseOut();
    setAberta(aberta === i ? null : i);
  };

  return (
    <ScrollView contentContainerStyle={s.screen} keyboardShouldPersistTaps="handled">
      <Text style={s.screenTitle}>Suporte</Text>
      <Text style={s.muted}>Estamos aqui para ajudar</Text>

      <View style={s.contactRow}>
        {[
          { i: 'logo-whatsapp', t: 'WhatsApp', on: () => abrirWhatsApp() },
          { i: 'call', t: 'Ligar', on: ligar },
          { i: 'mail', t: 'E-mail', on: enviarEmail },
        ].map((c, i) => (
          <View key={c.t} style={[s.contactCell, i > 0 && { marginLeft: 8 }]}>
            <Tap onPress={c.on} style={s.contact}>
              <Ionicons name={c.i} size={18} color={C.red} />
              <Text style={s.contactText} numberOfLines={1}>{c.t}</Text>
            </Tap>
          </View>
        ))}
      </View>

      <Titulo>Dúvidas frequentes</Titulo>
      <Card style={{ paddingVertical: 4 }}>
        {FAQ.map((f, i) => (
          <View key={i} style={[s.faqItem, i === FAQ.length - 1 && { borderBottomWidth: 0 }]}>
            <Pressable onPress={() => toggle(i)} style={s.between}>
              <Text style={[s.cardTitle, { flex: 1, fontSize: 15 }]}>{f.p}</Text>
              <Ionicons name={aberta === i ? 'remove' : 'add'} size={20} color={C.red} />
            </Pressable>
            {aberta === i && <Text style={s.body}>{f.r}</Text>}
          </View>
        ))}
      </Card>

      <Titulo>Abrir chamado</Titulo>
      <Card>
        <View style={s.tags}>
          {assuntos.map((a) => (
            <Pressable key={a} onPress={() => { vibrar(); setAssunto(a); }}
              style={[s.tag, assunto === a && { backgroundColor: C.red, borderColor: C.red }]}>
              <Text style={[s.tagText, assunto === a && { fontWeight: '700' }]}>{a}</Text>
            </Pressable>
          ))}
        </View>
        <TextInput style={s.textarea} multiline
          placeholder="Conte o que está acontecendo (opcional)" placeholderTextColor={C.muted}
          value={desc} onChangeText={setDesc} />
        <Btn title="Enviar chamado" icon="send" onPress={enviar} loading={loading} />
      </Card>

      <Titulo>Meus chamados</Titulo>
      {dados.chamados.map((c) => {
        const ok = c.status === 'Resolvido';
        return (
          <Card key={c.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name={ok ? 'checkmark-circle' : 'time'} size={26} color={ok ? C.green : C.amber} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={s.cardTitle}>{c.assunto}</Text>
              <Text style={s.muted}>Protocolo {c.id} · {c.data}</Text>
            </View>
            <Text style={{ color: ok ? C.green : C.amber, fontWeight: '700', fontSize: 12 }}>{c.status}</Text>
          </Card>
        );
      })}
    </ScrollView>
  );
}

// ================== CONTA ==================
function Conta({ dados, sair }) {
  const { cliente, plano, conexao } = dados;
  const iniciais = cliente.nome.split(' ').map((p) => p[0]).slice(0, 2).join('');
  return (
    <ScrollView contentContainerStyle={s.screen}>
      <View style={{ alignItems: 'center', marginBottom: 8 }}>
        <LinearGradient colors={[C.red, C.redDark]} style={s.avatar}>
          <Text style={s.avatarText}>{iniciais}</Text>
        </LinearGradient>
        <Text style={[s.screenTitle, { marginTop: 10 }]}>{cliente.nome}</Text>
        <Text style={s.muted}>Cliente desde {cliente.clienteDesde}</Text>
      </View>

      <Titulo>Meu plano</Titulo>
      <LinearGradient colors={[C.card2, C.card]} style={[s.card, { borderColor: C.yellow + '55' }]}>
        <View style={s.between}>
          <Text style={[s.cardTitle, { fontSize: 18 }]}>{plano.nome}</Text>
          <Text style={[s.cardTitle, { color: C.amber }]}>{brl(plano.valor)}<Text style={s.muted}>/mês</Text></Text>
        </View>
        <Text style={[s.muted, { marginTop: 4 }]}>{plano.download}/{plano.upload} Mbps · {plano.wifi}</Text>
        <Btn title="Quero mais velocidade" icon="trending-up" variant="yellow" style={{ marginTop: 14 }}
          onPress={() => abrirWhatsApp(`Olá! Tenho o plano ${plano.nome} e quero conhecer outros planos.`)} />
      </LinearGradient>

      <Titulo>Dados do assinante</Titulo>
      <Card>
        <Row label="CPF" value={cliente.cpf} />
        <Row label="Contrato" value={cliente.contrato} />
        <Row label="Telefone" value={cliente.telefone} />
        <Row label="E-mail" value={cliente.email} />
        <Row label="Endereço" value={cliente.endereco} />
        <Row label="Vencimento" value={`Dia ${cliente.vencimentoDia}`} last />
      </Card>

      <Titulo>Equipamento</Titulo>
      <Card>
        <Row label="Aparelho" value={conexao.equipamento} />
        <Row label="IP" value={conexao.ip} />
        <Row label="Sinal da fibra" value={conexao.sinalOptico} last />
      </Card>

      <Btn title="Sair" icon="log-out-outline" variant="ghost" style={{ marginTop: 8 }} onPress={sair} />
      <Text style={[s.muted, { textAlign: 'center', marginTop: 20 }]}>{CONFIG.nome} · versão 2.0</Text>
    </ScrollView>
  );
}

// ================== BARRA DE ABAS ==================
const TABS = [
  { k: 'inicio', t: 'Início', i: 'home' },
  { k: 'faturas', t: 'Faturas', i: 'receipt' },
  { k: 'suporte', t: 'Suporte', i: 'headset' },
  { k: 'conta', t: 'Conta', i: 'person' },
];

function TabBar({ tab, setTab }) {
  const insets = useSafeAreaInsets();
  const [largura, setLargura] = useState(0);
  const pos = useRef(new Animated.Value(0)).current;
  const idx = TABS.findIndex((t) => t.k === tab);

  useEffect(() => {
    Animated.spring(pos, { toValue: idx, useNativeDriver: true, friction: 8 }).start();
  }, [idx]);

  const w = largura / TABS.length;
  return (
    <View style={[s.tabbar, { paddingBottom: insets.bottom + 6 }]} onLayout={(e) => setLargura(e.nativeEvent.layout.width)}>
      {largura > 0 && (
        <Animated.View style={[s.tabIndicator, {
          width: w - 36, left: 18,
          transform: [{ translateX: pos.interpolate({ inputRange: [0, TABS.length - 1], outputRange: [0, w * (TABS.length - 1)] }) }],
        }]} />
      )}
      {TABS.map((t) => {
        const on = tab === t.k;
        return (
          <Pressable key={t.k} style={s.tabItem} onPress={() => { vibrar(); setTab(t.k); }}>
            <Ionicons name={on ? t.i : t.i + '-outline'} size={22} color={on ? C.red : C.muted} />
            <Text style={[s.tabText, on && { color: C.text }]}>{t.t}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// ================== APP ==================
export default function App() {
  return (
    <SafeAreaProvider>
      <ToastProvider>
        <Principal />
      </ToastProvider>
    </SafeAreaProvider>
  );
}

function Principal() {
  const insets = useSafeAreaInsets();
  const [dados, setDados] = useState(null);
  const [tab, setTab] = useState('inicio');
  const [fatura, setFatura] = useState(null);
  const [teste, setTeste] = useState(false);
  const [contato, setContato] = useState(false);
  const [avaliacao, setAvaliacao] = useState(false);

  if (!dados) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <StatusBar barStyle="light-content" backgroundColor={C.red} />
        <View style={{ height: insets.top, backgroundColor: C.red }} />
        <Login onLogin={(d) => { setDados(d); setTab('inicio'); }} />
      </View>
    );
  }

  return (
    <View style={s.app}>
      <StatusBar barStyle={tab === 'inicio' ? 'light-content' : 'dark-content'} backgroundColor={tab === 'inicio' ? C.red : C.bg} />
      <View style={{ height: insets.top, backgroundColor: tab === 'inicio' ? C.red : C.bg }} />

      <View style={{ flex: 1 }}>
        {tab === 'inicio' && <Inicio dados={dados} setDados={setDados} abrirFatura={setFatura} irPara={setTab} abrirTeste={() => setTeste(true)}
          abrirContato={() => setContato(true)} abrirAvaliacao={() => setAvaliacao(true)} />}
        {tab === 'faturas' && <Faturas dados={dados} abrirFatura={setFatura} />}
        {tab === 'suporte' && <Suporte dados={dados} setDados={setDados} />}
        {tab === 'conta' && <Conta dados={dados} sair={() => setDados(null)} />}
      </View>

      <TabBar tab={tab} setTab={setTab} />
      <FaturaModal fatura={fatura} fechar={() => setFatura(null)} />
      <TesteModal visivel={teste} fechar={() => setTeste(false)} plano={dados.plano} />
      <ContatoModal visivel={contato} fechar={() => setContato(false)} />
      <AvaliacaoModal visivel={avaliacao} fechar={() => setAvaliacao(false)} />
    </View>
  );
}

// ================== ESTILOS ==================
const s = StyleSheet.create({
  app: { flex: 1, backgroundColor: C.bg },
  screen: { padding: 16, paddingBottom: 32 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },

  // Login
  loginHero: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 18, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  logo: { width: 48, height: 48, borderRadius: 16, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  loginTitle: { color: '#fff', fontSize: 20, fontWeight: '800' },
  loginSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 2 },
  loginCardTitle: { color: C.text, fontSize: 18, fontWeight: '800', marginBottom: 16 },
  hint: { color: C.muted, fontSize: 12, textAlign: 'center', marginTop: 12 },
  promo: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 18, padding: 16, marginTop: 4 },

  // Início
  hero: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 56, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  heroHello: { color: '#fff', fontSize: 26, fontWeight: '800' },
  heroSub: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 2 },
  heroBox: { backgroundColor: 'rgba(0,0,0,0.22)', borderRadius: 20, padding: 16, marginTop: 16 },
  heroStatus: { color: '#fff', fontWeight: '700', fontSize: 14 },
  heroSmall: { color: 'rgba(255,255,255,0.7)', fontSize: 12 },
  heroPlan: { color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 10 },
  speedPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.yellow, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5, marginRight: 8 },
  speedPillText: { color: '#111', fontWeight: '800', fontSize: 12, marginLeft: 4 },

  grid: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -40 },
  tileCell: { flex: 1 },
  tile: { backgroundColor: '#FFFFFF', borderRadius: 18, paddingVertical: 12, paddingHorizontal: 4, alignItems: 'center', minHeight: 92, elevation: 5, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  tileIconWrap: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  tileIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  shine: { position: 'absolute', top: -18, left: -10, width: 70, height: 34, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.22)', transform: [{ rotate: '-18deg' }] },
  wave: { position: 'absolute', width: 42, height: 42, borderRadius: 14 },
  tileTitle: { color: C.text, fontSize: 12, fontWeight: '700', textAlign: 'center', lineHeight: 15 },
  contactOption: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.bg, borderRadius: 16, padding: 14, marginBottom: 10 },
  contactOptIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  stars: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
  notaText: { color: C.text, fontSize: 16, fontWeight: '800', textAlign: 'center', marginTop: 8 },
  circleRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: C.card, borderRadius: 24, paddingVertical: 16, paddingHorizontal: 8, marginTop: 12, marginBottom: 12, borderWidth: 1, borderColor: C.line },
  circleItem: { flex: 1, alignItems: 'center' },
  circle: { width: 56, height: 56, borderRadius: 28, backgroundColor: C.red + '24', borderWidth: 1.5, borderColor: C.red + '66', alignItems: 'center', justifyContent: 'center' },
  waveCircle: { position: 'absolute', width: 56, height: 56, borderRadius: 28, backgroundColor: C.yellow },
  circleText: { color: C.text, fontSize: 12, fontWeight: '600', marginTop: 8 },
  gridItem: { width: '31.8%', backgroundColor: C.card, borderRadius: 18, paddingVertical: 14, alignItems: 'center', marginBottom: 10 },
  gridIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.red + '26', alignItems: 'center', justifyContent: 'center' },
  gridText: { color: C.text, fontSize: 12, marginTop: 8, fontWeight: '600' },

  billCard: { borderLeftWidth: 4, borderLeftColor: C.yellow },
  linkYellow: { color: C.amber, fontWeight: '700', fontSize: 14 },
  noticeIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: C.red + '22', alignItems: 'center', justifyContent: 'center', marginRight: 12 },

  // Base
  card: { backgroundColor: C.card, borderRadius: 18, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: C.line },
  cardTitle: { color: C.text, fontSize: 16, fontWeight: '700' },
  screenTitle: { color: C.text, fontSize: 26, fontWeight: '800' },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, marginBottom: 10 },
  sectionTitle: { color: C.text, fontSize: 17, fontWeight: '800' },
  sectionAction: { color: C.amber, fontWeight: '700' },
  muted: { color: C.muted, fontSize: 13 },
  body: { color: '#4A4A55', fontSize: 14, marginTop: 6, lineHeight: 20 },
  bigValue: { color: C.text, fontSize: 34, fontWeight: '800', marginVertical: 6 },
  bigValueSm: { color: C.text, fontSize: 24, fontWeight: '800' },
  value: { color: C.text, fontSize: 16, fontWeight: '700', marginBottom: 6 },

  label: { color: C.muted, fontSize: 13, marginBottom: 6 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card2, borderRadius: 14, paddingHorizontal: 14, marginBottom: 14 },
  input: { flex: 1, color: C.text, paddingVertical: 13, paddingHorizontal: 10, fontSize: 16 },
  textarea: { backgroundColor: C.card2, color: C.text, borderRadius: 14, padding: 14, fontSize: 15, height: 96, textAlignVertical: 'top', marginBottom: 14 },
  btn: { borderRadius: 14, paddingVertical: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  btnText: { fontSize: 15, fontWeight: '800' },

  chip: { flexDirection: 'row', alignItems: 'center', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  chipDot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  chipText: { fontSize: 12, fontWeight: '700' },

  chart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 130, marginTop: 14 },
  barCol: { alignItems: 'center', flex: 1, justifyContent: 'flex-end', height: '100%' },
  bar: { width: 26, borderRadius: 8 },
  barLabel: { color: C.muted, fontSize: 11, marginTop: 6 },

  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: C.line },
  rowLabel: { color: C.muted, fontSize: 14 },
  rowValue: { color: C.text, fontSize: 14, fontWeight: '600', flexShrink: 1, textAlign: 'right', marginLeft: 12 },

  segment: { flexDirection: 'row', backgroundColor: C.card, borderRadius: 14, padding: 4, marginVertical: 12 },
  segItem: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  segOn: { backgroundColor: C.yellow },
  segText: { color: C.muted, fontWeight: '700', fontSize: 13 },
  billIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: C.card2, alignItems: 'center', justifyContent: 'center', marginRight: 12 },

  // Modais
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modal: { backgroundColor: C.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20 },
  handle: { width: 40, height: 5, borderRadius: 3, backgroundColor: C.line, alignSelf: 'center', marginBottom: 14 },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.card2, alignItems: 'center', justifyContent: 'center' },
  code: { color: C.text, backgroundColor: C.card2, padding: 12, borderRadius: 12, fontSize: 12, marginBottom: 12, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },

  gaugeWrap: { width: 180, height: 180, alignSelf: 'center', marginVertical: 18, alignItems: 'center', justifyContent: 'center' },
  gaugeRing: { position: 'absolute', width: 180, height: 180, borderRadius: 90, borderWidth: 8, borderColor: C.red },
  gaugeInner: { alignItems: 'center' },
  gaugeNum: { color: C.text, fontSize: 52, fontWeight: '800' },
  progress: { height: 10, backgroundColor: C.card2, borderRadius: 5, marginTop: 8, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 5 },
  stat: { flex: 1, alignItems: 'center', backgroundColor: C.card2, borderRadius: 14, paddingVertical: 12, marginHorizontal: 3 },
  statValue: { color: C.text, fontWeight: '800', fontSize: 14, marginTop: 4 },
  statLabel: { color: C.muted, fontSize: 11, marginTop: 2 },

  // Suporte
  contactRow: { flexDirection: 'row', marginTop: 16 },
  contactCell: { flex: 1 },
  contact: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: C.card, borderRadius: 14, paddingVertical: 11, paddingHorizontal: 8, borderWidth: 1, borderColor: C.line },
  contactText: { color: C.text, fontSize: 13, fontWeight: '700', marginLeft: 6 },
  faqItem: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line },
  tags: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  tag: { borderWidth: 1, borderColor: C.line, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8, marginRight: 8, marginBottom: 8 },
  tagText: { color: C.text, fontSize: 13 },

  // Conta
  avatar: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 28, fontWeight: '800' },

  // Toast
  toast: { position: 'absolute', left: 20, right: 20, backgroundColor: C.yellow, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', elevation: 8, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 10 },
  toastText: { color: '#111', fontWeight: '800', marginLeft: 10, flex: 1 },

  // Abas
  tabbar: { flexDirection: 'row', backgroundColor: C.card, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.line },
  tabIndicator: { position: 'absolute', top: 0, height: 3, borderRadius: 2, backgroundColor: C.yellow },
  tabItem: { flex: 1, alignItems: 'center' },
  tabText: { color: C.muted, fontSize: 11, marginTop: 3, fontWeight: '600' },
});
