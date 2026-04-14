// declare module 'react-native-push-notification';
// import PushNotification from 'react-native-push-notification';

// export const initNotifications = () => {
//   PushNotification.configure({
//     onNotification: notification => {
//       console.log('Notification:', notification);
//     },
//     requestPermissions: true,
//   });

//   PushNotification.createChannel(
//     {
//       channelId: 'doctor-requests',
//       channelName: 'Doctor Requests',
//       importance: 4,
//       vibrate: true,
//     },
//     created => console.log('Channel created:', created),
//   );
// };

// export const notifyNewRequest = (patientName: string) => {
//   PushNotification.localNotification({
//     channelId: 'doctor-requests',
//     title: 'New Appointment Request',
//     message: `${patientName} sent you a request`,
//     playSound: true,
//     soundName: 'default',
//     importance: 'high',
//     priority: 'high',
//   });
// };
