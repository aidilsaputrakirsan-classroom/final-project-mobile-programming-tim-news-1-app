import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator, RefreshControl, Dimensions, Linking, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';
import { supabase } from '../../services/supabase';
import SearchWithHistory from '../../components/SearchWithHistory';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 60) / 3;
const NEWS_API_KEY = '926f86952eb84fb3b847264aeaf4df2d';

const HomeAuthorScreen = ({ navigation }) => {
  const { theme, COLORS } = useTheme();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userPoints, setUserPoints] = useState(60);
  const [userLevel, setUserLevel] = useState(2);
  const [topPromotions, setTopPromotions] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [filteredPromotions, setFilteredPromotions] = useState([]);
  const [news, setNews] = useState([]);
  const [userId, setUserId] = useState(null);
  const [userName, setUserName] = useState('Intniaaa20');
  const [notifications, setNotifications] = useState(2);
  const [newsExpanded, setNewsExpanded] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const newsHeight = React.useRef(new Animated.Value(0)).current;

  // Scripto Color Palette - ONLY THESE COLORS!
  const SCRIPTO_COLORS = {
    darkest: '#EF88AD',
    dark: '#A53860',
    primary: '#000000ff',
    light: '#3A0519',
  };

  const JENIS_COLORS = {
    'Novel': '#e95094',
    'Cerpen': '#426cb7',
    'Prosa': '#8e5dbf',
    'Puisi': '#48ae4e',
    'Pantun': '#d9bd3e',
    'Syair': '#3c9acb',
    'Umum': '#e8a4c0ff',
  };

  useEffect(() => {
    loadData();
    loadNews();
    const unsubscribe = navigation.addListener('focus', () => {
      loadData();
    });
    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    filterPromotions();
  }, [selectedFilter, promotions, searchQuery]);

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
      }

      // Fetch ALL promotions
      const { data: allPromo } = await supabase
        .from('promotion')
        .select('*')
        .order('created_at', { ascending: false });

      if (allPromo) {
        setPromotions(allPromo);
        
        // Get top 3 by likes
        const sorted = [...allPromo].sort((a, b) => (b.likes_count || 0) - (a.likes_count || 0));
        setTopPromotions(sorted.slice(0, 3));
      }

      // Calculate user level based on points (50 per level)
      const calculatedLevel = Math.floor(userPoints / 50) + 1;
      setUserLevel(calculatedLevel);
      
    } catch (error) {
      console.error('Load data error:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadNews = async () => {
    try {
      const apiUrl = `https://newsapi.org/v2/everything?q=sastra+OR+literatur&language=id&sortBy=publishedAt&pageSize=10&apiKey=${NEWS_API_KEY}`;
      const response = await fetch(apiUrl, { 
        headers: { 'Accept': 'application/json' }
      });
      const data = await response.json();
      
      if (data.status === 'ok' && data.articles) {
        setNews(data.articles);
      } else {
        setNews([
          { title: 'Festival Sastra Indonesia 2025', source: { name: 'Kompas' }, urlToImage: null, description: 'Acara tahunan kembali digelar' },
          { title: 'Penulis Muda Raih Penghargaan', source: { name: 'Tempo' }, urlToImage: null, description: 'Karya cerpen terbaik tahun ini' },
        ]);
      }
    } catch (error) {
      console.error('News error:', error);
      setNews([
        { title: 'Festival Sastra Indonesia 2025', source: { name: 'Kompas' }, urlToImage: null, description: 'Acara tahunan kembali digelar' },
        { title: 'Penulis Muda Raih Penghargaan', source: { name: 'Tempo' }, urlToImage: null, description: 'Karya cerpen terbaik tahun ini' },
      ]);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    await loadNews();
    setRefreshing(false);
  };

  const toggleNews = () => {
    const toValue = newsExpanded ? 0 : 400;
    setNewsExpanded(!newsExpanded);
    
    Animated.spring(newsHeight, {
      toValue,
      tension: 50,
      friction: 7,
      useNativeDriver: false,
    }).start();
  };

  const filterPromotions = () => {
    let filtered = promotions;
    
    if (selectedFilter !== 'Semua') {
      filtered = filtered.filter(p => p.jenis === selectedFilter);
    }
    
    if (searchQuery.trim()) {
      filtered = filtered.filter(p => 
        p.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setFilteredPromotions(filtered);
  };

  const handleLike = async (promotionId) => {
    // TODO: Implement like functionality
    console.log('Like:', promotionId);
  };

  const handleComment = (promotionId) => {
    // TODO: Navigate to comment screen
    console.log('Comment:', promotionId);
  };

  const handleSave = (promotionId) => {
    // TODO: Implement save functionality
    console.log('Save:', promotionId);
  };

  const handleShare = (promotionId) => {
    // TODO: Implement share functionality
    console.log('Share:', promotionId);
  };

  // Calculate level progress
  const currentLevelMin = (userLevel - 1) * 50;
  const currentLevelMax = userLevel * 50;
  const progress = ((userPoints - currentLevelMin) / 50) * 100;

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={SCRIPTO_COLORS.dark} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Text style={styles.logo}>Scripto</Text>
        <TouchableOpacity style={styles.notificationButton}>
          <Ionicons name="notifications-outline" size={26} color="#333" />
          {notifications > 0 && (
            <View style={styles.notificationBadge}>
              <Text style={styles.notificationText}>{notifications}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[SCRIPTO_COLORS.dark]} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Gamification Card */}
        <TouchableOpacity 
          style={styles.gamificationContainer}
          activeOpacity={0.9}
          onPress={() => navigation.navigate('Gamification', { userPoints, userLevel })}
        >
          <LinearGradient
            colors={[SCRIPTO_COLORS.darkest, SCRIPTO_COLORS.dark] as const}
            style={styles.gamificationCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.gamificationHeader}>
              <View style={styles.profileSection}>
                <View style={styles.avatar}>
                  <Ionicons name="person" size={24} color="#FFF" />
                </View>
                <View>
                  <Text style={styles.username}>{userName}</Text>
                  <Text style={styles.levelText}>Level {userLevel} - {userPoints} Poin</Text>
                </View>
              </View>
            </View>

            <View style={styles.progressSection}>
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
              </View>
              <Text style={styles.progressText}>{userPoints}/{currentLevelMax} Poin</Text>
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
            style={styles.menuCard}
            onPress={toggleNews}
          >
            <View style={[styles.menuIcon, { backgroundColor: '#FFEBED' }]}>
              <Ionicons name="document-text" size={28} color={SCRIPTO_COLORS.dark} />
            </View>
            <Text style={styles.menuText}>Berita Terkini</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.menuCard}
            onPress={() => Linking.openURL('https://ufukliterasi.com')}
          >
            <View style={[styles.menuIcon, { backgroundColor: '#FFE8F5' }]}>
              <Ionicons name="book" size={28} color={SCRIPTO_COLORS.darkest} />
            </View>
            <Text style={styles.menuText}>Ragam Ufuk Literasi</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.menuCard}
            onPress={() => navigation.navigate('EducationList')}
          >
            <View style={[styles.menuIcon, { backgroundColor: '#FFE8F5' }]}>
              <Ionicons name="school" size={28} color={SCRIPTO_COLORS.darkest} />
            </View>
            <Text style={styles.menuText}>Edukasi</Text>
          </TouchableOpacity>
        </View>

        {/* News Expansion - HORIZONTAL ScrollView */}
        <Animated.View style={[styles.newsContainer, { height: newsHeight, overflow: 'hidden' }]}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.newsHorizontalContent}
          >
            {news.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.newsCardHorizontal}
                onPress={() => item.url && Linking.openURL(item.url)}
              >
                {item.urlToImage && (
                  <Image source={{ uri: item.urlToImage }} style={styles.newsImageHorizontal} />
                )}
                <View style={styles.newsContentHorizontal}>
                  <Text style={styles.newsSource}>{item.source?.name || 'Berita'}</Text>
                  <Text style={styles.newsTitle} numberOfLines={2}>{item.title}</Text>
                  <Text style={styles.newsDescription} numberOfLines={3}>{item.description}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

        {/* Top 3 Kategori Promosi - BI Dashboard */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="trophy" size={20} color={SCRIPTO_COLORS.dark} />
            <Text style={styles.sectionTitle}>Top 3 Kategori Promosi</Text>
          </View>

          <View style={styles.topPromoList}>
            {topPromotions.map((promo, index) => (
              <View key={promo.id_promotion} style={styles.topPromoItem}>
                <View style={[styles.rankBadge, { 
                  backgroundColor: index === 0 ? '#FFD700' : index === 1 ? '#C0C0C0' : '#CD7F32' 
                }]}>
                  <Text style={styles.rankText}>#{index + 1}</Text>
                </View>
                <View style={[styles.jenisTag, { backgroundColor: JENIS_COLORS[promo.jenis] || SCRIPTO_COLORS.dark }]}>
                  <Text style={styles.jenisTagText}>{promo.jenis}</Text>
                </View>
                <View style={styles.topPromoContent}>
                  <Text style={styles.topPromoDate}>
                    {new Date(promo.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                  </Text>
                </View>
                <View style={styles.likeSection}>
                  <Ionicons name="heart" size={18} color="#FF3B30" />
                  <Text style={styles.likeCount}>{promo.likes_count || 0}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Search Bar - Using SearchWithHistory */}
        <View style={styles.searchContainer}>
          <SearchWithHistory
            placeholder="Cari promosi..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            storageKey="home_author_search_history"
            isDark={false}
          />
        </View>

        {/* Ketik Judul Promosi Button */}
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => navigation.navigate('CreatePromotionScreen')}
        >
          <Ionicons name="time-outline" size={20} color="#666" />
          <Text style={styles.createButtonText}>Ketik judul promosi...</Text>
        </TouchableOpacity>

        {/* Filter Chips - FUNCTIONAL */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.filterContainer}
          contentContainerStyle={styles.filterContent}
        >
          <TouchableOpacity 
            style={[styles.filterChip, selectedFilter === 'Semua' && styles.filterChipActive]}
            onPress={() => setSelectedFilter('Semua')}
          >
            <Text style={[styles.filterChipText, selectedFilter === 'Semua' && styles.filterChipTextActive]}>Semua</Text>
          </TouchableOpacity>
          {Object.keys(JENIS_COLORS).map((jenis) => (
            <TouchableOpacity 
              key={jenis} 
              style={[
                styles.filterChip, 
                selectedFilter === jenis && { backgroundColor: JENIS_COLORS[jenis], borderColor: JENIS_COLORS[jenis] }
              ]}
              onPress={() => setSelectedFilter(jenis)}
            >
              <Text style={[
                styles.filterChipText,
                selectedFilter === jenis && { color: '#FFF' }
              ]}>{jenis}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Promotion Cards - Media Sosial Style */}
        {filteredPromotions.map((promo) => (
          <View key={promo.id_promotion} style={styles.promotionCard}>
            <View style={styles.promotionHeader}>
              <View style={styles.promotionAuthor}>
                <View style={styles.promotionAvatar}>
                  <Ionicons name="person" size={20} color="#999" />
                </View>
                <View style={styles.promotionAuthorInfo}>
                  <Text style={styles.promotionAuthorName}>{promo.title}</Text>
                  <View style={styles.promotionMeta}>
                    <View style={[styles.jenisTag, { backgroundColor: JENIS_COLORS[promo.jenis] || SCRIPTO_COLORS.dark }]}>
                      <Text style={styles.jenisTagText}>{promo.jenis || 'Umum'}</Text>
                    </View>
                    <Text style={styles.promotionDate}>
                      {new Date(promo.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {promo.cover_image && (
              <Image 
                source={{ uri: promo.cover_image }} 
                style={styles.promotionImage}
                resizeMode="cover"
              />
            )}

            {/* Social Media Actions */}
            <View style={styles.socialActions}>
              <TouchableOpacity style={styles.actionButton} onPress={() => handleLike(promo.id_promotion)}>
                <Ionicons name="heart-outline" size={26} color="#333" />
                <Text style={styles.actionText}>{promo.likes_count || 0}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton} onPress={() => handleComment(promo.id_promotion)}>
                <Ionicons name="chatbubble-outline" size={26} color="#333" />
                <Text style={styles.actionText}>{promo.comments_count || 0}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton} onPress={() => handleSave(promo.id_promotion)}>
                <Ionicons name="bookmark-outline" size={26} color="#333" />
                <Text style={styles.actionText}>{promo.saves_count || 0}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton} onPress={() => handleShare(promo.id_promotion)}>
                <Ionicons name="share-outline" size={26} color="#333" />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity 
        style={[styles.fab, { backgroundColor: SCRIPTO_COLORS.dark }]}
        onPress={() => navigation.navigate('CreatePromotionScreen')}
      >
        <Ionicons name="add" size={32} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  logo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#A53860',
  },
  notificationButton: {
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
  notificationText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  gamificationContainer: {
    marginBottom: 20,
  },
  gamificationCard: {
    borderRadius: 16,
    padding: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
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
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  username: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
  levelText: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 2,
  },
  progressSection: {
    marginBottom: 10,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#FFF',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#FFF',
    marginTop: 5,
    textAlign: 'right',
  },
  levelBadge: {
    alignSelf: 'flex-end',
    marginTop: -25,
  },
  levelBadgeInner: {
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: 20,
  },
  levelBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFF',
  },
  menuGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  menuCard: {
    width: CARD_WIDTH,
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  menuIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  menuText: {
    fontSize: 11,
    textAlign: 'center',
    color: '#333',
    fontWeight: '600',
  },
  newsContainer: {
    marginBottom: 15,
  },
  newsHorizontalContent: {
    paddingRight: 20,
  },
  newsCardHorizontal: {
    width: 280,
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginRight: 15,
    overflow: 'hidden',
    elevation: 2,
  },
  newsImageHorizontal: {
    width: '100%',
    height: 150,
  },
  newsContentHorizontal: {
    padding: 12,
  },
  newsSource: {
    fontSize: 11,
    color: '#A53860',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  newsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  newsDescription: {
    fontSize: 12,
    color: '#666',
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
    color: '#333',
    marginLeft: 8,
  },
  topPromoList: {
    backgroundColor: '#FFF',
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
    color: '#333',
    marginLeft: 4,
  },
  searchContainer: {
    marginBottom: 15,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  createButtonText: {
    fontSize: 14,
    color: '#999',
    marginLeft: 10,
  },
  filterContainer: {
    marginBottom: 15,
  },
  filterContent: {
    paddingRight: 20,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFF',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  filterChipActive: {
    backgroundColor: '#A53860',
    borderColor: '#A53860',
  },
  filterChipText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '600',
  },
  filterChipTextActive: {
    fontSize: 13,
    color: '#FFF',
    fontWeight: '600',
  },
  promotionCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginBottom: 15,
    elevation: 2,
    overflow: 'hidden',
  },
  promotionHeader: {
    padding: 15,
  },
  promotionAuthor: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  promotionAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  promotionAuthorInfo: {
    flex: 1,
  },
  promotionAuthorName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  promotionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  promotionDate: {
    fontSize: 11,
    color: '#999',
    marginLeft: 8,
  },
  promotionImage: {
    width: '100%',
    height: 250,
  },
  socialActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 6,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
});

export default HomeAuthorScreen;
