
import CustomText from '@/components/CustomText';
import { Colors } from '@/constants/Colors';
import { useCurrentRider } from '@/context/CurrentRiderProvider';
import { useTheme } from '@/context/ThemeProvider';
import distanceCalculator from '@/utls/distanceCalculator';
import { Ionicons } from '@expo/vector-icons';
import { collection, doc, getDoc, getDocs, getFirestore, onSnapshot, query, serverTimestamp, updateDoc, where } from "@react-native-firebase/firestore";
import axios from "axios";
import Constants from "expo-constants";
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Linking, RefreshControl, ScrollView, StyleSheet, Switch, TouchableOpacity, View } from 'react-native';

// Define interfaces for type safety
interface Restaurant {
  name: string;
  address: string;
  coords: {
    latitude: number;
    longitude: number;
  };
  phone: string;
}

interface Order {
  id: string;
  restaurantId?: string;
  address: {
    address: string;
    coords: [number, number];
  };
  items: any[];
  delivery: number;
  restaurant: Restaurant | null;
  distance: string;
}

interface RiderData {
  uid?: string;
  isAvailable?: boolean;
  onlineTimeToday?: number;
  onlineTimeLastChanged?: any;
  availableOrders?: string[];
  assignedOrders?: string[];
}

const db = getFirestore()

