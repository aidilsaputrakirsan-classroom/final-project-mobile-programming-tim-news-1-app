import React, { useState, useEffect, useRef } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  Image, ActivityIndicator, RefreshControl, Dimensions, Alert, Linking, Animated
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';
import { supabase } from '../../services/supabase';
import { fetchAllPromotions, toggleLikePromotion, toggleSavePromotion } from '../../services/promotionService';
import { getUserPoints } from '../../services/gamificationService';
import { fetchNotifications, markAsRead, markAllAsRead, getUnreadCount } from '../../services/notificationService';
import SearchWithHistory from '../../components/SearchWithHistory';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 60) / 3;
const NEWS_API_KEY = '926f86952eb84fb3b847264aeaf4df2d';

const HomeAuthorScreen = ({ navigation }) => {
  const { theme, COLORS, isDarkMode } = useTheme();
  const isDark = isDarkMode;
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userPoints, setUserPoints] = useState(0);
  const [userLevel, setUserLevel] = useState(1);
  const [topPromotions, setTopPromotions] = useState<any[]>([]);
  const [promotions, setPromotions] = useState<any[]>([]);
  const [news, setNews] = useState([]);
  const [userId, setUserId] = useState(null);
  const [userName, setUserName] = useState('Intniaaa20');
  const [profileImage, setProfileImage] = useState(null);
  const [notifications, setNotifications] = useState(0);
  const [notificationList, setNotificationList] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationAnim = useRef(new Animated.Value(0)).current;
  const [showNewsScroll, setShowNewsScroll] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredPromotions, setFilteredPromotions] = useState([]);
  const newsAnim = useRef(new Animated.Value(0)).current;
  const [showTop3, setShowTop3] = useState(false);
  const top3Anim = useRef(new Animated.Value(0)).current;

  const JENIS_COLORS = {
    'Novel': '#9E335E',
    'Cerpen': '#6A5ACD',
    'Prosa': '#FFB5A7',
    'Puisi': '#81C784',
    'Pantun': '#FFD700',
    'Syair': '#008080',
    'Umum': '#C39BD3',
  };

  useEffect(() => {
    loadData();
    const unsubscribe = navigation.addListener('focus', () => {
      loadData();
    });
    return unsubscribe;
  }, [navigation]);

  const loadData = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const user_id = session?.user?.id;
      setUserId(user_id);

      // Fetch user info
      const { data: userData } = await supabase
        .from('users')
        .select('pen_name, profile_image')
        .eq('user_id', user_id)
        .single();

      if (userData) {
        setUserName(userData.pen_name || 'Author');
        setProfileImage(userData.profile_image);
      }

      // Fetch user points from database
      const userPointsData = await getUserPoints(user_id);
      if (userPointsData) {
        setUserPoints(userPointsData.points);
        setUserLevel(userPointsData.level);
      }

      // Fetch promotions using service
      const promotionsData = await fetchAllPromotions(user_id);
      setPromotions(promotionsData);
      setFilteredPromotions(promotionsData);
      
      // Top 3 jenis promosi: ambil promosi dengan likes terbanyak per jenis, tanpa duplikat jenis
      const jenisMap: { [key: string]: any } = {};
      promotionsData.forEach(promo => {
        const jenis = promo.jenis || 'Umum';
        if (!jenisMap[jenis] || (promo.likes_count || 0) > (jenisMap[jenis].likes_count || 0)) {
          jenisMap[jenis] = promo;
        }
      });
      // Ambil semua promosi unik per jenis, lalu sort likes_count
      const topPromos = (Object.values(jenisMap) as any[])
        .sort((a, b) => (b.likes_count || 0) - (a.likes_count || 0))
        .slice(0, 3);
      setTopPromotions(topPromos);

      // Calculate user level based on points (50 per level)
      const calculatedLevel = Math.floor(userPoints / 50) + 1;
      setUserLevel(calculatedLevel);

      // Load notifications
      loadNotifications();
      loadNews();
      
    } catch (error) {
      console.error('Load data error:', error);
      Alert.alert('Error', 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  const loadNotifications = async () => {
    try {
      if (!userId) return;
      const notifs = await fetchNotifications(userId);
      setNotificationList(notifs);
      const unread = await getUnreadCount(userId);
      setNotifications(unread);
    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  };

  const toggleNotificationSidebar = () => {
    if (showNotifications) {
      Animated.timing(notificationAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }).start(() => setShowNotifications(false));
    } else {
      setShowNotifications(true);
      Animated.timing(notificationAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  };

  const toggleTop3Sidebar = () => {
    if (showTop3) {
      Animated.timing(top3Anim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: false,
      }).start(() => setShowTop3(false));
    } else {
      setShowTop3(true);
      Animated.timing(top3Anim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: false,
      }).start();
    }
  };

  const handleNotificationPress = async (notif) => {
    // Mark as read
    if (!notif.is_read) {
      await markAsRead(notif.id_notification);
      loadNotifications();
    }

    // Navigate to target
    if (notif.target_type === 'content') {
      // Author always uses ContentDetailAuthor1 for any content
      navigation.navigate('ContentDetailAuthor1', { contentId: notif.target_id });
    } else if (notif.target_type === 'promotion') {
      // Close sidebar and scroll to promotion
      toggleNotificationSidebar();
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead(userId);
      loadNotifications();
    } catch (error) {
      Alert.alert('Error', 'Gagal menandai semua sebagai dibaca');
    }
  };

  const loadNews = async () => {
    try {
      console.log('🔄 Fetching news from News API...');
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const apiUrl = `https://newsapi.org/v2/everything?q=sastra+OR+literatur&language=id&sortBy=publishedAt&pageSize=10&apiKey=${NEWS_API_KEY}`;
      console.log('📡 API URL:', apiUrl.replace(NEWS_API_KEY, 'HIDDEN'));

      const response = await fetch(apiUrl, { 
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
        }
      });

      clearTimeout(timeoutId);
      console.log('📥 Response status:', response.status);

      const data = await response.json();
      console.log('📊 Response data:', {
        status: data.status,
        totalResults: data.totalResults,
        code: data.code,
        message: data.message
      });

      if (data.status === 'ok' && data.articles && data.articles.length > 0) {
        console.log('✅ News API berhasil! Loaded:', data.articles.length, 'articles');
        setNews(data.articles);
        return;
      }

      if (data.code) {
        console.warn('⚠️ News API error:', data.code, '-', data.message);
        if (data.code === 'apiKeyInvalid') {
          console.error('❌ API Key tidak valid! Silakan daftar baru di https://newsapi.org');
        } else if (data.code === 'rateLimited') {
          console.error('❌ API Limit habis (100 requests/day)! Tunggu 24 jam atau upgrade plan.');
        }
      } else {
        console.log('ℹ️ News API tidak ada data, pakai dummy news');
      }

      throw new Error('API not available');
    } catch (error) {
      console.log('ℹ️ News API fallback to dummy (reason:', error.message + ')');
      const dummyNews = [
        {
          title: '📚 Tips Menulis Cerita yang Menarik',
          description: 'Pelajari teknik storytelling dari penulis profesional Indonesia. Mulai dari membangun karakter hingga plot twist yang memukau pembaca.',
          urlToImage: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400',
          url: 'https://scripto.app/tips/menulis-cerita',
          source: { name: 'Scripto Writing Tips' }
        },
        {
          title: '🏆 Tren Novel Indonesia 2025',
          description: 'Genre fantasi dan romance masih mendominasi pasar. Simak analisis lengkap tren bacaan favorit pembaca tahun ini.',
          urlToImage: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400',
          url: 'https://scripto.app/tren/novel-2025',
          source: { name: 'Scripto Trends' }
        },
        {
          title: '✍️ Cara Menerbitkan Buku Sendiri',
          description: 'Panduan lengkap self-publishing untuk penulis pemula. Dari editing, desain cover, hingga distribusi ke toko buku online.',
          urlToImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400',
          url: 'https://scripto.app/publishing/self-publish',
          source: { name: 'Scripto Publishing' }
        },
        {
          title: '💡 Cara Mengatasi Writer\'s Block',
          description: 'Teknik jitu untuk mengatasi kebuntuan ide saat menulis. Tips dari penulis bestseller Indonesia.',
          urlToImage: 'https://images.unsplash.com/photo-1471107340929-a87cd0f5b5f3?w=400',
          url: 'https://scripto.app/tips/writers-block',
          source: { name: 'Scripto Productivity' }
        },
        {
          title: '🎨 Pentingnya Desain Cover Buku',
          description: 'Cover adalah kesan pertama pembaca. Pelajari prinsip desain cover yang menarik dan meningkatkan penjualan.',
          urlToImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400',
          url: 'https://scripto.app/design/cover-design',
          source: { name: 'Scripto Design' }
        },
        {
          title: '📖 Rekomendasi Bacaan Penulis Pemula',
          description: 'Buku-buku wajib dibaca untuk meningkatkan skill menulis. Dari On Writing karya Stephen King hingga Save The Cat.',
          urlToImage: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400',
          url: 'https://scripto.app/books/recommendations',
          source: { name: 'Scripto Books' }
        },
        {
          title: '🌟 Kisah Sukses Penulis Indie Indonesia',
          description: 'Inspirasi dari penulis indie yang berhasil menjual ribuan eksemplar tanpa penerbit mayor.',
          urlToImage: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=400',
          url: 'https://scripto.app/stories/indie-success',
          source: { name: 'Scripto Stories' }
        },
        {
          title: '📝 Teknik Editing Naskah Sendiri',
          description: 'Cara melakukan self-editing yang efektif sebelum mengirim naskah ke editor profesional.',
          urlToImage: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400',
          url: 'https://scripto.app/editing/self-edit',
          source: { name: 'Scripto Editing' }
        },
        {
          title: '🚀 Platform Penerbitan Digital Terbaik',
          description: 'Perbandingan platform seperti Gramedia Digital, Google Play Books, dan Amazon Kindle untuk penulis Indonesia.',
          urlToImage: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400',
          url: 'https://scripto.app/platforms/digital-publishing',
          source: { name: 'Scripto Digital' }
        },
        {
          title: '💰 Cara Monetisasi Tulisan Online',
          description: 'Strategi menghasilkan uang dari menulis: blog, Medium, Patreon, dan membership.',
          urlToImage: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=400',
          url: 'https://scripto.app/business/monetization',
          source: { name: 'Scripto Business' }
        }
      ];
      setNews(dummyNews);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleShowNewsScroll = () => {
    setShowNewsScroll(!showNewsScroll);
    Animated.timing(newsAnim, {
      toValue: showNewsScroll ? 0 : 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const handleLike = async (promotionId, index) => {
    try {
      const result = await toggleLikePromotion(promotionId, userId);
      const updated = [...promotions];
      updated[index].isLiked = result.isLiked;
      updated[index].likes_count += result.isLiked ? 1 : -1;
      setPromotions(updated);
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const handleSave = async (promotionId, index) => {
    try {
      const result = await toggleSavePromotion(promotionId, userId);
      const updated = [...promotions];
      updated[index].isSaved = result.isSaved;
      updated[index].saves_count += result.isSaved ? 1 : -1;
      setPromotions(updated);
      Alert.alert('Berhasil', result.isSaved ? 'Promosi disimpan!' : 'Promosi dihapus dari simpanan');
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const handleDeletePromotion = async (promotionId, index) => {
    Alert.alert(
      'Hapus Promosi',
      'Apakah Anda yakin ingin menghapus promosi ini?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('promotion')
                .delete()
                .eq('id_promotion', promotionId);

              if (error) throw error;

              const updated = promotions.filter((_, i) => i !== index);
              setPromotions(updated);
              setFilteredPromotions(updated);
              Alert.alert('Berhasil', 'Promosi berhasil dihapus!');
            } catch (error) {
              Alert.alert('Error', 'Gagal menghapus promosi: ' + error.message);
            }
          }
        }
      ]
    );
  };

  const handleComment = (promotionId) => {
    // TODO: Navigate to comment screen
    console.log('Comment:', promotionId);
  };

  const handleShare = (promotionId) => {
    // TODO: Implement share functionality
    console.log('Share:', promotionId);
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query.trim() === '') {
      setFilteredPromotions(promotions);
    } else {
      const filtered = promotions.filter(promo =>
        promo.title.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredPromotions(filtered);
    }
  };

  // Calculate level progress
  const currentLevelMin = (userLevel - 1) * 50;
  const currentLevelMax = userLevel * 50;
  const progress = ((userPoints - currentLevelMin) / 50) * 100;

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={isDark ? COLORS.light : COLORS.primary} />
        <Text style={{ color: theme.text, marginTop: 10 }}>Memuat...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}> 
      {/* Top Bar: Scripto (left), Notification (right) - Tanpa header tambahan */}
      <View style={[styles.topBar, { backgroundColor: isDark ? '#000' : '#fff' }]}>
        <Text style={[styles.scriptoText, { color: isDark ? COLORS.light : COLORS.primary }]}>Scripto</Text>
        <TouchableOpacity style={styles.notifIcon} onPress={toggleNotificationSidebar}>
          <Ionicons name="notifications-outline" size={28} color={isDark ? COLORS.light : COLORS.primary} />
          {notifications > 0 && (
            <View style={styles.notificationBadge}>
              <Text style={styles.notificationText}>{notifications}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.feed}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Gamification Card */}
        <TouchableOpacity 
          style={styles.gamificationContainer}
          activeOpacity={0.9}
          onPress={() => navigation.navigate('Gamification', { userPoints, userLevel })}
        >
          <LinearGradient
            colors={[COLORS.light, COLORS.primary] as const}
            style={styles.gamificationCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.gamificationHeader}>
              <View style={styles.profileSection}>
                <View style={styles.avatar}>
                  {profileImage ? (
                    <Image source={{ uri: profileImage }} style={styles.avatarImage} />
                  ) : (
                    <Ionicons name="person" size={24} color="#FFF" />
                  )}
                </View>
                <View>
                  <Text style={styles.username}>{userName}</Text>
                  <Text style={styles.levelText}>Level {userLevel} - {userPoints} Poin</Text>
                </View>
              </View>
            </View>

            <View style={styles.progressSection}>
              <View style={[styles.progressBarBg, { backgroundColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.3)' }]}>
                <View style={[styles.progressBarFill, { width: `${progress}%`, backgroundColor: isDark ? '#FFF' : '#FFF' }]} />
              </View>
              <Text style={[styles.progressText, { color: isDark ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.8)' }]}>{userPoints}/{currentLevelMax} Poin</Text>
            </View>

            <View style={styles.levelBadge}>
              <LinearGradient
                colors={userLevel >= 2 ? ['#FFD700', '#FFA500'] as const : (['#C0C0C0', '#808080'] as const)}
                style={styles.levelBadgeInner}
              >
                <Text style={styles.levelBadgeText}>Level {userLevel}</Text>
              </LinearGradient>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Menu Grid - 3 Cards */}
        <View style={styles.menuGrid}>
          <TouchableOpacity 
            style={[styles.menuCard, { backgroundColor: isDark ? '#1a1a1a' : '#fff' }]}
            onPress={handleShowNewsScroll}
          >
            <View style={[styles.menuIcon, { backgroundColor: isDark ? '#2a2a2a' : '#FFEBED' }]}>
              <Ionicons name="document-text" size={28} color={COLORS.primary} />
            </View>
            <Text style={[styles.menuText, { color: theme.text }]}>Berita Terkini</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.menuCard, { backgroundColor: isDark ? '#1a1a1a' : '#fff' }]}
            onPress={() => Linking.openURL('https://ufukliterasi.com')}
          >
            <View style={[styles.menuIcon, { backgroundColor: isDark ? '#2a2a2a' : '#FFEBED' }]}>
              <Ionicons name="globe-outline" size={28} color={COLORS.primary} />
            </View>
            <Text style={[styles.menuText, { color: theme.text }]}>Ragam Ufuk Literasi</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.menuCard, { backgroundColor: isDark ? '#1a1a1a' : '#fff' }]}
            onPress={() => navigation.navigate('EducationList')}
          >
            <View style={[styles.menuIcon, { backgroundColor: isDark ? '#2a2a2a' : '#FFEBED' }]}>
              <Ionicons name="school-outline" size={28} color={COLORS.primary} />
            </View>
            <Text style={[styles.menuText, { color: theme.text }]}>Edukasi</Text>
          </TouchableOpacity>
        </View>

        {/* News Horizontal Scroll Animation */}
        {showNewsScroll && (
          <Animated.View style={{
            opacity: newsAnim,
            marginVertical: 10,
          }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {news.map((item, idx) => (
                <TouchableOpacity 
                  key={idx}
                  style={[styles.newsCard, { backgroundColor: isDark ? COLORS.dark : '#FFF' }]}
                  onPress={() => item.url && Linking.openURL(item.url)}
                >
                  {item.urlToImage && (
                    <Image source={{ uri: item.urlToImage }} style={styles.newsImage} />
                  )}
                  <View style={styles.newsContent}>
                    <Text style={[styles.newsSource, { color: isDark ? COLORS.light : COLORS.primary }]} numberOfLines={1}>
                      {item.source?.name || 'Berita'}
                    </Text>
                    <Text style={[styles.newsTitle, { color: theme.text }]} numberOfLines={3}>
                      {item.title}
                    </Text>
                    <Text style={[styles.newsDescription, { color: theme.accent }]} numberOfLines={3}>
                      {item.description}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Animated.View>
        )}

        {/* Top 3 Kategori Promosi - BI Dashboard */}
        <View style={styles.section}>
          <TouchableOpacity 
            style={[styles.sectionHeader, { backgroundColor: isDark ? '#1a1a1a' : '#fff' }]}
            onPress={toggleTop3Sidebar}
            activeOpacity={0.7}
          >
            <Ionicons name="trophy" size={20} color={COLORS.primary} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Top 3 Jenis dengan Likes Terbanyak</Text>
            <Ionicons 
              name={showTop3 ? "chevron-up" : "chevron-down"} 
              size={20} 
              color={COLORS.primary} 
            />
          </TouchableOpacity>
          
          {showTop3 && (
            <Animated.View style={{
              maxHeight: top3Anim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 300],
              }),
              opacity: top3Anim,
              overflow: 'hidden',
            }}>
              <View style={styles.topPromoList}>
                {topPromotions.map((promo, index) => (
                  <View key={promo.id_promotion} style={[styles.topPromoItem, { backgroundColor: isDark ? '#1a1a1a' : '#FFF3E0' }]}>
                    <View style={[styles.rankBadge, { 
                      backgroundColor: COLORS.primary 
                    }]}>
                      <Text style={styles.rankText}>{index + 1}</Text>
                    </View>
                    <View style={[styles.jenisTag, { backgroundColor: JENIS_COLORS[promo.jenis] || COLORS.primary }]}>
                      <Text style={styles.jenisTagText}>{promo.jenis}</Text>
                    </View>
                    <View style={{ flex: 1 }} />
                    <View style={styles.likeSection}>
                      <Ionicons name="heart" size={18} color="#FF3B30" />
                      <Text style={[styles.likeCount, { color: theme.text }]}>{promo.likes_count || 0}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </Animated.View>
          )}
        </View>

        {/* Search Bar for Promotions */}
        <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
          <SearchWithHistory
            placeholder="Cari promosi berdasarkan judul..."
            value={searchQuery}
            onChangeText={handleSearch}
            storageKey="@home_promotion_search_history"
            isDark={isDark}
          />
        </View>

        {/* Promotion Cards - Media Sosial Style */}
        {filteredPromotions.length > 0 ? (
          filteredPromotions.map((item, index) => (
            <View key={item.id_promotion} style={[styles.promotionCard, { 
              backgroundColor: isDark ? COLORS.dark : COLORS.white 
            }]}>
              {/* Card Header */}
              <View style={styles.cardHeader}>
                <TouchableOpacity 
                  style={styles.authorInfo}
                  onPress={() => {
                    if (item.id_author && item.id_author !== userId) {
                      navigation.navigate('PublicProfile', { userId: item.id_author });
                    }
                  }}
                >
                  {item.author_profile_image ? (
                    <Image source={{ uri: item.author_profile_image }} style={styles.authorAvatar} />
                  ) : (
                    <View style={[styles.authorAvatar, styles.avatarPlaceholder]}>
                      <Ionicons name="person" size={20} color="#999" />
                    </View>
                  )}
                  <View style={styles.authorDetails}>
                    <Text style={[styles.authorName, { color: theme.text }]}>
                      {item.pen_name || 'Anonymous'}
                    </Text>
                    <View style={styles.authorMeta}>
                      <View style={[styles.jenisTag, { backgroundColor: JENIS_COLORS[item.jenis] || COLORS.primary }]}>
                        <Text style={styles.jenisTagText}>{item.jenis || 'Umum'}</Text>
                      </View>
                      {item.created_at && (
                        <Text style={[styles.promotionDate, { color: theme.accent }]}>
                          {new Date(item.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </Text>
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
                {/* Delete button for own promotions */}
                {item.id_author === userId && (
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeletePromotion(item.id_promotion, index)}
                  >
                    <Ionicons name="trash-outline" size={22} color="#FF3B30" />
                  </TouchableOpacity>
                )}
              </View>

              {/* Cover Image */}
              {item.cover_image && (
                <Image 
                  source={{ uri: item.cover_image }} 
                  style={styles.coverImage}
                  resizeMode="cover"
                />
              )}

              {/* Card Content */}
              <View style={styles.cardContent}>
                <Text style={[styles.promotionTitle, { color: theme.text }]} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={[styles.promotionDescription, { color: theme.accent }]} numberOfLines={3}>
                  {item.description.replace(/<[^>]*>/g, '')}
                </Text>
              </View>

              {/* Social Media Actions */}
              <View style={styles.cardActions}>
                <TouchableOpacity 
                  style={styles.actionButton}
                  onPress={() => handleLike(item.id_promotion, index)}
                >
                  <Ionicons 
                    name={item.isLiked ? "heart" : "heart-outline"} 
                    size={26} 
                    color={item.isLiked ? "#FF3B30" : theme.text} 
                  />
                  <Text style={[styles.actionText, { color: theme.text }]}>
                    {item.likes_count || 0}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.actionButton}
                  onPress={() => handleComment(item.id_promotion)}
                >
                  <Ionicons name="chatbubble-outline" size={24} color={theme.text} />
                  <Text style={[styles.actionText, { color: theme.text }]}>
                    {item.comments_count || 0}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.actionButton}
                  onPress={() => handleSave(item.id_promotion, index)}
                >
                  <Ionicons 
                    name={item.isSaved ? "bookmark" : "bookmark-outline"} 
                    size={24} 
                    color={item.isSaved ? COLORS.primary : theme.text} 
                  />
                  <Text style={[styles.actionText, { color: theme.text }]}>
                    {item.saves_count || 0}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.actionButton}
                  onPress={() => handleShare(item.id_promotion)}
                >
                  <Ionicons name="share-outline" size={24} color={theme.text} />
                </TouchableOpacity>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="megaphone-outline" size={80} color="#ccc" />
            <Text style={[styles.emptyText, { color: theme.text }]}>
              Belum ada promosi
            </Text>
            <Text style={[styles.emptySubtext, { color: theme.accent }]}>
              Mulai promosikan karya Anda!
            </Text>
          </View>
        )}
      </ScrollView>

      {/* FAB - Simple Plus Icon */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('PromotionWriting1')}
      >
        <Ionicons name="add" size={30} color="#FFF" />
      </TouchableOpacity>

      {/* Notification Sidebar */}
      <Animated.View
        style={[
          styles.notificationSidebar,
          {
            backgroundColor: isDark ? '#000' : '#fff',
            transform: [{
              translateX: notificationAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [400, 0]
              })
            }]
          }
        ]}
      >
        <View style={[styles.notificationHeader, { backgroundColor: isDark ? '#000' : '#fff', borderBottomColor: isDark ? COLORS.dark : '#eee' }]}>
          <Text style={[styles.notificationTitle, { color: isDark ? COLORS.light : COLORS.primary }]}>Notifikasi</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {notifications > 0 && (
              <TouchableOpacity onPress={handleMarkAllAsRead}>
                <Ionicons name="checkmark-done" size={24} color={isDark ? COLORS.light : COLORS.primary} />
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={toggleNotificationSidebar}>
              <Ionicons name="close" size={28} color={isDark ? COLORS.light : COLORS.primary} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView style={styles.notificationList} showsVerticalScrollIndicator={false}>
          {notificationList.length > 0 ? (
            notificationList.map((notif, index) => (
              <TouchableOpacity
                key={notif.id_notification}
                style={[
                  styles.notificationItem,
                  {
                    backgroundColor: !notif.is_read 
                      ? (isDark ? '#1a1a1a' : '#f0f0f0')
                      : (isDark ? '#0a0a0a' : '#f8f8f8')
                  }
                ]}
                onPress={() => handleNotificationPress(notif)}
              >
                <View style={styles.notificationIcon}>
                  {notif.actor?.profile_image ? (
                    <Image source={{ uri: notif.actor.profile_image }} style={styles.notificationAvatar} />
                  ) : (
                    <View style={[styles.notificationAvatar, styles.avatarPlaceholder]}>
                      <Ionicons name="person" size={20} color={isDark ? '#666' : '#999'} />
                    </View>
                  )}
                </View>
                <View style={styles.notificationContent}>
                  <Text style={[
                    styles.notificationMessage,
                    { color: isDark ? COLORS.light : '#333' },
                    !notif.is_read && styles.notificationTextBold
                  ]}>
                    <Text style={[styles.notificationActor, { color: isDark ? COLORS.accent : '#A53860' }]}>
                      {notif.actor?.pen_name || notif.actor?.username || 'Seseorang'}
                    </Text>
                    {' '}{notif.message}
                  </Text>
                  <Text style={[styles.notificationTime, { color: isDark ? '#666' : '#999' }]}>
                    {new Date(notif.created_at).toLocaleDateString('id-ID', { 
                      day: 'numeric', 
                      month: 'short', 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </Text>
                </View>
                {!notif.is_read && <View style={styles.unreadDot} />}
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyNotifications}>
              <Ionicons name="notifications-off-outline" size={60} color={isDark ? '#444' : '#ccc'} />
              <Text style={[styles.emptyNotificationText, { color: isDark ? '#666' : '#999' }]}>Belum ada notifikasi</Text>
            </View>
          )}
        </ScrollView>
      </Animated.View>

      {/* Notification Overlay */}
      {showNotifications && (
        <TouchableOpacity
          style={styles.notificationOverlay}
          activeOpacity={1}
          onPress={toggleNotificationSidebar}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor handled inline with theme
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
    // backgroundColor handled inline with theme
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(165, 56, 96, 0.1)',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  scriptoText: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#A53860',
    letterSpacing: 0.5,
  },
  notifIcon: {
    padding: 4,
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 12,
    marginHorizontal: 5,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: 'rgba(165, 56, 96, 0.2)',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 4,
  },
  notificationText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  feed: {
    flex: 1,
    paddingHorizontal: 20,
    // backgroundColor handled inline with theme
  },
  newsCard: {
    marginBottom: 15,
    borderRadius: 10,
    overflow: 'hidden',
    elevation: 2,
    width: 220,
    marginRight: 12,
    // backgroundColor handled inline with isDark check
  },
  newsImage: {
    width: '100%',
    height: 120,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  newsContent: {
    padding: 10,
  },
  newsSource: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#A53860',
  },
  newsTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#3A0519',
  },
  newsDescription: {
    fontSize: 13,
    marginBottom: 2,
    color: '#A53860',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#A53860',
    marginVertical: 10,
    textAlign: 'center',
  },
  gamificationContainer: {
    marginBottom: 20,
  },
  gamificationCard: {
    borderRadius: 16,
    padding: 20,
    margin: 5,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  gamificationHeader: {
    marginBottom: 15,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 25,
  },
  username: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 2,
  },
  levelText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  progressSection: {
    marginBottom: 15,
  },
  progressBarBg: {
    height: 8,
    // backgroundColor handled inline with dark mode
    borderRadius: 4,
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    // backgroundColor handled inline (always white for visibility on gradient)
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    // color handled inline with dark mode
    textAlign: 'center',
  },
  levelBadge: {
    position: 'absolute',
    top: 15,
    right: 20,
  },
  levelBadgeInner: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  levelBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFF',
  },
  menuGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
    paddingHorizontal: 5,
  },
  menuCard: {
    flex: 1,
    alignItems: 'center',
    // backgroundColor handled inline
    padding: 15,
    marginHorizontal: 5,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  menuIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  menuText: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    // color handled inline with theme.text
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    // color handled inline with theme.text
    marginLeft: 8,
  },
  topPromoList: {
    // backgroundColor handled inline
    borderRadius: 12,
    padding: 15,
    elevation: 2,
  },
  topPromoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  rankText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFF',
  },
  jenisTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 10,
  },
  jenisTagText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#FFF',
  },
  topPromoContent: {
    flex: 1,
  },
  topPromoDate: {
    fontSize: 12,
    color: '#999',
  },
  likeSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  likeCount: {
    fontSize: 14,
    fontWeight: 'bold',
    // color handled inline with theme.text
    marginLeft: 4,
  },
  promotionCard: {
    marginBottom: 20,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  cardHeader: {
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  deleteButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
  },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  avatarPlaceholder: {
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  authorDetails: {
    flex: 1,
  },
  authorName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  authorMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  promotionDate: {
    fontSize: 11,
    marginLeft: 8,
  },
  coverImage: {
    width: '100%',
    height: 250,
  },
  cardContent: {
    padding: 15,
  },
  promotionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  promotionDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  actionText: {
    fontSize: 12,
    marginLeft: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 8,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#A53860',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 10,
  },
  notificationSidebar: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 350,
    // backgroundColor handled inline
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 10,
    zIndex: 1000,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(165, 56, 96, 0.1)',
  },
  notificationTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#A53860',
  },
  notificationList: {
    flex: 1,
    paddingHorizontal: 10,
  },
  notificationItem: {
    flexDirection: 'row',
    padding: 12,
    marginVertical: 4,
    marginHorizontal: 8,
    borderRadius: 10,
    // backgroundColor handled inline based on read status and dark mode
  },
  notificationUnread: {
    // backgroundColor handled inline based on dark mode
  },
  notificationIcon: {
    marginRight: 12,
  },
  notificationAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  notificationContent: {
    flex: 1,
  },
  notificationMessage: {
    fontSize: 13,
    // color handled inline with dark mode
    lineHeight: 18,
  },
  notificationTextBold: {
    fontWeight: '600',
  },
  notificationActor: {
    fontWeight: 'bold',
    // color handled inline with dark mode
  },
  notificationTime: {
    fontSize: 11,
    // color handled inline with dark mode
    marginTop: 4,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#A53860',
    marginLeft: 8,
  },
  emptyNotifications: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
  },
  emptyNotificationText: {
    fontSize: 14,
    // color handled inline with dark mode
    marginTop: 12,
  },
  notificationOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 999,
  },
});

export default HomeAuthorScreen;