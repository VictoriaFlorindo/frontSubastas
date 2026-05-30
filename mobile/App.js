import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { api } from "./src/api";

const colors = {
  cream: "#efe8d3",
  paper: "#faf6ea",
  card: "#e4dcc5",
  ink: "#241f1b",
  muted: "#756d5c",
  wine: "#7c0923",
  wineDark: "#4e0618",
  gold: "#b98d42",
  line: "#d1c5aa",
  lilac: "#ede9f6"
};

const money = (value) => `$${Number(value || 0).toLocaleString("es-AR")} USD`;

export default function App() {
  const [user, setUser] = useState(null);
  const [screen, setScreen] = useState("splash");
  const [selectedAuction, setSelectedAuction] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setScreen("login"), 900);
    return () => clearTimeout(timer);
  }, []);

  const navigate = (next, payload) => {
    if (payload?.auction) setSelectedAuction(payload.auction);
    if (payload?.product) setSelectedProduct(payload.product);
    setScreen(next);
  };

  const ctx = { user, setUser, screen, navigate, selectedAuction, selectedProduct };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      {screen === "splash" && <Splash />}
      {screen === "login" && <Login setUser={setUser} navigate={navigate} />}
      {screen === "register" && <Register setUser={setUser} navigate={navigate} />}
      {user && screen === "home" && <Home {...ctx} />}
      {user && screen === "auction" && <AuctionDetail {...ctx} />}
      {user && screen === "product" && <ProductDetail {...ctx} />}
      {user && screen === "notifications" && <Notifications {...ctx} />}
      {user && screen === "favorites" && <ProductList {...ctx} title="Mis piezas" mode="favorites" />}
      {user && screen === "profile" && <Profile {...ctx} />}
      {user && screen !== "login" && screen !== "register" && screen !== "splash" && <TabBar screen={screen} navigate={navigate} />}
    </SafeAreaView>
  );
}

function Splash() {
  return (
    <View style={styles.splash}>
      <View style={styles.logoMark}>
        <Ionicons name="diamond" size={38} color={colors.cream} />
      </View>
      <Text style={styles.logo}>BIDVAULT</Text>
      <Text style={styles.logoSub}>Subastas privadas</Text>
    </View>
  );
}

function Login({ setUser, navigate }) {
  const [email, setEmail] = useState("demo@bidvault.com");
  const [password, setPassword] = useState("123456");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    try {
      const logged = await api.login(email.trim(), password);
      setUser(logged);
      navigate("home");
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.auth}>
      <BrandHeader />
      <Text style={styles.authTitle}>Inicio sesion</Text>
      <Text style={styles.label}>Email</Text>
      <TextInput style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <Text style={styles.label}>Contrasena</Text>
      <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry />
      <Pressable style={styles.primaryButton} onPress={submit} disabled={loading}>
        {loading ? <ActivityIndicator color={colors.paper} /> : <Text style={styles.primaryButtonText}>Ingresar</Text>}
      </Pressable>
      <Pressable onPress={() => navigate("register")}>
        <Text style={styles.link}>Crear una cuenta nueva</Text>
      </Pressable>
    </ScrollView>
  );
}

