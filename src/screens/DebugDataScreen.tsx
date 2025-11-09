import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { supabase } from '../services/supabase';
const DebugDataScreen = () => {
  const [contents, setContents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    loadData();
  }, []);
  const loadData = async () => {
    try {
      const { data, error } = await supabase
        .from('content')
        .select('id_content, title, fill, created_at')
        .order('created_at', { ascending: false });
      if (error) throw error;
      console.log('=== DEBUG DATA ===');
      data?.forEach((item, index) => {
        console.log(`\n--- Content ${index + 1}: ${item.title} ---`);
        console.log('Fill preview:', item.fill?.substring(0, 200));
        console.log('Fill length:', item.fill?.length);
        try {
          const parsed = JSON.parse(item.fill || '');
          if (Array.isArray(parsed)) {
            console.log('✅ IS ARRAY with', parsed.length, 'chapters');
            console.log('First chapter:', parsed[0]?.title);
          } else {
            console.log('⚠️ NOT ARRAY, is:', typeof parsed);
          }
        } catch (e) {
          console.log('❌ NOT JSON, error:', e.message);
        }
      });
      setContents(data || []);
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('Error', 'Gagal load data');
    } finally {
      setLoading(false);
    }
  };
  const checkContent = (content: any) => {
    let status = '';
    let details = '';
    if (!content.fill) {
      status = '❌ NULL/EMPTY';
      details = 'Kolom fill kosong';
    } else {
      try {
        const parsed = JSON.parse(content.fill);
        if (Array.isArray(parsed)) {
          status = `✅ ${parsed.length} CHAPTERS`;
          details = parsed.map((ch: any, i: number) => `Bab ${i + 1}: ${ch.title}`).join('\n');
        } else {
          status = '⚠️ JSON tapi bukan array';
          details = typeof parsed;
        }
      } catch (e) {
        status = '❌ Bukan JSON';
        details = content.fill.substring(0, 100);
      }
    }
    Alert.alert(
      content.title,
      `Status: ${status}\n\n${details}`,
      [{ text: 'OK' }]
    );
  };
  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Debug Data - Content Table</Text>
        <Text style={styles.subtitle}>Total: {contents.length} content</Text>
      </View>
      {contents.map((content, index) => {
        let status = '';
        let color = '#999';
        if (!content.fill) {
          status = 'NULL';
          color = '#ff6b6b';
        } else {
          try {
            const parsed = JSON.parse(content.fill);
            if (Array.isArray(parsed)) {
              status = `${parsed.length} Bab`;
              color = '#51cf66';
            } else {
              status = 'JSON Object';
              color = '#ffa94d';
            }
          } catch (e) {
            status = 'Plain Text';
            color = '#ff6b6b';
          }
        }
        return (
          <TouchableOpacity
            key={content.id_content}
            style={styles.card}
            onPress={() => checkContent(content)}
          >
            <Text style={styles.cardTitle}>{index + 1}. {content.title}</Text>
            <Text style={[styles.status, { color }]}>{status}</Text>
            <Text style={styles.meta}>
              {new Date(content.created_at).toLocaleDateString('id-ID')}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#A53860',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
  },
  card: {
    backgroundColor: '#fff',
    padding: 15,
    marginHorizontal: 15,
    marginVertical: 8,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#A53860',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
  },
  status: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 3,
  },
  meta: {
    fontSize: 12,
    color: '#999',
  },
});
export default DebugDataScreen;
