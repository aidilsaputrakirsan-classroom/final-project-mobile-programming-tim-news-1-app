import React, { useEffect, useState } from 'react';
import { SafeAreaView, View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../services/supabase';

const SuperAdminAllPromotionsScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [promotions, setPromotions] = useState([]);

  useEffect(() => {
    const fetchPromotions = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('promotion')
        .select('id_promotion, title, jenis, id_author, created_at')
        .order('created_at', { ascending: false });
      setPromotions(data || []);
      setLoading(false);
    };
    fetchPromotions();
  }, []);

  // Hilangkan header, tambahkan tombol kembali custom di pojok kiri atas
  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={28} color="#A53860" />
      </TouchableOpacity>
      <Text style={styles.title}>Daftar Promosi Terunggah</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#A53860" />
      ) : (
        <FlatList
          data={promotions}
          keyExtractor={item => item.id_promotion}
          renderItem={({ item }) => (
            <View style={styles.itemCard}>
              <Text style={styles.itemTitle}>{item.title}</Text>
              <Text style={styles.itemMeta}>Jenis: {item.jenis} | Author: {item.id_author}</Text>
              <Text style={styles.itemMeta}>Tanggal: {new Date(item.created_at).toLocaleDateString()}</Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#A53860',
    marginBottom: 18,
    textAlign: 'center',
  },
  itemCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 1,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 4,
  },
  itemMeta: {
    fontSize: 13,
    color: '#555',
    marginBottom: 2,
  },
  backButton: {
    position: 'absolute',
    top: 16,
    left: 16,
    zIndex: 10,
    backgroundColor: 'transparent',
    padding: 4,
  },
});

export default SuperAdminAllPromotionsScreen;