const Index = () => {
  const { theme } = useTheme();
  const { rider } = useCurrentRider();
  const [isAvailable, setIsAvailable] = useState<boolean>(true);
  const [availableOrders, setAvailableOrders] = useState<Order[]>([]);
  const [onlineTimeToday, setOnlineTimeToday] = useState<number>(0);
  const [totalOrderToday, setTotalOrderToday] = useState<number>(0);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Fix: Accept the new value from Switch and use it for toggling
  const toggleAvailibility = useCallback(
    async (newValue: boolean): Promise<void> => {
      try {
        if (!rider?.uid) return;
        const riderRef = doc(db, "riders", rider.uid);
        const riderDoc = await getDoc(riderRef);
        const riderData = riderDoc.data() as RiderData;

        const onlineTimeLastChanged = riderData?.onlineTimeLastChanged;
        const currentIsAvailable = riderData?.isAvailable;
        const currentOnlineTimeToday = riderData?.onlineTimeToday || 0;

        let newOnlineTimeToday = currentOnlineTimeToday;

        if (onlineTimeLastChanged) {
          const lastChangedDate = onlineTimeLastChanged.toDate();
          const today = new Date();
          const isYesterday = lastChangedDate.toDateString() !== today.toDateString();

          if (isYesterday) {
            newOnlineTimeToday = 0;
          } else if (currentIsAvailable) {
            const timeDiff = Math.floor((today.getTime() - lastChangedDate.getTime()) / 1000);
            newOnlineTimeToday = currentOnlineTimeToday + timeDiff;
          }
        }

        await updateDoc(riderRef, {
          isAvailable: newValue,
          onlineTimeToday: newOnlineTimeToday,
          onlineTimeLastChanged: serverTimestamp(),
          lastUpdated: serverTimestamp()
        });
        setIsAvailable(newValue);
        setOnlineTimeToday(newOnlineTimeToday);
      } catch (error) {
        console.error('Error toggling availability:', error);
      }
    },
    [rider?.uid]
  );

  // PATCH: Prevent rider from going offline when accepting order
  const handleAcceptOrder = useCallback(async (orderId: string): Promise<void> => {
    try {
      const response = await axios.post(`${Constants.expoConfig?.extra?.API_URI}/api/rider/acceptOrder`, {
        orderId: orderId,
        riderId: rider?.uid
      });

      if (response.status === 200) {
        setAvailableOrders(prevOrders => prevOrders.filter((order: Order) => order.id !== orderId));
        console.log('Order accepted successfully');
      } else {
        console.error('Failed to accept order');
      }
    } catch (error) {
      console.error('Error accepting order:', error);
    }
  }, [rider?.uid]);

  const handleRejectOrder = useCallback(async (orderId: string): Promise<void> => {
    try {
      const riderRef = doc(db, "riders", rider?.uid || '');
      const riderDoc = await getDoc(riderRef);

      if (riderDoc.exists()) {
        const riderData = riderDoc.data() as RiderData;
        const availableOrderIds = riderData?.availableOrders || [];

        const updatedAvailableOrders = availableOrderIds.filter((id: string) => id !== orderId);

        await updateDoc(riderRef, {
          availableOrders: updatedAvailableOrders,
          lastUpdated: serverTimestamp()
        });

        setAvailableOrders(prevOrders => prevOrders.filter((order: Order) => order.id !== orderId));
        console.log('Order rejected and removed from assigned orders:', orderId);
      }
    } catch (error) {
      console.error('Error rejecting order:', error);
    }
  }, [rider?.uid]);

  const openGoogleMaps = useCallback((pickupCords: string, deliveryCords: string) => {
    const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(pickupCords)}&destination=${encodeURIComponent(deliveryCords)}&travelmode=bicycling`;
    Linking.openURL(url).catch((err) => console.error('Error opening Google Maps:', err));
  }, []);

  const fetchNewOrders = useCallback(async () => {
    try {
      const riderRef = doc(db, "riders", rider?.uid || '');
      const riderDoc = await getDoc(riderRef);

      if (riderDoc.exists()) {
        const riderData = riderDoc.data();
        const availableOrderIds = riderData?.availableOrders || [];

        if (availableOrderIds.length > 0) {
          const ordersRef = collection(db, "orders");
          const ordersSnapshot = await getDocs(
            query(ordersRef, where('__name__', 'in', availableOrderIds))
          );

          const orders: Order[] = [];
          for (const docSnapshot of ordersSnapshot.docs) {
            const orderData = docSnapshot.data();

            if (orderData.restaurantId) {
              const restaurantRef = doc(db, "restaurants", orderData.restaurantId);
              const restaurantDoc = await getDoc(restaurantRef);
              if (restaurantDoc.exists()) {
                const restaurantData = restaurantDoc.data();
                orders.push({
                  id: docSnapshot.id,
                  ...orderData,
                  restaurant: {
                    name: restaurantData?.name || '',
                    address: restaurantData?.address?.address || '',
                    coords: restaurantData?.address?.location || { latitude: 23.1406, longitude: 88.6049 },
                    phone: restaurantData?.phone || ""
                  },
                  distance: `${(distanceCalculator(orderData.address.coords[0], orderData.address.coords[1], restaurantData?.address?.location?.latitude || 0, restaurantData?.address?.location?.longitude || 0) / 1000).toFixed(1)}KM`
                } as Order);
              } else {
                orders.push({
                  id: docSnapshot.id,
                  ...orderData,
                  restaurant: null
                } as Order);
              }
            } else {
              orders.push({
                id: docSnapshot.id,
                ...orderData,
                restaurant: null
              } as Order);
            }
          }
          setAvailableOrders(orders);
        } else {
          setAvailableOrders([]);
        }
      }
    } catch (error) {
      console.error('Error fetching new orders:', error);
    }
  }, [rider?.uid]);

  const fetchTotalOrderToday = useCallback(async () => {
    try {
      if (rider?.uid) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const ordersRef = collection(db, "orders");
        const q = query(
          ordersRef,
          where("assignedRiderId", "==", rider.uid),
          where("createdAt", ">=", today)
        );

        const querySnapshot = await getDocs(q);
        const totalOrders = querySnapshot.size;
        setTotalOrderToday(totalOrders);
      }
    } catch (error) {
      console.error('Error fetching total orders today:', error);
    }
  }, [rider?.uid]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([fetchNewOrders(), fetchTotalOrderToday()]);
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setRefreshing(false);
    }
  }, [fetchNewOrders, fetchTotalOrderToday]);

  const formatOnlineTime = useCallback((seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  }, []);

  useEffect(() => {
    if (rider?.uid) {
      fetchNewOrders();

      const riderRef = doc(db, "riders", rider.uid);
      const unsubscribe = onSnapshot(riderRef, (doc) => {
        if (doc.exists()) {
          const riderData = doc.data() as RiderData;
          setIsAvailable(riderData.isAvailable || false);
          // PATCH: Do not clear availableOrders just because assignedOrders is not present
          // Instead, always fetch availableOrders for the rider
          setAvailableOrders((prev) => prev); // No-op, keep as is, fetchNewOrders will update
          setOnlineTimeToday(riderData?.onlineTimeToday || 0);
        }
      });

      return () => unsubscribe();
    }
  }, [rider?.uid, fetchNewOrders]);

  useEffect(() => {
    const fetchTotalOrderToday = async () => {
      try {
        if (rider?.uid) {
          const today = new Date();
          today.setHours(0, 0, 0, 0);

          const ordersRef = collection(db, "orders");
          const q = query(
            ordersRef,
            where("assignedRiderId", "==", rider.uid),
            where("createdAt", ">=", today)
          );

          const querySnapshot = await getDocs(q);
          const totalOrders = querySnapshot.size;
          setTotalOrderToday(totalOrders);
        }
      } catch (error) {
        console.error('Error fetching total orders today:', error);
      }
    };

    fetchTotalOrderToday();
  }, [rider?.uid]);

  return (
    <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
      {/* Header with Availability Toggle */}
      <View style={styles.header}>
        <View style={styles.availabilityContainer}>
          <CustomText style={[styles.availabilityText, { color: Colors[theme].text }]}>
            {isAvailable ? 'Available' : 'Offline'}
          </CustomText>
          <Switch
            value={isAvailable}
            onValueChange={toggleAvailibility}
            trackColor={{ false: '#767577', true: Colors[theme].primary }}
            thumbColor={isAvailable ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>
        <TouchableOpacity onPress={()=> router.push("/account")} style={[styles.profileButton, { backgroundColor: Colors[theme].primary, alignItems: 'center', justifyContent: 'center' }]}>
          <Ionicons name='person' size={28} color={"white"} />
        </TouchableOpacity>
      </View>

      {/* Stats Section */}
      <View style={[styles.statsContainer, { backgroundColor: Colors[theme].secondary }]}>
        <View style={styles.statItem}>
          <Ionicons name="time-outline" size={24} color={Colors[theme].primary} />
          <CustomText style={[styles.statValue, { color: Colors[theme].text }]}>
            {formatOnlineTime(onlineTimeToday || 0)}
          </CustomText>
          <CustomText style={[styles.statLabel, { color: Colors[theme].text }]}>Online Time</CustomText>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="bicycle-outline" size={24} color={Colors[theme].primary} />
          <CustomText style={[styles.statValue, { color: Colors[theme].text }]}>{totalOrderToday}</CustomText>
          <CustomText style={[styles.statLabel, { color: Colors[theme].text }]}>Deliveries</CustomText>
        </View>
      </View>

      {/* New Orders Section */}
      <View style={styles.section}>
        <CustomText style={[styles.sectionTitle, { color: Colors[theme].text }]}>
          Available Orders
        </CustomText>
        {/* Removed fixed height and background color, added flex: 1 to ensure it takes available space */}
        <ScrollView style={{flex: 1}}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[Colors[theme].primary]}
              tintColor={Colors[theme].primary}
            />
          }
        >
        {availableOrders.length === 0 ? (
          <View style={styles.noOrdersContainer}>
            <Ionicons name="information-circle-outline" size={48} color={Colors[theme].text} />
            <CustomText style={[styles.noOrdersText, { color: Colors[theme].text }]}>
              No available orders at the moment. Pull down to refresh!
            </CustomText>
          </View>
        ) : (
          availableOrders.map((order) => (
            <View 
              key={order.id} 
              style={[styles.orderCard, { backgroundColor: Colors[theme].secondary }]}
            >
              <View style={styles.orderHeader}>
                <CustomText style={[styles.restaurantName, { color: Colors[theme].text }]}>
                  {order.restaurant?.name || ""}
                </CustomText>
              </View>

              <View style={styles.orderDetails}>
                <TouchableOpacity 
                  style={styles.addressContainer}
                  onPress={() => openGoogleMaps(
                    `${order.restaurant?.coords.latitude},${order.restaurant?.coords.longitude}`,
                    `${order.address.coords[0]},${order.address.coords[1]}`
                  )}
                >
                  <View style={styles.addressRow}>
                    <Ionicons name="location" size={16} color={Colors[theme].primary} />
                    <CustomText style={[styles.addressText, { color: Colors[theme].text }]}>
                      Pickup: {order.restaurant?.name}
                    </CustomText>
                    <Ionicons name="navigate" size={16} color={Colors[theme].primary} />
                  </View>
                  <View style={styles.addressRow}>
                    <Ionicons name="location" size={16} color={Colors[theme].primary} />
                    <CustomText style={[styles.addressText, { color: Colors[theme].text }]}>
                      Delivery: {order.address.address}
                    </CustomText>
                    <Ionicons name="navigate" size={16} color={Colors[theme].primary} />
                  </View>
                </TouchableOpacity>

                <View style={styles.orderStats}>
                  <View style={styles.stat}>
                    <Ionicons name="bicycle-outline" size={16} color={Colors[theme].primary} />
                    <CustomText style={[styles.statText, { color: Colors[theme].text }]}>
                      {order.distance}
                    </CustomText>
                  </View>
                  <View style={styles.stat}>
                    <Ionicons name="cube-outline" size={16} color={Colors[theme].primary} />
                    <CustomText style={[styles.statText, { color: Colors[theme].text }]}>
                      {order.items.length} items
                    </CustomText>
                  </View>
                  <View style={styles.stat}>
                    <Ionicons name="cash-outline" size={16} color={Colors[theme].primary} />
                    <CustomText style={[styles.statText, { color: Colors[theme].text }]}>
                      {order.delivery}₹
                    </CustomText>
                  </View>
                </View>
              </View>

              <View style={styles.actionButtons}>
                <TouchableOpacity 
                  style={[styles.rejectButton, { backgroundColor: "red" }]}
                  onPress={() => handleRejectOrder(order.id)}
                >
                  <CustomText style={styles.buttonText}>Reject</CustomText>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.acceptButton, { backgroundColor: Colors[theme].primary }]}
                  onPress={() => handleAcceptOrder(order.id)}
                >
                  <CustomText style={styles.buttonText}>Accept</CustomText>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
        </ScrollView>
      </View>
    </View>
  );
};

export default Index;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.7,
  },
  availabilityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    justifyContent: 'center'
  },
  availabilityText: {
    fontSize: 24,
    fontWeight: '500',
  },
  profileButton: {
    borderRadius: '100%',
    backgroundColor: '#000',
    padding: 5
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.7,
    marginTop: 2,
  },
  section: {
    flex: 1, // Added flex: 1 to ensure this section takes up remaining vertical space
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  orderCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  restaurantName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    marginLeft: 4,
    fontSize: 14,
  },
  orderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  orderTime: {
    fontSize: 14,
  },
  orderDetails: {
    gap: 12,
  },
  addressContainer: {
    gap: 8,
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addressText: {
    fontSize: 14,
    flex: 1,
  },
  orderStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 14,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    gap: 8
  },
  acceptButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  rejectButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  noOrdersContainer: {
    flex: 1, // Ensure this container also takes up space
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    minHeight: 150, // Give it a minimum height so it's visible even if flex doesn't work as expected
  },
  noOrdersText: {
    marginTop: 10,
    fontSize: 16,
    textAlign: 'center',
  },
});
