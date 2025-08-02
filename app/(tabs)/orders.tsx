/* eslint-disable react-hooks/exhaustive-deps */
import CustomText from '@/components/CustomText';
import { Colors } from '@/constants/Colors';
import { useCurrentRider } from '@/context/CurrentRiderProvider';
import { useTheme } from '@/context/ThemeProvider';
import distanceCalculator from '@/utls/distanceCalculator';
import { Ionicons } from '@expo/vector-icons';
import { collection, doc, getDoc, getDocs, getFirestore, orderBy, query, where } from '@react-native-firebase/firestore';
import axios from 'axios';
import Constants from 'expo-constants';
import React, { useEffect, useState } from 'react';
import { Alert, Linking, RefreshControl, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

interface Order {
  id: string;
  restaurantId: string;
  restaurantName?: string;
  restaurantPhone: string;
  customerName: string;
  customerPhone: string;
  items: any[];
  total: number;
  delivery: number;
  status: 'PLACED' | 'ACCEPTED' | "ASSIGNED" | 'PICKED' | 'DELIVERED' | 'CANCELED';
  pickupAddress: string;
  deliveryAddress: string;
  createdAt: any;
  paymentMode: 'COD' | 'ONLINE';
  pickupCoordinates?: { latitude: number; longitude: number };
  deliveryCoordinates?: { latitude: number; longitude: number };
  address: {
    address: string;
    coords: number[];
    phoneNumber: string;
  }
}

const Orders = () => {
  const { theme } = useTheme();
  const { rider } = useCurrentRider();
  const [orders, setOrders] = useState<Order[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = async () => {
    try {
      const db = getFirestore();
      const ordersRef = collection(db, 'orders');
      const q = query(
        ordersRef,
        where('assignedRiderId', '==', rider?.uid),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);

      const ordersData = await Promise.all(
        snapshot.docs.map(async (docSnapshot) => {
          const orderData = docSnapshot.data();
          
          // Fetch restaurant details
          let restaurantName = '';
          let restaurantPhone = '';
          let pickupAddress = ''
          let pickupCoordinates = {}
          if (orderData.restaurantId) {
            try {
              const restaurantDocRef = doc(db, 'restaurants', orderData.restaurantId);
              const restaurantDoc = await getDoc(restaurantDocRef);
              
              if (restaurantDoc.exists()) {
                const restaurantData = restaurantDoc.data()
                restaurantName = restaurantData?.name || '';
                restaurantPhone = restaurantData?.phone || '';
                pickupAddress = restaurantData?.address.address || '';
                pickupCoordinates = restaurantData?.address.location;
              }
            } catch (error) {
              console.error('Error fetching restaurant details:', error);
            }
          }

          return {
            id: docSnapshot.id,
            ...orderData,
            restaurantName,
            restaurantPhone,
            pickupAddress,
            pickupCoordinates
          } as Order;
        })
      );
      
      setOrders(ordersData);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  };

  useEffect(() => {
    fetchOrders();
  }, [rider?.uid]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PLACED': return '#FFA500';
      case 'ACCEPTED': return '#007AFF';
      case 'ASSIGNED': return '#007AFF';
      case 'PICKED': return '#FF6B35';
      case 'DELIVERED': return '#34C759';
      case 'CANCELED': return '#FF3B30';
      default: return '#8E8E93';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PLACED': return 'time-outline';
      case 'ACCEPTED': return 'checkmark-circle-outline';
      case 'ASSIGNED': return 'checkmark-circle-outline';
      case 'PICKED': return 'bicycle-outline';
      case 'DELIVERED': return 'checkmark-done-circle-outline';
      case 'CANCELED': return 'close-circle-outline';
      default: return 'help-circle-outline';
    }
  };

  const getPaymentModeIcon = (paymentMode: string) => {
    switch (paymentMode) {
      case 'COD': return 'cash-outline';
      case 'ONLINE': return 'card-outline';
      default: return 'help-circle-outline';
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const activeOrders = orders.filter(order => 
    ['PLACED', 'ACCEPTED', 'PICKED', 'ASSIGNED'].includes(order.status)
  );

  const handleCallCustomer = (phoneNumber: string) => {
    if (phoneNumber) {
      Linking.openURL(`tel:${phoneNumber}`);
    } else {
      Alert.alert('Error', 'Phone number not available');
    }
  };

  const handleOpenMap = (coordinates1: { latitude: number; longitude: number } | undefined, coordinates2: { latitude: number; longitude: number } | undefined) => {
    if (coordinates1 && coordinates2) {
      const url = `https://www.google.com/maps/dir/?api=1&origin=${coordinates1.latitude},${coordinates1.longitude}&destination=${coordinates2.latitude},${coordinates2.longitude}`;
      Linking.openURL(url);
    } else {
      Alert.alert('Error', 'Coordinates not available for this location');
    }
  };

  const handleMarkPickedUp = async (orderId: string) => {
    try {
      const response = await axios.post(`${Constants.expoConfig?.extra?.API_URI}/api/rider/markPickedUp`, {
        orderId: orderId,
        riderId: rider?.uid
      });

      if (response.status === 200) {
        // Refresh orders after marking as picked up
        await fetchOrders();
        Alert.alert('Success', 'Order marked as picked up successfully!');
      } else {
        Alert.alert('Error', response.data.message || 'Failed to mark order as picked up');
      }
    } catch (error) {
      console.error('Error marking order as picked up:', error);
      Alert.alert('Error', 'Failed to mark order as picked up. Please try again.');
    }
  };

  const handleMarkDelivered = async (orderId: string) => {
    try {
      const response = await axios.post(`${Constants.expoConfig?.extra?.API_URI}/api/rider/markDelivered`, {
        orderId: orderId,
        riderId: rider?.uid
      });

      if (response.status === 200) {
        // Refresh orders after successful delivery
        await fetchOrders();
        Alert.alert('Success', 'Order marked as delivered successfully!');
      } else {
        Alert.alert('Error', response.data.message || 'Failed to mark order as delivered');
      }
    } catch (error) {
      console.error('Error marking order as delivered:', error);
      Alert.alert('Error', 'Failed to mark order as delivered. Please try again.');
    }
  };

  return (
    <>
    <CustomText style={styles.headerText}>Active Orders</CustomText>
    <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
      {/* Orders List */}
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {activeOrders.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons 
              name="receipt-outline" 
              size={64} 
              color={Colors[theme].text} 
            />
            <CustomText style={[styles.emptyText, { color: Colors[theme].text }]}>
              No active orders yet
            </CustomText>
          </View>
        ) : (
          activeOrders.map((order) => (
            <View
              key={order.id}
              style={[styles.orderCard, { backgroundColor: Colors[theme].secondary }]}
            >
              {/* Order Header */}
              <View style={styles.orderHeader}>
                <View style={styles.orderInfo}>
                  <CustomText style={[styles.orderId, { color: Colors[theme].text }]}>
                    {order.id}
                  </CustomText>
                  <CustomText style={[styles.orderDate, { color: Colors[theme].text }]}>
                    {formatDate(order.createdAt)}
                  </CustomText>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) }]}>
                  <Ionicons name={getStatusIcon(order.status)} size={16} color="white" />
                  <CustomText style={styles.statusText}>
                    {order.status.charAt(0) + order.status.slice(1).toLowerCase()}
                  </CustomText>
                </View>
              </View>

              {/* Restaurant Info */}
              <View style={styles.restaurantInfo}>
                <Ionicons name="restaurant-outline" size={20} color={Colors[theme].primary} />
                <CustomText style={[styles.restaurantName, { color: Colors[theme].text }]}>
                  {order.restaurantName}
                </CustomText>
              </View>

              {/* Addresses */}
              <View style={styles.addressSection}>
                <View style={styles.addressRow}>
                  <Ionicons name="location-outline" size={16} color={Colors[theme].primary} />
                  <CustomText style={[styles.addressText, { color: Colors[theme].text }]}>
                    Pickup: {order.pickupAddress}
                  </CustomText>
                </View>
                <View style={styles.addressRow}>
                  <Ionicons name="navigate-outline" size={16} color={Colors[theme].primary} />
                  <CustomText style={[styles.addressText, { color: Colors[theme].text }]}>
                    Delivery: {order.address.address}
                  </CustomText>
                </View>
              </View>

              {/* Order Details */}
              <View style={styles.orderDetails}>
                <View style={styles.detailRow}>
                  <Ionicons name="cube-outline" size={16} color={Colors[theme].primary} />
                  <CustomText style={[styles.detailText, { color: Colors[theme].text }]}>
                    {order.items.length} items
                  </CustomText>
                </View>
                <View style={styles.detailRow}>
                  <Ionicons name="bicycle-outline" size={16} color={Colors[theme].primary} />
                  <CustomText style={[styles.detailText, { color: Colors[theme].text }]}>
                    { (distanceCalculator(order.address.coords[0], order.address.coords[1], order.pickupCoordinates?.latitude || 23, order.pickupCoordinates?.longitude || 88) / 1000).toFixed(1) }KM
                  </CustomText>
                </View>
                <View style={styles.detailRow}>
                  <Ionicons name="cash-outline" size={16} color={Colors[theme].primary} />
                  <CustomText style={[styles.detailText, { color: Colors[theme].text }]}>
                    Delivery: ₹{order.delivery}
                  </CustomText>
                </View>
                <View style={styles.detailRow}>
                  <Ionicons name={getPaymentModeIcon(order.paymentMode)} size={16} color={Colors[theme].primary} />
                  <CustomText style={[styles.detailText, { color: Colors[theme].text }]}>
                    Payment: {order.paymentMode}
                  </CustomText>
                </View>
              </View>

              {/* Total Amount */}
              <View style={styles.totalSection}>

              <View style={styles.totalRow}>
                <CustomText style={[styles.totalLabel, { color: Colors[theme].text }]}>
                  Total Amount:
                </CustomText>
                <CustomText style={[styles.totalAmount, { color: Colors[theme].primary }]}>
                  ₹{order.total}
                </CustomText>
              </View>
              </View>

              {/* Action Buttons */}
              <View style={styles.actionButtons}>
                {['PICKED', 'ASSIGNED'].includes(order.status) && <TouchableOpacity 
                  style={[styles.actionButton, { backgroundColor: Colors[theme].primary, width: '24%' }]}
                  onPress={() => handleCallCustomer(order.status === "ASSIGNED" ? order.restaurantPhone : order.address.phoneNumber)}
                >
                  <Ionicons name="call" size={16} color="white" />
                  <CustomText style={styles.buttonText}>Call</CustomText>
                </TouchableOpacity>}
                
                <TouchableOpacity 
                  style={[styles.actionButton, { backgroundColor: '#6c757d', width: '24%' }]}
                  onPress={() => handleOpenMap(order.pickupCoordinates, { latitude: order.address.coords[0], longitude: order.address.coords[1] })}
                >
                  <Ionicons name="map-outline" size={16} color="white" />
                  <CustomText style={styles.buttonText}>Map</CustomText>
                </TouchableOpacity>
                
                
                {order.status === 'ASSIGNED' && (
                  <TouchableOpacity 
                    style={[styles.actionButton, { backgroundColor: '#ffc107' }]}
                    onPress={() => handleMarkPickedUp(order.id)}
                  >
                    <Ionicons name="checkmark-outline" size={16} color="white" />
                    <CustomText style={styles.buttonText}>Mark Picked Up</CustomText>
                  </TouchableOpacity>
                )}
                
                {order.status === 'PICKED' && (
                  <TouchableOpacity 
                    style={[styles.actionButton, { backgroundColor: '#17a2b8' }]}
                    onPress={() => handleMarkDelivered(order.id)}
                  >
                    <Ionicons name="checkmark-circle-outline" size={16} color="white" />
                    <CustomText style={styles.buttonText}>Mark Delivered</CustomText>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))
        )}
        </ScrollView>
      </View>
      </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerText: {
    fontSize: 28,
    fontWeight: 'bold',
    margin: 10
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
    textAlign: 'center',
    opacity: 0.7,
  },
  orderCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.08)',
    elevation: 8,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  orderId: {
    fontSize: 18,
    fontWeight: '700',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    flexDirection: 'row',
    gap: 3
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  addressSection: {
    marginBottom: 16,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  addressText: {
    fontSize: 15,
    marginLeft: 10,
    flex: 1,
    lineHeight: 20,
  },
  orderDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 15,
    marginLeft: 10,
    lineHeight: 20,
  },
  totalSection: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 16,
    marginBottom: 20,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 17,
    fontWeight: '600',
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: '700',
  },
  actionButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
    justifyContent: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  orderInfo: {
    marginBottom: 8,
  },
  orderInfoText: {
    fontSize: 14,
    lineHeight: 20,
  },
  restaurantName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  customerName: {
    fontSize: 14,
    opacity: 0.8,
    marginBottom: 4,
  },
  itemsCount: {
    fontSize: 14,
    opacity: 0.7,
  },
  distance: {
    fontSize: 14,
    opacity: 0.7,
    marginTop: 4,
  },
  dateTime: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 4,
  },
  orderDate: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 4,
  },
  restaurantInfo: {
    marginBottom: 12,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center'
  },
});

export default Orders;
