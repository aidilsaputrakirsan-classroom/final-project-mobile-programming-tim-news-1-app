import React, { useEffect, useState } from 'react';
import { SafeAreaView, View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../services/supabase';

const SuperAdminAllAuthorsScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [authors, setAuthors] = useState([]);

  useEffect(() => {
    const fetchAuthors = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('users')
        .select('user_id, email, pen_name, created_at')
        .eq('role', 'author')
        .order('created_at', { ascending: false });
      setAuthors(data || []);
      setLoading(false);
    };
    fetchAuthors();
  }, []);

  // Hilangkan header, tambahkan tombol kembali custom di pojok kiri atas
  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={28} color="#A53860" />
      </TouchableOpacity>
      <Text style={styles.title}>Daftar Akun Pengarang</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#A53860" />
      ) : (
        <FlatList
          data={authors}
          keyExtractor={item => item.user_id}
          renderItem={({ item }) => (
            <View style={styles.itemCard}>
              <Text style={styles.itemTitle}>{item.pen_name || item.email}</Text>
              <Text style={styles.itemMeta}>Email: {item.email}</Text>
              <Text style={styles.itemMeta}>Tanggal Daftar: {new Date(item.created_at).toLocaleDateString()}</Text>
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

export default SuperAdminAllAuthorsScreen;