function Register({ setUser, navigate }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", documentNumber: "", phone: "" });
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async () => {
    try {
      const registered = await api.register(form);
      setUser(registered);
      navigate("home");
    } catch (error) {
      Alert.alert("Registro", error.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.auth}>
      <BrandHeader />
      <Text style={styles.authTitle}>Registrate</Text>
      {[
        ["name", "Nombre completo"],
        ["email", "Email"],
        ["password", "Contrasena"],
        ["documentNumber", "DNI"],
        ["phone", "Telefono"]
      ].map(([key, label]) => (
        <View key={key}>
          <Text style={styles.label}>{label}</Text>
          <TextInput style={styles.input} value={form[key]} onChangeText={(value) => set(key, value)} secureTextEntry={key === "password"} />
        </View>
      ))}
      <Pressable style={styles.primaryButton} onPress={submit}>
        <Text style={styles.primaryButtonText}>Aceptar</Text>
      </Pressable>
      <Pressable onPress={() => navigate("login")}>
        <Text style={styles.link}>Ya tengo cuenta</Text>
      </Pressable>
    </ScrollView>
  );
}

function Home({ user, navigate }) {
  const [auctions, setAuctions] = useState([]);
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    api.auctions().then(setAuctions);
    api.products().then(setProducts);
  }, []);

  const filtered = products.filter((item) => item.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <View style={styles.screen}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.topLine}>
          <View>
            <Text style={styles.hello}>Hola, {user.name?.split(" ")[0]}</Text>
            <Text style={styles.muted}>Subastas verificadas para vos</Text>
          </View>
          <Pressable style={styles.iconButton} onPress={() => navigate("notifications")}>
            <Ionicons name="notifications-outline" size={22} color={colors.wine} />
          </Pressable>
        </View>
        <View style={styles.search}>
          <Ionicons name="search" size={18} color={colors.muted} />
          <TextInput placeholder="Buscar" placeholderTextColor={colors.muted} value={query} onChangeText={setQuery} style={styles.searchInput} />
        </View>
        <Segmented />
        <Text style={styles.sectionTitle}>Subastas activas</Text>
        {auctions.map((auction) => <AuctionCard key={auction.id} auction={auction} navigate={navigate} />)}
        <Text style={styles.sectionTitle}>Catalogo destacado</Text>
        <View style={styles.grid}>
          {filtered.map((product) => <ProductCard key={product.id} product={product} navigate={navigate} />)}
        </View>
      </ScrollView>
    </View>
  );
}

function AuctionDetail({ selectedAuction, navigate }) {
  const [products, setProducts] = useState([]);
  useEffect(() => {
    if (selectedAuction) api.products(selectedAuction.id).then(setProducts);
  }, [selectedAuction]);

  if (!selectedAuction) return null;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Header title={selectedAuction.title} onBack={() => navigate("home")} />
      <Image source={{ uri: selectedAuction.coverImageUrl }} style={styles.heroImage} />
      <Text style={styles.title}>{selectedAuction.title}</Text>
      <Text style={styles.description}>{selectedAuction.description}</Text>
      <InfoRow icon="calendar-outline" text={`${selectedAuction.date} - ${selectedAuction.time?.slice(0, 5)} hs`} />
      <InfoRow icon="location-outline" text={selectedAuction.location} />
      <InfoRow icon="shield-checkmark-outline" text={`Categoria ${selectedAuction.category} - Capacidad ${selectedAuction.capacity}`} />
      <Text style={styles.sectionTitle}>Catalogo de objetos</Text>
      {products.map((product) => <WideProduct key={product.id} product={product} navigate={navigate} />)}
    </ScrollView>
  );
}

