import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Entypo, Ionicons } from '@expo/vector-icons'; 

// Mengimpor storage lokal untuk menyimpan kredensial
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mengimpor fungsi layanan otentikasi (login, daftar, reset password)
import { signIn, signUp, resetPassword } from '../../services/AuthService'; 

// Komponen utama untuk Layar Login dan Pendaftaran
const LoginScreen = ({ navigation }) => {
    // State untuk input form
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    
    // State untuk UI (status loading, ingat saya, mode form)
    const [loading, setLoading] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [isLoginMode, setIsLoginMode] = useState(true); // true = Login, false = Register
    const [message, setMessage] = useState(null);
    const [isError, setIsError] = useState(false); 
    const [showPassword, setShowPassword] = useState(false);

    // Efek yang dijalankan saat komponen dimuat: memuat kredensial tersimpan
    useEffect(() => {
        loadSavedCredentials();
    }, []);

    // Fungsi untuk memuat kredensial yang tersimpan dari AsyncStorage
    const loadSavedCredentials = async () => {
        try {
            const savedEmail = await AsyncStorage.getItem('savedEmail');
            const savedPassword = await AsyncStorage.getItem('savedPassword');
            const savedRemember = await AsyncStorage.getItem('rememberMe');

            // Kalau remember me aktif, isi form otomatis
            if (savedRemember === 'true' && savedEmail && savedPassword) {
                setEmail(savedEmail);
                setPassword(savedPassword);
                setRememberMe(true);
                console.log('📧 Loaded saved credentials:', savedEmail);
            }
        } catch (error) {
            console.error('Error loading credentials:', error);
        }
    };

    // Fungsi untuk menyimpan atau menghapus kredensial berdasarkan state rememberMe
    const saveCredentials = async (email, password) => {
        try {
            if (rememberMe) {
                // Simpan email & password
                await AsyncStorage.setItem('savedEmail', email);
                await AsyncStorage.setItem('savedPassword', password);
                await AsyncStorage.setItem('rememberMe', 'true');
                console.log('💾 Credentials saved!');
            } else {
                // Hapus email & password
                await AsyncStorage.removeItem('savedEmail');
                await AsyncStorage.removeItem('savedPassword');
                await AsyncStorage.setItem('rememberMe', 'false');
                console.log('🗑️ Credentials removed!');
            }
        } catch (error) {
            console.error('Error saving credentials:', error);
        }
    };

    // Fungsi untuk menampilkan pesan sukses atau error di UI
    const displayMessage = (msg, isErr = false) => {
        setMessage(msg);
        setIsError(isErr);
    };

    // Fungsi untuk navigasi ke layar yang sesuai berdasarkan peran pengguna (role)
    const navigateByRole = (role) => {
        if (role === 'super admin') { 
            navigation.replace('SuperAdminScreen'); 
        } else if (role === 'author') { 
            navigation.replace('AuthorStack'); 
        } else {
            navigation.replace('Home'); // Diasumsikan 'Home' adalah rute default pembaca
        }
    };

    // Handler utama untuk proses Login
    const handleLogin = async () => {
        setLoading(true);
        displayMessage(null); 

        try {
            // Validasi input
            if (!email.trim() || !password.trim()) {
                 throw new Error("Email dan kata sandi wajib diisi.");
            }

            // Proses login dengan AuthService
            const { role } = await signIn(email.trim(), password.trim());

            // Simpan kredensial jika remember me aktif
            await saveCredentials(email.trim(), password.trim());

            // Navigasi ke halaman sesuai role
            navigateByRole(role);
        } catch (error) {
            // Menerjemahkan pesan error yang spesifik ke Bahasa Indonesia
            let errorMsg = error.message;
            if (errorMsg.includes('Email not confirmed')) {
                errorMsg = 'Email Anda belum dikonfirmasi. Silakan cek inbox email untuk verifikasi akun.';
            } else if (errorMsg.includes('Invalid login credentials')) {
                errorMsg = 'Email atau kata sandi salah. Silakan coba lagi.';
            } else if (errorMsg.includes('Gagal membuat profil')) {
                errorMsg = 'Gagal membuat profil pengguna. Silakan hubungi admin.';
            } else if (errorMsg.includes('Email')) {
                errorMsg = 'Terjadi kesalahan dengan email Anda.';
            }
            displayMessage("Login Gagal. " + errorMsg, true);
        } finally {
            setLoading(false);
        }
    };

    // Handler utama untuk proses Pendaftaran (Register)
    const handleSignUp = async () => {
        setLoading(true);
        displayMessage(null);

        try {
            // Validasi nama pengguna
            if (!username.trim()) {
                throw new Error("Nama pengguna (Username) wajib diisi.");
            }

            // Validasi password
            if (password.length < 6) {
                throw new Error("Kata sandi minimal 6 karakter.");
            }

            // Proses pendaftaran dengan AuthService
            await signUp(email.trim(), password.trim(), username.trim());

            // Sukses, switch ke mode login dan tampilkan pesan
            displayMessage("Pendaftaran Sukses! Silakan login dengan akun Anda.");
            setIsLoginMode(true); 
        } catch (error) {
            displayMessage("Pendaftaran Gagal. " + error.message, true);
        } finally {
            setLoading(false);
        }
    };

    // Handler utama untuk fitur Lupa Password
    const handleForgotPassword = async () => {
        const trimmedEmail = email.trim(); 

        // Validasi email sebelum mengirim permintaan reset
        if (!trimmedEmail || !trimmedEmail.includes('@')) {
            Alert.alert("Input Salah", "Mohon masukkan alamat email yang valid di kolom email.");
            return; 
        }

        setLoading(true); 
        displayMessage(null);

        try {
            // Kirim link reset password via email
            await resetPassword(trimmedEmail);
            displayMessage("Link reset password berhasil dikirim. Cek inbox/spam Anda!");
            setEmail(''); 
        } catch (error) {
            console.error("Reset Password Error:", error.message);
            // Pesan umum untuk alasan keamanan (menghindari konfirmasi keberadaan email)
            displayMessage("Kami memproses permintaan Anda. Mohon cek email Anda untuk instruksi.");
        } finally {
            setLoading(false); 
        }
    };

    // Render form untuk Login
    const renderLoginForm = () => (
        <View style={styles.formContainer}>
            {/* Pesan sukses/error */}
            {message && (
                <Text style={isError ? styles.errorText : styles.successText}>
                    {message}
                </Text>
            )}

            {/* Input Email */}
            <Text style={styles.label}>Email Pengguna</Text>
            <TextInput 
                style={styles.input} 
                placeholder="misal: jisoo@example.com" 
                value={email} 
                onChangeText={setEmail} 
                autoCapitalize="none" 
                keyboardType="email-address"
                placeholderTextColor={styles.placeholderText.color}
            />

            {/* Input Password dengan toggle show/hide */}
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

            {/* Checkbox: Ingat Saya */}
            <TouchableOpacity 
                style={styles.rememberMeContainer}
                onPress={() => setRememberMe(!rememberMe)}
            >
                <Ionicons 
                    name={rememberMe ? "checkbox" : "square-outline"} 
                    size={24} 
                    color={styles.linkText.color}
                />
                <Text style={styles.rememberMeText}>Ingat Saya</Text>
            </TouchableOpacity>

            {/* Tombol Login */}
            <TouchableOpacity 
                style={[styles.button, loading && styles.buttonDisabled]} 
                onPress={handleLogin} 
                disabled={loading}
            >
                <Text style={styles.buttonText}>{loading ? "Memuat..." : "Masuk"}</Text>
            </TouchableOpacity>

            {/* Link Lupa Password */}
            <TouchableOpacity style={styles.link} onPress={loading ? null : handleForgotPassword} disabled={loading}>
                <Text style={styles.linkText}>Lupa Kata Sandi?</Text>
            </TouchableOpacity>

            {/* Link ke Daftar */}
            <TouchableOpacity style={styles.link} onPress={() => setIsLoginMode(false)} disabled={loading}>
                <Text style={styles.linkText}>Belum punya akun? Daftar Sekarang</Text>
            </TouchableOpacity>
        </View>
    );

    // Render form untuk Pendaftaran (Register)
    const renderRegisterForm = () => (
        <View style={styles.formContainer}>
            {/* Pesan sukses/error */}
            {message && (
                <Text style={isError ? styles.errorText : styles.successText}>
                    {message}
                </Text>
            )}

            {/* Input Nama Pengguna */}
            <Text style={styles.label}>Nama Pengguna</Text>
            <TextInput 
                style={styles.input} 
                placeholder="Cth: Jisoo Blackpink" 
                value={username} 
                onChangeText={setUsername} 
                placeholderTextColor={styles.placeholderText.color}
            />

            {/* Input Email */}
            <Text style={styles.label}>Email Pengguna</Text>
            <TextInput 
                style={styles.input} 
                placeholder="misal: jisoo@example.com" 
                value={email} 
                onChangeText={setEmail} 
                autoCapitalize="none" 
                keyboardType="email-address"
                placeholderTextColor={styles.placeholderText.color}
            />

            {/* Input Password dengan toggle show/hide */}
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

            {/* Tombol Daftar */}
            <TouchableOpacity 
                style={[styles.button, loading && styles.buttonDisabled]} 
                onPress={handleSignUp} 
                disabled={loading}
            >
                <Text style={styles.buttonText}>{loading ? "Memuat..." : "Daftar"}</Text>
            </TouchableOpacity>

            {/* Link ke Login */}
            <TouchableOpacity style={styles.link} onPress={() => setIsLoginMode(true)} disabled={loading}>
                <Text style={styles.linkText}>Sudah punya akun? Masuk</Text>
            </TouchableOpacity>
        </View>
    );

    // Bagian utama yang merender seluruh komponen layar
    return (
        <ScrollView contentContainerStyle={styles.scrollContent} style={styles.container}>
            {/* Tombol Kembali (Back) */}
            <TouchableOpacity 
                style={styles.backButton}
                onPress={() => navigation.goBack()}
            >
                <Ionicons name="arrow-back" size={28} color={styles.colors.primary} />
            </TouchableOpacity>

            {/* Header dengan Logo & Judul */}
            <View style={styles.headerContainer}>
                <Ionicons name="book-sharp" size={60} color={styles.colors.primary} />
                <Text style={styles.title}>
                    {isLoginMode ? 'Scripto' : 'Scripto'}
                </Text>
                <Text style={styles.tagline}>Platform Literasi & Kreasi Karya Sastra</Text>
            </View>

            {/* Menampilkan Form Login atau Register berdasarkan state */}
            {isLoginMode ? renderLoginForm() : renderRegisterForm()}

            {/* Tombol Masuk Sebagai Tamu */}
            <View style={{ marginTop: 30, marginBottom: 40 }}>
                <TouchableOpacity 
                    style={[styles.guestButton, loading && styles.guestButtonDisabled]} 
                    onPress={() => navigation.replace('ReaderTabs')} 
                    disabled={loading}
                >
                    <Text style={styles.guestButtonText}>Masuk Sebagai Tamu</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
};

// Definisi gaya (styling) untuk seluruh komponen layar
const styles = StyleSheet.create<any>({
    colors: {
        darkest: '#3A0519', 
        dark: '#670D2F',  
        primary: '#A53860', 
        light: '#EF88AD',  
        white: '#FFFFFF',
        gray: '#CCCCCC',
    },
    container: { flex: 1, backgroundColor: '#F8F8F8' },
    scrollContent: {
        padding: 20, 
        paddingTop: 40, 
        paddingBottom: 60, 
        flexGrow: 1, 
    },
    backButton: {
        position: 'absolute',
        top: 50,
        left: 20,
        zIndex: 10,
        padding: 8,
    },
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
        color: '#A53860' 
    },
    formContainer: {
        backgroundColor: '#FFFFFF', 
        borderRadius: 15, 
        padding: 25,
        shadowColor: '#000', 
        shadowOffset: { width: 0, height: 2 }, 
        shadowOpacity: 0.1, 
        shadowRadius: 8, 
        levation: 5,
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
        color: '#A53860' 
    },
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
        color: '#3A0519' 
    },
    passwordToggle: { 
        padding: 10 
    },
    rememberMeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 5,
    },
    rememberMeText: {
        marginLeft: 8,
        fontSize: 14,
        color: '#670D2F',
    },
    button: { 
        backgroundColor: '#A53860', 
        padding: 15, 
        borderRadius: 8, 
        alignItems: 'center', 
        marginTop: 20 
    },
    buttonText: { 
        color: '#FFFFFF', 
        fontSize: 18, 
        fontWeight: 'bold' 
    },
    buttonDisabled: { 
        backgroundColor: '#EF88AD' 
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
        fontWeight: 'bold' 
    },
    guestButtonDisabled: { 
        backgroundColor: '#F0F0F0' 
    },
    link: { 
        marginTop: 15, 
        alignItems: 'center' 
    },
    linkText: { 
        color: '#670D2F', 
        fontSize: 15, 
        textDecorationLine: 'underline' 
    },
    successText: { 
        color: '#A53860', 
        textAlign: 'center', 
        marginBottom: 15, 
        fontWeight: 'bold' 
    },
    errorText: { 
        color: 'red', 
        textAlign: 'center', 
        marginBottom: 15, 
        fontWeight: 'bold' 
    }, 
});

// Mengekspor komponen layar
export default LoginScreen;