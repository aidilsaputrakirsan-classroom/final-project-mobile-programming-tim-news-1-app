import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

interface LandingScreenProps {
    navigation: any;
}

const LandingScreen: React.FC<LandingScreenProps> = ({ navigation }) => {
    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#A53860" />
            
            <LinearGradient
                colors={['#A53860', '#670D2F', '#3A0519']}
                style={styles.gradient}
            >
                {/* Logo & Branding */}
                <View style={styles.brandingContainer}>
                    <View style={styles.logoContainer}>
                        <Ionicons name="book-sharp" size={70} color="#FFF" />
                    </View>
                    <Text style={styles.appName}>Scripto</Text>
                    <Text style={styles.tagline}>
                        Aplikasi Literasi & Kreasi{'\n'}Karya Sastra
                    </Text>
                </View>

                {/* Call to Action Button */}
                <View style={styles.ctaContainer}>
                    <TouchableOpacity
                        style={styles.ctaButton}
                        onPress={() => navigation.navigate('Login')}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.ctaButtonText}>Lanjutkan ke Autentikasi</Text>
                    </TouchableOpacity>
                    
                    <Text style={styles.footerText}>
                        Mulai perjalanan literasimu hari ini
                    </Text>
                </View>
            </LinearGradient>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    gradient: {
        flex: 1,
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 80,
        paddingHorizontal: 30,
    },
    brandingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 30,
        borderWidth: 3,
        borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    appName: {
        fontSize: 48,
        fontWeight: 'bold',
        color: '#FFF',
        letterSpacing: 2,
        marginBottom: 15,
        textShadowColor: 'rgba(0, 0, 0, 0.3)',
        textShadowOffset: { width: 2, height: 2 },
        textShadowRadius: 4,
    },
    tagline: {
        fontSize: 18,
        color: '#EF88AD',
        textAlign: 'center',
        lineHeight: 26,
        fontWeight: '500',
    },
    ctaContainer: {
        width: '100%',
        alignItems: 'center',
    },
    ctaButton: {
        backgroundColor: '#FFF',
        paddingVertical: 18,
        paddingHorizontal: 40,
        borderRadius: 30,
        width: '100%',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 8,
    },
    ctaButtonText: {
        color: '#A53860',
        fontSize: 18,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    footerText: {
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: 14,
        marginTop: 20,
        textAlign: 'center',
    },
});

export default LandingScreen;