function ProductDetail({ user, selectedProduct, navigate }) {
  const [product, setProduct] = useState(selectedProduct);
  const [bids, setBids] = useState([]);
  const [amount, setAmount] = useState("");

  useEffect(() => {
    if (!selectedProduct) return;
    api.product(selectedProduct.id).then(setProduct);
    api.bids(selectedProduct.id).then(setBids);
  }, [selectedProduct]);

  const submitBid = async () => {
    try {
      const bid = await api.createBid(product.id, user.id, amount);
      setBids((current) => [bid, ...current]);
      setProduct((current) => ({ ...current, currentPrice: bid.amount }));
      setAmount("");
      Alert.alert("Puja registrada", "Tu propuesta fue aceptada.");
    } catch (error) {
      Alert.alert("No disponible", error.message);
    }
  };

  if (!product) return null;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Header title="Detalle" onBack={() => navigate("home")} />
      <Image source={{ uri: product.imageUrl }} style={styles.detailImage} />
      <Text style={styles.title}>{product.title}</Text>
      <Text style={styles.description}>{product.description}</Text>
      <View style={styles.priceBox}>
        <View>
          <Text style={styles.muted}>Oferta actual</Text>
          <Text style={styles.price}>{money(product.currentPrice || product.basePrice)}</Text>
        </View>
        <Pressable style={styles.ghostButton} onPress={() => api.addFavorite(user.id, product.id).catch(() => null)}>
          <Ionicons name="heart-outline" size={22} color={colors.wine} />
        </Pressable>
      </View>
      <Text style={styles.label}>Tu oferta</Text>
      <View style={styles.bidLine}>
        <TextInput style={[styles.input, styles.bidInput]} value={amount} onChangeText={setAmount} keyboardType="numeric" placeholder={String(Number(product.currentPrice || product.basePrice) + 100)} />
        <Pressable style={styles.primaryButtonSmall} onPress={submitBid}>
          <Text style={styles.primaryButtonText}>Ofertar</Text>
        </Pressable>
      </View>
      <Text style={styles.sectionTitle}>Historial de pujas</Text>
      {bids.length === 0 && <Text style={styles.empty}>Todavia no hay ofertas para esta pieza.</Text>}
      {bids.map((bid) => (
        <View key={bid.id} style={styles.listItem}>
          <Ionicons name="radio-button-on" size={16} color={colors.gold} />
          <Text style={styles.listText}>{bid.userName || "Postor"} ofrecio {money(bid.amount)}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

function Notifications({ user, navigate }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api.notifications(user.id).then(setItems);
  }, [user.id]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Header title="Notificaciones" onBack={() => navigate("home")} />
      {items.map((item) => (
        <View key={item.id} style={styles.notice}>
          <Ionicons name="alert-circle-outline" size={22} color={colors.wine} />
          <View style={styles.flex}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.description}>{item.message}</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

function ProductList({ user, title, navigate }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api.favorites(user.id).then(setItems);
  }, [user.id]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Header title={title} onBack={() => navigate("home")} />
      {items.map((product) => <WideProduct key={product.id} product={product} navigate={navigate} />)}
    </ScrollView>
  );
}

function Profile({ user, setUser, navigate }) {
  const [methods, setMethods] = useState([]);
  const [addresses, setAddresses] = useState([]);

  useEffect(() => {
    api.paymentMethods(user.id).then(setMethods);
    api.addresses(user.id).then(setAddresses);
  }, [user.id]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Header title="Configuracion" onBack={() => navigate("home")} />
      <View style={styles.profileCard}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{user.name?.slice(0, 1)}</Text></View>
        <View>
          <Text style={styles.title}>{user.name}</Text>
          <Text style={styles.muted}>{user.email}</Text>
        </View>
      </View>
      <MenuButton icon="heart-outline" text="Mis piezas" onPress={() => navigate("favorites")} />
      <MenuButton icon="card-outline" text="Metodos de pago" />
      {methods.map((method) => <InfoRow key={method.id} icon="card" text={`${method.brand} terminada en ${method.lastFour}`} />)}
      <MenuButton icon="location-outline" text="Envios" />
      {addresses.map((address) => <InfoRow key={address.id} icon="home-outline" text={`${address.street}, ${address.city}`} />)}
      <Pressable style={styles.primaryButton} onPress={() => { setUser(null); navigate("login"); }}>
        <Text style={styles.primaryButtonText}>Cerrar sesion</Text>
      </Pressable>
    </ScrollView>
  );
}

function BrandHeader() {
  return (
    <View style={styles.brandHeader}>
      <View style={styles.logoMarkSmall}><Ionicons name="diamond" size={24} color={colors.cream} /></View>
      <Text style={styles.logoSmall}>BIDVAULT</Text>
    </View>
  );
}

function Header({ title, onBack }) {
  return (
    <View style={styles.header}>
      <Pressable style={styles.iconButton} onPress={onBack}>
        <Ionicons name="chevron-back" size={22} color={colors.wine} />
      </Pressable>
      <Text style={styles.headerTitle}>{title}</Text>
      <View style={styles.headerSpacer} />
    </View>
  );
}

function Segmented() {
  return (
    <View style={styles.segmented}>
      {["Subastas", "Joyeria", "Arte", "Vehiculos"].map((item, index) => (
        <View key={item} style={[styles.segment, index === 0 && styles.segmentActive]}>
          <Text style={[styles.segmentText, index === 0 && styles.segmentTextActive]}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

function AuctionCard({ auction, navigate }) {
  return (
    <Pressable style={styles.auctionCard} onPress={() => navigate("auction", { auction })}>
      <Image source={{ uri: auction.coverImageUrl }} style={styles.auctionImage} />
      <View style={styles.auctionBody}>
        <Text style={styles.cardTitle}>{auction.title}</Text>
        <Text style={styles.description} numberOfLines={2}>{auction.description}</Text>
        <View style={styles.badge}><Text style={styles.badgeText}>{auction.category}</Text></View>
      </View>
    </Pressable>
  );
}

function ProductCard({ product, navigate }) {
  return (
    <Pressable style={styles.productCard} onPress={() => navigate("product", { product })}>
      <Image source={{ uri: product.imageUrl }} style={styles.productImage} />
      <Text style={styles.cardTitle} numberOfLines={2}>{product.title}</Text>
      <Text style={styles.priceSmall}>{money(product.currentPrice || product.basePrice)}</Text>
    </Pressable>
  );
}

function WideProduct({ product, navigate }) {
  return (
    <Pressable style={styles.wideProduct} onPress={() => navigate("product", { product })}>
      <Image source={{ uri: product.imageUrl }} style={styles.wideImage} />
      <View style={styles.flex}>
        <Text style={styles.cardTitle}>{product.title}</Text>
        <Text style={styles.description} numberOfLines={2}>{product.description}</Text>
        <Text style={styles.priceSmall}>{money(product.currentPrice || product.basePrice)}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.wine} />
    </Pressable>
  );
}

function MenuButton({ icon, text, onPress }) {
  return (
    <Pressable style={styles.menuButton} onPress={onPress}>
      <Ionicons name={icon} size={21} color={colors.wine} />
      <Text style={styles.menuText}>{text}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
    </Pressable>
  );
}

function InfoRow({ icon, text }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={18} color={colors.wine} />
      <Text style={styles.infoText}>{text}</Text>
    </View>
  );
}

function TabBar({ screen, navigate }) {
  const tabs = [
    ["home", "Inicio", "home-outline"],
    ["favorites", "Piezas", "diamond-outline"],
    ["notifications", "Avisos", "notifications-outline"],
    ["profile", "Perfil", "person-outline"]
  ];
  return (
    <View style={styles.tabBar}>
      {tabs.map(([key, label, icon]) => (
        <Pressable key={key} style={styles.tab} onPress={() => navigate(key)}>
          <Ionicons name={icon} size={21} color={screen === key ? colors.wine : colors.muted} />
          <Text style={[styles.tabText, screen === key && styles.tabActive]}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  splash: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.cream },
  logoMark: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.wine, alignItems: "center", justifyContent: "center", marginBottom: 14 },
  logo: { color: colors.wine, fontSize: 28, fontWeight: "800", letterSpacing: 0 },
  logoSub: { color: colors.muted, marginTop: 6 },
  auth: { flexGrow: 1, padding: 26, justifyContent: "center", backgroundColor: colors.cream },
  brandHeader: { alignItems: "center", marginBottom: 30 },
  logoMarkSmall: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.wine, alignItems: "center", justifyContent: "center" },
  logoSmall: { color: colors.wine, fontSize: 18, fontWeight: "800", marginTop: 8 },
  authTitle: { fontSize: 22, color: colors.ink, fontWeight: "700", marginBottom: 18 },
  label: { color: colors.ink, fontWeight: "700", marginBottom: 7, marginTop: 12 },
  input: { minHeight: 46, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 7, paddingHorizontal: 14, color: colors.ink },
  primaryButton: { minHeight: 48, backgroundColor: colors.wine, borderRadius: 7, alignItems: "center", justifyContent: "center", marginTop: 20 },
  primaryButtonSmall: { minHeight: 46, backgroundColor: colors.wine, borderRadius: 7, alignItems: "center", justifyContent: "center", paddingHorizontal: 16 },
  primaryButtonText: { color: colors.paper, fontWeight: "800" },
  link: { color: colors.wine, textAlign: "center", marginTop: 16, fontWeight: "700" },
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { padding: 18, paddingBottom: 92 },
  topLine: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  hello: { fontSize: 24, fontWeight: "800", color: colors.ink },
  muted: { color: colors.muted },
  iconButton: { width: 42, height: 42, borderRadius: 7, backgroundColor: colors.paper, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.line },
  search: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 7, paddingHorizontal: 12, minHeight: 46 },
  searchInput: { flex: 1, color: colors.ink },
  segmented: { flexDirection: "row", gap: 8, marginVertical: 16 },
  segment: { paddingVertical: 8, paddingHorizontal: 10, borderRadius: 7, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line },
  segmentActive: { backgroundColor: colors.wine },
  segmentText: { color: colors.muted, fontWeight: "700", fontSize: 12 },
  segmentTextActive: { color: colors.paper },
  sectionTitle: { fontSize: 18, color: colors.ink, fontWeight: "800", marginTop: 18, marginBottom: 10 },
  auctionCard: { backgroundColor: colors.paper, borderRadius: 8, overflow: "hidden", borderWidth: 1, borderColor: colors.line, marginBottom: 12 },
  auctionImage: { height: 132, width: "100%" },
  auctionBody: { padding: 12 },
  cardTitle: { color: colors.ink, fontWeight: "800", fontSize: 15 },
  description: { color: colors.muted, lineHeight: 20, marginTop: 4 },
  badge: { alignSelf: "flex-start", backgroundColor: colors.lilac, borderRadius: 7, paddingVertical: 5, paddingHorizontal: 8, marginTop: 10 },
  badgeText: { color: colors.wine, fontSize: 11, fontWeight: "800" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  productCard: { width: "48%", backgroundColor: colors.paper, borderRadius: 8, padding: 9, borderWidth: 1, borderColor: colors.line },
  productImage: { width: "100%", aspectRatio: 1, borderRadius: 6, marginBottom: 8 },
  priceSmall: { color: colors.wine, fontWeight: "900", marginTop: 6 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  headerTitle: { color: colors.ink, fontWeight: "800", fontSize: 18 },
  headerSpacer: { width: 42 },
  heroImage: { width: "100%", height: 190, borderRadius: 8 },
  detailImage: { width: "100%", aspectRatio: 0.92, borderRadius: 8 },
  title: { fontSize: 24, color: colors.ink, fontWeight: "900", marginTop: 14 },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 7, padding: 12, marginTop: 8 },
  infoText: { flex: 1, color: colors.ink },
  wideProduct: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 8, padding: 10, marginBottom: 10 },
  wideImage: { width: 86, height: 86, borderRadius: 6 },
  flex: { flex: 1 },
  priceBox: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 8, padding: 14, marginTop: 16 },
  price: { color: colors.wine, fontSize: 21, fontWeight: "900", marginTop: 3 },
  ghostButton: { width: 42, height: 42, borderRadius: 7, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  bidLine: { flexDirection: "row", gap: 10, alignItems: "center" },
  bidInput: { flex: 1 },
  listItem: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 9 },
  listText: { color: colors.ink },
  empty: { color: colors.muted, backgroundColor: colors.paper, borderRadius: 7, padding: 12 },
  notice: { flexDirection: "row", gap: 12, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 8, padding: 12, marginBottom: 10 },
  profileCard: { flexDirection: "row", gap: 12, alignItems: "center", backgroundColor: colors.paper, borderRadius: 8, borderWidth: 1, borderColor: colors.line, padding: 14, marginBottom: 14 },
  avatar: { width: 58, height: 58, borderRadius: 29, backgroundColor: colors.gold, alignItems: "center", justifyContent: "center" },
  avatarText: { color: colors.paper, fontSize: 24, fontWeight: "900" },
  menuButton: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 52, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 8, paddingHorizontal: 12, marginBottom: 9 },
  menuText: { flex: 1, color: colors.ink, fontWeight: "800" },
  tabBar: { position: "absolute", left: 14, right: 14, bottom: 12, minHeight: 62, borderRadius: 8, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, flexDirection: "row", justifyContent: "space-around", alignItems: "center" },
  tab: { alignItems: "center", justifyContent: "center", minWidth: 58 },
  tabText: { color: colors.muted, fontSize: 11, marginTop: 3, fontWeight: "700" },
  tabActive: { color: colors.wine }
});
