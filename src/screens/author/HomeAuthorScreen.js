import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

const HomeAuthorScreen = ({ navigation }) => {

    // --- KUNCI: AMBIL THEME DARI CONTEXT ---
    const { theme, COLORS } = useTheme(); 
    // Tentukan apakah BG gelap untuk menyesuaikan beberapa style statis
    const isDark = theme.background === COLORS.darkest;
    
    // Logika navigasi ke WritingScreen
    const handleCreate = () => {
        // NOTE: Nanti ganti dengan navigation.navigate('WritingScreen');
        alert("Aksi: Tombol Mulai Tulis ditekan! (Placeholder)");
        // Anda harus mendaftarkan WritingScreen di AppNavigator dan mengimpornya di sini.
    };

    // --- STYLES DINAMIS ---
    const dynamicStyles = {
        title: { color: theme.text },
        subtitle: { color: theme.accent },
        createButton: { backgroundColor: theme.accent },
        infoContainer: {
            backgroundColor: isDark ? COLORS.dark : COLORS.white, // Ganti BG Card
            borderLeftColor: theme.accent
        },
        infoTitle: { color: theme.text },
        infoText: { color: theme.text },
        feedBox: { backgroundColor: isDark ? COLORS.dark : COLORS.gray } // Dark Mode feed box
    };

   return (
        // Terapkan BACKGROUND DINAMIS di container utama
        <ScrollView contentContainerStyle={styles.scrollContent} style={[styles.container, { backgroundColor: theme.background }]}>
            
            <Text style={[styles.title, dynamicStyles.title]}>Beranda Penulis</Text>
            <Text style={[styles.subtitle, dynamicStyles.subtitle]}>Selamat datang kembali, Penulis! Ayo ciptakan karya baru.</Text>
            
            {/* Tombol Aksi Cepat (CRUD: CREATE) */}
            <TouchableOpacity 
                style={[styles.createButton, dynamicStyles.createButton]} 
                onPress={handleCreate}
            >
                <Ionicons name="add-circle" size={30} color="#FFFFFF" />
                <Text style={styles.createButtonText}>Mulai Tulis Sekarang</Text>
            </TouchableOpacity>

            <View style={[styles.infoContainer, dynamicStyles.infoContainer]}>
                <Text style={[styles.infoTitle, dynamicStyles.infoTitle]}>Statistik Ringkas:</Text>
                <Text style={[styles.infoText, dynamicStyles.infoText]}>- Cerita Terbit: 0</Text>
                <Text style={[styles.infoText, dynamicStyles.infoText]}>- Total Dilihat: 0</Text>
                <Text style={[styles.infoText, dynamicStyles.infoText]}>- Status Draft: 0</Text>
            </View>
            
            <Text style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>Feed Referensi & Inspirasi</Text>
            <View style={[styles.feedBox, dynamicStyles.feedBox]}>
                <Text style={[styles.feedText, {color: theme.text}]}>[Placeholder: Berita API akan muncul di sini sebagai inspirasi]</Text>
            </View>

        </ScrollView>
    );
};

const styles = StyleSheet.create({
    colors: { primary: '#A53860', dark: '#670D2F', darkest: '#3A0519', light: '#EF88AD' },
    container: { flex: 1, backgroundColor: '#F8F8F8' },
    scrollContent: { padding: 20, alignItems: 'center' },
    title: { fontSize: 24, fontWeight: 'bold', color: '#3A0519', marginBottom: 5 },
    subtitle: { fontSize: 16, color: '#A53860', marginBottom: 30 },

    createButton: {
        flexDirection: 'row', backgroundColor: '#A53860', padding: 15, borderRadius: 10,
        width: '100%', justifyContent: 'center', alignItems: 'center', marginBottom: 30,
    },
    createButtonText: { color: 'white', fontSize: 18, fontWeight: 'bold', marginLeft: 10 },
    
    infoContainer: {
        width: '100%', padding: 15, backgroundColor: '#FFFFFF', borderRadius: 10, marginBottom: 20,
        borderLeftWidth: 4, borderLeftColor: '#EF88AD',
    },
    infoTitle: { fontSize: 18, fontWeight: 'bold', color: '#670D2F', marginBottom: 10 },
    infoText: { fontSize: 16, color: '#3A0519' },

    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#A53860', marginTop: 10, marginBottom: 10 },
    feedBox: { marginTop: 10, padding: 20, backgroundColor: '#EFEFEF', width: '100%', borderRadius: 8 },
    feedText: { fontStyle: 'italic', color: '#670D2F' }
});

export default HomeAuthorScreen;