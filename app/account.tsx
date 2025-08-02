import CustomText from '@/components/CustomText';
import Header from '@/components/Header';
import { Colors } from '@/constants/Colors';
import { useCurrentRider } from '@/context/CurrentRiderProvider';
import { useTheme } from '@/context/ThemeProvider';
import { FontAwesome, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { collection, doc, getDoc, getDocs, getFirestore, query, Timestamp, where } from "@react-native-firebase/firestore";
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

const Account = () => {
  const { theme } = useTheme();
  const { rider } = useCurrentRider()
  const [riderProfile, setRiderProfile] = useState<any>({})
  const [earningDetails, setEarningDetails] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchRiderProfile = async () => {
      try {
        if (rider?.uid) {
          const db = getFirestore();
          const riderRef = doc(db, "riders", rider.uid);
          const riderDoc = await getDoc(riderRef);
          
          if (riderDoc.exists()) {
            const riderData = riderDoc.data();
            
            // Fetch today's earnings from deliveries collection
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            const todayDeliveriesQuery = query(
              collection(db, "orders"),
              where("assignedRiderId", "==", rider.uid),
              where("createdAt", ">=", Timestamp.fromDate(today)),
              where("status", "==", "DELIVERED")
            );
            const todayDeliveries = await getDocs(todayDeliveriesQuery);
            
            const todayEarnings = todayDeliveries.docs.reduce((total, doc) => {
              return total + (doc.data().delivery || 0);
            }, 0);

            // Fetch all-time earnings
            const allTimeDeliveriesQuery = query(
              collection(db, "orders"),
              where("assignedRiderId", "==", rider.uid),
              where("status", "==", "DELIVERED")
            );
            const allTimeDeliveries = await getDocs(allTimeDeliveriesQuery);

            // Fetch payout status
            const payoutRef = doc(db, "earnings", rider.uid);
            const payoutDoc = await getDoc(payoutRef);
            const payoutData = payoutDoc.exists() ? payoutDoc.data() : {};

            setRiderProfile({
              name: riderData?.name || 'Unknown Rider',
              email: riderData?.email || '',
              phone: riderData?.phoneNumber ? `+91${riderData.phoneNumber}` : '',
              rating: riderData?.rating || 0,
              ratingSize: riderData?.ratingSize || 0,
              totalDeliveries: allTimeDeliveries.docs.length,
              earnings: {
                today: todayEarnings,
                allTime: riderData?.earning
              },
              payoutStatus: {
                available: payoutData?.available || 0,
                pending: payoutData?.pending || 0
              },
              vehicleInfo: {
                type: riderData?.vehicleType || 'Not specified',
                number: riderData?.vehicleNumber || 'Not specified'
              },
              isAvailable: riderData?.isAvailable,
              joinedDate: riderData?.joinedDate || null
            });
          }
        }
      } catch (error) {
        console.error('Error fetching rider profile:', error);
      }
    };

    const fetchEarningDetails = async () => {
      if (!rider?.uid) return;
      try {
        const db = getFirestore();
        const earningsSnapshot = await getDoc(doc(db, "earnings", rider.uid));
        const earningsData = earningsSnapshot.exists() ? earningsSnapshot.data() : {};
        setEarningDetails(earningsData)
      } catch (error) {
        console.error('Error fetching earning details:', error);
      }
    }

    const fetchData = () => {
      setLoading(true)
      fetchRiderProfile();
      fetchEarningDetails();
      setLoading(false)
    }

    fetchData()
  }, [rider?.uid])

  if (loading) {
    return (
      <>
        <Header title='My Profile' />
        <View style={[styles.loadingContainer, { backgroundColor: Colors[theme].background }]}>
          <ActivityIndicator size="large" color={Colors[theme].primary} />
          <CustomText style={[styles.loadingText, { color: Colors[theme].text }]}>
            Loading profile...
          </CustomText>
        </View>
      </>
    );
  }

  return (
    <>
    <Header title='My Profile' />
    <ScrollView style={[styles.container, { backgroundColor: Colors[theme].background }]}>
      {/* Profile Header */}
      <View style={[styles.profileHeader, { backgroundColor: Colors[theme].secondary }]}>
        {Object.keys(riderProfile).length === 0 ? (
          <View style={styles.emptyState}>
            <CustomText style={[styles.emptyStateText, { color: Colors[theme].text }]}>
              No profile data available
            </CustomText>
          </View>
        ) : (
          <>
            <View style={[styles.profileImage, { backgroundColor: Colors[theme].primary }]} >
              <CustomText style={{ fontSize: 64, color: 'white' }}>{riderProfile.name[0]}</CustomText>
            </View>
            <View style={styles.profileInfo}>
              <CustomText style={[styles.name, { color: Colors[theme].text }]}>
                {riderProfile.name}
              </CustomText>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <CustomText style={[styles.delivery, { color: Colors[theme].text }]}>
                  {`${(riderProfile.rating / riderProfile.ratingSize) || 0}`}
                </CustomText>
                <FontAwesome name='star' size={14} color={Colors[theme].primary} />
                <CustomText style={[styles.delivery, { color: Colors[theme].text }]}>
                ({riderProfile.totalDeliveries} deliveries)
                </CustomText>
              </View>
              <CustomText style={[styles.contactInfo, { color: Colors[theme].text }]}>
                {riderProfile.email}
              </CustomText>
              <CustomText style={[styles.contactInfo, { color: Colors[theme].text }]}>
                {riderProfile.phone}
              </CustomText>
              <View style={styles.statusContainer}>
                <View style={[styles.statusIndicator, { 
                  backgroundColor: riderProfile.isAvailable ? '#4CAF50' : '#FF5722' 
                }]} />
                <CustomText style={[styles.statusText, { color: Colors[theme].text }]}>
                  {riderProfile.isAvailable ? 'Online' : 'Offline'}
                </CustomText>
              </View>
            </View>
          </>
        )}
      </View>

      {/* Vehicle Information */}
      {riderProfile.vehicleInfo && (
        <View style={styles.section}>
          <CustomText style={[styles.sectionTitle, { color: Colors[theme].text }]}>
            Vehicle Information
          </CustomText>
          <View style={[styles.vehicleCard, { backgroundColor: Colors[theme].secondary }]}>
            <View style={styles.vehicleRow}>
              <MaterialCommunityIcons name="bike" size={20} color={Colors[theme].primary} />
              <CustomText style={[styles.vehicleText, { color: Colors[theme].text }]}>
                {riderProfile.vehicleInfo.type}
              </CustomText>
            </View>
            <View style={styles.vehicleRow}>
              <MaterialCommunityIcons name="card-text" size={20} color={Colors[theme].primary} />
              <CustomText style={[styles.vehicleText, { color: Colors[theme].text }]}>
                {riderProfile.vehicleInfo.number}
              </CustomText>
            </View>
          </View>
        </View>
      )}

      {/* Earnings Section */}
      <View style={styles.section}>
        <CustomText style={[styles.sectionTitle, { color: Colors[theme].text }]}>
          Earnings Overview
        </CustomText>
        <View style={[styles.earningsGrid, { backgroundColor: Colors[theme].secondary }]}>
          <View style={styles.earningsCard}>
            <MaterialCommunityIcons name="cash-multiple" size={24} color={Colors[theme].primary} />
            <CustomText style={[styles.earningsAmount, { color: Colors[theme].text }]}>
              ₹{riderProfile?.earnings?.today?.toFixed(2) || '0.00'}
            </CustomText>
            <CustomText style={[styles.earningsLabel, { color: Colors[theme].text }]}>
              Today
            </CustomText>
          </View>
          <View style={styles.earningsCard}>
            <MaterialCommunityIcons name="cash-multiple" size={24} color={Colors[theme].primary} />
            <CustomText style={[styles.earningsAmount, { color: Colors[theme].text }]}>
              ₹{ earningDetails?.earnings.toFixed(2) || '0.00'}
            </CustomText>
            <CustomText style={[styles.earningsLabel, { color: Colors[theme].text }]}>
              All Time
            </CustomText>
          </View>
        </View>
      </View>

      {/* Payout Status Section */}
      <View style={styles.section}>
        <CustomText style={[styles.sectionTitle, { color: Colors[theme].text }]}>
          Payout Status
        </CustomText>
        <View style={[styles.payoutCard, { backgroundColor: Colors[theme].secondary }]}>
          <View style={styles.payoutRow}>
            <View style={styles.payoutInfo}>
              <CustomText style={[styles.payoutLabel, { color: Colors[theme].text }]}>
                Total Payout
              </CustomText>
              <CustomText style={[styles.payoutAmount, { color: Colors[theme].primary }]}>
                ₹{ earningDetails?.payout || 0}
              </CustomText>
            </View>
          </View>
          <View style={styles.payoutDivider} />
          <View style={styles.payoutRow}>
            <View style={styles.payoutInfo}>
              <CustomText style={[styles.payoutLabel, { color: Colors[theme].text }]}>
                Pending Payout
              </CustomText>
              <CustomText style={[styles.payoutAmount, { color: Colors[theme].text }]}>
                ₹{ earningDetails?.earnings - earningDetails?.payout || 0}
              </CustomText>
            </View>
          </View>
        </View>
      </View>

      {/* Settings Section */}
      <View style={styles.section}>
        <CustomText style={[styles.sectionTitle, { color: Colors[theme].text }]}>
          Settings
        </CustomText>
        <View style={[styles.settingsCard, { backgroundColor: Colors[theme].secondary }]}>
          <TouchableOpacity onPress={()=> router.push("/editProfile")} style={styles.settingItem}>
            <FontAwesome name="edit" size={20} color={Colors[theme].primary} />
            <CustomText style={[styles.settingText, { color: Colors[theme].text }]}>
              Edit Profile
            </CustomText>
            <Ionicons name="chevron-forward" size={20} color={Colors[theme].text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={()=> router.push("/helpSupport")} style={styles.settingItem}>
            <Ionicons name="help-circle-outline" size={20} color={Colors[theme].primary} />
            <CustomText style={[styles.settingText, { color: Colors[theme].text }]}>
              Help & Support
            </CustomText>
            <Ionicons name="chevron-forward" size={20} color={Colors[theme].text} />
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
    </>
  );
};

export default Account;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  profileHeader: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 100,
    marginRight: 16,
    alignItems: 'center',
    justifyContent: 'center'
  },
  profileInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  delivery: {
    fontSize: 14,
  },
  contactInfo: {
    fontSize: 14,
    marginBottom: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  earningsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    padding: 16,
    borderRadius: 12,
  },
  earningsCard: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  earningsAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    marginVertical: 4,
  },
  earningsLabel: {
    fontSize: 14,
  },
  payoutDivider: {
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.1)',
    marginVertical: 12,
  },
  payoutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  payoutInfo: {
    flex: 1,
  },
  payoutLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  payoutAmount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  settingsCard: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  settingText: {
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
  },
  payoutCard: {
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  payoutButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  payoutButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  vehicleCard: {
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  vehicleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  vehicleLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  vehicleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8
  },
  vehicleText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  vehicleValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  statsCard: {
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statsLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
  },
  statsValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  lastSettingItem: {
    borderBottomWidth: 0,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    marginTop: 12,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 12,
    opacity: 0.7,
  },
});
