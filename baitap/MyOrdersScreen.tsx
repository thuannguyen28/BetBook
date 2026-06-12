import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList, SafeAreaView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { fetchUserOrders, Order } from './database';
import { useUser } from './UserContext';

const MyOrdersScreen = () => {
    const { user } = useUser();
    const isFocused = useIsFocused();
    const navigation = useNavigation();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isFocused && user) loadOrders();
    }, [isFocused, user]);

    const loadOrders = async () => {
        try {
            const data = await fetchUserOrders(user!.id);
            setOrders(data);
        } catch (error) {
            console.log('Error loading user orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const renderOrder = ({ item }: { item: Order }) => (
        <View style={styles.orderCard}>
            <View style={styles.orderHeader}>
                <Text style={styles.orderId}>Mã đơn: #{item.id}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                    <Text style={styles.statusText}>{item.status}</Text>
                </View>
            </View>
            <Text style={styles.orderDate}>Ngày đặt: {item.orderDate}</Text>
            <Text style={styles.address}>Giao đến: {item.address}</Text>
            <View style={styles.orderFooter}>
                <Text style={styles.totalLabel}>Tổng cộng:</Text>
                <Text style={styles.totalValue}>{item.totalPrice.toLocaleString()} đ</Text>
            </View>
        </View>
    );

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Hoàn thành': return '#2ecc71';
            case 'Đang giao': return '#3498db';
            case 'Đã hủy': return '#e74c3c';
            default: return '#f39c12';
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.backBtn}>←</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Đơn hàng của tôi</Text>
            </View>

            {loading ? (
                <ActivityIndicator color="#6C5CE7" style={{ marginTop: 50 }} />
            ) : (
                <FlatList
                    data={orders}
                    keyExtractor={item => item.id.toString()}
                    renderItem={renderOrder}
                    contentContainerStyle={styles.list}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>Bạn chưa có đơn hàng nào.</Text>
                        </View>
                    }
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FA' },
    header: { 
        padding: 20, 
        backgroundColor: '#fff', 
        flexDirection: 'row', 
        alignItems: 'center', 
        borderBottomWidth: 1, 
        borderBottomColor: '#eee' 
    },
    backBtn: { fontSize: 24, color: '#2D3436', marginRight: 15 },
    title: { fontSize: 20, fontWeight: 'bold', color: '#2D3436' },
    list: { padding: 15 },
    orderCard: { backgroundColor: '#fff', borderRadius: 15, padding: 15, marginBottom: 15, elevation: 2 },
    orderHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
    orderId: { fontSize: 14, fontWeight: 'bold', color: '#6C5CE7' },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    statusText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
    orderDate: { fontSize: 13, color: '#636E72', marginBottom: 3 },
    address: { fontSize: 13, color: '#636E72', marginBottom: 10 },
    orderFooter: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        borderTopWidth: 1, 
        borderTopColor: '#F1F2F6', 
        paddingTop: 10,
        alignItems: 'center'
    },
    totalLabel: { fontSize: 14, color: '#2D3436' },
    totalValue: { fontSize: 16, fontWeight: 'bold', color: '#E74C3C' },
    emptyContainer: { alignItems: 'center', marginTop: 100 },
    emptyText: { color: '#95A5A6', fontSize: 16 }
});

export default MyOrdersScreen;
