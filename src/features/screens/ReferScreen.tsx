// import React, {useState, useEffect} from 'react';
// import {
//   SafeAreaView,
//   FlatList,
//   TouchableOpacity,
//   View,
//   Alert,
// } from 'react-native';
// import TextView from '../../components/TextView';
// import {useAppDispatch} from '../../app/store';
// import { } from '../consultations/serviceRequestSlice';
// import {colors} from '../../utils/colors';
// import {authHeader} from '../../utils/auth-header';
// import {API_URL} from '../../utils/config';

// interface Doctor {
//   id: string | number;
//   first_name: string;
//   last_name: string;
//   specialization?: string;
//   experience?: number;
// }

// function ReferScreen({route, navigation}: any) {
//   // const {request} = route.params;
//   // const dispatch = useAppDispatch();
//   const [doctors, setDoctors] = useState<Doctor[]>([]);
//   const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
//   const [loading, setLoading] = useState(false);

//   const loadDoctors = async () => {
//     setLoading(true);
//     try {
//       const header = await authHeader();
//       const response = await fetch(`${API_URL}/doctors`, {
//         method: 'GET',
//         headers: header,
//       });
//       const data = await response.json();
//       if (data.status && Array.isArray(data.data.doctors))
//         setDoctors(data.data.doctors);
//       else Alert.alert('Error', 'Failed to load doctors.');
//     } catch (err) {
//       console.error(err);
//       Alert.alert('Error', 'Failed to fetch doctors.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadDoctors();
//   }, []);

//   const handleRefer = async () => {
//     if (!selectedDoctor)
//       return Alert.alert('Select Doctor', 'Please select a doctor to refer.');

//     // try {
//     //   await dispatch(
//     //     // referRequest({
//     //     //   id: Number(request.id),
//     //     //   referred_to_id: Number(selectedDoctor.id),
//     //     // }),
//     //   );
//     //   Alert.alert(
//     //     'Success',
//     //     `Request referred to ${selectedDoctor.first_name} ${selectedDoctor.last_name}`,
//     //   );
//     //   navigation.navigate('DoctorDashboard');
//     // } catch (err) {
//     //   console.error(err);
//     //   Alert.alert('Error', 'Failed to refer request.');
//     // }
//   };

//   const renderDoctorItem = ({item}: {item: Doctor}) => (
//     <TouchableOpacity
//       onPress={() => setSelectedDoctor(item)}
//       style={{
//         padding: 14,
//         borderRadius: 10,
//         backgroundColor:
//           selectedDoctor?.id === item.id ? '#007bff' : colors.lightGrey,
//         marginVertical: 6,
//       }}>
//       <TextView
//         color={selectedDoctor?.id === item.id ? '#fff' : '#000'}
//         type="bold">
//         {item.first_name} {item.last_name}
//       </TextView>
//       {item.specialization && (
//         <TextView
//           fontSize={12}
//           color={selectedDoctor?.id === item.id ? '#fff' : colors.darkGrey}>
//           {item.specialization}{' '}
//           {item.experience ? `- ${item.experience} yrs` : ''}
//         </TextView>
//       )}
//     </TouchableOpacity>
//   );

//   return (
//     <SafeAreaView style={{padding: 20, flex: 1}}>
//       <TextView type="pageHeading">Refer Patient Request</TextView>
//       <TextView
//         fontSize={14}
//         color={colors.darkGrey}
//         style={{marginVertical: 10}}>
//         Select a doctor to refer this request:
//       </TextView>

//       <FlatList
//         data={doctors}
//         renderItem={renderDoctorItem}
//         keyExtractor={item => item.id.toString()}
//         refreshing={loading}
//         onRefresh={loadDoctors}
//       />

//       <View style={{marginTop: 20}}>
//         <TouchableOpacity
//           onPress={handleRefer}
//           style={{backgroundColor: '#28a745', padding: 14, borderRadius: 10}}>
//           <TextView color="#fff" align="center" type="bold">
//             Update / Refer
//           </TextView>
//         </TouchableOpacity>
//       </View>
//     </SafeAreaView>
//   );
// }

// export default ReferScreen;
