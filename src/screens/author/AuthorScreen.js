import React from 'react';
import { View, Text, Button, StyleSheet, Alert } from 'react-native';
// Pastikan path ini benar sesuai lokasi file AuthService Anda
import { signOut } from '../../services/AuthService'; 
import { Ionicons } from '@expo/vector-icons'; 

const AuthorScreen = ({ navigation }) => {
    
    // --- FUNGSI LOGOUT ---
    // Logika ini akan mengakhiri sesi dan kembali ke Homepage (Reader View)
    const handleLogout = async () => {
        try {
            await signOut(); 
            // Mengarahkan ke route 'Home' (Homepage Reader) sesuai permintaan
            navigation.replace('Home'); 
        } catch (error) {
            Alert.alert("Logout Gagal", "Terjadi masalah saat logout: " + error.message);
        }
    };

    return (
        <View style={styles.container}>
            
            {/* Ikon dan Judul Halaman */}
            <Ionicons name="create" size={60} color={styles.colors.primary} style={{ marginBottom: 15 }} />
            <Text style={styles.title}>Selamat Datang, AUTHOR!</Text>
            <Text style={styles.subtitle}>Sesi Author Aktif. Siap Menulis Karya Baru?</Text>
            
            {/* Tombol Logout */}
            <View style={styles.buttonContainer}>
                <Button 
                    title="Logout dan Kembali ke Homepage" 
                    onPress={handleLogout} 
                    color={styles.colors.dark} // Menggunakan warna gelap (#670D2F)
                />
            </View>
            
            {/* Placeholder Fitur Utama */}
            <View style={styles.infoBox}>
                <Text style={styles.infoText}>
                    📝 Di sini Anda dapat membuat, mengedit, dan mempublikasikan Cerita Anda.
                </Text>
            </View>
            
        </View>
    );
};

// --- STYLESHEET DENGAN PALET WARNA ---
const styles = StyleSheet.create({
    // Palet Warna Anda (untuk referensi internal)
    colors: {
        darkest: '#3A0519', 
        dark: '#670D2F',   
        primary: '#A53860', 
        light: '#EF88AD',  
        white: '#FFFFFF',
        gray: '#CCCCCC',
    },

    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 25,
        backgroundColor: '#F8F8F8',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#3A0519', // Darkest
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#A53860', // Primary
        marginBottom: 40,
        textAlign: 'center',
    },
    buttonContainer: {
        marginTop: 20,
        width: '80%',
        borderRadius: 8,
        overflow: 'hidden', // Penting untuk Button di Android agar mengikuti borderRadius
    },
    infoBox: {
        marginTop: 60,
        padding: 15,
        backgroundColor: '#EF88AD', // Light
        borderRadius: 10,
        width: '90%',
        alignItems: 'center',
    },
    infoText: {
        color: '#3A0519',
        textAlign: 'center',
        fontStyle: 'italic',
        fontSize: 15,
    }
});

export default AuthorScreen;