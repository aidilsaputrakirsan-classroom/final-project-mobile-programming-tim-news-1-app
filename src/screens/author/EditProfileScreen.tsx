
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, TextInput, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../context/ThemeContext';
import { supabase } from '../../services/supabase';

const EditProfileScreen = ({ navigation }) => {
    const { theme, COLORS } = useTheme();
    const isDark = theme.background === COLORS.darkest;

    const [profileImage, setProfileImage] = useState(null);
    const [penName, setPenName] = useState('');
    const [bio, setBio] = useState('');
    const [loading, setLoading] = useState(false);
    const [userData, setUserData] = useState(null);

    // Load current profile data
    useEffect(() => {
        const loadProfile = async () => {
            try {
                const { data: { session } } = await supabase.auth.getSession();
                const user_id = session?.user?.id;

                if (user_id) {
                    const { data, error } = await supabase
                        .from('users')
                        .select('pen_name, bio, profile_image')
                        .eq('user_id', user_id)
                        .single();

                    if (!error && data) {
                        setUserData(data);
                        setPenName(data.pen_name || '');
                        setBio(data.bio || '');
                        setProfileImage(data.profile_image);
                    }
                }
            } catch (error) {
                console.error("Load Profile Error:", error);
            }
        };
        loadProfile();
    }, []);

    // Pick Image
    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'Kami membutuhkan akses ke galeri.');
            return;
        }

    const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'], // Update: MediaTypeOptions deprecated, use array
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
        });

        if (!result.canceled) {
            setProfileImage(result.assets[0].uri);
        }
    };

    // Upload Image to Supabase
    const uploadImage = async (imageUri) => {
        try {
            const fileName = `profile_${Date.now()}.jpg`;
            const filePath = `profiles/${fileName}`;
            
            // Baca file sebagai ArrayBuffer untuk React Native
            const fileData = await fetch(imageUri);
            const fileBlob = await fileData.arrayBuffer();
            
            const { data, error } = await supabase.storage
                .from('content-covers')
                .upload(filePath, fileBlob, {
                    contentType: 'image/jpeg',
                    upsert: false
                });
            
            if (error) throw error;
            
            const { data: urlData } = supabase.storage
                .from('content-covers')
                .getPublicUrl(filePath);
            
            return urlData.publicUrl;
        } catch (error) {
            console.error("Upload Image Error:", error);
            throw new Error('Gagal upload gambar: ' + error.message);
        }
    };

    // Save Profile
    const handleSave = async () => {
        if (!penName.trim()) {
            Alert.alert("Error", "Nama pena wajib diisi!");
            return;
        }

        setLoading(true);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const user_id = session?.user?.id;

            console.log('EditProfile - Saving...', { user_id, penName: penName.trim() });

            // Upload gambar jika ada perubahan
            let profileImageUrl = userData?.profile_image;
            if (profileImage && profileImage !== userData?.profile_image) {
                console.log('EditProfile - Uploading new image...');
                profileImageUrl = await uploadImage(profileImage);
                console.log('EditProfile - Image uploaded:', profileImageUrl);
            }

            // Update database (tambahkan bio)
            const { data, error } = await supabase
                .from('users')
                .update({
                    pen_name: penName.trim(),
                    bio: bio.trim(),
                    profile_image: profileImageUrl
                })
                .eq('user_id', user_id)
                .select();

            console.log('EditProfile - Update result:', { data, error });

            if (error) throw error;

            Alert.alert("Berhasil!", "Profil berhasil diperbarui!");
            navigation.goBack();
        } catch (error) {
            console.error("EditProfile - Save Error:", error);
            Alert.alert("Gagal", error.message);
        } finally {
            setLoading(false);
        }
    };

    // Remove Profile Image
    const handleRemoveImage = () => {
        Alert.alert(
            "Hapus Foto Profil",
            "Yakin ingin menghapus foto profil?",
            [
                { text: "Batal", style: "cancel" },
                { text: "Hapus", style: "destructive", onPress: () => setProfileImage(null) }
            ]
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color={theme.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: theme.text }]}>Edit Profil</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {/* Profile Image Section */}
                <View style={styles.imageSection}>
                    <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>📸 FOTO PROFIL</Text>
                    <View style={styles.imageContainer}>
                        {profileImage ? (
                            <>
                                <Image source={{ uri: profileImage }} style={styles.profileImage} />
                                <TouchableOpacity 
                                    style={styles.removeImageButton}
                                    onPress={handleRemoveImage}
                                >
                                    <Ionicons name="close-circle" size={32} color="#FF3B30" />
                                </TouchableOpacity>
                            </>
                        ) : (
                            <View style={styles.profileImagePlaceholder}>
                                <Ionicons name="person" size={60} color="#ccc" />
                            </View>
                        )}
                    </View>
                    <TouchableOpacity 
                        style={[styles.changeImageButton, { backgroundColor: isDark ? COLORS.dark : COLORS.white, borderColor: COLORS.primary }]}
                        onPress={pickImage}
                    >
                        <Ionicons name="camera" size={20} color={COLORS.primary} />
                        <Text style={[styles.changeImageText, { color: COLORS.primary }]}>
                            {profileImage ? 'Ganti Foto' : 'Pilih Foto'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Pen Name Input */}
                <View style={styles.inputSection}>
                    <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>✍️ NAMA PENA</Text>
                    <TextInput
                        style={[styles.input, {
                            backgroundColor: isDark ? COLORS.dark : COLORS.white,
                            color: theme.text,
                            borderColor: COLORS.primary
                        }]}
                        placeholder="Masukkan nama pena Anda..."
                        placeholderTextColor={isDark ? COLORS.light : '#999'}
                        value={penName}
                        onChangeText={setPenName}
                    />
                    <Text style={[styles.helperText, { color: theme.accent }]}>
                        Nama pena akan ditampilkan di setiap karya Anda
                    </Text>
                </View>

                {/* Bio Input */}
                <View style={styles.inputSection}>
                    <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>📝 BIO</Text>
                    <TextInput
                        style={[styles.textArea, {
                            backgroundColor: isDark ? COLORS.dark : COLORS.white,
                            color: theme.text,
                            borderColor: COLORS.primary
                        }]}
                        placeholder="Ceritakan tentang diri Anda..."
                        placeholderTextColor={isDark ? COLORS.light : '#999'}
                        value={bio}
                        onChangeText={setBio}
                        multiline
                        numberOfLines={4}
                        textAlignVertical="top"
                    />
                    <Text style={[styles.helperText, { color: theme.accent }]}>
                        Bio akan ditampilkan di halaman profil Anda
                    </Text>
                </View>

                {/* Save Button */}
                <TouchableOpacity
                    style={[styles.saveButton, { backgroundColor: COLORS.primary }]}
                    onPress={handleSave}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFF" />
                    ) : (
                        <>
                            <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                            <Text style={styles.saveButtonText}>Simpan Perubahan</Text>
                        </>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.1)',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    content: {
        padding: 20,
        paddingBottom: 40,
    },

    // Image Section
    imageSection: {
        alignItems: 'center',
        marginBottom: 30,
    },
    sectionLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 15,
        alignSelf: 'flex-start',
        letterSpacing: 0.5,
    },
    imageContainer: {
        marginBottom: 15,
        position: 'relative',
    },
    profileImage: {
        width: 150,
        height: 150,
        borderRadius: 75,
        borderWidth: 4,
        borderColor: '#FFE4E1',
    },
    profileImagePlaceholder: {
        width: 150,
        height: 150,
        borderRadius: 75,
        backgroundColor: '#F0F0F0',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
        borderColor: '#FFE4E1',
    },
    removeImageButton: {
        position: 'absolute',
        top: 5,
        right: 5,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: 16,
    },
    changeImageButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 2,
        gap: 8,
    },
    changeImageText: {
        fontSize: 14,
        fontWeight: '600',
    },

    // Input Section
    inputSection: {
        marginBottom: 30,
    },
    input: {
        borderWidth: 2,
        borderRadius: 10,
        paddingHorizontal: 15,
        paddingVertical: 15,
        fontSize: 16,
        marginBottom: 8,
    },
    textArea: {
        borderWidth: 2,
        borderRadius: 10,
        paddingHorizontal: 15,
        paddingVertical: 15,
        fontSize: 16,
        marginBottom: 8,
        minHeight: 100,
    },
    helperText: {
        fontSize: 12,
        fontStyle: 'italic',
    },

    // Save Button
    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 15,
        borderRadius: 10,
        gap: 8,
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
    },
    saveButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default EditProfileScreen;
