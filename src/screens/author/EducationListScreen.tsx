import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../services/supabase';
import { useTheme } from '../../context/ThemeContext';

const EducationListScreen = ({ navigation }) => {
  const { theme, COLORS, isDarkMode } = useTheme();
  const isDark = isDarkMode;
  
  const [educations, setEducations] = useState([]);
  const [loading, setLoading] = useState(true);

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
    fetchEducations();
  }, []);

  const fetchEducations = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('education')
      .select('id, title, content, jenis')
      .order('created_at', { ascending: false });
    
    if (!error && data) {
      setEducations(data);
    }
    setLoading(false);
  };

  // Group by jenis
  const groupedEducations = educations.reduce((acc, edu) => {
    const jenis = edu.jenis || 'Umum';
    if (!acc[jenis]) acc[jenis] = [];
    acc[jenis].push(edu);
    return acc;
  }, {});

  const renderEducationCard = ({ item }) => {
    const color = JENIS_COLORS[item.jenis] || '#A53860';
    
    return (
      <TouchableOpacity
        style={[styles.eduCard, { borderLeftColor: color }]}
        onPress={() => navigation.navigate('EducationDetail', { education: item })}
      >
        <View style={styles.eduHeader}>
          <View style={[styles.jenisTag, { backgroundColor: color }]}>
            <Text style={styles.jenisText}>{item.jenis}</Text>
          </View>
        </View>
        <Text style={styles.eduTitle}>{item.title}</Text>
        <Text style={styles.eduPreview} numberOfLines={3}>
          {item.content.replace(/<[^>]*>/g, '')}
        </Text>
        <View style={styles.readMore}>
          <Text style={[styles.readMoreText, { color }]}>Baca Selengkapnya</Text>
          <Ionicons name="arrow-forward" size={16} color={color} />
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#A53860" />
        <Text style={styles.loadingText}>Memuat materi edukasi...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={28} color="#A53860" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>📖 Edukasi Kepenulisan</Text>
        <View style={{ width: 28 }} />
      </View>

      <FlatList
        data={Object.keys(groupedEducations)}
        keyExtractor={(jenis) => jenis}
        contentContainerStyle={styles.listContent}
        renderItem={({ item: jenis }) => (
          <View style={styles.jenisSection}>
            {/* Jenis Header */}
            <View style={[styles.jenisHeader, { backgroundColor: JENIS_COLORS[jenis] || '#A53860' }]}>
              <View style={styles.jenisHeaderLeft}>
                <Ionicons name="book" size={20} color="#FFF" />
                <Text style={styles.jenisHeaderTitle}>{jenis}</Text>
              </View>
              <View style={styles.jenisBadge}>
                <Text style={styles.jenisBadgeText}>
                  {groupedEducations[jenis].length} materi
                </Text>
              </View>
            </View>

            {/* Education Cards */}
            {groupedEducations[jenis].map((edu) => (
              <View key={edu.id}>
                {renderEducationCard({ item: edu })}
              </View>
            ))}
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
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
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
  },
  listContent: {
    padding: 20,
  },
  jenisSection: {
    marginBottom: 25,
  },
  jenisHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  jenisHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  jenisHeaderTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    marginLeft: 10,
  },
  jenisBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  jenisBadgeText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#FFF',
  },
  eduCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    borderLeftWidth: 5,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  eduHeader: {
    marginBottom: 10,
  },
  jenisTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  jenisText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#FFF',
  },
  eduTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  eduPreview: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 10,
  },
  readMore: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  readMoreText: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 5,
  },
});

export default EducationListScreen;
