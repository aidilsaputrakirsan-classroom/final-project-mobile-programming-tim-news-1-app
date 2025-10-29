import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Entypo, Ionicons } from '@expo/vector-icons'; 

import { signIn, signUp, resetPassword } from '../../services/AuthService'; 

const LoginScreen = ({ navigation }) => {
    // State untuk data input
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [loading, setLoading] = useState(false);
    
    // State untuk mode tampilan: true = Login, false = Register
    const [isLoginMode, setIsLoginMode] = useState(true);

    // State untuk feedback pesan
    const [message, setMessage] = useState(null);
    const [isError, setIsError] = useState(false); 

    // State untuk toggle password visibility
    const [showPassword, setShowPassword] = useState(false);


    // --- Fungsi Navigasi Berbasis Peran ---
    const navigateByRole = (role) => {
        if (role === 'admin') {
            navigation.replace('AdminDashboard');
        } else if (role === 'author') { 
            navigation.replace('WriterHome'); 
        } else {
            navigation.replace('Home'); 
        }
    };

    // --- 1. HANDLE LOGIN (SIGN IN) ---
    const handleLogin = async () => {
        setLoading(true);
        setMessage(null); 
        setIsError(false);

        try {
            const { role } = await signIn(email.trim(), password.trim());
            navigateByRole(role);

        } catch (error) {
            setMessage("Login Gagal. " + error.message);
            setIsError(true);
        } finally {
            setLoading(false);
        }
    };

    // --- 2. HANDLE REGISTER (SIGN UP) ---
    const handleSignUp = async () => {
        setLoading(true);
        setMessage(null);
        setIsError(false);

        try {
            if (!username.trim()) {
                throw new Error("Nama pengguna (Username) wajib diisi.");
            }
            await signUp(email.trim(), password.trim(), username.trim());
            
            setMessage("Pendaftaran Sukses! Silakan login.");
            setIsLoginMode(true); 
            
        } catch (error) {
            setMessage("Pendaftaran Gagal. " + error.message);
            setIsError(true);
        } finally {
            setLoading(false);
        }
    };

    // --- 3. HANDLE LUPA PASSWORD ---
    const handleForgotPassword = async () => {
        const trimmedEmail = email.trim(); 

        if (!trimmedEmail || !trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
            Alert.alert("Error Input", "Mohon masukkan alamat email yang valid di kolom email.");
            return; 
        }
        
        setLoading(true); 
        setMessage(null);
        setIsError(false);
        
        try {
            await resetPassword(trimmedEmail);
            
            // Feedback konsisten untuk keamanan
            setMessage("Link reset password berhasil dikirim. Cek inbox/spam Anda!");
            setEmail(''); 
            
        } catch (error) {
            // Memberikan pesan yang aman dan ambigu (keamanan/UX)
            console.error("Reset Password Error:", error.message);
            setMessage("Kami memproses permintaan Anda. Mohon cek email Anda untuk instruksi.");
            setIsError(false);
            
        } finally {
            setLoading(false); 
        }
    };
    
    // --- RENDER FORM LOGIN ---
    const renderLoginForm = () => (
        <View style={styles.formContainer}>
             {/* AREA PESAN FEEDBACK */}
            {message && (
                <Text style={isError ? styles.errorText : styles.successText}>
                    {message}
                </Text>
            )}

            <Text style={styles.label}>Email Pengguna</Text>
            <TextInput 
                style={styles.input} 
                placeholder="misal: user@example.com" 
                value={email} 
                onChangeText={setEmail} 
                autoCapitalize="none" 
                keyboardType="email-address"
                placeholderTextColor={styles.placeholderText.color}
            />

            <Text style={styles.label}>Kata Sandi</Text>
            <View style={styles.passwordInputContainer}>
                <TextInput 
                    style={styles.passwordInput} 
                    placeholder="Minimal 6 karakter" 
                    value={password} 
                    onChangeText={setPassword} 
                    secureTextEntry={!showPassword}
                    placeholderTextColor={styles.placeholderText.color}
                />
                <TouchableOpacity 
                    onPress={() => setShowPassword(!showPassword)} 
                    style={styles.passwordToggle}
                >
                    <Entypo 
                        name={showPassword ? "eye" : "eye-with-line"}
                        size={24} 
                        color={styles.linkText.color}
                    />
                </TouchableOpacity>
            </View>
            
            <TouchableOpacity 
                style={[styles.button, loading && styles.buttonDisabled]} 
                onPress={handleLogin} 
                disabled={loading}
            >
                <Text style={styles.buttonText}>{loading ? "Memuat..." : "Masuk"}</Text>
            </TouchableOpacity>
            
            {/* Lupa Password */}
            <TouchableOpacity style={styles.link} onPress={loading ? null : handleForgotPassword} disabled={loading}>
                <Text style={styles.linkText}>Lupa Kata Sandi?</Text>
            </TouchableOpacity>
            
            {/* Ke Register */}
            <TouchableOpacity style={styles.link} onPress={() => setIsLoginMode(false)} disabled={loading}>
                <Text style={styles.linkText}>Belum punya akun? Daftar Sekarang</Text>
            </TouchableOpacity>
        </View>
    );

    // --- RENDER FORM REGISTER ---
    const renderRegisterForm = () => (
        <View style={styles.formContainer}>
             {/* AREA PESAN FEEDBACK */}
            {message && (
                <Text style={isError ? styles.errorText : styles.successText}>
                    {message}
                </Text>
            )}

            <Text style={styles.label}>Nama Pengguna</Text>
            <TextInput 
                style={styles.input} 
                placeholder="Cth: ScriptoUser123" 
                value={username} 
                onChangeText={setUsername} 
                placeholderTextColor={styles.placeholderText.color}
            />

            <Text style={styles.label}>Email Pengguna</Text>
            <TextInput 
                style={styles.input} 
                placeholder="misal: user@example.com" 
                value={email} 
                onChangeText={setEmail} 
                autoCapitalize="none" 
                keyboardType="email-address"
                placeholderTextColor={styles.placeholderText.color}
            />

            <Text style={styles.label}>Kata Sandi</Text>
            <View style={styles.passwordInputContainer}>
                <TextInput 
                    style={styles.passwordInput} 
                    placeholder="Minimal 6 karakter" 
                    value={password} 
                    onChangeText={setPassword} 
                    secureTextEntry={!showPassword} 
                    placeholderTextColor={styles.placeholderText.color}
                />
                <TouchableOpacity 
                    onPress={() => setShowPassword(!showPassword)} 
                    style={styles.passwordToggle}
                >
                    <Entypo 
                        name={showPassword ? "eye" : "eye-with-line"} 
                        size={24} 
                        color={styles.linkText.color} 
                    />
                </TouchableOpacity>
            </View>
            
            <TouchableOpacity 
                style={[styles.button, loading && styles.buttonDisabled]} 
                onPress={handleSignUp} 
                disabled={loading}
            >
                <Text style={styles.buttonText}>{loading ? "Memuat..." : "Daftar"}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.link} onPress={() => setIsLoginMode(true)} disabled={loading}>
                <Text style={styles.linkText}>Sudah punya akun? Masuk</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <ScrollView contentContainerStyle={styles.scrollContent} style={styles.container}>
            
            {/* LOGO TEMPORER DAN JUDUL */}
            <View style={styles.headerContainer}>
                <Ionicons name="book-sharp" size={60} color={styles.colors.primary} />
                <Text style={styles.title}>
                    {isLoginMode ? 'Scripto Login' : 'Scripto Daftar'}
                </Text>
                <Text style={styles.tagline}>Platform Literasi & Kreasi Konten</Text>
            </View>

            {isLoginMode ? renderLoginForm() : renderRegisterForm()}
            
            <View style={{ marginTop: 30, marginBottom: 40 }}>
                {/* Tombol Lewati/Skip untuk Pembaca (Guest) */}
                <TouchableOpacity 
                    style={[styles.guestButton, loading && styles.guestButtonDisabled]} 
                    onPress={() => navigation.replace('Home')} 
                    disabled={loading}
                >
                    <Text style={styles.guestButtonText}>Lewati & Masuk sebagai Pembaca (Guest)</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
};

