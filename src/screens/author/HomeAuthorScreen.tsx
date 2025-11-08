import React, { useState, useEffect, useRef } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  Image, ActivityIndicator, RefreshControl, Dimensions, Alert, Linking, Animated
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { supabase } from '../../services/supabase';
import { fetchAllPromotions, toggleLikePromotion, toggleSavePromotion } from '../../services/promotionService';

const { width } = Dimensions.get('window');

// News API Configuration
// Daftar gratis di: https://newsapi.org (100 requests/day)
const NEWS_API_KEY = '926f86952eb84fb3b847264aeaf4df2d';

const HomeAuthorScreen = ({ navigation }) => {
  const { theme, COLORS } = useTheme();
  const isDark = theme.background === COLORS.darkest;

  const [promotions, setPromotions] = useState([]);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userId, setUserId] = useState(null);
  const [newsExpanded, setNewsExpanded] = useState(false);
  
  // Animation
  const newsWidth = useRef(new Animated.Value(0)).current; // 0 = collapsed, 1 = expanded

  // Load data
  useEffect(() => {
    loadData();
    
    // Refresh saat screen di-focus
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, [navigation]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Get user ID
      const { data: { session } } = await supabase.auth.getSession();
      const user_id = session?.user?.id;
      setUserId(user_id);

      // Load promotions
      const promotionsData = await fetchAllPromotions(user_id);
      setPromotions(promotionsData);

      // Load news ASYNC (tidak blocking)
      loadNews(); // Tidak pakai await, biar tidak blocking
    } catch (error) {
      console.error('Load data error:', error);
      Alert.alert('Error', 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  // Load News dari News API
  const loadNews = async () => {
    try {
      console.log('🔄 Fetching news from News API...');
      
      // Coba fetch dari News API dengan timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000); // 8 detik timeout
      
      const apiUrl = `https://newsapi.org/v2/top-headlines?country=id&category=general&pageSize=50&apiKey=${NEWS_API_KEY}`;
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
      
      // Cek jika API berhasil
      if (data.status === 'ok' && data.articles && data.articles.length > 0) {
        console.log('✅ News API berhasil! Loaded:', data.articles.length, 'articles');
        setNews(data.articles);
        return; // Sukses, keluar
      }
      
      // Jika API error dengan message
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
      
      // Fallback ke dummy data
      throw new Error('API not available');
      
    } catch (error) {
      console.log('ℹ️ News API fallback to dummy (reason:', error.message + ')');
      
      // Set dummy data sebagai fallback
      const dummyNews = [
        {
          title: '📚 Tips Menulis Cerita yang Menarik',
          description: 'Pelajari teknik storytelling dari penulis profesional Indonesia. Mulai dari membangun karakter hingga plot twist yang memukau pembaca.',
          urlToImage: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400',
          url: 'https://scripto.com/tips-menulis',
          source: { name: 'Scripto Writing Tips' }
        },
        {
          title: '🏆 Tren Novel Indonesia 2025',
          description: 'Genre fantasi dan romance masih mendominasi pasar. Simak analisis lengkap tren bacaan favorit pembaca tahun ini.',
          urlToImage: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=400',
          url: 'https://scripto.com/tren-novel',
          source: { name: 'Scripto Trends' }
        },
        {
          title: '✍️ Cara Menerbitkan Buku Sendiri',
          description: 'Panduan lengkap self-publishing untuk penulis pemula. Dari editing, desain cover, hingga distribusi ke toko buku online.',
          urlToImage: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400',
          url: 'https://scripto.com/self-publishing',
          source: { name: 'Scripto Publishing' }
        },
        {
          title: '💡 Cara Mengatasi Writer\'s Block',
          description: 'Teknik jitu untuk mengatasi kebuntuan ide saat menulis. Tips dari penulis bestseller Indonesia.',
          urlToImage: 'https://images.unsplash.com/photo-1471107340929-a87cd0f5b5f3?w=400',
          url: 'https://scripto.com/writers-block',
          source: { name: 'Scripto Productivity' }
        },
        {
          title: '🎨 Pentingnya Desain Cover Buku',
          description: 'Cover adalah kesan pertama pembaca. Pelajari prinsip desain cover yang menarik dan meningkatkan penjualan.',
          urlToImage: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400',
          url: 'https://scripto.com/desain-cover',
          source: { name: 'Scripto Design' }
        },
        {
          title: '📖 Rekomendasi Bacaan Penulis Pemula',
          description: 'Buku-buku wajib dibaca untuk meningkatkan skill menulis. Dari On Writing karya Stephen King hingga Save The Cat.',
          urlToImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400',
          url: 'https://scripto.com/rekomendasi-buku',
          source: { name: 'Scripto Books' }
        },
        {
          title: '🌟 Kisah Sukses Penulis Indie Indonesia',
          description: 'Inspirasi dari penulis indie yang berhasil menjual ribuan eksemplar tanpa penerbit mayor.',
          urlToImage: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=400',
          url: 'https://scripto.com/kisah-sukses',
          source: { name: 'Scripto Stories' }
        },
        {
          title: '📝 Teknik Editing Naskah Sendiri',
          description: 'Cara melakukan self-editing yang efektif sebelum mengirim naskah ke editor profesional.',
          urlToImage: 'https://images.unsplash.com/photo-1455885661740-29cbf08a42fa?w=400',
          url: 'https://scripto.com/editing',
          source: { name: 'Scripto Editing' }
        },
        {
          title: '🚀 Platform Penerbitan Digital Terbaik',
          description: 'Perbandingan platform seperti Gramedia Digital, Google Play Books, dan Amazon Kindle untuk penulis Indonesia.',
          urlToImage: 'https://images.unsplash.com/photo-1516414447565-b14be0adf13e?w=400',
          url: 'https://scripto.com/platform-digital',
          source: { name: 'Scripto Digital' }
        },
        {
          title: '💰 Cara Monetisasi Tulisan Online',
          description: 'Strategi menghasilkan uang dari menulis: blog, Medium, Patreon, dan membership.',
          urlToImage: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=400',
          url: 'https://scripto.com/monetisasi',
          source: { name: 'Scripto Business' }
        }
      ];
      
      setNews(dummyNews);
    }
  };

  // Toggle News Sidebar
  const toggleNews = () => {
    const toValue = newsExpanded ? 0 : 1;
    setNewsExpanded(!newsExpanded);
    
    Animated.spring(newsWidth, {
      toValue,
      useNativeDriver: false,
      tension: 50,
      friction: 7
    }).start();
  };

  // Handle Like
  const handleLike = async (promotionId, index) => {
    try {
      const result = await toggleLikePromotion(promotionId, userId);
      
      // Update state
      const updated = [...promotions];
      updated[index].isLiked = result.isLiked;
      updated[index].likes_count += result.isLiked ? 1 : -1;
      setPromotions(updated);
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  // Handle Save
  const handleSave = async (promotionId, index) => {
    try {
      const result = await toggleSavePromotion(promotionId, userId);
      
      // Update state
      const updated = [...promotions];
      updated[index].isSaved = result.isSaved;
      updated[index].saves_count += result.isSaved ? 1 : -1;
      setPromotions(updated);
      
      Alert.alert('Berhasil', result.isSaved ? 'Promosi disimpan!' : 'Promosi dihapus dari simpanan');
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  // Render Promotion Card
  const renderPromotionCard = (item, index) => {
    return (
      <View key={item.id_promotion} style={[styles.promotionCard, { 
        backgroundColor: isDark ? COLORS.dark : COLORS.white 
      }]}>
        {/* Header: Author Info */}
        <View style={styles.cardHeader}>
          <View style={styles.authorInfo}>
            {item.author_profile_image ? (
              <Image source={{ uri: item.author_profile_image }} style={styles.authorAvatar} />
            ) : (
              <View style={[styles.authorAvatar, styles.avatarPlaceholder]}>
                <Ionicons name="person" size={20} color="#999" />
              </View>
            )}
            <View>
              <Text style={[styles.authorName, { color: theme.text }]}>
                {item.pen_name || 'Anonymous'}
              </Text>
              <Text style={[styles.authorEmail, { color: theme.accent }]}>
                {item.category}
              </Text>
              {/* Tampilkan Created At */}
              {item.created_at && (
                <Text style={[styles.promotionDate, { color: theme.accent }]}>
                  {new Date(item.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Cover Image */}
        {item.cover_image && (
          <Image 
            source={{ uri: item.cover_image }} 
            style={styles.coverImage}
            resizeMode="cover"
          />
        )}

        {/* Content */}
        <View style={styles.cardContent}>
          <Text style={[styles.promotionTitle, { color: theme.text }]} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={[styles.promotionDescription, { color: theme.accent }]} numberOfLines={3}>
            {item.description.replace(/<[^>]*>/g, '')} {/* Strip HTML */}
          </Text>
        </View>

        {/* Actions */}
        <View style={styles.cardActions}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleLike(item.id_promotion, index)}
          >
            <Ionicons 
              name={item.isLiked ? "heart" : "heart-outline"} 
              size={24} 
              color={item.isLiked ? "#FF3B30" : theme.text} 
            />
            <Text style={[styles.actionText, { color: theme.text }]}>
              {item.likes_count || 0}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="chatbubble-outline" size={22} color={theme.text} />
            <Text style={[styles.actionText, { color: theme.text }]}>Komen</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleSave(item.id_promotion, index)}
          >
            <Ionicons 
              name={item.isSaved ? "bookmark" : "bookmark-outline"} 
              size={22} 
              color={item.isSaved ? COLORS.primary : theme.text} 
            />
            <Text style={[styles.actionText, { color: theme.text }]}>
              {item.isSaved ? 'Tersimpan' : 'Simpan'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="share-outline" size={22} color={theme.text} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // Render News Card (Sidebar)
  const renderNewsCard = (item, index) => {
    return (
      <TouchableOpacity 
        key={index}
        style={[styles.newsCard, { backgroundColor: isDark ? COLORS.dark : '#F5F5F5' }]}
        onPress={() => item.url && Linking.openURL(item.url)}
      >
        {item.urlToImage && (
          <Image source={{ uri: item.urlToImage }} style={styles.newsImage} />
        )}
        <View style={styles.newsContent}>
          <Text style={[styles.newsSource, { color: COLORS.primary }]} numberOfLines={1}>
            {item.source?.name || 'Berita'}
          </Text>
          <Text style={[styles.newsTitle, { color: theme.text }]} numberOfLines={newsExpanded ? 3 : 2}>
            {item.title}
          </Text>
          {newsExpanded && (
            <Text style={[styles.newsDescription, { color: theme.accent }]} numberOfLines={3}>
              {item.description}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  // Interpolate width animation
  const sidebarWidthInterpolate = newsWidth.interpolate({
    inputRange: [0, 1],
    outputRange: [60, width * 0.5] // Collapsed: 60px, Expanded: 50% layar
  });

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={{ color: theme.text, marginTop: 10 }}>Memuat...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
        {/* Toggle News Button (Kiri Atas) */}
        <TouchableOpacity 
          style={styles.toggleButton}
          onPress={toggleNews}
        >
          <Ionicons name={newsExpanded ? "close" : "menu"} size={28} color="#FFF" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Beranda Promosi</Text>
        
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.mainContent}>
        {/* Sidebar: News (Collapsible) */}
        <Animated.View 
          style={[
            styles.sidebar,
            { 
              width: sidebarWidthInterpolate,
              backgroundColor: isDark ? COLORS.dark : '#F9F9F9'
            }
          ]}
        >
          <ScrollView 
            style={styles.sidebarScroll}
            showsVerticalScrollIndicator={false}
          >
            {newsExpanded && (
              <Text style={[styles.sidebarTitle, { color: COLORS.primary }]}>
                📰 Berita Terkini
              </Text>
            )}
            
            {!newsExpanded && (
              <View style={styles.collapsedNewsIcons}>
                <Ionicons name="newspaper-outline" size={24} color={COLORS.primary} />
                <Text style={[styles.newsCount, { color: COLORS.primary }]}>
                  {news.length}
                </Text>
              </View>
            )}
            
            {newsExpanded && (
              news.length > 0 ? (
                news.map((item, index) => renderNewsCard(item, index))
              ) : (
                <Text style={[styles.emptyText, { color: theme.accent }]}>
                  Loading berita...
                </Text>
              )
            )}
          </ScrollView>
        </Animated.View>

        {/* Feed: Promosi */}
        <ScrollView 
          style={styles.feed}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        >
          {promotions.length > 0 ? (
            promotions.map((item, index) => renderPromotionCard(item, index))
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
      </View>

      {/* FAB: Create Promotion */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('CreatePromotionScreen')}
      >
        <Ionicons name="add" size={30} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  toggleButton: {
    padding: 5,
  },
  
  // Main Content Layout
  mainContent: {
    flex: 1,
    flexDirection: 'row',
  },
  
  // Sidebar (News)
  sidebar: {
    borderRightWidth: 2,
    borderRightColor: 'rgba(165, 56, 96, 0.2)',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  sidebarScroll: {
    padding: 10,
  },
  sidebarTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  collapsedNewsIcons: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  newsCount: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 5,
  },
  newsCard: {
    marginBottom: 15,
    borderRadius: 10,
    overflow: 'hidden',
    elevation: 2,
  },
  newsImage: {
    width: '100%',
    height: 120,
  },
  newsContent: {
    padding: 10,
  },
  newsSource: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  newsTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    lineHeight: 18,
  },
  newsDescription: {
    fontSize: 11,
    lineHeight: 16,
  },
  
  // Feed (Center)
  feed: {
    flex: 1,
    padding: 10,
  },
  
  // Promotion Card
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
  authorName: {
    fontSize: 14,
    fontWeight: '600',
  },
  authorEmail: {
    fontSize: 12,
  },
  promotionDate: {
    fontSize: 10,
    marginTop: 2,
    fontStyle: 'italic',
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
  },
  
  // Empty State
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 20,
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 8,
  },
  
  // FAB
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    backgroundColor: '#A53860',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 10,
  },
});

export default HomeAuthorScreen;
