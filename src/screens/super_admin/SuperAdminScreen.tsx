import React, { useState, useEffect } from 'react';
import { View, Text, Button, StyleSheet, Alert, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native'; 
import { Ionicons } from '@expo/vector-icons';

// Import fungsi logout (asumsi path sudah benar)
import { signOut } from '../../services/AuthService'; 
// Import fungsi data service (Anda akan mengisinya dengan logic statistik nanti)
// import { fetchAdminStatistics } from '../../services/dataService'; 

const SuperAdminScreen = ({ navigation }) => {
    // State untuk menyimpan statistik
    const [stats, setStats] = useState({ stories: 0, promotions: 0, authors: 0 });
    const [loading, setLoading] = useState(false);

    /*
    useEffect(() => {
        // NOTE: Fungsi ini akan diaktifkan setelah Anda membuat fungsi fetchAdminStatistics di dataService.js
        const loadStats = async () => {
            setLoading(true);
            try {
                // const data = await fetchAdminStatistics();
                // setStats(data);
                
                // Placeholder Data untuk Visualisasi:
                setStats({ stories: 125, promotions: 34, authors: 56 });
            } catch (error) {
                console.error("Gagal memuat statistik admin:", error.message);
                Alert.alert("Error", "Gagal memuat data statistik.");
            } finally {
                setLoading(false);
            }
        };
        loadStats();
    }, []);
    */

    // --- FUNGSI LOGOUT ---
    const handleLogout = async () => {
        try {
            await signOut(); 
            // Mengarahkan ke route 'Home' (Homepage Reader/Guest)
            navigation.replace('Home'); 
        } catch (error) {
            Alert.alert("Logout Gagal", "Terjadi masalah saat logout: " + error.message);
        }
    };

    // --- Komponen Kartu Statistik ---
    const StatCard = ({ title, value, iconName }) => (
        <View style={styles.card}>
            <Ionicons name={iconName} size={30} color={styles.colors.primary} />
            <Text style={styles.cardValue}>{value}</Text>
            <Text style={styles.cardTitle}>{title}</Text>
        </View>
    );

    return (
        <ScrollView contentContainerStyle={styles.scrollContent} style={styles.container}>
            
            <Ionicons name="shield-checkmark" size={70} color={styles.colors.dark} style={{ marginBottom: 10 }} />
            <Text style={styles.title}>Dashboard Super Admin</Text>
            <Text style={styles.subtitle}>Selamat datang, Pengelola Sistem Scripto.</Text>

            {loading ? (
                <ActivityIndicator size="large" color={styles.colors.primary} style={{ marginTop: 50 }} />
            ) : (
                <View style={styles.statsGrid}>
                    {/* Statistik Konten Cerita */}
                    <StatCard 
                        title="Konten Cerita" 
                        value={stats.stories} 
                        iconName="book-sharp" 
                    />
                    {/* Statistik Konten Promosi */}
                    <StatCard 
                        title="Post Promosi" 
                        value={stats.promotions} 
                        iconName="megaphone" 
                    />
                    {/* Statistik Pengarang */}
                    <StatCard 
                        title="Pengguna Penulis" 
                        value={stats.authors} 
                        iconName="person" 
                    />
                </View>
            )}

            {/* Bagian Profil dan Pengaturan (Placeholder) */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionHeaderText}>Manajemen & Akses</Text>
            </View>
            
            <View style={styles.buttonList}>
                <TouchableOpacity style={styles.actionButton}>
                    <Text style={styles.actionButtonText}>Kelola Pengguna</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton}>
                    <Text style={styles.actionButtonText}>Moderasi Konten</Text>
                </TouchableOpacity>
            </View>

            {/* Tombol Logout */}
            <View style={styles.logoutButtonContainer}>
                <Button 
                    title="Logout dan Kembali ke Homepage" 
                    onPress={handleLogout} 
                    color={styles.colors.darkest} 
                />
            </View>
            
        </ScrollView>
    );
};

// --- STYLESHEET ---
const styles = StyleSheet.create<any>({
    // Palet Warna Anda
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
        backgroundColor: '#F8F8F8',
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 80,
        alignItems: 'center',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#3A0519',
        marginBottom: 5,
    },
    subtitle: {
        fontSize: 16,
        color: '#A53860',
        marginBottom: 30,
        textAlign: 'center',
    },
    
    // Statistik Grid
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        width: '100%',
        marginVertical: 20,
    },
    card: {
        width: '48%', // Hampir setengah lebar dengan sedikit margin
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 15,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 15,
        shadowColor: '#A53860',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 6,
    },
    cardValue: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#670D2F', // Maroon gelap
        marginTop: 5,
    },
    cardTitle: {
        fontSize: 14,
        color: '#A53860', // Pink tua
        marginTop: 5,
        textAlign: 'center',
    },

    // Manajemen Aksi
    sectionHeader: {
        marginTop: 30,
        marginBottom: 15,
        borderBottomWidth: 2,
        borderBottomColor: '#EF88AD',
        width: '100%',
    },
    sectionHeaderText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#3A0519',
        paddingBottom: 5,
    },
    buttonList: {
        width: '100%',
    },
    actionButton: {
        backgroundColor: '#EF88AD',
        padding: 15,
        borderRadius: 8,
        marginBottom: 10,
        alignItems: 'center',
    },
    actionButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#3A0519',
    },
    logoutButtonContainer: {
        marginTop: 50,
        width: '100%',
        borderRadius: 8,
        overflow: 'hidden',
    }
});

export default SuperAdminScreen;