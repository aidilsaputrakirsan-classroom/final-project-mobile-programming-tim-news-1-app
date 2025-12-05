import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Animated, Modal, Easing, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { getUserPoints, getUserPointsHistory } from '../../services/gamificationService';
import { supabase } from '../../services/supabase';
import { useTheme } from '../../context/ThemeContext';

const { width } = Dimensions.get('window');

const GamificationScreen = ({ navigation, route }) => {
  const { theme, COLORS, isDarkMode } = useTheme();
  const isDark = isDarkMode;
  
  const [userPoints, setUserPoints] = useState(0);
  const [userLevel, setUserLevel] = useState(1);
  
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [pointHistory, setPointHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const [levels] = useState([
    { level: 1, minPoints: 0, maxPoints: 50, color: ['#EF88AD', '#A53860'] as const },
    { level: 2, minPoints: 50, maxPoints: 100, color: ['#A53860', '#3A0519'] as const },
    { level: 3, minPoints: 100, maxPoints: 150, color: ['#FFD93D', '#FF9800'] as const },
    { level: 4, minPoints: 150, maxPoints: 200, color: ['#4CAF50', '#2E7D32'] as const },
    { level: 5, minPoints: 200, maxPoints: 250, color: ['#2196F3', '#1565C0'] as const },
    { level: 6, minPoints: 250, maxPoints: 300, color: ['#9C27B0', '#6A1B9A'] as const },
    { level: 7, minPoints: 300, maxPoints: 350, color: ['#FF5722', '#D32F2F'] as const },
    { level: 8, minPoints: 350, maxPoints: 400, color: ['#00BCD4', '#00838F'] as const },
    { level: 9, minPoints: 400, maxPoints: 450, color: ['#795548', '#4E342E'] as const },
    { level: 10, minPoints: 450, maxPoints: 500, color: ['#FFD700', '#FFA500'] as const },
  ]);

  // Load data real dari database
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const { data: { session } } = await supabase.auth.getSession();
        const userId = session?.user?.id;
        
        if (userId) {
          // Fetch user points dan level
          const pointsData = await getUserPoints(userId);
          if (pointsData) {
            setUserPoints(pointsData.points);
            setUserLevel(pointsData.level);
          }
          
          // Fetch point history
          const history = await getUserPointsHistory(userId);
          setPointHistory(history);
        }
      } catch (error) {
        console.error('Error loading gamification data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
    
    // Reload saat screen focus
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, [navigation]);

  const getCurrentLevel = () => {
    return levels.find(l => userPoints >= l.minPoints && userPoints < l.maxPoints) || levels[levels.length - 1];
  };

  const currentLevel = getCurrentLevel();
  const pointsInCurrentLevel = userPoints - currentLevel.minPoints;
  const progress = (pointsInCurrentLevel / 50) * 100;

  const animateLevel = () => {
    scaleAnim.setValue(0);
    rotateAnim.setValue(0);

    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 40,
        friction: 5,
        useNativeDriver: true,
      }),
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 800,
        easing: Easing.elastic(1.5),
        useNativeDriver: true,
      }),
    ]).start();
  };

  const shimmerAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 2000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 2000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  useEffect(() => {
    animateLevel();
    shimmerAnimation();
  }, []);

  const showLevelHistory = (level) => {
    setSelectedLevel(level);
    setShowHistory(true);
  };

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const shimmer = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-200, width],
  });

  // Ambil foto profil user dari Supabase
  const [profileImage, setProfileImage] = useState(null);
  useEffect(() => {
    (async () => {
      try {
        const { data: { session } } = await import('../../services/supabase').then(m => m.supabase.auth.getSession());
        const user_id = session?.user?.id;
        if (user_id) {
          const { data: userData } = await import('../../services/supabase').then(m => m.supabase
            .from('users')
            .select('profile_image')
            .eq('user_id', user_id)
            .single()
          );
          if (userData && userData.profile_image) {
            setProfileImage(userData.profile_image);
          }
        }
      } catch (e) {}
    })();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#000' : theme.background }]}>
      {/* Floating Header ala referensi */}
      <LinearGradient
        colors={[COLORS.primary, COLORS.light]}
        style={styles.fullHeaderBar}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerIconBtn}>
            <View style={styles.headerIconCircle}>
              <Ionicons name="arrow-back" size={22} color="#FFF" />
            </View>
          </TouchableOpacity>
          <Text style={styles.headerTitleCenter} numberOfLines={1}>Pencapaian</Text>
          <TouchableOpacity style={styles.headerIconBtn}>
            <View style={styles.headerIconCircle}>
              {profileImage ? (
                <Image source={{ uri: profileImage }} style={{ width: 28, height: 28, borderRadius: 14 }} />
              ) : (
                <Ionicons name="person-circle-outline" size={22} color="#FFF" />
              )}
            </View>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Current Level Card - Candy Crush Style with Enhanced Animation */}
        <Animated.View style={{ 
          transform: [
            { scale: scaleAnim },
            { rotate: rotate }
          ] 
        }}>
          <LinearGradient
            colors={currentLevel.color}
            style={styles.currentLevelCard}
          >
            {/* Shimmer Effect */}
            <Animated.View style={[
              styles.shimmer,
              {
                transform: [{ translateX: shimmer }]
              }
            ]} />
            
            <Text style={styles.levelLabel}>LEVEL</Text>
            <Text style={styles.levelNumber}>{currentLevel.level}</Text>
            <Text style={styles.pointsText}>{userPoints} Poin</Text>
            
            {/* Progress Bar */}
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBar, { width: `${progress}%` }]} />
            </View>
            <Text style={styles.progressText}>
              {pointsInCurrentLevel} / 50 poin untuk level berikutnya
            </Text>
          </LinearGradient>
        </Animated.View>

        {/* Cara Mendapat Poin - Modern UI */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderModern}>
            <LinearGradient
              colors={[COLORS.light, COLORS.primary] as const}
              style={styles.sectionIconBg}
            >
              <Ionicons name="diamond" size={20} color="#FFF" />
            </LinearGradient>
            <Text style={styles.sectionTitle}>Cara Mendapat Poin</Text>
          </View>
          
          <View style={styles.pointsGrid}>
            <LinearGradient
              colors={['#EF88AD', '#A53860'] as const}
              style={styles.pointCardModern}
            >
              <View style={styles.pointIconCircle}>
                <Ionicons name="create-outline" size={28} color="#FFF" />
              </View>
              <Text style={styles.pointCardTitle}>Unggah Karya Baru</Text>
              <View style={styles.pointBadge}>
                <Ionicons name="add" size={14} color="#FFF" />
                <Text style={styles.pointValue}>5 Poin</Text>
              </View>
            </LinearGradient>

            <LinearGradient
              colors={['#A53860', '#3A0519'] as const}
              style={styles.pointCardModern}
            >
              <View style={styles.pointIconCircle}>
                <Ionicons name="pencil-outline" size={28} color="#FFF" />
              </View>
              <Text style={styles.pointCardTitle}>Buat Draft</Text>
              <View style={styles.pointBadge}>
                <Ionicons name="add" size={14} color="#FFF" />
                <Text style={styles.pointValue}>5 Poin</Text>
              </View>
            </LinearGradient>

            <LinearGradient
              colors={['#FFD93D', '#FF9800'] as const}
              style={styles.pointCardModern}
            >
              <View style={styles.pointIconCircle}>
                <Ionicons name="refresh-outline" size={28} color="#FFF" />
              </View>
              <Text style={styles.pointCardTitle}>Perbaiki Draft</Text>
              <View style={styles.pointBadge}>
                <Ionicons name="add" size={14} color="#FFF" />
                <Text style={styles.pointValue}>5 Poin</Text>
              </View>
            </LinearGradient>

            <LinearGradient
              colors={['#4CAF50', '#2E7D32'] as const}
              style={styles.pointCardModern}
            >
              <View style={styles.pointIconCircle}>
                <Ionicons name="megaphone-outline" size={28} color="#FFF" />
              </View>
              <Text style={styles.pointCardTitle}>Buat Promosi</Text>
              <View style={styles.pointBadge}>
                <Ionicons name="add" size={14} color="#FFF" />
                <Text style={styles.pointValue}>5 Poin</Text>
              </View>
            </LinearGradient>
          </View>

          {/* Formula Card - Improved Design */}
          <LinearGradient
            colors={isDark ? (['#1a1a1a', '#2a2a2a'] as const) : (['#FFF', '#F5F5F5'] as const)}
            style={styles.formulaCard}
          >
            <View style={styles.formulaIconContainer}>
              <LinearGradient
                colors={[COLORS.light, COLORS.primary] as const}
                style={styles.formulaIcon}
              >
                <Ionicons name="calculator" size={28} color="#FFF" />
              </LinearGradient>
            </View>
            <View style={styles.formulaContent}>
              <Text style={[styles.formulaTitle, { color: isDark ? theme.text : '#333' }]}> Rumus Perhitungan Level</Text>
              <Text style={[styles.formulaText, { color: isDark ? theme.accent : '#666' }]}>Setiap level membutuhkan 50 poin untuk naik ke level berikutnya</Text>
              <View style={styles.formulaExamples}>
                <View style={styles.formulaExampleRow}>
                  <View style={[styles.levelDot, { backgroundColor: '#EF88AD' }]} />
                  <Text style={[styles.formulaExample, { color: isDark ? theme.text : '#555' }]}>Level 1: 0 - 50 poin</Text>
                </View>
                <View style={styles.formulaExampleRow}>
                  <View style={[styles.levelDot, { backgroundColor: '#A53860' }]} />
                  <Text style={[styles.formulaExample, { color: isDark ? theme.text : '#555' }]}>Level 2: 50 - 100 poin</Text>
                </View>
                <View style={styles.formulaExampleRow}>
                  <View style={[styles.levelDot, { backgroundColor: '#FFD93D' }]} />
                  <Text style={[styles.formulaExample, { color: isDark ? theme.text : '#555' }]}>Level 3: 100 - 150 poin</Text>
                </View>
                <Text style={[styles.formulaContinue, { color: isDark ? theme.accent : '#999' }]}>... dan seterusnya</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* All Levels - Modern UI */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderModern}>
            <LinearGradient
              colors={['#FFD700', '#FFA500'] as const}
              style={styles.sectionIconBg}
            >
              <Ionicons name="trophy" size={20} color="#FFF" />
            </LinearGradient>
            <Text style={[styles.sectionTitle, { color: isDark ? theme.text : '#333' }]}>Semua Level</Text>
          </View>

          {levels.map((level) => {
            const isUnlocked = userPoints >= level.minPoints;
            const isCurrent = level.level === currentLevel.level;
            
            // Hitung progress real untuk level ini
            let levelProgress = 0;
            let levelProgressText = `${level.minPoints} - ${level.maxPoints}`;
            
            if (isCurrent) {
              const pointsInLevel = userPoints - level.minPoints;
              levelProgress = (pointsInLevel / 50) * 100;
              levelProgressText = `${userPoints} / ${level.maxPoints} poin`;
            } else if (isUnlocked) {
              levelProgress = 100;
              levelProgressText = `${level.maxPoints} / ${level.maxPoints} poin`;
            }
            
            return (
              <TouchableOpacity
                key={level.level}
                onPress={() => isUnlocked && showLevelHistory(level)}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={isUnlocked ? level.color : (['#CCCCCC', '#999999'] as const)}
                  style={[styles.levelItem, isCurrent && styles.currentLevelItem]}
                >
                  <View style={styles.levelBadge}>
                    <Text style={styles.levelBadgeText}>{level.level}</Text>
                  </View>
                  <View style={styles.levelInfo}>
                    <Text style={styles.levelItemTitle}>Level {level.level}</Text>
                    <Text style={styles.levelItemRange}>
                      {levelProgressText}
                    </Text>
                    {(isCurrent || isUnlocked) && (
                      <View style={styles.miniProgressBar}>
                        <View style={[styles.miniProgressFill, { width: `${levelProgress}%` }]} />
                      </View>
                    )}
                  </View>
                  {isCurrent && (
                    <View style={styles.currentBadge}>
                      <Text style={styles.currentBadgeText}>AKTIF</Text>
                    </View>
                  )}
                  {isUnlocked && !isCurrent && (
                    <Ionicons name="checkmark-circle" size={24} color="#FFF" />
                  )}
                  {!isUnlocked && (
                    <Ionicons name="lock-closed" size={24} color="#FFF" />
                  )}
                  {isUnlocked && (
                    <Ionicons name="chevron-forward" size={20} color="#FFF" style={{ marginLeft: 5 }} />
                  )}
                </LinearGradient>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Modal History */}
      <Modal
        visible={showHistory}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowHistory(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: isDark ? '#1a1a1a' : '#FFF' }]}>
            <View style={[styles.modalHeader, { borderBottomColor: isDark ? '#333' : '#EEE' }]}>
              <View style={styles.modalTitleContainer}>
                <Ionicons name="time" size={24} color={COLORS.primary} />
                <Text style={[styles.modalTitle, { color: isDark ? theme.text : '#333' }]}>
                  Riwayat Level {selectedLevel?.level}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setShowHistory(false)}>
                <Ionicons name="close-circle" size={32} color={COLORS.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.historyScroll}>
              {pointHistory.map((item, index) => (
                <LinearGradient
                  key={index}
                  colors={isDark ? (['#2a2a2a', '#1f1f1f'] as const) : (['#FFF', '#F9F9F9'] as const)}
                  style={styles.historyItem}
                >
                  <LinearGradient
                    colors={[COLORS.light, COLORS.primary] as const}
                    style={styles.historyIcon}
                  >
                    <Ionicons name="add" size={20} color="#FFF" />
                  </LinearGradient>
                  <View style={styles.historyContent}>
                    <Text style={[styles.historyActivity, { color: isDark ? theme.text : '#333' }]}>{item.activity}</Text>
                    <View style={styles.historyMeta}>
                      <View style={[styles.historyTypeBadge, { backgroundColor: COLORS.light }]}>
                        <Text style={styles.historyType}>{item.type}</Text>
                      </View>
                      <Text style={[styles.historyDate, { color: isDark ? theme.accent : '#999' }]}>{item.date}</Text>
                    </View>
                  </View>
                  <View style={styles.historyPoints}>
                    <Ionicons name="arrow-up" size={16} color="#4CAF50" />
                    <Text style={styles.historyPointsText}>+{item.points}</Text>
                  </View>
                </LinearGradient>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
    fullHeaderBar: {
      width: '100%',
      paddingTop: 10,
      paddingBottom: 8,
      paddingHorizontal: 0,
      borderBottomLeftRadius: 18,
      borderBottomRightRadius: 18,
      elevation: 8,
      shadowColor: '#A53860',
      shadowOpacity: 0.12,
      shadowRadius: 8,
      alignItems: 'center',
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%',
      paddingHorizontal: 18,
    },
    headerIconBtn: {
      padding: 0,
    },
    headerIconCircle: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: 'rgba(255,255,255,0.10)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitleCenter: {
      flex: 1,
      fontSize: 20,
      fontWeight: 'bold',
      color: '#FFF',
      textAlign: 'center',
      marginHorizontal: 8,
      letterSpacing: 0.5,
      textShadowColor: 'rgba(0,0,0,0.10)',
      textShadowOffset: { width: 0, height: 2 },
      textShadowRadius: 4,
    },
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
  },
  floatingHeaderWrap: {
    position: 'absolute',
    top: 18,
    left: 0,
    right: 0,
    zIndex: 30,
    alignItems: 'center',
  },
  floatingHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    borderRadius: 28,
    paddingVertical: 12,
    paddingHorizontal: 22,
    shadowColor: '#A53860',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 12,
    minWidth: 260,
    maxWidth: 340,
    backgroundColor: 'transparent',
  },
  floatingHeaderBack: {
    marginRight: 12,
    padding: 4,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  floatingHeaderTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFF',
    letterSpacing: 1,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.12)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
    flex: 1,
  },
  levelLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
    letterSpacing: 3,
  },
  levelNumber: {
    fontSize: 80,
    fontWeight: 'bold',
    color: '#FFF',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 10,
    marginVertical: 10,
  },
  pointsText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 20,
  },
  progressBarContainer: {
    width: '100%',
    height: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FFF',
    borderRadius: 6,
  },
  progressText: {
    fontSize: 12,
    color: '#FFF',
    textAlign: 'center',
  },
  section: {
    marginBottom: 30,
  },
  sectionHeaderModern: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  pointsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  pointCardModern: {
    width: (width - 60) / 2,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 15,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  pointIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  pointCardTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
    marginBottom: 10,
  },
  pointBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  pointValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFF',
    marginLeft: 4,
  },
  formulaCard: {
    borderRadius: 16,
    padding: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  formulaIconContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  formulaIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  formulaContent: {
    flex: 1,
  },
  formulaTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  formulaText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 15,
    textAlign: 'center',
    lineHeight: 20,
  },
  formulaExamples: {
    backgroundColor: '#F9F9F9',
    padding: 15,
    borderRadius: 12,
  },
  formulaExampleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  levelDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  formulaExample: {
    fontSize: 13,
    color: '#333',
    fontWeight: '600',
  },
  formulaContinue: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    marginTop: 5,
    textAlign: 'center',
  },
  levelItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  currentLevelItem: {
    borderWidth: 3,
    borderColor: '#FFD700',
  },
  levelBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  levelBadgeText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFF',
  },
  levelInfo: {
    flex: 1,
  },
  levelItemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
  levelItemRange: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  miniProgressBar: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    marginTop: 6,
    overflow: 'hidden',
  },
  miniProgressFill: {
    height: '100%',
    backgroundColor: '#FFF',
    borderRadius: 2,
  },
  currentBadge: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 10,
  },
  currentBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#333',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingTop: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 10,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  currentLevelCard: {
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    marginVertical: 18,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    position: 'relative',
    overflow: 'hidden',
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: '100%',
    width: 120,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 24,
    zIndex: 1,
  },
  historyScroll: {
    padding: 20,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  historyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  historyContent: {
    flex: 1,
  },
  historyActivity: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  historyMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginRight: 8,
  },
  historyType: {
    fontSize: 11,
    color: '#FFF',
    fontWeight: 'bold',
  },
  historyDate: {
    fontSize: 11,
    color: '#999',
  },
  historyPoints: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  historyPointsText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginLeft: 4,
  },
});

export default GamificationScreen;
