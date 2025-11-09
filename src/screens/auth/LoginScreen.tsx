import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Entypo, Ionicons } from '@expo/vector-icons'; 
import AsyncStorage from '@react-native-async-storage/async-storage';
import { signIn, signUp, resetPassword } from '../../services/AuthService'; 
const LoginScreen = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [loading, setLoading] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [isLoginMode, setIsLoginMode] = useState(true);
    const [message, setMessage] = useState(null);
    const [isError, setIsError] = useState(false); 
    const [showPassword, setShowPassword] = useState(false);
    useEffect(() => {
        loadSavedCredentials();
    }, []);
    const loadSavedCredentials = async () => {
        try {
            const savedEmail = await AsyncStorage.getItem('savedEmail');
            const savedPassword = await AsyncStorage.getItem('savedPassword');
            const savedRemember = await AsyncStorage.getItem('rememberMe');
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
    const saveCredentials = async (email, password) => {
        try {
            if (rememberMe) {
                await AsyncStorage.setItem('savedEmail', email);
                await AsyncStorage.setItem('savedPassword', password);
                await AsyncStorage.setItem('rememberMe', 'true');
                console.log('💾 Credentials saved!');
            } else {
                await AsyncStorage.removeItem('savedEmail');
                await AsyncStorage.removeItem('savedPassword');
                await AsyncStorage.setItem('rememberMe', 'false');
                console.log('🗑️ Credentials removed!');
            }
        } catch (error) {
            console.error('Error saving credentials:', error);
        }
    };
    const displayMessage = (msg, isErr = false) => {
        setMessage(msg);
        setIsError(isErr);
    };
    const navigateByRole = (role) => {
        if (role === 'super admin') { 
            navigation.replace('SuperAdminScreen'); 
        } else if (role === 'author') { 
            navigation.replace('AuthorStack'); 
        } else {
            navigation.replace('Home'); 
        }
    };
    const handleLogin = async () => {
        setLoading(true);
        displayMessage(null); 
        try {
            if (!email.trim() || !password.trim()) {
                 throw new Error("Email dan kata sandi wajib diisi.");
            }
            const { role } = await signIn(email.trim(), password.trim());
            await saveCredentials(email.trim(), password.trim());
            navigateByRole(role);
        } catch (error) {
            displayMessage("Login Gagal. " + error.message, true);
        } finally {
            setLoading(false);
        }
    };
    const handleSignUp = async () => {
        setLoading(true);
        displayMessage(null);
        try {
            if (!username.trim()) {
                throw new Error("Nama pengguna (Username) wajib diisi.");
            }
            if (password.length < 6) {
                throw new Error("Kata sandi minimal 6 karakter.");
            }
            await signUp(email.trim(), password.trim(), username.trim());
            displayMessage("Pendaftaran Sukses! Silakan login dengan akun Anda.");
            setIsLoginMode(true); 
        } catch (error) {
            displayMessage("Pendaftaran Gagal. " + error.message, true);
        } finally {
            setLoading(false);
        }
    };
    const handleForgotPassword = async () => {
        const trimmedEmail = email.trim(); 
        if (!trimmedEmail || !trimmedEmail.includes('@')) {
            Alert.alert("Error Input", "Mohon masukkan alamat email yang valid di kolom email.");
            return; 
        }
        setLoading(true); 
        displayMessage(null);
        try {
            await resetPassword(trimmedEmail);
            displayMessage("Link reset password berhasil dikirim. Cek inbox/spam Anda!");
            setEmail(''); 
        } catch (error) {
            console.error("Reset Password Error:", error.message);
            displayMessage("Kami memproses permintaan Anda. Mohon cek email Anda untuk instruksi.");
        } finally {
            setLoading(false); 
        }
    };
    const renderLoginForm = () => (
        <View style={styles.formContainer}>
             {}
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
            {}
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
            <TouchableOpacity 
                style={[styles.button, loading && styles.buttonDisabled]} 
                onPress={handleLogin} 
                disabled={loading}
            >
                <Text style={styles.buttonText}>{loading ? "Memuat..." : "Masuk"}</Text>
            </TouchableOpacity>
            {}
            <TouchableOpacity style={styles.link} onPress={loading ? null : handleForgotPassword} disabled={loading}>
                <Text style={styles.linkText}>Lupa Kata Sandi?</Text>
            </TouchableOpacity>
            {}
            <TouchableOpacity style={styles.link} onPress={() => setIsLoginMode(false)} disabled={loading}>
                <Text style={styles.linkText}>Belum punya akun? Daftar Sekarang</Text>
            </TouchableOpacity>
        </View>
    );
    const renderRegisterForm = () => (
        <View style={styles.formContainer}>
             {}
            {message && (
                <Text style={isError ? styles.errorText : styles.successText}>
                    {message}
                </Text>
            )}
            <Text style={styles.label}>Nama Pengguna</Text>
            <TextInput 
                style={styles.input} 
                placeholder="Cth: Jisoo Blackpink" 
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
            {}
            <TouchableOpacity 
                style={styles.backButton}
                onPress={() => navigation.goBack()}
            >
                <Ionicons name="arrow-back" size={28} color={styles.colors.primary} />
            </TouchableOpacity>
            {}
            <View style={styles.headerContainer}>
                <Ionicons name="book-sharp" size={60} color={styles.colors.primary} />
                <Text style={styles.title}>
                    {isLoginMode ? 'Scripto Login' : 'Scripto Daftar'}
                </Text>
                <Text style={styles.tagline}>Platform Literasi & Kreasi Konten</Text>
            </View>
            {isLoginMode ? renderLoginForm() : renderRegisterForm()}
            <View style={{ marginTop: 30, marginBottom: 40 }}>
                {}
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
        padding: 20, paddingTop: 40, paddingBottom: 60, flexGrow: 1, 
    },
    backButton: {
        position: 'absolute',
        top: 50,
        left: 20,
        zIndex: 10,
        padding: 8,
    },
    headerContainer: {
        alignItems: 'center', marginBottom: 30, marginTop: 30,
    },
    title: { 
        fontSize: 28, fontWeight: 'bold', marginBottom: 5, textAlign: 'center', color: '#3A0519',
    },
    tagline: { fontSize: 14, color: '#A53860' },
    formContainer: {
        backgroundColor: '#FFFFFF', borderRadius: 15, padding: 25,
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 5,
    },
    label: {
        fontSize: 16, color: '#670D2F', marginBottom: 8, marginTop: 15, fontWeight: '600',
    },
    input: { 
        borderWidth: 1, borderColor: '#EF88AD', padding: 12, marginBottom: 10, borderRadius: 8, fontSize: 16, color: '#3A0519',
    },
    placeholderText: { color: '#A53860' },
    passwordInputContainer: {
        flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#EF88AD', borderRadius: 8, marginBottom: 10,
    },
    passwordInput: { flex: 1, padding: 12, fontSize: 16, color: '#3A0519' },
    passwordToggle: { padding: 10 },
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
    button: { backgroundColor: '#A53860', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 20 },
    buttonText: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
    buttonDisabled: { backgroundColor: '#EF88AD' },
    guestButton: {
        backgroundColor: '#EF88AD', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10,
        shadowColor: '#A53860', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 5, elevation: 8,
    },
    guestButtonText: { color: '#3A0519', fontSize: 16, fontWeight: 'bold' },
    guestButtonDisabled: { backgroundColor: '#F0F0F0' },
    link: { marginTop: 15, alignItems: 'center' },
    linkText: { color: '#670D2F', fontSize: 15, textDecorationLine: 'underline' },
    successText: { color: '#A53860', textAlign: 'center', marginBottom: 15, fontWeight: 'bold' },
    errorText: { color: 'red', textAlign: 'center', marginBottom: 15, fontWeight: 'bold' }, 
});
export default LoginScreen;