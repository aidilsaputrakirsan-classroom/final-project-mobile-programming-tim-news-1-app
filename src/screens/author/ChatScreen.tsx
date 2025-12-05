import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { supabase } from '../../services/supabase';

const ChatScreen = ({ navigation }) => {
    const { theme, COLORS } = useTheme();
    const isDark = theme.background === COLORS.darkest;

    // State untuk daftar chat (sementara dummy, nanti ambil dari Supabase)
    const [chats, setChats] = useState([
        {
            id: 1,
            userName: 'User 1',
            userImage: null,
            lastMessage: 'Halo, bagaimana kabarmu?',
            timestamp: '10:30 AM',
            unread: 2,
        },
        {
            id: 2,
            userName: 'User 2',
            userImage: null,
            lastMessage: 'Terima kasih!',
            timestamp: 'Yesterday',
            unread: 0,
        },
    ]);

    const [searchQuery, setSearchQuery] = useState('');

    // Filter chat berdasarkan search
    const filteredChats = chats.filter(chat =>
        chat.userName.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderChatItem = ({ item }) => (
        <TouchableOpacity
            style={[styles.chatItem, { backgroundColor: isDark ? COLORS.dark : '#FFF' }]}
            onPress={() => {
                // Nanti navigasi ke screen chat detail
                // navigation.navigate('ChatDetailScreen', { chatId: item.id });
            }}
        >
            {/* Profile Image */}
            {item.userImage ? (
                <Image source={{ uri: item.userImage }} style={styles.chatAvatar} />
            ) : (
                <View style={styles.chatAvatarPlaceholder}>
                    <Ionicons name="person" size={24} color="#999" />
                </View>
            )}

            {/* Chat Info */}
            <View style={styles.chatInfo}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                    <Text style={[styles.chatName, { color: theme.text }]}>{item.userName}</Text>
                    <Text style={[styles.chatTimestamp, { color: theme.accent }]}>{item.timestamp}</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={[styles.chatLastMessage, { color: theme.accent }]} numberOfLines={1}>
                        {item.lastMessage}
                    </Text>
                    {item.unread > 0 && (
                        <View style={styles.unreadBadge}>
                            <Text style={styles.unreadText}>{item.unread}</Text>
                        </View>
                    )}
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color="#A53860" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Pesan</Text>
                <View style={{ width: 24 }} />
            </View>

            {/* Search Bar */}
            <View style={[styles.searchContainer, { 
                backgroundColor: isDark ? COLORS.dark : '#F5F5F5',
                borderColor: COLORS.primary 
            }]}>
                <Ionicons name="search" size={20} color={theme.accent} />
                <TextInput
                    style={[styles.searchInput, { color: theme.text }]}
                    placeholder="Cari Pesan..."
                    placeholderTextColor={theme.accent}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
            </View>

            {/* Chat List */}
            {filteredChats.length > 0 ? (
                <FlatList
                    data={filteredChats}
                    renderItem={renderChatItem}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.chatList}
                    showsVerticalScrollIndicator={false}
                />
            ) : (
                <View style={styles.emptyContainer}>
                    <Ionicons name="chatbubbles-outline" size={80} color={theme.accent} />
                    <Text style={[styles.emptyText, { color: theme.accent }]}>
                        {searchQuery ? 'Tidak ada chat ditemukan' : 'Belum ada chat'}
                    </Text>
                    <Text style={[styles.emptySubtext, { color: theme.accent }]}>
                        {searchQuery ? 'Coba kata kunci lain' : 'Mulai chat dengan pengguna yang kamu ikuti'}
                    </Text>
                </View>
            )}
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
        paddingTop: 50,
        paddingBottom: 15,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(165, 56, 96, 0.1)',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#A53860',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 20,
        marginVertical: 15,
        paddingHorizontal: 15,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1.5,
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 16,
    },
    chatList: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    chatItem: {
        flexDirection: 'row',
        padding: 15,
        borderRadius: 12,
        marginBottom: 10,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    chatAvatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        marginRight: 12,
    },
    chatAvatarPlaceholder: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#F0F0F0',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    chatInfo: {
        flex: 1,
    },
    chatName: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    chatTimestamp: {
        fontSize: 12,
    },
    chatLastMessage: {
        fontSize: 14,
        flex: 1,
        marginRight: 8,
    },
    unreadBadge: {
        backgroundColor: '#A53860',
        borderRadius: 12,
        minWidth: 24,
        height: 24,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 6,
    },
    unreadText: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: 'bold',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 20,
        textAlign: 'center',
    },
    emptySubtext: {
        fontSize: 14,
        marginTop: 8,
        textAlign: 'center',
    },
});

export default ChatScreen;