// --- STYLESHEET BARU DENGAN PALET WARNA ---
const styles = StyleSheet.create({
    // Palet Warna Anda
    colors: {
        darkest: '#3A0519', 
        dark: '#670D2F',   
        primary: '#A53860', 
        light: '#EF88AD',  
        white: '#FFFFFF',
        gray: '#CCCCCC',
    },

    // Container dan Scrolling (Perbaikan Akhir Scroll)
    container: { 
        flex: 1, 
        backgroundColor: '#F8F8F8', 
    },
    // KUNCI PERBAIKAN SCROLL: flexGrow: 1
    scrollContent: {
        padding: 20, 
        paddingTop: 40,      
        paddingBottom: 60,   
        flexGrow: 1, 
        // Anda bisa hapus justifyCintent jika ingin konten mulai dari atas:
        // Anda bisa biarkan jika ingin konten berada di tengah saat pendek:
        // justifyContent: 'center', 
    },
    
    // Header dan Logo
    headerContainer: {
        alignItems: 'center',
        marginBottom: 30,
        marginTop: 30,
    },
    title: { 
        fontSize: 28, 
        fontWeight: 'bold', 
        marginBottom: 5, 
        textAlign: 'center', 
        color: '#3A0519',
    },
    tagline: {
        fontSize: 14,
        color: '#A53860',
    },

    // Form Basics
    formContainer: {
        backgroundColor: '#FFFFFF',
        borderRadius: 15,
        padding: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
    label: {
        fontSize: 16,
        color: '#670D2F',
        marginBottom: 8,
        marginTop: 15,
        fontWeight: '600',
    },
    input: { 
        borderWidth: 1, 
        borderColor: '#EF88AD', 
        padding: 12, 
        marginBottom: 10, 
        borderRadius: 8,
        fontSize: 16,
        color: '#3A0519',
    },
    placeholderText: {
        color: '#A53860',
    },
    
    // Password Toggle Input
    passwordInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#EF88AD',
        borderRadius: 8,
        marginBottom: 10,
    },
    passwordInput: {
        flex: 1,
        padding: 12,
        fontSize: 16,
        color: '#3A0519',
    },
    passwordToggle: {
        padding: 10,
    },

    // Buttons
    button: {
        backgroundColor: '#A53860', 
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 20,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    buttonDisabled: {
        backgroundColor: '#EF88AD',
    },
    guestButton: {
        backgroundColor: '#EF88AD',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10,
        shadowColor: '#A53860',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 8,
    },
    guestButtonText: {
        color: '#3A0519',
        fontSize: 16,
        fontWeight: 'bold',
    },
    guestButtonDisabled: {
        backgroundColor: '#F0F0F0',
    },

    // Links & Feedback
    link: { 
        marginTop: 15, 
        alignItems: 'center' 
    },
    linkText: { 
        color: '#670D2F',
        fontSize: 15,
        textDecorationLine: 'underline',
    },
    successText: { 
        color: '#A53860', 
        textAlign: 'center', 
        marginBottom: 15, 
        fontWeight: 'bold' 
    },
    errorText: { 
        color: '#670D2F', 
        textAlign: 'center', 
        marginBottom: 15, 
        fontWeight: 'bold' 
    },
});

export default LoginScreen;